# user Interaction Report

## 1. Interaction Metadata

- Interaction ID: `2e76cb5d-495d-4c81-a870-e522ebb686be`
- Date and time: `2026-12-28T12:24:32.374358+06:00`
- Original user question: what is Women Owned Enterprise? how to apply?
- Effective question: what is Women Owned Enterprise? how to apply?
- Attached image: No
- LLM model name: `NeMo Guardrails → openai/gpt-oss-120b`
- Embedding model name: `baai/bge-m3`
- Embedding provider: `openrouter_api`
- Retrieval method: `FAISS dense retrieval + keyword retrieval; supplemental Q&A disabled`
- Configured Top-K value: `5`
- Total retrieved chunks: `8`
- Total context characters: `10169`
- Processing status: `Successfully processed`

## 2. User Question

what is Women Owned Enterprise? how to apply?

## 3. Generated Answer

**Answer** – A *Women Owned Enterprise* (WOE) is a company that meets the gender‑ownership criteria defined by e‑GP and is indicated as **Yes** or **No** during registration. ### 1. Eligibility / Definition

| Company Legal Status | When WOE = **Yes** | When WOE = **No / Not applicable** |
|----------------------|--------------------|-----------------------------------|
| **Public Limited Company** | Not applicable (field disabled) | – |
| **Government Undertaking** | Not applicable (field disabled) | – |
| **Proprietorship** | Trade licence is issued to a woman | Trade licence issued to a man |
| **Partnership** | Women (one or more partners) hold **> 50 %** of the total shares | Women hold ≤ 50 % |
| **Private Limited Company** | Women (one or more shareholders) hold **> 50 %** of the total shares | Women hold ≤ 50 % |

### 2. How to apply (during registration)

1. **Reach the “Company Details” page** after completing the basic personal information. 2. Locate the **“Women Owned Enterprise”** Yes/No selector. 3. **Determine eligibility** using the table above for your company’s legal status. 4. **Select “Yes”** if your company satisfies the corresponding condition; otherwise select **“No”** (or the field will be disabled for Public Limited and Government Undertaking). 5. **Save/continue** to the next registration step; the system records the selection. > **Source:** e‑GP New User Registration Manual – Section 8.5 *Women Owned Enterprise*, Page 14.

## 4. Retrieval Information

### Retrieved Chunk 1
- Chunk ID: `new_manual_8_4_10_upon_successful_verification_of_your_nation_page_14_part_01`
- Document name: `new_manual.pdf`
- Source type: `manual`
- Page number: `14`
- Screenshot/image: `data/structured/images\page_14.jpg`
- Relevance score: `0.62`
- Retrieved excerpt:

8.4.10 Upon successful verification of your National ID through the National ID server, the system will display a status indicator NID Verified next to the National ID field. Screen 7.8 8.4.11 If you change your mind and want to change the NID, simpl...

- Source metadata:

```json
{
  "source": "new_manual.pdf",
  "source_type": "manual",
  "page": 14,
  "chunk_id": "new_manual_8_4_10_upon_successful_verification_of_your_nation_page_14_part_01",
  "score": 0.62,
  "snippet": "8.4.10 Upon successful verification of your National ID through the National ID server, the system will display a status indicator NID Verified next to the National ID field. Screen 7.8 8.4.11 If you change your mind and want to change the NID, simpl...",
  "image_path": "data/structured/images\\page_14.jpg",
  "related_sentence": null
}
```

### Retrieved Chunk 2
- Chunk ID: `new_manual_individual_consultant_if_the_tenderer_is_a_consult_page_7_part_01`
- Document name: `new_manual.pdf`
- Source type: `manual`
- Page number: `7`
- Screenshot/image: `data/structured/images\page_7.jpg`
- Relevance score: `0.5`
- Retrieved excerpt:

Individual Consultant, if the Tenderer is a Consultant working independently. Government Owned Enterprise, if the Tenderer/Consultant is a Company owned by Government of Bangladesh. Media, representing a Media Company. This user will not be allowed t...

- Source metadata:

```json
{
  "source": "new_manual.pdf",
  "source_type": "manual",
  "page": 7,
  "chunk_id": "new_manual_individual_consultant_if_the_tenderer_is_a_consult_page_7_part_01",
  "score": 0.5,
  "snippet": "Individual Consultant, if the Tenderer is a Consultant working independently. Government Owned Enterprise, if the Tenderer/Consultant is a Company owned by Government of Bangladesh. Media, representing a Media Company. This user will not be allowed t...",
  "image_path": "data/structured/images\\page_7.jpg",
  "related_sentence": null
}
```

