"""Inspect chunks stored in the canonical Parquet data layer."""
import argparse
import sys
from pathlib import Path

PROJECT_ROOT = Path(__file__).resolve().parent
BACKEND_DIR = PROJECT_ROOT / "backend"
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

from app.services.parquet_store import read_records


def main() -> None:
    parser = argparse.ArgumentParser(description="Inspect e-GP Parquet chunks")
    parser.add_argument(
        "--file",
        default="data/structured/metadata/pdf_manual.parquet",
        help="Path to the Parquet file",
    )
    parser.add_argument("--limit", type=int, default=20, help="Number of chunks to display")
    parser.add_argument("--search", default="", help="Only show chunks containing this text")
    parser.add_argument("--preview", type=int, default=1000, help="Characters of content to display")
    parser.add_argument("--chunk-id", default="", help="Show this chunk and linked previous/next chunks")
    parser.add_argument("--stats-only", action="store_true", help="Show schema and chunk statistics only")
    parser.add_argument("--all", action="store_true", help="Inspect every Parquet file under --root")
    parser.add_argument("--root", default="data", help="Root directory to scan when --all is used")
    args = parser.parse_args()

    if args.all:
        files = sorted(Path(args.root).rglob("*.parquet"))
        print(f"PARQUET FILES FOUND: {len(files)}")
        for path in files:
            inspect_file(path, args, compact=args.stats_only)
        return

    inspect_file(Path(args.file), args)


def inspect_file(path: Path, args: argparse.Namespace, compact: bool = False) -> None:
    """Inspect one Parquet file."""
    if not path.exists():
        print(f"FILE NOT FOUND: {path}")
        return

    records = read_records(path)
    search = args.search.lower().strip()
    matches = [
        record for record in records
        if not search or search in str(record.get("content") or record.get("text") or "").lower()
    ]

    print(f"FILE: {path}")
    print(f"TOTAL RECORDS: {len(records)}")
    print(f"MATCHING RECORDS: {len(matches)}")
    if records:
        print("COLUMNS:", ", ".join(records[0].keys()))

    if compact:
        columns = set(records[0]) if records else set()
        id_column = "chunk_id" if "chunk_id" in columns else "question_id" if "question_id" in columns else None
        ids = [str(record.get(id_column)) for record in records] if id_column else []
        duplicate_count = len(ids) - len(set(ids))
        content_column = "content" if "content" in columns else "text" if "text" in columns else None
        empty_content = sum(not str(record.get(content_column, "")).strip() for record in records) if content_column else None
        print(f"DUPLICATE {id_column or 'ID'}: {duplicate_count}")
        print(f"EMPTY {content_column or 'CONTENT'}: {empty_content if empty_content is not None else 'N/A'}")
        print("=" * 100)
        return

    lengths = [len(str(record.get("content") or record.get("text") or "")) for record in records]
    if lengths:
        print(f"CONTENT LENGTH: min={min(lengths)}, avg={sum(lengths) / len(lengths):.1f}, max={max(lengths)} characters")
        print(f"CHUNK SIZE CHECK (<=1800): {'PASS' if max(lengths) <= 1800 else 'FAIL'}")
    print("SCHEMA CHECK:", "PASS" if all(
        key in (records[0] if records else {})
        for key in ("chunk_id", "document_id", "section_id", "procedure_id", "part_number",
                    "previous_chunk_id", "next_chunk_id", "content", "page_number",
                    "section_title", "document_type", "source")
    ) else "INCOMPLETE")
    ids = {str(record.get("chunk_id")) for record in records}
    broken_links = sum(
        1 for record in records
        for link in (record.get("previous_chunk_id"), record.get("next_chunk_id"))
        if link and str(link) not in ids
    )
    print(f"RELATIONSHIP LINKS: {'PASS' if broken_links == 0 else f'{broken_links} broken'}")

    if args.stats_only:
        return

    if args.chunk_id:
        by_id = {str(record.get("chunk_id")): record for record in records}
        current = by_id.get(str(args.chunk_id))
        if current is None:
            raise SystemExit(f"Chunk not found: {args.chunk_id}")
        chain = [
            ("PREVIOUS", by_id.get(str(current.get("previous_chunk_id")))),
            ("CURRENT", current),
            ("NEXT", by_id.get(str(current.get("next_chunk_id")))),
        ]
        for label, record in chain:
            print("\n" + "=" * 80)
            print(f"{label} CHUNK")
            if record is None:
                print("[missing]")
                continue
            content = record.get("content") or record.get("text") or ""
            print(
                f"chunk_id={record.get('chunk_id')} "
                f"previous={record.get('previous_chunk_id')} "
                f"next={record.get('next_chunk_id')} "
                f"page={record.get('page_number', record.get('page'))}"
            )
            print(content[:args.preview])
        return

    for number, record in enumerate(matches[:args.limit], 1):
        content = record.get("content") or record.get("text") or ""
        print("\n" + "=" * 80)
        print(f"RESULT {number}")
        if not content and "source_chunk_id" in record:
            print("relationship:")
            for key, value in record.items():
                print(f"  {key}: {value}")
            manual_path = Path("data/structured/metadata/pdf_manual.parquet")
            if manual_path.exists():
                manual_records = {
                    str(item.get("chunk_id")): item
                    for item in read_records(manual_path)
                }
                for label, chunk_id in (
                    ("SOURCE CHUNK", record.get("source_chunk_id")),
                    ("TARGET CHUNK", record.get("target_chunk_id")),
                ):
                    related = manual_records.get(str(chunk_id))
                    print(f"\n{label} INFO:")
                    if related is None:
                        print("  [chunk metadata not found]")
                        continue
                    related_content = related.get("content") or related.get("text") or ""
                    print(f"  page: {related.get('page_number', related.get('page'))}")
                    print(f"  section: {related.get('section_title', '')}")
                    print(f"  procedure: {related.get('procedure_id', '')}")
                    print(f"  previous: {related.get('previous_chunk_id')}")
                    print(f"  next: {related.get('next_chunk_id')}")
                    print(f"  content: {str(related_content)[:args.preview]}")
            continue
        print(f"chunk_id: {record.get('chunk_id')}")
        print(f"document_id: {record.get('document_id', '')}")
        print(f"section_id: {record.get('section_id', '')}")
        print(f"procedure_id: {record.get('procedure_id', '')}")
        print(f"part_number: {record.get('part_number', '')}")
        print(f"previous_chunk_id: {record.get('previous_chunk_id')}")
        print(f"next_chunk_id: {record.get('next_chunk_id')}")
        print(f"page_number: {record.get('page_number', record.get('page'))}")
        print(f"section: {record.get('section_title', '')}")
        print(f"document_type: {record.get('document_type', '')}")
        print(f"source: {record.get('source', '')}")
        print(f"content_type: {record.get('content_type', '')}")
        print(f"image_path: {record.get('image_path') or '[none]'}")
        print(f"content_length: {len(content)} characters")
        print("content:")
        print(content[:args.preview])
        if len(content) > args.preview:
            print(f"... [truncated; {len(content) - args.preview} characters remaining]")


if __name__ == "__main__":
    
    main()
