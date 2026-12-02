# Embeddings & Retrieval Pipeline Documentation

This guide details the **multimodal, multi-channel embedding and indexing pipeline** for the Bangladesh e-GP (Electronic Government Procurement) Manual Assistant.

> Current implementation note: Parquet is the canonical metadata format. The active chat default is `top_k=5`; numeric strings such as `"5"` are normalized to integers at the API boundary.

---

## 1. Overview & Architecture

The e-GP assistant implements an enterprise-grade RAG pipeline that combines dense vector embeddings, sparse lexical retrieval, visual screenshot embeddings, and cross-encoder reranking:

| Component | Technology | Representation / Dimension | Role |
|---|---|---|---|
| **Dense Text Embeddings** | `BAAI/bge-m3` | 1024-dim dense vector (L2-normalized) | Semantic retrieval across 543 manual pages and supplemental Q&A |
| **Sparse Lexical Retrieval** | `rank-bm25` (BM25Okapi) | Inverted term index | Exact keyword, rule identifier (e.g., PPR Rule 127), and tender ID search |
| **Visual Embeddings** | `google/siglip-base-patch16-224` | 768-dim visual feature vector | Screenshot-to-manual page retrieval and visual UI matching |
| **Reranker** | `BAAI/bge-reranker-v2-m3` | Cross-encoder relevance score | Post-fusion precision reranking of top candidate passages |
| **Rank Fusion** | Reciuserl Rank Fusion (RRF) | Constant $k=60$ | Unbiased score combination across dense, sparse, and visual channels |
| **Metadata Store** | Apache Parquet (`pdf_manual.parquet`) | Structured chunk records | Readable lookup by chunk ID, page, source, and image metadata |

---

## 2. Directory & Versioning Layout

> The legacy versioned-directory examples below are historical. The current local chat pipeline uses the canonical `data/structured/` layout documented in Section 6. It does not require `active_version.json`, SQLite metadata, or the legacy `data/indexes/` directory.

Indexes are managed using **immutable versioned directories** with an atomic pointer (`active_version.json`). Production serving is never blocked or overwritten during indexing:

```text
data/indexes/
├── active_version.json              # Points to currently active version (e.g. {"active_version": "v001"})
└── v001/
    ├── pdf_text.faiss               # BGE-M3 dense FAISS IndexIDMap2(IndexFlatIP) (1,188 vectors)
    ├── bm25.pkl                     # Serialized BM25Okapi index
    ├── metadata.db                  # SQLite database storing all chunk records & image mappings
    └── manifest.json                # Cryptographic checksums, dimensions, model IDs, build timestamp
```

### Active Version Pointer (`active_version.json`)
```json
{
  "active_version": "v001",
  "activated_at": "2026-11-12T12:00:00.000000Z",
  "activated_by": "build_indexes.py"
}
```

---

## 3. Structure-Aware Chunk Image Extraction

Rather than capturing arbitrary whole-page screenshots, embedded portal screens, workflow charts, and diagrams are extracted directly from PDF raster objects and mapped to their exact owning chunks:

### Storage Location
- **Extracted Images**: `data/extracted_images/chunks/`
- **Central Registry**: `data/extracted_images/images_manifest.json`

### File Naming Convention
$$\text{chunk\_\{chunk\_id\}\_page\_\{page\}\_\{order\}\_\{sentence\_slug\}.png}$$

**Examples:**
- `chunk_19_page_6_0_screen_a1.jpg` &rarr; First-time login screen
- `chunk_101_page_35_0_screen_c16.jpg` &rarr; Workflow creation interface
- `chunk_145_page_54_0_screen_d1.png` &rarr; Tender preparation step guide
- `chunk_413_page_178_0_screen_d50.jpg` &rarr; Cancellation process link on tender dashboard

### Associated Metadata Fields
Each chunk in `chunks.json`, `metadata.json`, and `metadata.db` carries:
- `chunk_id`: Integer or string identifier (e.g., `145` or `pdf:145`).
- `page`: PDF page number (1–543).
- `image_path`: Relative disk path (`data/extracted_images/chunks/...`).
- `related_sentence`: Exact descriptive sentence from the manual referring to the screen.
- `screen_reference`: Identifier (e.g., `Screen - D1`, `Screen - D50`, `Screen - A6`).
- `content_type`: `"multimodal"` if a verified image is attached, else `"text"`.

---

## 4. Pipeline Execution Scripts

> Current commands: run `backend/scripts/ingest_manual.py` to create `data/structured/metadata/pdf_manual.parquet`, then run `backend/scripts/build_faiss_index.py` to create `data/structured/indexes/pdf_manual.faiss`. Use `backend/scripts/validate_chunks.py` to validate the Parquet records.

### 4.1 Rebuild Structured Images
Extracts all 1,096 raster images from `data/raw/egp_manual.pdf`, aligns them to the 1,188 chunks, and writes the image manifest:
```bash
python backend/scripts/rebuild_chunk_images.py
```

### 4.2 Build Versioned Indexes
Builds FAISS dense index, BM25 index, and SQLite metadata store into a new version directory:
```bash
python backend/scripts/build_indexes.py --version v001 --activate
```

