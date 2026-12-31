"""
Text Chunker Service.
Splits extracted document text into overlapping chunks suitable for semantic embedding.
"""
import json
import os
import re
from typing import List, Dict

_MULTISPACE_RE = re.compile(r"[ \t]+")
_PAGE_NUMBER_RE = re.compile(r"(?im)^\s*(?:page\s+)?\d+\s*$")


def clean_document_text(text: str) -> str:
    """Remove common PDF/OCR noise while preserving paragraph and list boundaries."""
    if not text:
        return ""
    text = text.replace("\u00ad", "")
    text = text.replace("➢", " ").replace("➤", " ").replace("►", " ").replace("•", " ")
    text = re.sub(r"(?<=\w)-\s*\n\s*(?=\w)", "", text)
    text = re.sub(r"(?im)^\s*(?:page|screen|scrn)\s*(?:no\.?|number)?\s*[:#-]?\s*\d+\s*$", "", text)
    text = _PAGE_NUMBER_RE.sub("", text)
    text = re.sub(r"[^\x09\x0A\x0D\x20-\x7E\u00A0-\u024F]", " ", text)
    lines = []
    previous = None
    for line in text.splitlines():
        line = _MULTISPACE_RE.sub(" ", line).strip()
        if not line:
            if lines and lines[-1] != "":
                lines.append("")
            continue
        if line == previous:
            continue
        lines.append(line)
        previous = line
    return re.sub(r"\n{3,}", "\n\n", "\n".join(lines)).strip()


def split_text_with_overlap(text: str, chunk_size: int = 1800, chunk_overlap: int = 240) -> List[str]:
    """
    Splits a single text string into overlapping chunks.
    Ensures that chunks break at whitespace when possible to keep words intact.
    
    Args:
        text: Input string.
        chunk_size: Target character count per chunk.
        chunk_overlap: Number of characters to overlap between adjacent chunks.
        
    Returns:
        List of text chunks.
    """
    text = clean_document_text(text)
    if not text:
        return []
    if chunk_overlap >= chunk_size:
        raise ValueError("chunk_overlap must be smaller than chunk_size")

    # If the text is shorter than chunk_size, return it directly
    if len(text) <= chunk_size:
        return [text]

    chunks = []
    start = 0
    text_length = len(text)

    while start < text_length:
        end = start + chunk_size
        
        # If we haven't reached the end of the text, try to find a natural boundary
        if end < text_length:
            # Prefer paragraph/list/sentence boundaries, then whitespace.
            boundary = max(
                text.rfind("\n\n", start, end),
                text.rfind(". ", start, end),
                text.rfind("? ", start, end),
                text.rfind("! ", start, end),
                text.rfind("\n", start, end),
                text.rfind(" ", start, end),
            )
            
            # If a boundary was found, snap to it
            if boundary > start:
                end = boundary

        chunk = text[start:end].strip()
        if chunk:
            chunks.append(chunk)

        # Move forward, stepping by (end - chunk_overlap)
        start = end - chunk_overlap
        if start < 0 or start >= text_length or (chunks and start <= (end - chunk_size)):
            start = end
        elif start > 0 and not text[start - 1].isspace() and not text[start].isspace():
            while start < text_length and not text[start].isspace():
                start += 1
            while start < text_length and text[start].isspace():
                start += 1

    return chunks

