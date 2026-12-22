"""Evaluate baseline and BGE reranked retrieval against Parquet ground truth."""
import argparse
import re
import sys
from pathlib import Path

BACKEND_DIR = Path(__file__).resolve().parents[1]
ROOT_DIR = BACKEND_DIR.parent
sys.path.insert(0, str(BACKEND_DIR))

from app.embeddings.reranker import DocumentReranker
from app.services.parquet_store import read_records


def words(value: str) -> set[str]:
    return {word for word in re.findall(r"[a-z0-9]+", value.lower()) if len(word) > 2}


def pages_from(value) -> set[int]:
    if isinstance(value, list):
        return {int(item) for item in value if str(item).isdigit()}
    return {int(item) for item in re.findall(r"\d+", str(value or ""))}


def relevant_pages(label: dict) -> set[int]:
    return pages_from(label.get("pages")) | pages_from(label.get("page_number")) | pages_from(label.get("page"))


def page_of(chunk: dict) -> int:
    return int(chunk.get("page_number", chunk.get("page", 0)) or 0)


def relationship_summary(results: list[dict], chunks: list[dict]) -> tuple[int, int]:
    """Return linked-result count and broken-link count for selected chunks."""
    by_id = {str(chunk.get("chunk_id")): chunk for chunk in chunks if chunk.get("chunk_id")}
    linked = 0
    broken = 0
    for chunk in results:
        previous = chunk.get("previous_chunk_id")
        following = chunk.get("next_chunk_id")
        if previous or following:
            linked += 1
        for neighbor_id in (previous, following):
            if neighbor_id and str(neighbor_id) not in by_id:
                broken += 1
    return linked, broken


def baseline(query: str, chunks: list[dict], top_k: int) -> list[dict]:
    query_words = words(query)
    scored = []
    for chunk in chunks:
        content = chunk.get("content") or chunk.get("text") or ""
        score = len(query_words & words(content))
        scored.append((score, chunk))
    return [chunk for _, chunk in sorted(scored, key=lambda item: item[0], reverse=True)[:top_k]]


def metrics(results: list[dict], relevant: set[int]) -> tuple[float, float, bool]:
    retrieved_pages = [page_of(chunk) for chunk in results]
    hits = sum(page in relevant for page in set(retrieved_pages))
    recall = hits / len(relevant) if relevant else 0.0
    rank = next((index for index, page in enumerate(retrieved_pages, 1) if page in relevant), None)
    return min(recall, 1.0), (1.0 / rank if rank else 0.0), rank is not None


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--limit", type=int, default=10)
    parser.add_argument("--top-k", type=int, default=5)
    parser.add_argument("--rerank", action="store_true", help="Run the BGE cross-encoder comparison")
    args = parser.parse_args()
    if args.top_k < 1:
        parser.error("--top-k must be at least 1")

    chunks_path = ROOT_DIR / "data/structured/metadata/pdf_manual.parquet"
    labels_path = ROOT_DIR / "data/structured/metadata/ground_truth_csv.parquet"
    chunks = read_records(chunks_path)
    labels = read_records(labels_path)
    cases = [row for row in labels if row.get("question") and relevant_pages(row)][:args.limit]
    if not chunks or not cases:
        raise RuntimeError("Chunks or ground-truth evaluation records are empty")

    reranker = DocumentReranker() if args.rerank else None
    baseline_values = []
    reranked_values = []
    print(f"CHUNKS: {len(chunks)} | QUESTIONS: {len(cases)} | TOP_K: {args.top_k}")
    print("MODE: baseline lexical" + (" + BGE reranker" if args.rerank else ""))

    for case in cases:
        query = str(case["question"])
        relevant = relevant_pages(case)
        base_results = baseline(query, chunks, args.top_k)
        baseline_values.append(metrics(base_results, relevant))
        linked, broken = relationship_summary(base_results, chunks)
        line = (f"{case.get('question_id', '?')}: baseline_pages={[page_of(c) for c in base_results]} "
                f"links={linked}/{len(base_results)} broken_links={broken}")
        if reranker:
            reranked = reranker.rerank(query, chunks, top_k=args.top_k)
            reranked_values.append(metrics(reranked, relevant))
            linked, broken = relationship_summary(reranked, chunks)
            line += (f" reranked_pages={[page_of(c) for c in reranked]} "
                     f"links={linked}/{len(reranked)} broken_links={broken}")
        print(line)

    def average(values: list[tuple[float, float, bool]], index: int) -> float:
        return sum(value[index] for value in values) / len(values)

    print("\nRESULTS")
    print(f"Baseline Recall@{args.top_k}: {average(baseline_values, 0):.3f}")
    print(f"Baseline MRR:          {average(baseline_values, 1):.3f}")
    print(f"Baseline hit rate:     {sum(v[2] for v in baseline_values) / len(baseline_values):.3f}")
    if reranked_values:
        print(f"Reranked Recall@{args.top_k}: {average(reranked_values, 0):.3f}")
        print(f"Reranked MRR:          {average(reranked_values, 1):.3f}")
        print(f"Reranked hit rate:     {sum(v[2] for v in reranked_values) / len(reranked_values):.3f}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
