"""Build sequential and section relationships for the manual metadata."""
import argparse
import os
import re
import sys

BACKEND_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
ROOT = os.path.abspath(os.path.join(BACKEND_DIR, ".."))
sys.path.insert(0, BACKEND_DIR)

from app.services.parquet_store import read_records, write_records

DOMAIN_GROUPS = {
    "company_details": {"company", "legal", "status", "registration", "beneficial", "ownership", "profile", "address", "office", "license", "trade"},
    "woe": {"women", "woman", "owned", "enterprise", "shares", "shareholder", "proprietor", "partnership", "private", "limited"},
    "nid": {"nid", "national", "identity", "verification", "verify", "birth", "captcha", "personal", "mobile"},
    "payment": {"payment", "fee", "renewal", "registration", "card", "online", "bank", "gateway", "slip", "invoice"},
    "registration": {"registration", "tenderer", "consultant", "submit", "register", "account", "email", "password", "username", "documents", "approval", "rejection"},
    "tender_workflow": {"tender", "notice", "proposal", "workflow", "approval", "checker", "approver", "package", "procurement", "evaluation", "technical", "financial", "security", "guarantee", "debarment", "suspension", "blacklist", "audit", "contract", "invoice"},
}


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--metadata", default=os.path.join(ROOT, "data", "structured", "metadata", "pdf_manual.parquet"))
    parser.add_argument("--output", default=os.path.join(ROOT, "data", "structured", "metadata", "chunk_relationships.parquet"))
    args = parser.parse_args()
    records = read_records(args.metadata)
    def sort_key(record):
        chunk_id = str(record.get("chunk_id", ""))
        page = int(record.get("page_number", record.get("page", 0)) or 0)
        part = int(record.get("part_number", 0) or 0)
        return (str(record.get("document_id", "")), page, part, chunk_id)

    records = sorted(records, key=sort_key)
    links = []
    seen_links = set()

    def add_link(source, target, relationship_type, confidence):
        key = (source, target, relationship_type)
        if source != target and key not in seen_links:
            seen_links.add(key)
            links.append({"source_chunk_id": source, "target_chunk_id": target,
                          "relationship_type": relationship_type, "confidence": confidence})

    for index, record in enumerate(records):
        current = str(record.get("chunk_id"))
        if index:
            previous = str(records[index - 1].get("chunk_id"))
            add_link(current, previous, "previous", 1.0)
        if index + 1 < len(records):
            following = str(records[index + 1].get("chunk_id"))
            add_link(current, following, "next", 1.0)
        text = str(record.get("text", ""))
        match = re.search(r"(?:section|chapter)\s+(\d+(?:\.\d+)*)", text, re.IGNORECASE)
        if match:
            record["section_id"] = match.group(1)

    # Hierarchy: a section numbered N is the parent of N.x subsections.
    section_roots = {}
    for record in records:
        section = str(record.get("section_title", ""))
        match = re.match(r"\s*(\d+)(?:\.|\s|$)", section)
        if match and not re.search(r"\d+\.\d+", section):
            section_roots.setdefault(match.group(1), record)
    for record in records:
        section = str(record.get("section_title", ""))
        match = re.match(r"\s*(\d+)\.(\d+)", section)
        if match and match.group(1) in section_roots:
            add_link(str(section_roots[match.group(1)].get("chunk_id")), str(record.get("chunk_id")), "parent_child", 1.0)

    # Ensure the complete manual has a parent-child structure. Numbered
    # sections use their numbered section root above. Any remaining chunks are
    # attached to the first chunk of their document/procedure as the local
    # procedure parent, so unnumbered sections are not left orphaned.
    procedure_roots = {}
    for record in records:
        procedure_key = (str(record.get("document_id", "")), str(record.get("procedure_id", "")))
        procedure_roots.setdefault(procedure_key, record)

    numbered_child_ids = {
        target
        for source, target, relationship_type in seen_links
        if relationship_type == "parent_child"
    }
    for record in records:
        chunk_id = str(record.get("chunk_id"))
        procedure_key = (str(record.get("document_id", "")), str(record.get("procedure_id", "")))
        procedure_root = procedure_roots[procedure_key]
        root_id = str(procedure_root.get("chunk_id"))
        if chunk_id != root_id and chunk_id not in numbered_child_ids:
            add_link(root_id, chunk_id, "parent_child", 0.9)

    # Same procedure is a structural link; related_to requires two shared
    # domain terms so generic words do not connect unrelated chunks.
    for left_index, left in enumerate(records):
        left_text = str(left.get("text", "")).lower()
        for right in records[left_index + 1:]:
            if left.get("procedure_id") != right.get("procedure_id"):
                continue
            right_text = str(right.get("text", "")).lower()
            for terms in DOMAIN_GROUPS.values():
                overlap = sum(term in left_text and term in right_text for term in terms)
                if overlap >= 2:
                    add_link(str(left.get("chunk_id")), str(right.get("chunk_id")), "related_to", 0.75)
                    add_link(str(right.get("chunk_id")), str(left.get("chunk_id")), "related_to", 0.75)
                    break
    write_records(links, args.output)
    print(f"Wrote {len(links)} relationships to {args.output}")


if __name__ == "__main__":
    main()
