# user Interaction Report

## 1. Interaction Metadata

- Interaction ID: `fc9683d0-ed6e-43f9-902b-25a572c5208c`
- Date and time: `2026-12-28T12:45:30.407245+06:00`
- Original user question: What company details are required during registration?
- Effective question: What company details are required during registration?
- Attached image: No
- LLM model name: `NeMo Guardrails → openai/gpt-oss-120b`
- Embedding model name: `baai/bge-m3`
- Embedding provider: `openrouter_api`
- Retrieval method: `FAISS dense retrieval + keyword retrieval; supplemental Q&A disabled`
- Configured Top-K value: `5`
- Total retrieved chunks: `8`
- Total context characters: `9948`
- Processing status: `Successfully processed`

## 2. User Question

What company details are required during registration?

## 3. Generated Answer

**Direct Answer** – During e‑GP registration, the system asks the tenderer to provide a set of mandatory company‑detail fields.

### Required Company Details (as shown on the “Company Details” page)

1. **Company Registration No.** – The unique registration number issued by the relevant government authority.
2. **Company Name** – The name exactly as it appears on the registration certificate.
3. **Company Name in Bangla** – Optional field for domestic Bangladeshi companies.
4. **Company Legal Status** – Selected from a dropdown list:
- Public Limited
- Private Limited
- Partnership
- Proprietor (Proprietorship)
- Government Undertaking
- NGO
5. **Corporate Office Address** – Full address of the corporate office. If it is the same as the registered office, you can tick the “same address” checkbox; otherwise, enter the separate address details.

*Note:* These fields are presented only for tenderer/consulting‑firm registrations; individual consultants do **not** see the Company Details section.

**Source:** e‑GP New User Registration Manual – “Company details” section, Page 10; “Corporate Office Address” note, Page 17.

## 4. Retrieval Information

### Retrieved Chunk 1
- Chunk ID: `new_manual_flow_of_the_registration_process_page_3_part_01`
- Document name: `new_manual.pdf`
- Source type: `manual`
- Page number: `3`
- Screenshot/image: `data/structured/images\page_3.jpg`
- Relevance score: `0.71`
- Retrieved excerpt:

Flow of the Registration Process The documents are required to be uploaded during the registration based on the types of Users: Tenderer / Consulting Firms (National) Company Incorporation Certificate (in case of Company) OR Registration Document. Tr...

- Source metadata:

```json
{
  "source": "new_manual.pdf",
  "source_type": "manual",
  "page": 3,
  "chunk_id": "new_manual_flow_of_the_registration_process_page_3_part_01",
  "score": 0.71,
  "snippet": "Flow of the Registration Process The documents are required to be uploaded during the registration based on the types of Users: Tenderer / Consulting Firms (National) Company Incorporation Certificate (in case of Company) OR Registration Document. Tr...",
  "image_path": "data/structured/images\\page_3.jpg",
  "related_sentence": null
}
```

### Retrieved Chunk 2
- Chunk ID: `new_manual_individual_consultant_international_page_4_part_01`
- Document name: `new_manual.pdf`
- Source type: `manual`
- Page number: `4`
- Screenshot/image: `data/structured/images\page_4.jpg`
- Relevance score: `0.71`
- Retrieved excerpt:

Individual Consultant (International) National ID or Passport (First 2 pages of Passport). One Passport size photograph. Media (National) Identity Card Issued by a Media Company National ID or Passport (First 2 pages of passport) One Passport size ph...

- Source metadata:

```json
{
  "source": "new_manual.pdf",
  "source_type": "manual",
  "page": 4,
  "chunk_id": "new_manual_individual_consultant_international_page_4_part_01",
  "score": 0.71,
  "snippet": "Individual Consultant (International) National ID or Passport (First 2 pages of Passport). One Passport size photograph. Media (National) Identity Card Issued by a Media Company National ID or Passport (First 2 pages of passport) One Passport size ph...",
  "image_path": "data/structured/images\\page_4.jpg",
  "related_sentence": null
}
```