### 4.3 Validate Index Integrity
Runs the 9-point validation suite (vector count, dimensionality, normalization, SQLite tables, manifest schema, and a test retrieval query):
```bash
python backend/scripts/validate_indexes.py --version v001
```

### 4.4 End-to-End Ingestion Pipeline
Executes the full 12-phase ingestion (parsing &rarr; page rendering &rarr; OCR &rarr; chunking &rarr; embeddings &rarr; index build &rarr; validation &rarr; atomic activation):
```bash
python backend/scripts/ingest_all.py --version v002 --activate
```

### 4.5 Evaluate Retrieval Quality
Runs retrieval benchmarking against statutory test queries:
```bash
# Evaluate legacy retrieval service
python backend/scripts/evaluate_retrieval.py

# Evaluate upgraded RAG service on a specific version
python backend/scripts/evaluate_retrieval.py --rag-version v001
```

---

## 5. Query Retrieval Flow

```mermaid
flowchart TD
    Q[User Query / Screenshot] --> QR[Query Router]
    QR -->|Dense Text| TR[Text Retriever: BGE-M3 FAISS]
    QR -->|Sparse Text| BM[BM25 Retriever: BM25Okapi]
    QR -->|Screenshot / Vision| VR[Visual Retriever: SigLIP FAISS]
    TR & BM & VR --> RRF[Reciuserl Rank Fusion k=60]
    RRF --> RK[Cross-Encoder Reranker: BGE-Reranker-v2-m3]
    RK --> CB[Context Builder: SQLite Metadata Lookup]
    CB -->|Grounded Context + Citations| LLM[LLM Service: Groq / Gemini / Offline]
```

1. **Routing**: Analyzes query intent (general, fee schedule, exact procedure, or vision).
2. **Multi-Channel Retrieval**: Queries dense FAISS index, BM25 inverted index, and SigLIP visual index in parallel.
3. **Reciuserl Rank Fusion (RRF)**: Merges candidates using rank position ($RRF\_score = \sum \frac{1}{60 + rank}$).
4. **Cross-Encoder Reranker**: Computes token-level joint relevance scores for top 15 candidates.
5. **Context Builder**: Pulls full passage text, section headers, statutory page numbers, and exact chunk image URLs from `metadata.db`.
6. **Answer Synthesis**: LLM generates a grounded, structured answer with verified citations and diagrams.

---

## 6. Current Project Embedding Flow

The active manual embedding path is:

```text
data/structured/source/new_manual.pdf
    → page extraction
    → text chunking
    → data/structured/metadata/pdf_manual.parquet
    → BAAI/bge-m3 embeddings
    → data/structured/indexes/pdf_manual.faiss
    → similarity and keyword retrieval
    → top 5 chunks
    → grounded LLM answer
```

### Ingestion and metadata

`backend/scripts/ingest_manual.py` loads the current PDF through `pdf_loader.py`, extracts its pages, and creates searchable chunks. The chunks are written as real Parquet records using `backend/app/services/parquet_store.py`.

The canonical metadata file is:

```text
data/structured/metadata/pdf_manual.parquet
```

Each record can contain the chunk ID, page number, source, text, image path, and content type. Parquet is the readable record layer; it is not the vector index.

### Embedding and FAISS indexing

`backend/scripts/build_faiss_index.py` loads the Parquet records and generates one BGE-M3 vector for each chunk. The vectors are saved to:

```text
data/structured/indexes/pdf_manual.faiss
```

FAISS returns similar vector IDs and scores. The application uses those IDs to recover the original text and citation metadata from Parquet.

The FAISS index and Parquet metadata must be built from the same chunk set. An index without its matching Parquet file cannot provide reliable text, page references, or citations.

### Runtime question retrieval

For each user question, the retrieval service embeds the question with the same BGE-M3 model, searches FAISS, applies keyword matching and ranking, and returns up to **5** relevant chunks by default. The LLM receives those retrieved passages as evidence and generates the final answer.

The API accepts both numeric and numeric-string Top-K values, such as `5` and `"5"`, and normalizes them to an integer before retrieval.

### Current pipeline diagram

```mermaid
flowchart LR
    PDF["data/structured/source/new_manual.pdf"] --> ING["ingest_manual.py"]
    ING --> PARQ["pdf_manual.parquet\ntext + page + chunk metadata"]
    PARQ --> EMB["BAAI/bge-m3\n1024-dimensional vectors"]
    EMB --> IDX["pdf_manual.faiss"]
    Q["User question"] --> QEMB["BAAI/bge-m3 query vector"]
    QEMB --> IDX
    IDX --> IDS["matching chunk IDs and scores"]
    IDS --> PARQ
    PARQ --> CTX["top 5 evidence chunks"]
    CTX --> LLM["grounded LLM answer"]
```

### Example

For the question `How do I register?`:

1. The question is converted into a BGE-M3 vector.
2. FAISS compares it with the vectors generated from the manual chunks.
3. The matching chunk IDs are used to read the original text and page metadata from Parquet.
4. Keyword ranking and reranking select up to five relevant chunks.
5. The LLM receives those chunks and produces a cited answer.

If the Parquet metadata and FAISS index were generated from different chunk sets, the IDs and citations can be incorrect. Always rebuild them together after changing the source manual.
