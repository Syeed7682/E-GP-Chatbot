"""Canonical Parquet storage for retrieval records.

Parquet is the durable record layer; FAISS and BM25 are derived indexes.
Nested/list values are stored as JSON so the original retrieval metadata shape
remains compatible with the existing services.
"""
import json
from pathlib import Path
from typing import Any, Dict, Iterable, List


def _pyarrow():
    try:
        import pyarrow as pa
        import pyarrow.parquet as pq
    except ImportError as exc:
        raise RuntimeError(
            "Parquet support requires pyarrow. Install it with: pip install pyarrow"
        ) from exc
    return pa, pq


def write_records(records: Iterable[Dict[str, Any]], path: str | Path) -> Path:
    """Write retrieval records to a compressed Parquet file."""
    pa, pq = _pyarrow()
    target = Path(path)
    target.parent.mkdir(parents=True, exist_ok=True)
    rows = []
    for record in records:
        row = {}
        for key, value in record.items():
            if isinstance(value, (dict, list, tuple)):
                row[key] = json.dumps(value, ensure_ascii=False)
            elif value is None:
                row[key] = None
            else:
                row[key] = value
        rows.append(row)
    table = pa.Table.from_pylist(rows)
    pq.write_table(table, target, compression="zstd")
    return target


def read_records(path: str | Path) -> List[Dict[str, Any]]:
    """Read Parquet records and restore JSON-encoded metadata fields."""
    _, pq = _pyarrow()
    rows = pq.read_table(path).to_pylist()
    records = []
    for row in rows:
        for key, value in list(row.items()):
            if isinstance(value, str) and value[:1] in "[{":
                try:
                    row[key] = json.loads(value)
                except json.JSONDecodeError:
                    pass
        records.append(row)
    return records


class ParquetMetadataStore:
    """Small read-only metadata adapter used by the versioned RAG pipeline."""

    def __init__(self, path: str | Path):
        self.path = Path(path)
        self.records = read_records(self.path) if self.path.exists() else []
        self.by_vector = {r.get("vector_id"): r for r in self.records}
        self.by_chunk = {str(r.get("chunk_id")): r for r in self.records}

    def get_by_vector_id(self, vector_id: int):
        return self.by_vector.get(vector_id)

    def get_many(self, vector_ids):
        return [self.by_vector[vid] for vid in vector_ids if vid in self.by_vector]

    def get_by_chunk_id(self, chunk_id: str):
        return self.by_chunk.get(str(chunk_id))

    def search_by_page(self, page_num: int):
        return [r for r in self.records if r.get("page", r.get("page_start", 0)) == page_num]