### Retrieved Chunk 3
- Chunk ID: `new_manual_8_company_details_if_the_details_of_the_tenderer_m_page_10_part_01`
- Document name: `new_manual.pdf`
- Source type: `manual`
- Page number: `10`
- Screenshot/image: `data/structured/images\page_10.jpg`
- Relevance score: `0.71`
- Retrieved excerpt:

8. Company details: If the details of the Tenderer match, they will be allowed to enter their Company details in the Registration Process. The following details are to be entered: 8.1 Company Registration No. The Tenderer needs to specify the Unique ...

- Source metadata:

```json
{
  "source": "new_manual.pdf",
  "source_type": "manual",
  "page": 10,
  "chunk_id": "new_manual_8_company_details_if_the_details_of_the_tenderer_m_page_10_part_01",
  "score": 0.71,
  "snippet": "8. Company details: If the details of the Tenderer match, they will be allowed to enter their Company details in the Registration Process. The following details are to be entered: 8.1 Company Registration No. The Tenderer needs to specify the Unique ...",
  "image_path": "data/structured/images\\page_10.jpg",
  "related_sentence": null
}
```

### Retrieved Chunk 4
- Chunk ID: `new_manual_8_15_corporate_office_address_if_the_corporate_off_page_17_part_01`
- Document name: `new_manual.pdf`
- Source type: `manual`
- Page number: `17`
- Screenshot/image: `data/structured/images\page_17.jpg`
- Relevance score: `0.57`
- Retrieved excerpt:

8.15 Corporate Office Address If the Corporate Office Address is same as that of Registered Office Address, tick on the Checkbox to indicate that both the addresses are same. If not, enter all the relevant details similar to the fields of Registered ...

- Source metadata:

```json
{
  "source": "new_manual.pdf",
  "source_type": "manual",
  "page": 17,
  "chunk_id": "new_manual_8_15_corporate_office_address_if_the_corporate_off_page_17_part_01",
  "score": 0.57,
  "snippet": "8.15 Corporate Office Address If the Corporate Office Address is same as that of Registered Office Address, tick on the Checkbox to indicate that both the addresses are same. If not, enter all the relevant details similar to the fields of Registered ...",
  "image_path": "data/structured/images\\page_17.jpg",
  "related_sentence": null
}
```

### Retrieved Chunk 5
- Chunk ID: `new_manual_important_notes_for_tenderers_registration_on_e_gp_page_2_part_01`
- Document name: `new_manual.pdf`
- Source type: `manual`
- Page number: `2`
- Screenshot/image: `data/structured/images\page_2.jpg`
- Relevance score: `0.43`
- Retrieved excerpt:

Important Notes for Tenderers Registration on e-GP Portal Tenderers, Consultants, other potential users of the e-GP system are requested to please note the following points before applying for the New User Registration on to the e-GP Portal. Ensure t...

- Source metadata:

```json
{
  "source": "new_manual.pdf",
  "source_type": "manual",
  "page": 2,
  "chunk_id": "new_manual_important_notes_for_tenderers_registration_on_e_gp_page_2_part_01",
  "score": 0.43,
  "snippet": "Important Notes for Tenderers Registration on e-GP Portal Tenderers, Consultants, other potential users of the e-GP system are requested to please note the following points before applying for the New User Registration on to the e-GP Portal. Ensure t...",
  "image_path": "data/structured/images\\page_2.jpg",
  "related_sentence": null
}
```

### Retrieved Chunk 6
- Chunk ID: `new_manual_10_pay_registration_fee_page_18_part_01`
- Document name: `new_manual.pdf`
- Source type: `manual`
- Page number: `18`
- Screenshot/image: `data/structured/images\page_18.jpg`
- Relevance score: `0.43`
- Retrieved excerpt:

10. Pay Registration Fee The e-GP system Registration and Renewal fees for National Tenderers will be Tk. 5,000.00 and Tk. 2,000.00 respectively. The e-GP system Registration and Renewal fees for International Tenderers will be Tk. 12,000.00 and Tk. ...

- Source metadata:

