# user Interaction Report

## 1. Interaction Metadata

- Interaction ID: `6f0b5c66-aafa-4f83-a70c-38c2f31cff0c`
- Date and time: `2026-12-28T12:44:52.951696+06:00`
- Original user question: How do I register as a tenderer on e-GP?
- Effective question: How do I register as a tenderer on e-GP?
- Attached image: No
- LLM model name: `NeMo Guardrails → openai/gpt-oss-120b`
- Embedding model name: `baai/bge-m3`
- Embedding provider: `openrouter_api`
- Retrieval method: `FAISS dense retrieval + keyword retrieval; supplemental Q&A disabled`
- Configured Top-K value: `5`
- Total retrieved chunks: `8`
- Total context characters: `10033`
- Processing status: `Successfully processed`

## 2. User Question

How do I register as a tenderer on e-GP?

## 3. Generated Answer

**Direct Answer**
To register as a Tenderer on the e‑GP portal you must create a new user account, upload the required tenderer documents, pay the registration fee, and complete the personal‑details form.

---

## 1. Applicable Category
**Tenderer – National (Contractor or Consulting Firm)**

---

## 2. Required Documents

1. **Company Incorporation Certificate** (or other registration document if the firm is not a company).
2. **Trade License** (valid and readable).
3. **National ID or Passport (first two pages)** of the authorized Tenderer Admin.
4. **Passport‑size photograph** of the authorized Tenderer Admin.

*(If the firm is a sole proprietorship, the proprietor’s National ID/Passport and photograph are used in place of a company certificate.)*

---

## 3. Additional Requirements

- **Email address** must be personal, active, and will serve as the login‑ID.
- **Password** must be at least 8 characters and contain both letters and numbers (special characters are allowed).
- **Hint question & answer** are required for password recovery.
- **Nationality** must be selected (only one country can be chosen).
- Only **one authorized person** from the firm may create the initial account (Tenderer Admin).

---

## 4. Preparation Checklist

- Verify that you have a supported web browser (IE 8‑11, Firefox 13‑86, Chrome 79, etc.).
- Gather the documents listed above in clear PDF or image format.
- Have the registration fee ready for online payment (the system will prompt after document upload).
- Ensure the email address you will use is accessible for receiving the verification code.

---

## 5. Next Steps – Registration Workflow

1. **Open a supported browser** and go to `http://eprocure.gov.bd`.
2. Click **“New User Registration”**.
3. **Enter the login details**:
- Unique e‑mail ID (will be your User‑ID).
- Password (≥ 8 characters, letters + numbers).
- Re‑enter password.
- Choose a Hint Question (or create your own) and provide the answer.
- Select your Nationality.
- Choose **“Tenderer / Consultant”** as the Registration type.
4. **Upload the required documents** (incorporation certificate/registration document, trade license, ID/passport pages, photograph).
5. **Submit the registration form**; the system will send a verification code to the e‑mail you entered.
6. **Enter the verification code** received by email to confirm the account.
7. **Proceed to payment**: the portal will display the registration‑fee amount; complete the online payment using the provided gateway.
8. After successful payment, the system redirects with a “Transaction successful” message.
9. **Complete Personal Details** (appears if “Proprietor” is selected as legal status): fill in the key employee’s information and submit.
10. Await **approval notification** from e‑GP administrators. Once approved, you can create additional users under the Tenderer Admin account.

---

**Source Reference**
e‑GP New User Registration Manual – Pages 3, 4, 5, 6, 21 (registration flow, required documents, login account details, and payment confirmation).

## 4. Retrieval Information

### Retrieved Chunk 1
- Chunk ID: `new_manual_this_page_allows_tenderers_consultants_etc_to_regi_page_5_part_01`
- Document name: `new_manual.pdf`
- Source type: `manual`
- Page number: `5`
- Screenshot/image: `data/structured/images\page_5.jpg`
- Relevance score: `0.7`
- Retrieved excerpt:

**This Page allows Tenderers / Consultants etc. to register on to the e-GP System. Before you start registration process, kindly note the following IMPORTANT points: Please ensure that you have a valid e-mail ID registered in your name, which is only...

- Source metadata:

```json
{
  "source": "new_manual.pdf",
  "source_type": "manual",
  "page": 5,
  "chunk_id": "new_manual_this_page_allows_tenderers_consultants_etc_to_regi_page_5_part_01",
  "score": 0.7,
  "snippet": "**This Page allows Tenderers / Consultants etc. to register on to the e-GP System. Before you start registration process, kindly note the following IMPORTANT points: Please ensure that you have a valid e-mail ID registered in your name, which is only...",
  "image_path": "data/structured/images\\page_5.jpg",
  "related_sentence": null
}
```

