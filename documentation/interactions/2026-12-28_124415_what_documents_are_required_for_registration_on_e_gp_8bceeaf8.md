# user Interaction Report

## 1. Interaction Metadata

- Interaction ID: `8bceeaf8-2d01-4810-ab0b-bc8ec70afe22`
- Date and time: `2026-12-28T12:44:15.566140+06:00`
- Original user question: What documents are required for registration on e-GP?
- Effective question: What documents are required for registration on e-GP?
- Attached image: No
- LLM model name: `NeMo Guardrails → openai/gpt-oss-120b`
- Embedding model name: `baai/bge-m3`
- Embedding provider: `openrouter_api`
- Retrieval method: `FAISS dense retrieval + keyword retrieval; supplemental Q&A disabled`
- Configured Top-K value: `5`
- Total retrieved chunks: `8`
- Total context characters: `8028`
- Processing status: `Successfully processed`

## 2. User Question

What documents are required for registration on e-GP?

## 3. Generated Answer

**Answer** – The documents you must upload vary by the type of user you are registering (national tenderer, international tenderer, government‑owned enterprise, individual consultant, or media). Below is the official list for each category.

---

## 1. Tenderer / Consulting Firm – National

- Company Incorporation Certificate **or** Registration Document (for companies)
- Trade License
- Valid Tax Identification Number (TIN) Certificate
- Value Added Tax (VAT) Certificate
- Authorization letter from the owner for the firm’s admin
- National ID or **first two pages of passport** of the authorized admin
- e‑GP registration‑fee payment slip
- One passport‑size photograph of the authorized admin

---

## 2. Tenderer / Consulting Firm – International

- Company Incorporation Certificate **or** Registration Document (for companies)
- Trade License (if applicable)
- Valid Tax Identification Number (TIN) Certificate (if applicable)
- VAT or Goods & Services Tax (GST) Registration Certificate
- Authorization letter from the owner for the firm’s admin
- National ID or **first two pages of passport** of the authorized admin
- e‑GP registration‑fee payment slip
- One passport‑size photograph of the authorized admin

---

## 3. Government‑Owned Enterprise – National

- Government Order proving statutory status
- Financial Autonomy Certificate from the Finance Division (FD)
- National ID or **first two pages of passport** of the authorized admin
- One passport‑size photograph of the authorized admin
- Letter of authorization for the authorized admin
- e‑GP registration‑fee payment slip

---

## 4. Individual Consultant – National

- National ID **or** first two pages of passport
- One passport‑size photograph

---

## 5. Individual Consultant – International

*(Same as national, but passport is required)*

- National ID **or** first two pages of passport
- One passport‑size photograph

---

## 6. Media User – National / International

- Identity Card issued by a media company
- National ID **or** first two pages of passport
- One passport‑size photograph

---

### How to Use This List

1. Identify the registration category that matches your role.
2. Gather **scanned copies** of each required document listed for that category.
3. Upload the documents during the e‑GP registration process as instructed on the portal.

**Source:** e‑GP New User Registration Manual, Pages 3‑4 (document requirements for each user type).

## 4. Retrieval Information

### Retrieved Chunk 1
- Chunk ID: `new_manual_individual_consultant_international_page_4_part_01`
- Document name: `new_manual.pdf`
- Source type: `manual`
- Page number: `4`
- Screenshot/image: `data/structured/images\page_4.jpg`
- Relevance score: `0.89`
- Retrieved excerpt:

Individual Consultant (International) National ID or Passport (First 2 pages of Passport). One Passport size photograph. Media (National) Identity Card Issued by a Media Company National ID or Passport (First 2 pages of passport) One Passport size ph...

- Source metadata:

```json
{
  "source": "new_manual.pdf",
  "source_type": "manual",
  "page": 4,
  "chunk_id": "new_manual_individual_consultant_international_page_4_part_01",
  "score": 0.89,
  "snippet": "Individual Consultant (International) National ID or Passport (First 2 pages of Passport). One Passport size photograph. Media (National) Identity Card Issued by a Media Company National ID or Passport (First 2 pages of passport) One Passport size ph...",
  "image_path": "data/structured/images\\page_4.jpg",
  "related_sentence": null
}
```

### Retrieved Chunk 2
- Chunk ID: `new_manual_flow_of_the_registration_process_page_3_part_01`
- Document name: `new_manual.pdf`
- Source type: `manual`
- Page number: `3`
- Screenshot/image: `data/structured/images\page_3.jpg`
- Relevance score: `0.89`
- Retrieved excerpt:

Flow of the Registration Process The documents are required to be uploaded during the registration based on the types of Users: Tenderer / Consulting Firms (National) Company Incorporation Certificate (in case of Company) OR Registration Document. Tr...

- Source metadata:

```json
{
  "source": "new_manual.pdf",
  "source_type": "manual",
  "page": 3,
  "chunk_id": "new_manual_flow_of_the_registration_process_page_3_part_01",
  "score": 0.89,
  "snippet": "Flow of the Registration Process The documents are required to be uploaded during the registration based on the types of Users: Tenderer / Consulting Firms (National) Company Incorporation Certificate (in case of Company) OR Registration Document. Tr...",
  "image_path": "data/structured/images\\page_3.jpg",
  "related_sentence": null
}
```

### Retrieved Chunk 3
- Chunk ID: `new_manual_important_notes_for_tenderers_registration_on_e_gp_page_2_part_01`
- Document name: `new_manual.pdf`
- Source type: `manual`
- Page number: `2`
- Screenshot/image: `data/structured/images\page_2.jpg`
- Relevance score: `0.89`
- Retrieved excerpt:

Important Notes for Tenderers Registration on e-GP Portal Tenderers, Consultants, other potential users of the e-GP system are requested to please note the following points before applying for the New User Registration on to the e-GP Portal. Ensure t...

- Source metadata:

```json
{
  "source": "new_manual.pdf",
  "source_type": "manual",
  "page": 2,
  "chunk_id": "new_manual_important_notes_for_tenderers_registration_on_e_gp_page_2_part_01",
  "score": 0.89,
  "snippet": "Important Notes for Tenderers Registration on e-GP Portal Tenderers, Consultants, other potential users of the e-GP system are requested to please note the following points before applying for the New User Registration on to the e-GP Portal. Ensure t...",
  "image_path": "data/structured/images\\page_2.jpg",
  "related_sentence": null
}
```

### Retrieved Chunk 4
- Chunk ID: `new_manual_screen_24_2_page_26_part_01`
- Document name: `new_manual.pdf`
- Source type: `manual`
- Page number: `26`
- Screenshot/image: `data/structured/images\page_26.jpg`
- Relevance score: `0.67`
- Retrieved excerpt:

Screen 24.2 13. The moment all the necessary documents are uploaded on e-GP portal, below mentioned screen will be displayed to tenderer, which is having Important Note along with Click here to proceed for final profile submission button. (As shown i...

- Source metadata:

```json
{
  "source": "new_manual.pdf",
  "source_type": "manual",
  "page": 26,
  "chunk_id": "new_manual_screen_24_2_page_26_part_01",
  "score": 0.67,
  "snippet": "Screen 24.2 13. The moment all the necessary documents are uploaded on e-GP portal, below mentioned screen will be displayed to tenderer, which is having Important Note along with Click here to proceed for final profile submission button. (As shown i...",
  "image_path": "data/structured/images\\page_26.jpg",
  "related_sentence": null
}
```

### Retrieved Chunk 5
- Chunk ID: `new_manual_this_page_allows_tenderers_consultants_etc_to_regi_page_5_part_01`
- Document name: `new_manual.pdf`
- Source type: `manual`
- Page number: `5`
- Screenshot/image: `data/structured/images\page_5.jpg`
- Relevance score: `0.56`
- Retrieved excerpt:

**This Page allows Tenderers / Consultants etc. to register on to the e-GP System. Before you start registration process, kindly note the following IMPORTANT points: Please ensure that you have a valid e-mail ID registered in your name, which is only...

- Source metadata:

```json
{
  "source": "new_manual.pdf",
  "source_type": "manual",
  "page": 5,
  "chunk_id": "new_manual_this_page_allows_tenderers_consultants_etc_to_regi_page_5_part_01",
  "score": 0.56,
  "snippet": "**This Page allows Tenderers / Consultants etc. to register on to the e-GP System. Before you start registration process, kindly note the following IMPORTANT points: Please ensure that you have a valid e-mail ID registered in your name, which is only...",
  "image_path": "data/structured/images\\page_5.jpg",
  "related_sentence": null
}
```

### Retrieved Chunk 6
- Chunk ID: `new_manual_manual_for_page_1_part_01`
- Document name: `new_manual.pdf`
- Source type: `manual`
- Page number: `1`
- Screenshot/image: `data/structured/images\page_1.jpg`
- Relevance score: `0.56`
- Retrieved excerpt:

Manual for Tenderers, Consultants, Government Owned Enterprise, Media On Registration Process For the e-GP System (https://eprocure.gov.bd) Bangladesh Public Procurement Authority (BPPA) IMED, Ministry of Planning Government of the People's Republic ...

- Source metadata:

```json
{
  "source": "new_manual.pdf",
  "source_type": "manual",
  "page": 1,
  "chunk_id": "new_manual_manual_for_page_1_part_01",
  "score": 0.56,
  "snippet": "Manual for Tenderers, Consultants, Government Owned Enterprise, Media On Registration Process For the e-GP System (https://eprocure.gov.bd) Bangladesh Public Procurement Authority (BPPA) IMED, Ministry of Planning Government of the People's Republic ...",
  "image_path": "data/structured/images\\page_1.jpg",
  "related_sentence": null
}
```

### Retrieved Chunk 7
- Chunk ID: `new_manual_5_after_submission_an_automatic_e_mail_will_be_sen_page_8_part_01`
- Document name: `new_manual.pdf`
- Source type: `manual`
- Page number: `8`
- Screenshot/image: `data/structured/images\page_8.jpg`
- Relevance score: `0.44`
- Retrieved excerpt:

5. After submission an automatic e-mail will be sent to the e-mail ID using which the tenderer has registered. This e-mail would contain the Verification Code & the link to the e-mail verification page. 6. Please check your e-mail account, where you ...

- Source metadata:

```json
{
  "source": "new_manual.pdf",
  "source_type": "manual",
  "page": 8,
  "chunk_id": "new_manual_5_after_submission_an_automatic_e_mail_will_be_sen_page_8_part_01",
  "score": 0.44,
  "snippet": "5. After submission an automatic e-mail will be sent to the e-mail ID using which the tenderer has registered. This e-mail would contain the Verification Code & the link to the e-mail verification page. 6. Please check your e-mail account, where you ...",
  "image_path": "data/structured/images\\page_8.jpg",
  "related_sentence": null
}
```

### Retrieved Chunk 8
- Chunk ID: `new_manual_screen_23_2_part_a_page_24_part_01`
- Document name: `new_manual.pdf`
- Source type: `manual`
- Page number: `24`
- Screenshot/image: `data/structured/images\page_24.jpg`
- Relevance score: `0.33`
- Retrieved excerpt:

Screen 23.2 (Part - A) Screen 23.2 (Part - B) Once all the details are entered, click on Save button to save the information. If any of the mandatory fields are missing, the system will point out the same. 12. Supporting Documents This page allows th...

- Source metadata:

```json
{
  "source": "new_manual.pdf",
  "source_type": "manual",
  "page": 24,
  "chunk_id": "new_manual_screen_23_2_part_a_page_24_part_01",
  "score": 0.33,
  "snippet": "Screen 23.2 (Part - A) Screen 23.2 (Part - B) Once all the details are entered, click on Save button to save the information. If any of the mandatory fields are missing, the system will point out the same. 12. Supporting Documents This page allows th...",
  "image_path": "data/structured/images\\page_24.jpg",
  "related_sentence": null
}
```

## 5. Source References

- Retrieved source: `new_manual.pdf`, page `4`, chunk `new_manual_individual_consultant_international_page_4_part_01`, image `data/structured/images\page_4.jpg`.
- Retrieved source: `new_manual.pdf`, page `3`, chunk `new_manual_flow_of_the_registration_process_page_3_part_01`, image `data/structured/images\page_3.jpg`.
- Retrieved source: `new_manual.pdf`, page `2`, chunk `new_manual_important_notes_for_tenderers_registration_on_e_gp_page_2_part_01`, image `data/structured/images\page_2.jpg`.
- Retrieved source: `new_manual.pdf`, page `26`, chunk `new_manual_screen_24_2_page_26_part_01`, image `data/structured/images\page_26.jpg`.
- Retrieved source: `new_manual.pdf`, page `5`, chunk `new_manual_this_page_allows_tenderers_consultants_etc_to_regi_page_5_part_01`, image `data/structured/images\page_5.jpg`.
- Retrieved source: `new_manual.pdf`, page `1`, chunk `new_manual_manual_for_page_1_part_01`, image `data/structured/images\page_1.jpg`.
- Retrieved source: `new_manual.pdf`, page `8`, chunk `new_manual_5_after_submission_an_automatic_e_mail_will_be_sen_page_8_part_01`, image `data/structured/images\page_8.jpg`.
- Retrieved source: `new_manual.pdf`, page `24`, chunk `new_manual_screen_23_2_part_a_page_24_part_01`, image `data/structured/images\page_24.jpg`.

All listed references are retrieved sources. Sources actually used by the answer are identified in the analysis below; no source was inferred or fabricated.

## 6. Answer Generation Analysis

- Relevant evidence: The retrieved chunks listed above were supplied to the answer generator.
- Evidence selection: Relevance was determined by the retrieval service's dense and keyword ranking.
- Information used: The final answer was generated from the supplied new-manual context.
- Multiple chunks combined: Yes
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
- Retrieval completion: Completed; 8 source(s) retrieved
- LLM generation status: Completed using NeMo Guardrails → openai/gpt-oss-120b
- Citation formatting status: Completed; 8 citation(s) formatted
- Total processing time: `5.37 seconds`
- Errors or warnings: `Not Available`
