# user Interaction Report

## 1. Interaction Metadata

- Interaction ID: `7ff2c300-4692-4b27-8a04-24f18633d265`
- Date and time: `2026-12-28T12:45:51.026014+06:00`
- Original user question: What is a Women Owned Enterprise and how to apply?
- Effective question: What is a Women Owned Enterprise and how to apply?
- Attached image: No
- LLM model name: `NeMo Guardrails → openai/gpt-oss-120b`
- Embedding model name: `baai/bge-m3`
- Embedding provider: `openrouter_api`
- Retrieval method: `FAISS dense retrieval + keyword retrieval; supplemental Q&A disabled`
- Configured Top-K value: `5`
- Total retrieved chunks: `8`
- Total context characters: `11194`
- Processing status: `Successfully processed`

## 2. User Question

What is a Women Owned Enterprise and how to apply?

## 3. Generated Answer

**Answer** – A *Women Owned Enterprise (WOE)* is a company that meets the gender‑ownership criteria defined by e‑GP and is indicated as **Yes** in the registration form; otherwise it is marked **No**. ### Definition & Eligibility
| Company Legal Status | When WOE = **Yes** | When WOE = **No / Not applicable** |
|----------------------|-------------------|-----------------------------------|
| **Public Limited Company** | – (option disabled) | Not applicable |
| **Government Undertaking** | – (option disabled) | Not applicable |
| **Proprietorship** | Trade licence is issued to a woman | Trade licence issued to a man (or any other case) |
| **Partnership** | Women (one or more partners) hold **> 50 %** of the shares | Women hold ≤ 50 % of the shares |
| **Private Limited Company** | Women (one or more shareholders) hold **> 50 %** of the shares | Women hold ≤ 50 % of the shares |

### How to Apply / Indicate WOE in e‑GP Registration
1. **Log in** to the e‑GP portal and start the **Tenderer / Consulting Firm** registration. 2. On the **Company Details** page, locate the field **“Women Owned Enterprise – Yes/No.”**
3. Determine your company’s legal status and apply the eligibility rules above. 4. Select **“Yes”** if your company satisfies the corresponding condition; otherwise select **“No.”**
5. (If the option is disabled for Public Limited or Government Undertaking companies, the system will not allow a selection.)
6. Continue completing the remaining registration steps and submit the form. > **Source:** e‑GP New User Registration Manual – Section 8.5 *Women Owned Enterprise*, Page 14.

## 4. Retrieval Information

### Retrieved Chunk 1
- Chunk ID: `new_manual_8_4_10_upon_successful_verification_of_your_nation_page_14_part_01`
- Document name: `new_manual.pdf`
- Source type: `manual`
- Page number: `14`
- Screenshot/image: `data/structured/images\page_14.jpg`
- Relevance score: `0.7`
- Retrieved excerpt:

8.4.10 Upon successful verification of your National ID through the National ID server, the system will display a status indicator NID Verified next to the National ID field. Screen 7.8 8.4.11 If you change your mind and want to change the NID, simpl...

- Source metadata:

```json
{
  "source": "new_manual.pdf",
  "source_type": "manual",
  "page": 14,
  "chunk_id": "new_manual_8_4_10_upon_successful_verification_of_your_nation_page_14_part_01",
  "score": 0.7,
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
- Relevance score: `0.6`
- Retrieved excerpt:

Individual Consultant, if the Tenderer is a Consultant working independently. Government Owned Enterprise, if the Tenderer/Consultant is a Company owned by Government of Bangladesh. Media, representing a Media Company. This user will not be allowed t...

- Source metadata:

```json
{
  "source": "new_manual.pdf",
  "source_type": "manual",
  "page": 7,
  "chunk_id": "new_manual_individual_consultant_if_the_tenderer_is_a_consult_page_7_part_01",
  "score": 0.6,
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
- Relevance score: `0.5`
- Retrieved excerpt:

Flow of the Registration Process The documents are required to be uploaded during the registration based on the types of Users: Tenderer / Consulting Firms (National) Company Incorporation Certificate (in case of Company) OR Registration Document. Tr...

- Source metadata:

```json
{
  "source": "new_manual.pdf",
  "source_type": "manual",
  "page": 3,
  "chunk_id": "new_manual_flow_of_the_registration_process_page_3_part_01",
  "score": 0.5,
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
- Relevance score: `0.4`
- Retrieved excerpt:

Screen 7.5 8.4.6 After clicking on Verify NID Button, a warning message will appear in a pop-up window. This message will inform you of the remaining number of attempts you have to successfully verify your National ID. Each user is granted a total of...

- Source metadata:

```json
{
  "source": "new_manual.pdf",
  "source_type": "manual",
  "page": 13,
  "chunk_id": "new_manual_screen_7_5_page_13_part_01",
  "score": 0.4,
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
- Relevance score: `0.4`
- Retrieved excerpt:

8.9 Business Identification Number (BIN): Enter unique BIN number. If BIN is not unique then system will not allow to register as a Tenderer. 8.10 Unique VAT: Enter unique VAT information. If VAT is not unique then system will not allow to register a...

- Source metadata:

```json
{
  "source": "new_manual.pdf",
  "source_type": "manual",
  "page": 15,
  "chunk_id": "new_manual_8_9_business_identification_number_bin_enter_uniqu_page_15_part_01",
  "score": 0.4,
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
- Relevance score: `0.4`
- Retrieved excerpt:

a) Please enter the Unique e-mail ID. This e-mail ID will be the User-ID (Login-ID) for the tenderer on the e- GP portal. (Please note that the verification code will be mailed to this e-mail ID only). b) Please enter the Password. (It is very import...

- Source metadata:

```json
{
  "source": "new_manual.pdf",
  "source_type": "manual",
  "page": 6,
  "chunk_id": "new_manual_a_please_enter_the_unique_e_mail_id_this_e_mail_id_page_6_part_01",
  "score": 0.4,
  "snippet": "a) Please enter the Unique e-mail ID. This e-mail ID will be the User-ID (Login-ID) for the tenderer on the e- GP portal. (Please note that the verification code will be mailed to this e-mail ID only). b) Please enter the Password. (It is very import...",
  "image_path": "data/structured/images\\page_6.jpg",
  "related_sentence": null
}
```

### Retrieved Chunk 7
- Chunk ID: `new_manual_important_notes_for_tenderers_registration_on_e_gp_page_2_part_01`
- Document name: `new_manual.pdf`
- Source type: `manual`
- Page number: `2`
- Screenshot/image: `data/structured/images\page_2.jpg`
- Relevance score: `0.4`
- Retrieved excerpt:

Important Notes for Tenderers Registration on e-GP Portal Tenderers, Consultants, other potential users of the e-GP system are requested to please note the following points before applying for the New User Registration on to the e-GP Portal. Ensure t...

- Source metadata:

```json
{
  "source": "new_manual.pdf",
  "source_type": "manual",
  "page": 2,
  "chunk_id": "new_manual_important_notes_for_tenderers_registration_on_e_gp_page_2_part_01",
  "score": 0.4,
  "snippet": "Important Notes for Tenderers Registration on e-GP Portal Tenderers, Consultants, other potential users of the e-GP system are requested to please note the following points before applying for the New User Registration on to the e-GP Portal. Ensure t...",
  "image_path": "data/structured/images\\page_2.jpg",
  "related_sentence": null
}
```

### Retrieved Chunk 8
- Chunk ID: `new_manual_this_page_allows_tenderers_consultants_etc_to_regi_page_5_part_01`
- Document name: `new_manual.pdf`
- Source type: `manual`
- Page number: `5`
- Screenshot/image: `data/structured/images\page_5.jpg`
- Relevance score: `0.4`
- Retrieved excerpt:

**This Page allows Tenderers / Consultants etc. to register on to the e-GP System. Before you start registration process, kindly note the following IMPORTANT points: Please ensure that you have a valid e-mail ID registered in your name, which is only...

- Source metadata:

```json
{
  "source": "new_manual.pdf",
  "source_type": "manual",
  "page": 5,
  "chunk_id": "new_manual_this_page_allows_tenderers_consultants_etc_to_regi_page_5_part_01",
  "score": 0.4,
  "snippet": "**This Page allows Tenderers / Consultants etc. to register on to the e-GP System. Before you start registration process, kindly note the following IMPORTANT points: Please ensure that you have a valid e-mail ID registered in your name, which is only...",
  "image_path": "data/structured/images\\page_5.jpg",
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
- Retrieved source: `new_manual.pdf`, page `2`, chunk `new_manual_important_notes_for_tenderers_registration_on_e_gp_page_2_part_01`, image `data/structured/images\page_2.jpg`.
- Retrieved source: `new_manual.pdf`, page `5`, chunk `new_manual_this_page_allows_tenderers_consultants_etc_to_regi_page_5_part_01`, image `data/structured/images\page_5.jpg`.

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
- Total processing time: `6.39 seconds`
- Errors or warnings: `Not Available`
