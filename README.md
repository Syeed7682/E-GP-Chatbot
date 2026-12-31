# e-GP Assistant (user)
### Enterprise Multimodal AI Assistant for Bangladesh e-GP (Procuring Entities & Tenderers / Contractors)

An AI-powered document intelligence and procedural assistant that helps users understand and navigate the **Bangladesh Electronic Government Procurement (e-GP)** ecosystem under the Public Procurement Act (PPA 2006) and Public Procurement Rules (PPR 2008).

The platform serves both **Procuring Entities (PEs)** and **Tenderers / Contractors / Vendors**, providing contextual answers, statutory references, and visual diagram/portal screenshot alignments.

> **Official Authority Notice:** This assistant provides automated guidance grounded in the official Bangladesh e-GP User Manuals and BPPA / CPTU documentation. For legal disputes or formal decisions, consult the official portal at [eprocure.gov.bd](https://www.eprocure.gov.bd) or contact the **e-GP Helpdesk at 16575**.

---

## Key Features

- **Dual-Audience Scope:** Serves both Procuring Entities (APP planning, tender creation, opening, evaluation, NOA, contract signing) and Tenderers/Contractors (registration, e-Payment, e-BG mapping, tender purchasing, online bid preparation, joint venture setups).
- **Multi-Channel RAG Pipeline:** Combines dense semantic search (BGE-M3 1024-dim), sparse lexical ranking (BM25Okapi), visual screenshot matching (SigLIP 768-dim), and cross-encoder precision reranking (BGE-Reranker-v2-m3).
- **Interactive Action Pills on Every Response:**
  - 🖼️ **`View Scenario — Screen / Page`**: Expandable modal/card rendering the exact manual diagram or portal screenshot mapped to the procedural step, with multi-page carousel navigation.
  - 📖 **`Source Reference`**: Expandable citation block linking to official manual page numbers (e.g., `p. 199, p. 415`) and supplemental Q&A records.
  - 📞 **`Contact Helpdesk`**: Instant access to official BPPA / CPTU Helpdesk contact channels (Hotline `16575`, support numbers, and official emails).
- **Automated Helpdesk Escalation:** If a user query falls outside the official manual records, the system politely clarifies the limitation and renders the complete Helpdesk contact block directly.
- **Multimodal Screenshot Diagnostics:** Upload portal screenshots to diagnose error codes, BOQ discrepancies, and verification screens via OCR and vision models.
- **CSV Data Source Integration:** Utilizes structured CSV extractions (`csv_files/`) alongside original manuals and 1,000 official Q&A records.
- **Offline Resilience:** Local vector engine and IndexedDB cache allow client-side assistance when offline.

---

## Technology Stack

| Layer | Technologies |
|---|---|
| **Frontend** | React 19, TypeScript, Vite, Tailwind CSS, Lucide Icons |
| **Backend** | Python 3.12, FastAPI, Uvicorn, PyMuPDF |
| **Vector & Retrieval** | FAISS `IndexIDMap2(IndexFlatIP)`, `rank-bm25`, Reciuserl Rank Fusion ($k=60$) |
| **Embeddings & Reranking** | `BAAI/bge-m3` (1024-dim), `google/siglip-base-patch16-224` (768-dim), `BAAI/bge-reranker-v2-m3` |
| **Inference Models** | Groq `openai/gpt-oss-20b` (text), Groq `qwen/qwen3.8-27b` (multimodal/vision), Google Gemini Flash (fallback) |
| **Data Layer** | Parquet (canonical records) |
| **Local / Browser Storage** | IndexedDB |
| **Deployment** | Netlify (Frontend), Render / Linux VM (Backend) |

---

## Knowledge Base Sources

1. **Current Official Manual**:
   - `csv_files/egp New Manual.csv` (27 page-level records for the current registration manual).
2. **Structured Retrieval Assets**:
   - `data/structured/indexes/pdf_manual.faiss`: Active FAISS vector index.
   - `data/structured/metadata/pdf_manual.parquet`: Canonical cleaned page metadata.
   - `data/structured/indexes/registration_csv.faiss`: CSV embedding index.
   - `data/structured/images/`: Extracted manual images.
3. **Archived manuals and supplemental Q&A are not active retrieval sources for `/api/chat`; the active source is the structured manual index.**

Parquet files are the canonical record layer for chunks, Q&A records, and
citations. FAISS and BM25 files are derived indexes keyed by `chunk_id` or
`vector_id`; images remain separate files referenced by metadata.


---

## Project Structure

```text
.
├── backend/
│   ├── app/
│   │   ├── api/                 # Chat, health, manual, sync endpoints
│   │   ├── core/                # Configuration, security, database
│   │   ├── prompts/             # Dual-audience system prompts (system_prompt.txt)
│   │   ├── schemas/             # Pydantic request/response schemas
│   │   ├── services/            # Retrieval, embeddings, vision, citations, LLM
│   │   └── main.py              # FastAPI application entry point
│   ├── scripts/                 # Ingestion & index-building scripts (ingest_all.py, etc.)
│   ├── tests/                   # Automated pytest suite (62 passing tests)
│   └── requirements.txt
│
├── csv_files/                   # Structured CSV data sources
│   ├── egp_contractor_evaluation_dataset.csv
│   ├── egp_manual_extracted.csv
│   └── egp_registration_manual_extracted.csv
│
├── data/
   structured/
       indexes/              # FAISS indexes and embedding artifacts
       metadata/             # Parquet canonical metadata
       images/               # Extracted manual images
│
├── documents/                   # Architecture, API specs, deployment guides
│   ├── INDEX.md                 # Documentation index
│   ├── PROJECT_ARCHITECTURE.md  # Detailed architecture & component flows
│   ├── API_DOCUMENTATION.md     # OpenAPI route documentation
│   ├── DEPLOYMENT_GUIDE.md      # Deployment instructions (Local, Render, Netlify)
│   ├── EMBEDDINGS.md            # Multi-channel embedding & indexing guide
│   └── PROJECT_PLAN.md          # Completed development phases (1–8)
│
├── frontend/
│   ├── src/
│   │   ├── components/          # GovtChatArea, HelpdeskContactCard, Header, Sidebar
│   │   ├── services/            # API client and streaming handlers
│   │   ├── types/               # TypeScript interfaces
│   │   └── App.tsx              # Main application shell
│   ├── package.json
│   └── vite.config.ts
│
│
├── .env.example                 # Environment configuration template
├── netlify.toml                 # Netlify SPA routing rules
├── requirements.txt             # Root requirements pointer
└── run.bat                      # One-click Windows development launcher
```

---

## Quick Start

### 1. Prerequisites
- **Python**: 3.10+ (tested on 3.12.10)
- **Node.js**: 20+ (tested on Node 22)

### 2. Environment Configuration
Copy `.env.example` to `.env` in the repository root and configure your inference keys:
```bash
GROQ_API_KEY=your_groq_api_key_here
GEMINI_API_KEY=your_gemini_api_key_here  # Optional fallback
NEMO_GUARDRAILS_ENABLED=true
```

### 3. Build the Structured Manual Index
The current registration manual is extracted from `data/structured/source/new_manual.pdf` and stored as canonical Parquet metadata. Local `BAAI/bge-m3` embeddings are used for the manual FAISS index.

Run the complete Windows build sequence from the repository root:

```powershell
$env:HF_HUB_OFFLINE="1"
& ".venv\Scripts\python.exe" backend\scripts\ingest_documents.py
& ".venv\Scripts\python.exe" backend\scripts\build_chunk_relationships.py
& ".venv\Scripts\python.exe" backend\scripts\build_faiss_index.py --chunks data\structured\metadata\pdf_manual.parquet
& ".venv\Scripts\python.exe" backend\scripts\validate_indexes.py
```

The pipeline creates or refreshes:

- `data/structured/metadata/pdf_manual.parquet`
- `data/structured/metadata/chunk_relationships.parquet`
- `data/structured/indexes/pdf_manual.faiss`

Do not merge chunks only because they are semantically coupled. Neighbor and parent-child relationships are intentionally retained to preserve context during retrieval.

**Bash:**
```bash
cd "/e/E-gp Project manual"
source .venv/Scripts/activate
python backend/scripts/build_csv_embeddings.py --offline
python backend/scripts/build_faiss_index.py --chunks data/structured/metadata/pdf_manual.parquet
```

**PowerShell:**
```powershell
& ".venv\Scripts\python.exe" backend\scripts\build_csv_embeddings.py --offline
& ".venv\Scripts\python.exe" backend\scripts\build_faiss_index.py --chunks data\structured\metadata\pdf_manual.parquet
```

Generated files are saved under `data/structured/indexes/` and `data/structured/metadata/`.

### 4. Inspect Chunk Boundaries and Relationships

The read-only boundary diagnostic checks sentence, phrase, semantic, numbered-list, table, topic, and relationship continuity. It writes a CSV report to `diagnostic_reports/chunk_boundary_diagnostics.csv` and does not modify source data.

```powershell
& ".venv\Scripts\python.exe" inspect_chunk_boundaries.py
```

For a faster structural inspection without semantic model comparisons:

```powershell
& ".venv\Scripts\python.exe" inspect_chunk_boundaries.py --no-semantic
```

Change the semantic review threshold when needed:

```powershell
& ".venv\Scripts\python.exe" inspect_chunk_boundaries.py --similarity-threshold 0.50
```

The threshold reports semantic coupling; it does not merge chunks. Keep chunks separate unless manual review confirms that a boundary breaks meaningful information.

Execute the single Windows launcher at the repository root:
```powershell
.\run.bat
```
Or start manually:

**Terminal 1 — Backend:**
```powershell
cd backend
python -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```

**Terminal 2 — Frontend:**
```powershell
cd frontend
npm run dev
```

Visit `http://localhost:3000` to interact with the assistant.

### Chat defaults

- The chat API retrieves **5** manual chunks by default (`top_k=5`).
- `top_k` accepts either a JSON number (`5`) or numeric string (`"5"`).
- The canonical metadata file is `data/structured/metadata/pdf_manual.parquet`; legacy `.json` metadata paths are normalized to Parquet.
- Use the root `run.bat`; backend and frontend duplicate launchers are not maintained.

---

## Testing & Quality Assurance

Run the automated backend test suite:
```powershell
python -m pytest backend/tests -q
```
*Current test result: **62 passed**.*

Verify frontend compilation:
```powershell
npm run build --prefix frontend
```
*Current build result: **0 TypeScript / Vite compilation errors**.*

---

## Official Helpdesk Escalation Contacts

- 📞 **e-GP Helpdesk Hotline:** `16575` *(from any mobile network in Bangladesh)*
- ☎️ **Telephone Support:** `+880 9609112233` / `+880 1762625528–31`
- ✉️ **Email Support:** `helpdesk@eprocure.gov.bd` / `e-gphelpdesk@cptu.gov.bd`
- 🌐 **Official Portal:** [eprocure.gov.bd](https://www.eprocure.gov.bd)
- 🏢 **Authority:** Bangladesh Public Procurement Authority (BPPA) / CPTU, IMED, Ministry of Planning
