from pathlib import Path

from app.embeddings.reranker import DocumentReranker
from app.services.parquet_store import read_records

query = "what is a Women Owned Enterprise?"

chunks = read_records(
    Path("data/structured/metadata/pdf_manual.parquet")
)[:20]

print("WITHOUT RERANKER - first 5 chunks")
for rank, chunk in enumerate(chunks[:5], 1):
    content = chunk.get("content", "")
    print(f"{rank}. id={chunk.get('chunk_id')}")
    print(f"   {content[:300]}\n")

reranker = DocumentReranker()
reranked = reranker.rerank(query, chunks, top_k=5)

print("WITH RERANKER - top 5 chunks")
for rank, chunk in enumerate(reranked, 1):
    print(
        f"{rank}. id={chunk.get('chunk_id')} "
        f"score={chunk['rerank_score']:.4f}"
    )
    print(f"   {chunk.get('content', '')[:300]}\n")
