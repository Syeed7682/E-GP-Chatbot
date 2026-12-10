# BGE-M3 Pipeline Verification

## Scope

The complete pipeline was checked without deleting or replacing the production FAISS index. A separate verification index was generated from the existing Parquet data.

## Results

| Step | Verification result |
|---|---|
| 1. Download/load BGE-M3 | **Pass.** Local `BAAI/bge-m3` loaded through `sentence-transformers`. |
| 2. Verify local model | **Pass.** The model generated a 1024-dimensional vector with norm `1.0`. |
| 3. Generate document embeddings | **Pass.** Embeddings were generated from the existing structured Parquet records. |
| 4. Rebuild FAISS | **Pass.** A separate verification index was written to `data/verification_bge_m3/pdf_manual_bge_m3.faiss`. |
| 5. Verify Parquet-to-FAISS mapping | **Pass.** FAISS contained 197 vectors and the verification Parquet contained 197 metadata records. Search results included matching chunk IDs and page numbers. |
| 6. Generate query embeddings | **Pass.** The query vector had 1024 dimensions and norm `1.0`. |
| 7. Semantic retrieval | **Pass.** The query “What is the tender fee?” returned relevant fee pages, including page 18. |
| 8. BM25/keyword integration | **Pass with project terminology.** The hybrid retrieval service combined dense retrieval with its domain-aware keyword ranker and returned five grounded sources. The implementation uses `_keyword_rank`; no separate `rank_bm25` package was observed in this path. |
| 9. FastAPI endpoint | **Pass.** The existing chat health test passed: `1 passed`. |
| 10. NeMo Guardrails | **Pass.** `NemoRuntime` loaded with `enabled=True` and a non-null NeMo rails object. |
| 11. Ground-truth/application checks | **Mostly pass.** Focused retrieval/offline/chat checks produced `5 passed, 1 failed`. The failure was a stale test expectation for an exact prompt phrase, not a BGE-M3, FAISS, or retrieval failure. |

## Files produced

- Verification FAISS index: `data/verification_bge_m3/pdf_manual_bge_m3.faiss`
- Verification metadata: `data/verification_bge_m3/pdf_manual_bge_m3.parquet`

These files are separate from the production files under `data/structured/`.

## Retrieval observation

For “What is the tender fee?” the dense search returned a fee-related result from page 18 with score `0.5918`. Hybrid retrieval returned five sources; the highest-ranked result was a manual registration-process page with normalized hybrid score `0.91`. This shows that both semantic and domain-keyword retrieval are active.

## Test issue requiring follow-up

The failing test is `test_model_prompt_enforces_manual_grounding_and_structured_answer_format` in `backend/tests/test_chat.py`. It expects the exact text “answer using only the supplied official manual passages”, while the current system prompt uses different wording. The test should be aligned with the current prompt or the prompt should be updated deliberately; this was not changed during verification.

## Conclusion

The local BGE-M3 embedding, document indexing, Parquet mapping, query embedding, semantic retrieval, hybrid keyword retrieval, FastAPI health route, and NeMo initialization are operational. Production data and indexes were preserved. Before switching production retrieval to this newly built index, run the final answer-quality questions after resolving the prompt-test mismatch and then promote the verification artifacts through the normal deployment process.
