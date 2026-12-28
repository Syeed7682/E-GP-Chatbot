from pathlib import Path
import sys


PROJECT_ROOT = Path(__file__).resolve().parent
BACKEND_DIR = PROJECT_ROOT / "backend"
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

from app.embeddings.reranker import DocumentReranker
from app.services.parquet_store import read_records

query = "what is a Women Owned Enterprise?"
database_path = Path("data/structured/metadata/pdf_manual.parquet")
chunks = read_records(database_path)[:20]

if len(chunks) < 20:
    raise RuntimeError(f"Expected at least 20 database chunks, found {len(chunks)}")

for index, chunk in enumerate(chunks, 1):
    chunk.setdefault("id", chunk.get("chunk_id", index))

reranker = DocumentReranker()
results = reranker.rerank(query, chunks, top_k=5)

print("DATABASE:", database_path)
print("INPUT CHUNKS:", len(chunks))
print("QUERY:", query)
print("TOP 5 RANKED RESULTS:")

for rank, item in enumerate(results, 1):
    print(f"{rank}. id={item['id']} score={item['rerank_score']:.4f}")
    print(f"   page={item.get('page_number', item.get('page'))}")
    print(f"   section={item.get('section_title', '')}")
    print(f"   source={item.get('source', '')}")
    print(f"   chunk={item.get('text') or item.get('content') or item.get('page_content', '')}")
