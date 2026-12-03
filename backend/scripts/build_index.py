"""
FAISS Index Builder Script (backend/scripts/build_index.py).
Embeds processed chunks with BGE-M3 and builds a FAISS IndexFlatIP index.
"""
import os
import sys
from pathlib import Path

SCRIPT_DIR = Path(__file__).resolve().parent
ROOT_DIR = SCRIPT_DIR.parent.parent
sys.path.insert(0, str(ROOT_DIR / "backend"))

from app.core.config import settings
from app.services.embedding_service import embedding_service
from app.services.faiss_service import faiss_service
from app.services.parquet_store import read_records

def run_build_index():
    print("=== Building FAISS Index with BGE-M3 Embeddings ===")
    chunks_path = settings.PROCESSED_DATA_PATH
    if not chunks_path.exists():
        print(f"Error: Processed chunks not found at {chunks_path}")
        return

    if chunks_path.suffix.lower() != ".parquet":
        raise RuntimeError(f"Only Parquet chunk files are supported: {chunks_path}")
    chunks = read_records(chunks_path)
    if not chunks:
        raise RuntimeError(f"No records found in Parquet metadata: {chunks_path}")

    print(f"Loaded {len(chunks)} chunks. Generating embeddings...")
    if not embedding_service.semantic_search_available:
        raise RuntimeError(
            "The configured semantic embedding provider is unavailable. "
            "Set HF_TOKEN or enable the documented offline embedding mode before building the index."
        )

    embeddings = embedding_service.embed_chunks(chunks)
    faiss_service.build_index(embeddings, chunks)
    faiss_service.save(
        index_path=settings.FAISS_INDEX_PATH,
        metadata_path=settings.FAISS_METADATA_PATH,
    )
    print("Index build completed successfully.")

if __name__ == "__main__":
    run_build_index()

