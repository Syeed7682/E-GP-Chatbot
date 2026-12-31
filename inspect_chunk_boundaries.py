"""Read-only diagnostic for meaningful PDF chunk-boundary problems.

Run from the project root:

    .venv\\Scripts\\python.exe inspect_chunk_boundaries.py

Reports are written under ``diagnostic_reports/``. Source PDF, Parquet files,
relationships, and indexes are never modified.
"""

from __future__ import annotations

import argparse
import csv
import re
from collections import defaultdict
from pathlib import Path
from typing import Any

import numpy as np
import pyarrow.parquet as pq


ROOT = Path(__file__).resolve().parent
METADATA = ROOT / "data/structured/metadata/pdf_manual.parquet"
RELATIONSHIPS = ROOT / "data/structured/metadata/chunk_relationships.parquet"
DEFAULT_REPORT = ROOT / "diagnostic_reports/chunk_boundary_diagnostics.csv"

PHRASES = (
    "company registration", "trade license", "national identity card",
    "beneficial ownership", "registration certificate", "vat registration",
    "bank payment gateway", "tenderer information", "company details",
    "supporting documents", "national id", "tax identification number",
)
TOPICS = {
    "company_details": {"company", "details", "legal", "status", "ownership", "address", "office"},
    "trade_license": {"trade", "license", "licence"},
    "identity": {"nid", "national", "identity", "passport", "verification", "personal"},
    "registration": {"registration", "register", "tenderer", "consultant", "documents", "certificate"},
    "payment": {"payment", "fee", "gateway", "bank", "slip", "card"},
    "vat_tax": {"vat", "tin", "tax", "bin", "identification"},
    "woe_ownership": {"women", "woman", "owned", "enterprise", "shareholder", "shares", "beneficial"},
}

SENTENCE_END = re.compile(r"[.!?。！？][\"'’”)]*$")
NUMBERED = re.compile(r"^\s*(?:\d+[.)]|[A-Z][.)]|[-•])\s*")
HEADING = re.compile(r"^\s*(?:\d+(?:\.\d+)*|chapter|section)\b", re.I)


def norm(value: Any) -> str:
    return " ".join(str(value or "").split()).strip()


def words(text: str) -> set[str]:
    return set(re.findall(r"[a-z0-9]+", text.lower()))


def page(chunk: dict) -> int:
    return int(chunk.get("page_number", chunk.get("page", 0)) or 0)


def chunk_text(chunk: dict) -> str:
    return norm(chunk.get("text") or chunk.get("content"))


def line_parts(text: str) -> list[str]:
    """Split PDF text into useful lines even when extraction flattened pages."""
    parts = re.split(r"\r?\n|(?<=[.!?])\s+(?=[A-Z0-9])|(?<=:)\s+(?=\d+[.)])", text)
    seen: set[str] = set()
    result = []
    for part in parts:
        clean = norm(part)
        if clean and clean.casefold() not in seen:
            seen.add(clean.casefold())
            result.append(clean)
    return result


def severity(score: int) -> str:
    return {3: "Critical", 2: "High", 1: "Medium", 0: "Low"}.get(
        min(max(score, 0), 3), "Low"
    )


def add_issue(issues: list[dict], category: str, source: dict, target: dict,
              evidence: str, detail: str, score: int = 2, similarity: float | None = None,
              action: str = "Review the boundary and preserve the connected context.") -> None:
    issues.append({
        "category": category,
        "source_chunk_id": source.get("chunk_id"),
        "target_chunk_id": target.get("chunk_id"),
        "source_page": page(source),
        "target_page": page(target),
        "source_ending": chunk_text(source)[-320:],
        "target_starting": chunk_text(target)[:320],
        "detected_issue": detail,
        "diagnostic_evidence": evidence,
        "semantic_similarity": "" if similarity is None else round(similarity, 4),
        "severity": severity(score),
        "recommended_action": action,
    })


def load_embedding_model(model_name: str):
    try:
        from sentence_transformers import SentenceTransformer
        return SentenceTransformer(model_name)
    except Exception as exc:  # dependency/model cache may be unavailable offline
        print(f"[warning] Sentence-transformer embeddings unavailable: {exc}")
        return None


def cosine_similarity(model, left: str, right: str) -> float | None:
    if model is None or not left or not right:
        return None
    try:
        vectors = np.asarray(model.encode([left, right], normalize_embeddings=True))
        return float(np.dot(vectors[0], vectors[1]))
    except Exception as exc:
        print(f"[warning] Embedding comparison failed: {exc}")
        return None


