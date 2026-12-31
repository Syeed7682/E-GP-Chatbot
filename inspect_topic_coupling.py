"""Inspect topic coupling and chunk relationships in the extracted PDF data.

Run from the project root:

    .venv\\Scripts\\python.exe inspect_topic_coupling.py

The script analyzes ``pdf_manual.parquet`` and the generated relationship file.
It is read-only and does not modify the PDF, Parquet data, or FAISS index.
"""

from collections import defaultdict
from pathlib import Path
import re

import pyarrow.parquet as pq


ROOT = Path(__file__).resolve().parent
METADATA_PATH = ROOT / "data" / "structured" / "metadata" / "pdf_manual.parquet"
RELATIONSHIPS_PATH = ROOT / "data" / "structured" / "metadata" / "chunk_relationships.parquet"

DOMAIN_GROUPS = {
    "registration": {
        "registration", "register", "tenderer", "consultant", "documents",
        "submit", "account", "email", "password", "approval",
    },
    "company_details": {
        "company", "legal", "status", "ownership", "registration",
        "profile", "address", "office", "license", "trade", "proprietor",
    },
    "identity": {
        "nid", "national", "identity", "verification", "verify", "birth",
        "captcha", "personal", "mobile", "passport",
    },
    "payment": {
        "payment", "fee", "renewal", "registration", "card", "online",
        "bank", "gateway", "slip", "invoice",
    },
    "vat_tax": {
        "vat", "tax", "tin", "bin", "business", "identification",
    },
    "woe": {
        "women", "woman", "owned", "enterprise", "shares", "shareholder",
        "beneficial", "ownership",
    },
}


def words(text: str) -> set[str]:
    return set(re.findall(r"[a-z0-9]+", text.lower()))


def topics_for(chunk: dict) -> set[str]:
    text = " ".join(
        str(chunk.get(field, ""))
        for field in ("section_title", "text", "content")
    )
    tokens = words(text)
    return {
        topic
        for topic, terms in DOMAIN_GROUPS.items()
        if len(tokens & terms) >= 2
    }


def title(chunk: dict) -> str:
    return str(chunk.get("section_title") or chunk.get("chunk_id") or "Untitled")


def meaningful_lines(chunk: dict) -> list[str]:
    """Split a chunk into unique, non-empty content lines."""
    content = str(chunk.get("content") or chunk.get("text") or "")
    seen: set[str] = set()
    result: list[str] = []
    # PDF extraction often stores an entire page as one physical line. Split
    # those pages into sentence/numbered-item lines before comparing topics.
    raw_lines = re.split(r"\r?\n|(?<=[.!?])\s+(?=[A-Z0-9])|(?<=:)\s+(?=\d+\.)", content)
    for line in raw_lines:
        clean = " ".join(line.split()).strip()
        key = clean.casefold()
        if clean and key not in seen:
            seen.add(key)
            result.append(clean)
    return result


def main() -> None:
    chunks = pq.read_table(METADATA_PATH).to_pylist()
    by_id = {str(chunk.get("chunk_id")): chunk for chunk in chunks}
    topics = {chunk_id: topics_for(chunk) for chunk_id, chunk in by_id.items()}

    topic_chunks: dict[str, list[dict]] = defaultdict(list)
    for chunk_id, chunk_topics in topics.items():
        for topic in chunk_topics:
            topic_chunks[topic].append(by_id[chunk_id])

    print(f"PDF metadata: {METADATA_PATH}")
    print(f"Total chunks: {len(chunks)}")
    print("\nTopic coverage")
    print("=" * 90)
    for topic, topic_records in sorted(topic_chunks.items()):
        pages = sorted({record.get("page_number", record.get("page")) for record in topic_records})
        print(f"{topic:18} chunks={len(topic_records):2} pages={pages}")

    print("\nUnique line-level word coupling")
    print("=" * 90)
    seen_couplings: set[tuple[str, str, str]] = set()
    coupling_count = 0
    for chunk in chunks:
        chunk_id = str(chunk.get("chunk_id"))
        lines = meaningful_lines(chunk)
        for line in lines:
            line_words = words(line)
            line_topics = sorted(
                topic
                for topic, terms in DOMAIN_GROUPS.items()
                if len(line_words & terms) >= 2
            )
            for index, left_topic in enumerate(line_topics):
                for right_topic in line_topics[index + 1:]:
                    shared_words = sorted(
                        line_words & DOMAIN_GROUPS[left_topic] & DOMAIN_GROUPS[right_topic]
                    )
                    key = (chunk_id, line.casefold(), f"{left_topic}:{right_topic}")
                    if not shared_words or key in seen_couplings:
                        continue
                    seen_couplings.add(key)
                    print(
                        f"Chunk: {chunk_id}\n"
                        f"Topics: {left_topic} <-> {right_topic}\n"
                        f"Shared words: {', '.join(shared_words)}\n"
                        f"Line: {line}\n"
                        "-" * 90
                    )
                    coupling_count += 1
    if coupling_count == 0:
        print("No line-level topic coupling found.")
    else:
        print(f"Unique coupled lines: {coupling_count}")

    if RELATIONSHIPS_PATH.exists():
        relationships = pq.read_table(RELATIONSHIPS_PATH).to_pylist()
        print("\nExisting relationship coupling")
        print("=" * 90)
        counts = defaultdict(int)
        for relationship in relationships:
            counts[relationship.get("relationship_type", "unknown")] += 1
        for relationship_type, count in sorted(counts.items()):
            print(f"{relationship_type:18} relationships={count}")

        print("\nRelationship topic samples")
        print("=" * 90)
        shown = 0
        for relationship in relationships:
            source = by_id.get(str(relationship.get("source_chunk_id")), {})
            target = by_id.get(str(relationship.get("target_chunk_id")), {})
            source_topics = topics.get(str(relationship.get("source_chunk_id")), set())
            target_topics = topics.get(str(relationship.get("target_chunk_id")), set())
            if source_topics or target_topics:
                print(
                    f"{relationship.get('relationship_type'):18} "
                    f"{sorted(source_topics)} -> {sorted(target_topics)}\n"
                    f"  {title(source)[:100]}\n"
                    f"  {title(target)[:100]}"
                )
                shown += 1
            if shown >= 20:
                break
    else:
        print(f"\nRelationship file not found: {RELATIONSHIPS_PATH}")


if __name__ == "__main__":
    main()