### Retrieved Chunk 2
- Chunk ID: `new_manual_individual_consultant_international_page_4_part_01`
- Document name: `new_manual.pdf`
- Source type: `manual`
- Page number: `4`
- Screenshot/image: `data/structured/images\page_4.jpg`
- Relevance score: `0.7`
- Retrieved excerpt:

Individual Consultant (International) National ID or Passport (First 2 pages of Passport). One Passport size photograph. Media (National) Identity Card Issued by a Media Company National ID or Passport (First 2 pages of passport) One Passport size ph...

- Source metadata:

```json
{
  "source": "new_manual.pdf",
  "source_type": "manual",
  "page": 4,
  "chunk_id": "new_manual_individual_consultant_international_page_4_part_01",
  "score": 0.7,
  "snippet": "Individual Consultant (International) National ID or Passport (First 2 pages of Passport). One Passport size photograph. Media (National) Identity Card Issued by a Media Company National ID or Passport (First 2 pages of passport) One Passport size ph...",
  "image_path": "data/structured/images\\page_4.jpg",
  "related_sentence": null
}
```

### Retrieved Chunk 3
- Chunk ID: `new_manual_a_please_enter_the_unique_e_mail_id_this_e_mail_id_page_6_part_01`
- Document name: `new_manual.pdf`
- Source type: `manual`
- Page number: `6`
- Screenshot/image: `data/structured/images\page_6.jpg`
- Relevance score: `0.7`
- Retrieved excerpt:

a) Please enter the Unique e-mail ID. This e-mail ID will be the User-ID (Login-ID) for the tenderer on the e- GP portal. (Please note that the verification code will be mailed to this e-mail ID only). b) Please enter the Password. (It is very import...

- Source metadata:

```json
{
  "source": "new_manual.pdf",
  "source_type": "manual",
  "page": 6,
  "chunk_id": "new_manual_a_please_enter_the_unique_e_mail_id_this_e_mail_id_page_6_part_01",
  "score": 0.7,
  "snippet": "a) Please enter the Unique e-mail ID. This e-mail ID will be the User-ID (Login-ID) for the tenderer on the e- GP portal. (Please note that the verification code will be mailed to this e-mail ID only). b) Please enter the Password. (It is very import...",
  "image_path": "data/structured/images\\page_6.jpg",
  "related_sentence": null
}
```

### Retrieved Chunk 4
- Chunk ID: `new_manual_after_verifying_the_card_information_payment_of_re_page_21_part_01`
- Document name: `new_manual.pdf`
- Source type: `manual`
- Page number: `21`
- Screenshot/image: `data/structured/images\page_21.jpg`
- Relevance score: `0.7`
- Retrieved excerpt:

After verifying the card information, payment of Registration Fee will be completed, and it will redirect to e-GP System with a success message i. e. Your transaction is successful. Transaction information is as below . (As shown in Screen 18). Tende...

- Source metadata:

```json
{
  "source": "new_manual.pdf",
  "source_type": "manual",
  "page": 21,
  "chunk_id": "new_manual_after_verifying_the_card_information_payment_of_re_page_21_part_01",
  "score": 0.7,
  "snippet": "After verifying the card information, payment of Registration Fee will be completed, and it will redirect to e-GP System with a success message i. e. Your transaction is successful. Transaction information is as below . (As shown in Screen 18). Tende...",
  "image_path": "data/structured/images\\page_21.jpg",
  "related_sentence": null
}
```

### Retrieved Chunk 5
- Chunk ID: `new_manual_flow_of_the_registration_process_page_3_part_01`
- Document name: `new_manual.pdf`
- Source type: `manual`
- Page number: `3`
- Screenshot/image: `data/structured/images\page_3.jpg`
- Relevance score: `0.6`
- Retrieved excerpt:

Flow of the Registration Process The documents are required to be uploaded during the registration based on the types of Users: Tenderer / Consulting Firms (National) Company Incorporation Certificate (in case of Company) OR Registration Document. Tr...

- Source metadata:

```json
{
  "source": "new_manual.pdf",
  "source_type": "manual",
  "page": 3,
  "chunk_id": "new_manual_flow_of_the_registration_process_page_3_part_01",
  "score": 0.6,
  "snippet": "Flow of the Registration Process The documents are required to be uploaded during the registration based on the types of Users: Tenderer / Consulting Firms (National) Company Incorporation Certificate (in case of Company) OR Registration Document. Tr...",
  "image_path": "data/structured/images\\page_3.jpg",
  "related_sentence": null
}
```

### Retrieved Chunk 6
- Chunk ID: `new_manual_5_after_submission_an_automatic_e_mail_will_be_sen_page_8_part_01`
- Document name: `new_manual.pdf`
- Source type: `manual`
- Page number: `8`
- Screenshot/image: `data/structured/images\page_8.jpg`
- Relevance score: `0.6`
- Retrieved excerpt:

5. After submission an automatic e-mail will be sent to the e-mail ID using which the tenderer has registered. This e-mail would contain the Verification Code & the link to the e-mail verification page. 6. Please check your e-mail account, where you ...

- Source metadata:

```json
{
  "source": "new_manual.pdf",
  "source_type": "manual",
  "page": 8,
  "chunk_id": "new_manual_5_after_submission_an_automatic_e_mail_will_be_sen_page_8_part_01",
  "score": 0.6,
  "snippet": "5. After submission an automatic e-mail will be sent to the e-mail ID using which the tenderer has registered. This e-mail would contain the Verification Code & the link to the e-mail verification page. 6. Please check your e-mail account, where you ...",
  "image_path": "data/structured/images\\page_8.jpg",
  "related_sentence": null
}
```

### Retrieved Chunk 7
- Chunk ID: `new_manual_the_moment_tenderer_clicks_on_submit_button_anothe_page_9_part_01`
- Document name: `new_manual.pdf`
- Source type: `manual`
- Page number: `9`
- Screenshot/image: `data/structured/images\page_9.jpg`
- Relevance score: `0.6`
- Retrieved excerpt:

The moment tenderer clicks on Submit button, another new window will be opened which gives two options (As shown in Screen - 6): Proceed to Profile Submission No Thanks, I will register Later on (Please note that it is mandatory for the Tenderers to ...

- Source metadata:

```json
{
  "source": "new_manual.pdf",
  "source_type": "manual",
  "page": 9,
  "chunk_id": "new_manual_the_moment_tenderer_clicks_on_submit_button_anothe_page_9_part_01",
  "score": 0.6,
  "snippet": "The moment tenderer clicks on Submit button, another new window will be opened which gives two options (As shown in Screen - 6): Proceed to Profile Submission No Thanks, I will register Later on (Please note that it is mandatory for the Tenderers to ...",
  "image_path": "data/structured/images\\page_9.jpg",
  "related_sentence": null
}
```

### Retrieved Chunk 8
- Chunk ID: `new_manual_documents_required_as_per_the_registration_type_op_page_25_part_01`
- Document name: `new_manual.pdf`
- Source type: `manual`
- Page number: `25`
- Screenshot/image: `data/structured/images\page_25.jpg`
- Relevance score: `0.6`
- Retrieved excerpt:

documents required as per the Registration Type opted to complete the registration process. Please note that the Tenderer should have to make payment from Bank or online. He has to upload scan copy of Payment slip or Challan form along with all the d...

- Source metadata:

```json
{
  "source": "new_manual.pdf",
  "source_type": "manual",
  "page": 25,
  "chunk_id": "new_manual_documents_required_as_per_the_registration_type_op_page_25_part_01",
  "score": 0.6,
  "snippet": "documents required as per the Registration Type opted to complete the registration process. Please note that the Tenderer should have to make payment from Bank or online. He has to upload scan copy of Payment slip or Challan form along with all the d...",
  "image_path": "data/structured/images\\page_25.jpg",
  "related_sentence": null
}
```

## 5. Source References

- Retrieved source: `new_manual.pdf`, page `5`, chunk `new_manual_this_page_allows_tenderers_consultants_etc_to_regi_page_5_part_01`, image `data/structured/images\page_5.jpg`.
- Retrieved source: `new_manual.pdf`, page `4`, chunk `new_manual_individual_consultant_international_page_4_part_01`, image `data/structured/images\page_4.jpg`.
- Retrieved source: `new_manual.pdf`, page `6`, chunk `new_manual_a_please_enter_the_unique_e_mail_id_this_e_mail_id_page_6_part_01`, image `data/structured/images\page_6.jpg`.
- Retrieved source: `new_manual.pdf`, page `21`, chunk `new_manual_after_verifying_the_card_information_payment_of_re_page_21_part_01`, image `data/structured/images\page_21.jpg`.
- Retrieved source: `new_manual.pdf`, page `3`, chunk `new_manual_flow_of_the_registration_process_page_3_part_01`, image `data/structured/images\page_3.jpg`.
- Retrieved source: `new_manual.pdf`, page `8`, chunk `new_manual_5_after_submission_an_automatic_e_mail_will_be_sen_page_8_part_01`, image `data/structured/images\page_8.jpg`.
- Retrieved source: `new_manual.pdf`, page `9`, chunk `new_manual_the_moment_tenderer_clicks_on_submit_button_anothe_page_9_part_01`, image `data/structured/images\page_9.jpg`.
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
- Total processing time: `4.78 seconds`
- Errors or warnings: `Not Available`
