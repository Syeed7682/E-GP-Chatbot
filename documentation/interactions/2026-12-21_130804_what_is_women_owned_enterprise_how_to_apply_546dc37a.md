# user Interaction Report

## 1. Interaction Metadata

- Interaction ID: `546dc37a-1841-4dee-b004-914b1fac3a14`
- Date and time: `2026-12-21T13:08:04.690424+06:00`
- Original user question: what is Women Owned Enterprise? how to apply?
- Effective question: what is Women Owned Enterprise? how to apply?
- Attached image: No
- LLM model name: `Offline grounded synthesis`
- Embedding model name: `BAAI/bge-m3`
- Embedding provider: `local`
- Retrieval method: `FAISS dense retrieval + keyword retrieval; supplemental Q&A disabled`
- Configured Top-K value: `5`
- Total retrieved chunks: `1`
- Total context characters: `1365`
- Processing status: `Successfully processed`

## 2. User Question

what is Women Owned Enterprise? how to apply?

## 3. Generated Answer

### Answer

Women Owned Enterprise Tenderer will select Women Owned Enterprise as Yes/No based on the following criteria. Women owned enterprise option will be not applicable for Public Limited and Government Undertaking companies. For Proprietorship as company legal status, women owned enterprise will be yes if trade license is issued to a woman.

## 4. Retrieval Information

### Retrieved Chunk 1
- Chunk ID: `new_manual_8_4_10_upon_successful_verification_of_your_nation_page_14_part_01`
- Document name: `new_manual.pdf`
- Source type: `manual`
- Page number: `14`
- Screenshot/image: `data/structured/images\page_14.jpg`
- Relevance score: `0.75`
- Retrieved excerpt:

8.4.10 Upon successful verification of your National ID through the National ID server, the system will display a status indicator NID Verified next to the National ID field. Screen 7.8 8.4.11 If you change your mind and want to change the NID, simpl...

- Source metadata:

```json
{
  "source": "new_manual.pdf",
  "source_type": "manual",
  "page": 14,
  "chunk_id": "new_manual_8_4_10_upon_successful_verification_of_your_nation_page_14_part_01",
  "score": 0.75,
  "snippet": "8.4.10 Upon successful verification of your National ID through the National ID server, the system will display a status indicator NID Verified next to the National ID field. Screen 7.8 8.4.11 If you change your mind and want to change the NID, simpl...",
  "image_path": "data/structured/images\\page_14.jpg",
  "related_sentence": null
}
```

## 5. Source References

- Retrieved source: `new_manual.pdf`, page `14`, chunk `new_manual_8_4_10_upon_successful_verification_of_your_nation_page_14_part_01`, image `data/structured/images\page_14.jpg`.

All listed references are retrieved sources. Sources actually used by the answer are identified in the analysis below; no source was inferred or fabricated.

## 6. Answer Generation Analysis

- Relevant evidence: The retrieved chunks listed above were supplied to the answer generator.
- Evidence selection: Relevance was determined by the retrieval service's dense and keyword ranking.
- Information used: The final answer was generated from the supplied new-manual context.
- Multiple chunks combined: No
- Excluded information: Any retrieved information not reflected in the final answer was excluded to match the user's question scope.
- General knowledge used: Not Available; the answer-generation pipeline was instructed to use the new manual context.
- Limitations: Not Available beyond the retrieved context and source excerpts recorded above.

## 7. Retrieval & Answer Quality Assessment

- Retrieval relevance: High
- Source coverage: Complete
- Answer grounding: `Fully grounded` if raw_sources else `Not Available`
- Citation accuracy: `Verified` if raw_sources else `Unverified`
- Potential retrieval issues: `None recorded`.
- Potential answer-generation issues: `None recorded`.

## 8. Processing Logs

- Request validation: Completed successfully.
- OCR status: Skipped; no image attached
- Follow-up handling: No follow-up rewrite needed
- Retrieval completion: Completed; 1 source(s) retrieved
- LLM generation status: Completed using Offline grounded synthesis
- Citation formatting status: Completed; 1 citation(s) formatted
- Total processing time: `132.75 seconds`
- Errors or warnings: `Not Available`