### Retrieved Chunk 3
- Chunk ID: `new_manual_flow_of_the_registration_process_page_3_part_01`
- Document name: `new_manual.pdf`
- Source type: `manual`
- Page number: `3`
- Screenshot/image: `data/structured/images\page_3.jpg`
- Relevance score: `0.38`
- Retrieved excerpt:

Flow of the Registration Process The documents are required to be uploaded during the registration based on the types of Users: Tenderer / Consulting Firms (National) Company Incorporation Certificate (in case of Company) OR Registration Document. Tr...

- Source metadata:

```json
{
  "source": "new_manual.pdf",
  "source_type": "manual",
  "page": 3,
  "chunk_id": "new_manual_flow_of_the_registration_process_page_3_part_01",
  "score": 0.38,
  "snippet": "Flow of the Registration Process The documents are required to be uploaded during the registration based on the types of Users: Tenderer / Consulting Firms (National) Company Incorporation Certificate (in case of Company) OR Registration Document. Tr...",
  "image_path": "data/structured/images\\page_3.jpg",
  "related_sentence": null
}
```

### Retrieved Chunk 4
- Chunk ID: `new_manual_screen_7_5_page_13_part_01`
- Document name: `new_manual.pdf`
- Source type: `manual`
- Page number: `13`
- Screenshot/image: `data/structured/images\page_13.jpg`
- Relevance score: `0.25`
- Retrieved excerpt:

Screen 7.5 8.4.6 After clicking on Verify NID Button, a warning message will appear in a pop-up window. This message will inform you of the remaining number of attempts you have to successfully verify your National ID. Each user is granted a total of...

- Source metadata:

```json
{
  "source": "new_manual.pdf",
  "source_type": "manual",
  "page": 13,
  "chunk_id": "new_manual_screen_7_5_page_13_part_01",
  "score": 0.25,
  "snippet": "Screen 7.5 8.4.6 After clicking on Verify NID Button, a warning message will appear in a pop-up window. This message will inform you of the remaining number of attempts you have to successfully verify your National ID. Each user is granted a total of...",
  "image_path": "data/structured/images\\page_13.jpg",
  "related_sentence": null
}
```

### Retrieved Chunk 5
- Chunk ID: `new_manual_8_9_business_identification_number_bin_enter_uniqu_page_15_part_01`
- Document name: `new_manual.pdf`
- Source type: `manual`
- Page number: `15`
- Screenshot/image: `data/structured/images\page_15.jpg`
- Relevance score: `0.25`
- Retrieved excerpt:

8.9 Business Identification Number (BIN): Enter unique BIN number. If BIN is not unique then system will not allow to register as a Tenderer. 8.10 Unique VAT: Enter unique VAT information. If VAT is not unique then system will not allow to register a...

- Source metadata:

```json
{
  "source": "new_manual.pdf",
  "source_type": "manual",
  "page": 15,
  "chunk_id": "new_manual_8_9_business_identification_number_bin_enter_uniqu_page_15_part_01",
  "score": 0.25,
  "snippet": "8.9 Business Identification Number (BIN): Enter unique BIN number. If BIN is not unique then system will not allow to register as a Tenderer. 8.10 Unique VAT: Enter unique VAT information. If VAT is not unique then system will not allow to register a...",
  "image_path": "data/structured/images\\page_15.jpg",
  "related_sentence": null
}
```

### Retrieved Chunk 6
- Chunk ID: `new_manual_a_please_enter_the_unique_e_mail_id_this_e_mail_id_page_6_part_01`
- Document name: `new_manual.pdf`
- Source type: `manual`
- Page number: `6`
- Screenshot/image: `data/structured/images\page_6.jpg`
- Relevance score: `0.25`
- Retrieved excerpt:

a) Please enter the Unique e-mail ID. This e-mail ID will be the User-ID (Login-ID) for the tenderer on the e- GP portal. (Please note that the verification code will be mailed to this e-mail ID only). b) Please enter the Password. (It is very import...

- Source metadata:

```json
{
  "source": "new_manual.pdf",
  "source_type": "manual",
  "page": 6,
  "chunk_id": "new_manual_a_please_enter_the_unique_e_mail_id_this_e_mail_id_page_6_part_01",
  "score": 0.25,
  "snippet": "a) Please enter the Unique e-mail ID. This e-mail ID will be the User-ID (Login-ID) for the tenderer on the e- GP portal. (Please note that the verification code will be mailed to this e-mail ID only). b) Please enter the Password. (It is very import...",
  "image_path": "data/structured/images\\page_6.jpg",
  "related_sentence": null
}
```

### Retrieved Chunk 7
- Chunk ID: `new_manual_a_please_enter_the_unique_e_mail_id_this_e_mail_id_page_6_part_02`
- Document name: `new_manual.pdf`
- Source type: `manual`
- Page number: `6`
- Screenshot/image: `data/structured/images\page_6.jpg`
- Relevance score: `0.25`
- Retrieved excerpt:

Hint Question. (Hint Question is used to reset the password if the user has forgotten the password.) e) Enter the Hint Answer to the Question selected or created above. f) Select the Nationality from the drop-down box. (Please note that only one coun...

- Source metadata:

```json
{
  "source": "new_manual.pdf",
  "source_type": "manual",
  "page": 6,
  "chunk_id": "new_manual_a_please_enter_the_unique_e_mail_id_this_e_mail_id_page_6_part_02",
  "score": 0.25,
  "snippet": "Hint Question. (Hint Question is used to reset the password if the user has forgotten the password.) e) Enter the Hint Answer to the Question selected or created above. f) Select the Nationality from the drop-down box. (Please note that only one coun...",
  "image_path": "data/structured/images\\page_6.jpg",
  "related_sentence": null
}
```

### Retrieved Chunk 8
- Chunk ID: `new_manual_8_4_4_if_the_tenderer_selects_proprietor_as_the_co_page_12_part_01`
- Document name: `new_manual.pdf`
- Source type: `manual`
- Page number: `12`
- Screenshot/image: `data/structured/images\page_12.jpg`
- Relevance score: `0.25`
- Retrieved excerpt:

8.4.4 If the Tenderer selects 'Proprietor' as the Company Legal Status, then they must verify their NID on the Company Details page. If they select Private Ltd. / Partnership or another status, then they must verify their NID on the Personal Details ...

- Source metadata:

```json
{
  "source": "new_manual.pdf",
  "source_type": "manual",
  "page": 12,
  "chunk_id": "new_manual_8_4_4_if_the_tenderer_selects_proprietor_as_the_co_page_12_part_01",
  "score": 0.25,
  "snippet": "8.4.4 If the Tenderer selects 'Proprietor' as the Company Legal Status, then they must verify their NID on the Company Details page. If they select Private Ltd. / Partnership or another status, then they must verify their NID on the Personal Details ...",
  "image_path": "data/structured/images\\page_12.jpg",
  "related_sentence": null
}
```

## 5. Source References

- Retrieved source: `new_manual.pdf`, page `14`, chunk `new_manual_8_4_10_upon_successful_verification_of_your_nation_page_14_part_01`, image `data/structured/images\page_14.jpg`.
- Retrieved source: `new_manual.pdf`, page `7`, chunk `new_manual_individual_consultant_if_the_tenderer_is_a_consult_page_7_part_01`, image `data/structured/images\page_7.jpg`.
- Retrieved source: `new_manual.pdf`, page `3`, chunk `new_manual_flow_of_the_registration_process_page_3_part_01`, image `data/structured/images\page_3.jpg`.
- Retrieved source: `new_manual.pdf`, page `13`, chunk `new_manual_screen_7_5_page_13_part_01`, image `data/structured/images\page_13.jpg`.
- Retrieved source: `new_manual.pdf`, page `15`, chunk `new_manual_8_9_business_identification_number_bin_enter_uniqu_page_15_part_01`, image `data/structured/images\page_15.jpg`.
- Retrieved source: `new_manual.pdf`, page `6`, chunk `new_manual_a_please_enter_the_unique_e_mail_id_this_e_mail_id_page_6_part_01`, image `data/structured/images\page_6.jpg`.
- Retrieved source: `new_manual.pdf`, page `6`, chunk `new_manual_a_please_enter_the_unique_e_mail_id_this_e_mail_id_page_6_part_02`, image `data/structured/images\page_6.jpg`.
- Retrieved source: `new_manual.pdf`, page `12`, chunk `new_manual_8_4_4_if_the_tenderer_selects_proprietor_as_the_co_page_12_part_01`, image `data/structured/images\page_12.jpg`.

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
- Total processing time: `5.41 seconds`
- Errors or warnings: `Not Available`
