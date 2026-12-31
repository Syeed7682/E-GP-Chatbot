
"""Inspect explicit parent-child chunk relationships.

Run from the project root:

    .venv\\Scripts\\python.exe inspect_parent_child.py

This script is read-only.
"""

from pathlib import Path

import pyarrow.parquet as pq


ROOT = Path(__file__).resolve().parent
METADATA_PATH = ROOT / "data" / "structured" / "metadata" / "pdf_manual.parquet"
RELATIONSHIPS_PATH = ROOT / "data" / "structured" / "metadata" / "chunk_relationships.parquet"


def content_preview(chunk: dict) -> str:
    content = chunk.get("content") or chunk.get("text") or ""
    return " ".join(str(content).split())[:500]


def main() -> None:
    chunks = {
        str(row["chunk_id"]): row
        for row in pq.read_table(METADATA_PATH).to_pylist()
        if row.get("chunk_id") is not None
    }

    relationships = [
        row
        for row in pq.read_table(RELATIONSHIPS_PATH).to_pylist()
        if row.get("relationship_type") == "parent_child"
    ]

    print(f"Parent-child relationships: {len(relationships)}")
    print("=" * 100)

    for number, relationship in enumerate(relationships, start=1):
        parent_id = str(relationship["source_chunk_id"])
        child_id = str(relationship["target_chunk_id"])
        parent = chunks.get(parent_id, {})
        child = chunks.get(child_id, {})

        print(f"Relationship {number}")
        print(
            f"Parent: {parent.get('section_title', parent_id)} | "
            f"page={parent.get('page_number', parent.get('page'))} | "
            f"chunk={parent_id}"
        )
        print(f"  Content: {content_preview(parent)}")
        print(
            f"Child:  {child.get('section_title', child_id)} | "
            f"page={child.get('page_number', child.get('page'))} | "
            f"chunk={child_id}"
        )
        print(f"  Content: {content_preview(child)}")
        print(
            f"Relationship: {relationship.get('relationship_type')} | "
            f"weight={relationship.get('confidence')}"
        )
        print("-" * 100)


if __name__ == "__main__":
    main()