```json
{
  "source": "new_manual.pdf",
  "source_type": "manual",
  "page": 18,
  "chunk_id": "new_manual_10_pay_registration_fee_page_18_part_01",
  "score": 0.43,
  "snippet": "10. Pay Registration Fee The e-GP system Registration and Renewal fees for National Tenderers will be Tk. 5,000.00 and Tk. 2,000.00 respectively. The e-GP system Registration and Renewal fees for International Tenderers will be Tk. 12,000.00 and Tk. ...",
  "image_path": "data/structured/images\\page_18.jpg",
  "related_sentence": null
}
```

### Retrieved Chunk 7
- Chunk ID: `new_manual_after_verifying_the_card_information_payment_of_re_page_21_part_01`
- Document name: `new_manual.pdf`
- Source type: `manual`
- Page number: `21`
- Screenshot/image: `data/structured/images\page_21.jpg`
- Relevance score: `0.43`
- Retrieved excerpt:

After verifying the card information, payment of Registration Fee will be completed, and it will redirect to e-GP System with a success message i. e. Your transaction is successful. Transaction information is as below . (As shown in Screen 18). Tende...

- Source metadata:

```json
{
  "source": "new_manual.pdf",
  "source_type": "manual",
  "page": 21,
  "chunk_id": "new_manual_after_verifying_the_card_information_payment_of_re_page_21_part_01",
  "score": 0.43,
  "snippet": "After verifying the card information, payment of Registration Fee will be completed, and it will redirect to e-GP System with a success message i. e. Your transaction is successful. Transaction information is as below . (As shown in Screen 18). Tende...",
  "image_path": "data/structured/images\\page_21.jpg",
  "related_sentence": null
}
```

### Retrieved Chunk 8
- Chunk ID: `new_manual_documents_required_as_per_the_registration_type_op_page_25_part_01`
- Document name: `new_manual.pdf`
- Source type: `manual`
- Page number: `25`
- Screenshot/image: `data/structured/images\page_25.jpg`
- Relevance score: `0.43`
- Retrieved excerpt:

documents required as per the Registration Type opted to complete the registration process. Please note that the Tenderer should have to make payment from Bank or online. He has to upload scan copy of Payment slip or Challan form along with all the d...

- Source metadata:

```json
{
  "source": "new_manual.pdf",
  "source_type": "manual",
  "page": 25,
  "chunk_id": "new_manual_documents_required_as_per_the_registration_type_op_page_25_part_01",
  "score": 0.43,
  "snippet": "documents required as per the Registration Type opted to complete the registration process. Please note that the Tenderer should have to make payment from Bank or online. He has to upload scan copy of Payment slip or Challan form along with all the d...",
  "image_path": "data/structured/images\\page_25.jpg",
  "related_sentence": null
}
```

## 5. Source References

- Retrieved source: `new_manual.pdf`, page `3`, chunk `new_manual_flow_of_the_registration_process_page_3_part_01`, image `data/structured/images\page_3.jpg`.
- Retrieved source: `new_manual.pdf`, page `4`, chunk `new_manual_individual_consultant_international_page_4_part_01`, image `data/structured/images\page_4.jpg`.
- Retrieved source: `new_manual.pdf`, page `10`, chunk `new_manual_8_company_details_if_the_details_of_the_tenderer_m_page_10_part_01`, image `data/structured/images\page_10.jpg`.
- Retrieved source: `new_manual.pdf`, page `17`, chunk `new_manual_8_15_corporate_office_address_if_the_corporate_off_page_17_part_01`, image `data/structured/images\page_17.jpg`.
- Retrieved source: `new_manual.pdf`, page `2`, chunk `new_manual_important_notes_for_tenderers_registration_on_e_gp_page_2_part_01`, image `data/structured/images\page_2.jpg`.
- Retrieved source: `new_manual.pdf`, page `18`, chunk `new_manual_10_pay_registration_fee_page_18_part_01`, image `data/structured/images\page_18.jpg`.
- Retrieved source: `new_manual.pdf`, page `21`, chunk `new_manual_after_verifying_the_card_information_payment_of_re_page_21_part_01`, image `data/structured/images\page_21.jpg`.
- Retrieved source: `new_manual.pdf`, page `25`, chunk `new_manual_documents_required_as_per_the_registration_type_op_page_25_part_01`, image `data/structured/images\page_25.jpg`.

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
- Total processing time: `3.96 seconds`
- Errors or warnings: `Not Available`