def inspect_boundaries(chunks: list[dict], relationships: list[dict], args: argparse.Namespace) -> list[dict]:
    issues: list[dict] = []
    model = load_embedding_model(args.embedding_model) if args.semantic else None
    by_id = {str(chunk.get("chunk_id")): chunk for chunk in chunks}
    relationship_keys = {(str(r.get("source_chunk_id")), str(r.get("target_chunk_id")), r.get("relationship_type")) for r in relationships}

    grouped: dict[str, list[dict]] = defaultdict(list)
    for chunk in chunks:
        grouped[str(chunk.get("document_id") or chunk.get("source") or "document")].append(chunk)
    for records in grouped.values():
        records.sort(key=lambda c: (page(c), int(c.get("part_number", 0) or 0), str(c.get("chunk_id"))))
        for source, target in zip(records, records[1:]):
            left, right = chunk_text(source), chunk_text(target)
            if not left or not right:
                continue
            left_end, right_start = left[-args.window:], right[:args.window]

            # A. Sentence integrity.
            continuation_start = re.match(
                r"^(?:and|or|but|because|which|that|this|these|those|to|of|for|with|from|in|on|as|is|are|was|were)\b",
                right_start,
                re.I,
            ) or bool(right_start and right_start[0].islower())
            if (continuation_start and not SENTENCE_END.search(left_end)
                    and not NUMBERED.match(right_start)
                    and not left_end.rstrip().endswith((':', ';'))):
                add_issue(issues, "Sentence Splits", source, target,
                          f"Target begins with a continuation token: {right_start[:100]}",
                          "Target appears to continue the previous sentence.", 1,
                          action="Keep the sentence together or increase overlap.")

            # B. Phrase integrity: dictionary plus suffix/prefix fragments.
            joined = f"{left_end} {right_start}".lower()
            for phrase in PHRASES:
                if phrase in joined and phrase not in left_end.lower() and phrase not in right_start.lower():
                    add_issue(issues, "Phrase Splits", source, target,
                              f"Configured phrase crosses the boundary: {phrase}",
                              f"Phrase split detected: {phrase}.", 2,
                              action="Increase overlap or split at a phrase-safe boundary.")
            if re.search(r"[a-z]{2,}\s*$", left_end, re.I) and re.match(r"^[a-z]", right_start):
                tail = re.search(r"([a-z]{2,})\s*$", left_end, re.I).group(1)
                head = re.match(r"^([a-z]+)", right_start, re.I).group(1)
                if len(tail) + len(head) >= 6:
                    add_issue(issues, "Phrase Splits", source, target,
                              f"Adjacent word fragments: {tail} + {head}",
                              "Lowercase word continuation crosses the chunk boundary.", 2)

            # C. Semantic continuity on meaningful windows.
            similarity = cosine_similarity(model, left_end, right_start)
            if similarity is not None and similarity >= args.similarity_threshold:
                add_issue(issues, "Semantic Coupling", source, target,
                          f"Cosine similarity {similarity:.4f} >= threshold {args.similarity_threshold:.4f}",
                          "Boundary windows are semantically related; this is a review signal, not proof of an error.", 1,
                          similarity=similarity,
                          action="Manually review; retain neighboring/parent expansion if the information is intentionally split.")

            # D. Numbered procedure continuity.
            left_steps = re.findall(r"\b(\d+)[.)]\s+", left_end)
            right_steps = re.findall(r"\b(\d+)[.)]\s+", right_start)
            if left_steps and right_steps and int(right_steps[0]) == int(left_steps[-1]) + 1:
                add_issue(issues, "Numbered List Continuity", source, target,
                          f"Numbered steps continue {left_steps[-1]} -> {right_steps[0]}",
                          "A procedure continues across adjacent chunks.", 1,
                          action="Keep the step sequence linked and include both chunks during retrieval.")
            if re.search(r"(?:step|procedure|following|instructions)\s*:?\s*$", left_end, re.I) and not NUMBERED.match(right_start):
                add_issue(issues, "Numbered List Continuity", source, target,
                          "Source ends with a procedure lead-in but target does not begin with a visible step.",
                          "Heading or procedural lead-in may be separated from its instructions.", 1)

            # E. Table continuity only when pipe evidence exists.
            left_table = "|" in left_end and len(left_end.split("|")) >= 3
            right_table = "|" in right_start and len(right_start.split("|")) >= 3
            table_context = re.search(
                r"\b(table|status|applicable|legal status|when to|company type|document type)\b",
                f"{left_end} {right_start}",
                re.I,
            )
            if left_table and right_table and table_context:
                add_issue(issues, "Table Continuity", source, target,
                          f"Table-like evidence at boundary: source_table={left_table}, target_table={right_table}",
                          "Table header/row continuity requires manual review.", 1,
                          action="Verify that headers and row values remain in the same retrieval context.")

            # F. Topic coupling across adjacent chunks.
            source_topics = {name for name, terms in TOPICS.items() if len(words(left_end) & terms) >= 1}
            target_topics = {name for name, terms in TOPICS.items() if len(words(right_start) & terms) >= 1}
            shared_topics = sorted(source_topics & target_topics)
            if shared_topics:
                add_issue(issues, "Topic Coupling", source, target,
                          f"Shared boundary topics: {', '.join(shared_topics)}",
                          "Adjacent chunks contain the same domain topic and should be retrieved together when answering that topic.", 1,
                          action="Preserve neighbor/parent expansion; do not treat this signal alone as a chunking error.")

            # 4. Relationship consistency.
            source_id, target_id = str(source.get("chunk_id")), str(target.get("chunk_id"))
            if source.get("next_chunk_id") not in (None, "", target_id):
                add_issue(issues, "Relationship Inconsistencies", source, target,
                          f"source.next_chunk_id={source.get('next_chunk_id')} but ordered target={target_id}",
                          "Stored next-chunk pointer disagrees with verified page/part ordering.", 3,
                          action="Rebuild or manually correct the relationship metadata.")
            if target.get("previous_chunk_id") not in (None, "", source_id):
                add_issue(issues, "Relationship Inconsistencies", source, target,
                          f"target.previous_chunk_id={target.get('previous_chunk_id')} but ordered source={source_id}",
                          "Stored previous-chunk pointer disagrees with verified ordering.", 3,
                          action="Rebuild or manually correct the relationship metadata.")
            if (source_id, target_id, "next") not in relationship_keys and (source_id, target_id, "previous") not in relationship_keys:
                add_issue(issues, "Relationship Inconsistencies", source, target,
                          "Adjacent chunks have no explicit next/previous relationship row.",
                          "The chunks are adjacent by verified metadata but not linked in the relationship file.", 1,
                          action="Add or rebuild the neighboring relationship if the adjacency is intentional.")

    # Parent-child sanity checks independent of adjacency.
    for rel in relationships:
        if rel.get("relationship_type") != "parent_child":
            continue
        parent = by_id.get(str(rel.get("source_chunk_id")))
        child = by_id.get(str(rel.get("target_chunk_id")))
        if not parent or not child:
            continue
        if parent.get("document_id") != child.get("document_id"):
            add_issue(issues, "Relationship Inconsistencies", parent, child,
                      "Parent and child have different document_id values.",
                          "Parent-child relationship crosses document boundaries.", 3,
                      action="Remove or correct the cross-document relationship.")
    return issues


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--window", type=int, default=320, help="Characters compared at each boundary.")
    parser.add_argument(
        "--similarity-threshold",
        type=float,
        default=0.50,
        help="Cosine-similarity threshold for semantic coupling (default: 0.50).",
    )
    parser.add_argument("--embedding-model", default="all-MiniLM-L6-v2")
    parser.add_argument("--no-semantic", dest="semantic", action="store_false")
    parser.set_defaults(semantic=True)
    parser.add_argument("--output", type=Path, default=DEFAULT_REPORT)
    args = parser.parse_args()

    chunks = pq.read_table(METADATA).to_pylist()
    relationships = pq.read_table(RELATIONSHIPS).to_pylist() if RELATIONSHIPS.exists() else []
    issues = inspect_boundaries(chunks, relationships, args)
    args.output.parent.mkdir(parents=True, exist_ok=True)
    fields = ["category", "source_chunk_id", "target_chunk_id", "source_page", "target_page",
              "source_ending", "target_starting", "detected_issue", "diagnostic_evidence",
              "semantic_similarity", "severity", "recommended_action"]
    with args.output.open("w", newline="", encoding="utf-8-sig") as handle:
        writer = csv.DictWriter(handle, fieldnames=fields)
        writer.writeheader()
        writer.writerows(issues)

    print(f"Inspected chunks: {len(chunks)}")
    print(f"Inspected relationships: {len(relationships)}")
    print(f"Findings: {len(issues)}")
    print(f"CSV report: {args.output}")
    print("\nFindings by category")
    counts = defaultdict(int)
    for issue in issues:
        counts[issue["category"]] += 1
    for category in ("Sentence Splits", "Phrase Splits", "Semantic Coupling", "Numbered List Continuity",
                     "Table Continuity", "Topic Coupling", "Relationship Inconsistencies"):
        print(f"  {category}: {counts[category]}")
    print("\nDetailed findings")
    for number, issue in enumerate(issues, start=1):
        print(f"\n[{number}] {issue['severity']} | {issue['category']}")
        print(f"Chunks: {issue['source_chunk_id']} -> {issue['target_chunk_id']}")
        print(f"Pages: {issue['source_page']} -> {issue['target_page']}")
        print(f"Issue: {issue['detected_issue']}")
        print(f"Evidence: {issue['diagnostic_evidence']}")
        if issue["semantic_similarity"] != "":
            print(f"Similarity: {issue['semantic_similarity']}")
        print(f"Source ending: {issue['source_ending']}")
        print(f"Target starting: {issue['target_starting']}")
        print(f"Action: {issue['recommended_action']}")


if __name__ == "__main__":
    main()
