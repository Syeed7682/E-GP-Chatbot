# Image-Based Questions in the e-GP Assistant

This document explains how the system answers questions that include an uploaded screenshot or picture of the e-GP portal.

## What users can ask

Users can upload an image and ask questions such as:

- What does this error message mean?
- Which step should I take next?
- Why is this field not accepting my information?
- What is shown on this e-GP screen?
- Which manual page explains this screen?
- Is this payment, registration, NID, tender, or submission screen correct?

The question may be written as text, attached to an image, or submitted with an image alone.

## Image-answer workflow

When an image is uploaded, the system follows this sequence:

```text
Uploaded image
    → Image validation
    → OCR text extraction
    → Visual and manual retrieval
    → Grounded LLM analysis
    → Answer with citations
```

### 1. Image submission

The frontend converts the image to Base64 and sends it to one of these endpoints:

- `POST /api/chat`
- `POST /api/chat/vision`

The image can be submitted with a normal user question or without additional text.

### 2. Image validation

The backend checks the image format, encoded content, and upload limits before processing it. Validation and sanitization are implemented in:

- `backend/app/core/security.py`
- `backend/app/api/chat.py`
- `backend/app/api/upload.py`

Invalid, corrupted, unsupported, or unsafe image data is rejected before OCR or model processing.

### 3. OCR extraction

The system extracts visible text from the image, including items such as:

- Error messages
- Screen titles
- Field labels
- Buttons
- Tender or registration identifiers
- Status messages

OCR processing is implemented in `backend/app/services/vision_service.py`.

### 4. Manual and visual retrieval

The extracted text, the user's question, and visual information from the image are used to find relevant e-GP manual content. Retrieval can use:

- OCR text matching
- Manual keywords and terminology
- Dense FAISS vector similarity
- Visual or screenshot similarity
- Keyword ranking and reranking

The main retrieval flow is implemented in:

- `backend/app/api/chat.py`
- `backend/app/services/retrieval_service.py`
- `backend/app/services/faiss_service.py`
- `backend/app/services/citation_service.py`

The active metadata source is `data/structured/metadata/pdf_manual.parquet`, with the corresponding FAISS index under `data/structured/indexes/`.

### 5. Grounded LLM analysis

The retrieved manual passages and image analysis are passed to the configured text or vision model through `backend/app/services/llm_service.py`.

The model is instructed to use the supplied manual evidence and avoid inventing unsupported procedures, fees, error meanings, or portal instructions.

### 6. Answer and citations

The response may include:

- An explanation of the screen or error
- Relevant numbered instructions
- The required field, button, or menu name
- The applicable manual page or section
- Related screenshots or source references
- A limitation message when the evidence is insufficient

## Example interaction

**User uploads:** A screenshot showing an e-GP registration error.

**User asks:**

> Why am I getting this error and how can I fix it?

**System behavior:**

1. Reads the error text from the screenshot.
2. Searches the active manual index for the error and related registration steps.
3. Compares the screen with relevant manual screenshots when available.
4. Generates an answer using the retrieved evidence.
5. Returns the likely cause, supported next steps, and citations.

## When the system cannot answer

If the image is blurry, contains no readable text, does not match the active manual, or lacks enough context, the assistant should say that it could not identify sufficient information.

It should not guess the meaning of an error or present an unsupported procedure as official guidance. The user can improve the result by uploading a clearer screenshot and including the exact question or screen purpose.

## Related implementation files

- `frontend/src/` — image selection, encoding, and API request handling
- `backend/app/api/chat.py` — image-question request flow
- `backend/app/api/upload.py` — uploaded-image processing endpoint
- `backend/app/services/vision_service.py` — OCR and vision processing
- `backend/app/services/retrieval_service.py` — manual retrieval and ranking
- `backend/app/services/llm_service.py` — grounded answer generation
- `backend/app/prompts/system_prompt.txt` — answer-grounding instructions
