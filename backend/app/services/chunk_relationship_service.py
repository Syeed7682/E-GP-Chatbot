"""Bounded structural expansion for manual chunks."""
import os
from collections import defaultdict
from typing import Any, Dict, Iterable, List


class ChunkRelationshipService:
    def __init__(self, path: str, metadata_path: str | None = None):
        self.path = path
        self.metadata_path = metadata_path or os.path.join(os.path.dirname(path), "pdf_manual.parquet")
        self._loaded = False
        self._links: Dict[str, List[Dict[str, Any]]] = defaultdict(list)
        self._chunks: Dict[str, Dict[str, Any]] = {}

    def load(self) -> None:
        if self._loaded or not os.path.exists(self.path):
            return
        from app.services.parquet_store import read_records
        if os.path.exists(self.metadata_path):
            self._chunks = {
                str(chunk.get("chunk_id")): chunk
                for chunk in read_records(self.metadata_path)
                if chunk.get("chunk_id") is not None
            }
        for row in read_records(self.path):
            source = str(row.get("source_chunk_id", ""))
            target = str(row.get("target_chunk_id", ""))
            if source and target:
                self._links[source].append(row)
        self._loaded = True

    def expand(self, chunks: Iterable[Dict[str, Any]], max_chunks: int = 8) -> List[Dict[str, Any]]:
        self.load()
        selected = list(chunks)
        result: List[Dict[str, Any]] = []
        seen = set()

        def add(chunk: Dict[str, Any]) -> None:
            key = str(chunk.get("chunk_id"))
            if key not in seen and len(result) < max_chunks:
                seen.add(key)
                result.append(chunk)

        for chunk in selected:
            add(chunk)
        for chunk in selected:
            for link in self._links.get(str(chunk.get("chunk_id")), []):
                target = self._chunks.get(str(link.get("target_chunk_id")))
                if target is not None:
                    add(target)
                if len(result) >= max_chunks:
                    break
            if len(result) >= max_chunks:
                break
        return result