def chunk_documents(documents: List[Dict], chunk_size: int = 1800, chunk_overlap: int = 240) -> List[Dict]:
    """
    Takes document pages and splits them into structured chunks with metadata.
    
    Args:
        documents: List of dicts with {"source": ..., "page": ..., "text": ...}
        chunk_size: Character size per chunk.
        chunk_overlap: Overlapping character count.
        
    Returns:
        List of chunk dicts:
        [
            {
                "chunk_id": 0,
                "source": "egp_user_manual.pdf",
                "page": 1,
                "text": "..."
            },
            ...
        ]
    """
    all_chunks = []

    # PDF extraction can end a sentence on one page and continue it on the
    # next page. Stitch only clear continuations; do not merge normal page or
    # section boundaries. This keeps page-level metadata while preventing an
    # obviously incomplete sentence from becoming a hard chunk boundary.
    stitched_documents = []
    continuation_words = re.compile(
        r"^(?:and|or|but|because|which|that|this|these|those|to|of|for|with|from|in|on|as|is|are|was|were)\b",
        re.IGNORECASE,
    )
    for original in documents:
        doc = dict(original)
        current_text = clean_document_text(doc.get("text") or doc.get("content", ""))
        if stitched_documents:
            previous = stitched_documents[-1]
            previous_text = clean_document_text(previous.get("text") or previous.get("content", ""))
            next_start = current_text.lstrip()
            previous_incomplete = bool(previous_text) and not re.search(r"[.!?:;)]$", previous_text)
            clear_continuation = bool(continuation_words.match(next_start)) or bool(
                next_start and next_start[0].islower()
            )
            same_source = previous.get("source") == doc.get("source")
            if same_source and previous_incomplete and clear_continuation:
                previous["text"] = f"{previous_text} {current_text}".strip()
                previous["page_end"] = doc.get("page", doc.get("page_number"))
                if not previous.get("image_path"):
                    previous["image_path"] = doc.get("image_path")
                continue
        doc["text"] = current_text
        doc["page_end"] = doc.get("page", doc.get("page_number"))
        stitched_documents.append(doc)

    for doc in stitched_documents:
        source = doc.get("source", "unknown")
        document_id = re.sub(r"[^a-z0-9]+", "_", os.path.splitext(source)[0].lower()).strip("_") or "document"
        page = doc.get("page", doc.get("page_number", 1))
        raw_text = doc.get("text") or doc.get("content", "")
        img_path = doc.get("image_path")
        cleaned_text = clean_document_text(raw_text)
        first_line = next((line.strip() for line in cleaned_text.splitlines() if line.strip()), "")
        section_title = doc.get("section_title") or first_line[:100] or f"Page {page}"
        document_type = doc.get("document_type", "e-gp_manual")
        section_id = re.sub(r"[^a-z0-9]+", "_", section_title.lower()).strip("_")[:60] or f"page_{page}"
        procedure_terms = {
            "registration": "registration",
            "register": "registration",
            "document": "documents",
            "upload": "documents",
            "payment": "payment",
            "fee": "payment",
            "tender": "tendering",
            "bid": "tendering",
            "login": "authentication",
            "password": "authentication",
        }
        procedure_name = next(
            (name for term, name in procedure_terms.items() if term in f"{section_title} {cleaned_text[:500]}".lower()),
            "general",
        )
        procedure_id = f"{document_id}_{procedure_name}"

        text_pieces = split_text_with_overlap(cleaned_text, chunk_size, chunk_overlap)
        safe_section = re.sub(r"[^a-z0-9]+", "_", section_title.lower()).strip("_")[:50]
        for part_number, piece in enumerate(text_pieces, 1):
            chunk_id = f"{document_id}_{safe_section or 'page'}_page_{page}_part_{part_number:02d}"
            all_chunks.append({
                "chunk_id": chunk_id,
                "document_id": document_id,
                "section_id": section_id,
                "procedure_id": procedure_id,
                "part_number": part_number,
                "source": source,
                "page": page,
                "page_number": page,
                "page_end": doc.get("page_end", page),
                "section_title": section_title,
                "document_type": document_type,
                "text": piece,
                "content": piece,
                "image_path": img_path,
                "content_type": "multimodal" if img_path else "text"
            })

    # Link only adjacent chunks from the same document and procedure.
    for index, chunk in enumerate(all_chunks):
        previous = all_chunks[index - 1] if index > 0 else None
        following = all_chunks[index + 1] if index + 1 < len(all_chunks) else None
        chunk["previous_chunk_id"] = (
            previous["chunk_id"] if previous and previous["document_id"] == chunk["document_id"]
            and previous["procedure_id"] == chunk["procedure_id"] else None
        )
        chunk["next_chunk_id"] = (
            following["chunk_id"] if following and following["document_id"] == chunk["document_id"]
            and following["procedure_id"] == chunk["procedure_id"] else None
        )

    print(f"[text_chunker] Created {len(all_chunks)} chunks from {len(documents)} page(s).")
    return all_chunks

def save_chunks(chunks: List[Dict], output_path: str = "data/structured/metadata/pdf_manual.parquet") -> None:
    """Saves processed chunks to the canonical Parquet data layer."""
    from app.services.parquet_store import write_records
    write_records(chunks, output_path)
    print(f"[text_chunker] Saved {len(chunks)} chunks to '{output_path}'.")

def load_chunks(input_path: str = "data/structured/metadata/pdf_manual.parquet") -> List[Dict]:
    """Loads chunks exclusively from Parquet."""
    from app.services.parquet_store import read_records
    if not os.path.exists(input_path):
        raise FileNotFoundError(f"Parquet chunks file not found at: {input_path}")
    try:
        chunks = read_records(input_path)
    except Exception as exc:
        raise RuntimeError(
            f"Invalid Parquet chunks file at '{input_path}'. "
            "Run the current document ingestion pipeline successfully before building the FAISS index."
        ) from exc
    if not chunks:
        raise RuntimeError(
            f"Parquet chunks file '{input_path}' contains zero records. "
            "Run the current document ingestion pipeline with a valid source manual before building the FAISS index."
        )
    print(f"[text_chunker] Loaded {len(chunks)} chunks from '{input_path}'.")
    return chunks

if __name__ == "__main__":
    import sys
    sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "../..")))
    from app.services.document_loader import load_all_documents
    sample_docs = load_all_documents("data/structured")
    sample_chunks = chunk_documents(sample_docs, chunk_size=400, chunk_overlap=80)
    save_chunks(sample_chunks, "data/structured/metadata/pdf_manual.parquet")
    print(f"Sample chunk: {sample_chunks[0]}")
