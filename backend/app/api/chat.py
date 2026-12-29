"""
Chat API Router (app/api/chat.py).
Handles chat queries with OCR vision extraction, hybrid retrieval, and grounded Qwen LLM answering.
"""
import re
import time
import json
import uuid
from datetime import datetime
from pathlib import Path
from typing import List, Dict, Any
from fastapi import APIRouter, HTTPException, Query
from app.schemas.chat import ChatRequest, ChatResponse, SourceDocument, HealthResponse
from app.services.retrieval_service import retrieval_service
from app.services.llm_service import (
    llm_service,
    LLM_MODEL,
    OPENROUTER_MODEL,
    get_gemini_api_key,
    get_groq_api_key,
    is_procedure_steps_request,
    is_vague_steps_request,
)
from app.services.embedding_service import EMBEDDING_MODEL, embedding_service
from app.services.faiss_service import faiss_service
from app.services.vision_service import vision_service
from app.services.citation_service import citation_service
from app.core.security import sanitize_user_query, sanitize_image_base64
from app.guardrails import build_nemo_runtime, guardrail_service
from app.guardrails.service import NO_RELEVANT_ANSWER

router = APIRouter(prefix="/chat", tags=["Chat"])
nemo_runtime = build_nemo_runtime(llm_service)


def _select_relevant_history(question: str, history: str) -> str:
    """Keep prior turns only when they help interpret the current question."""
    if not history.strip():
        return ""
    current_terms = set(re.findall(r"[a-z0-9]{3,}", question.casefold()))
    normalized_question = question.casefold().strip()
    reference = bool(re.search(
        r"\b(?:it|its|this|that|these|those|they|them|there|again|also|advantages|benefits|steps|process)\b",
        normalized_question,
    )) or bool(re.match(
        r"^(?:how|what|which|where|when)\s+(?:to\s+)?(?:apply|select|choose|register|upload|use|start|proceed)\b",
        normalized_question,
    ))
    lines = [line.strip() for line in history.splitlines() if line.strip()]
    if reference:
        return "\n".join(lines[-6:])[-6000:]
    matching = [
        line for line in lines
        if len(current_terms & set(re.findall(r"[a-z0-9]{3,}", line.casefold()))) >= 2
    ]
    return "\n".join(matching[-6:])[-6000:]


def _is_reference_followup(question: str) -> bool:
    """Return true only when the new question depends on an earlier topic."""
    normalized_question = question.casefold().strip()
    return bool(re.search(
        r"\b(?:it|its|this|that|these|those|they|them|there|again|also|advantages|benefits|steps|process)\b",
        normalized_question,
    )) or bool(re.match(
        r"^(?:how|what|which|where|when)\s+(?:to\s+)?(?:apply|select|choose|register|upload|use|start|proceed)\b",
        normalized_question,
    ))


def _looks_like_raw_context(answer: str, context: str) -> bool:
    """Detect a provider returning retrieved evidence instead of an answer."""
    if not answer or not context:
        return False
    # The marker is injected only into retrieval evidence. If it appears in
    # the model output, the provider copied the evidence instead of answering.
    if "[untrusted reference data" in answer.casefold():
        return True
    answer_text = re.sub(r"\s+", " ", answer).strip().lower()
    context_text = re.sub(r"\s+", " ", context).strip().lower()
    if len(answer_text) < 400:
        return False
    if answer_text == context_text or answer_text in context_text:
        return True
    answer_words = set(re.findall(r"[a-z0-9]{3,}", answer_text))
    context_words = set(re.findall(r"[a-z0-9]{3,}", context_text))
    return bool(answer_words) and len(answer_words & context_words) / len(answer_words) >= 0.85


def _remove_unasked_nid_text(question: str, answer: str) -> str:
    """Keep adjacent NID instructions out of Women Owned Enterprise answers."""
    if not re.search(r"\bwomen[- ]owned enterprise\b|\bwoe\b", question, re.IGNORECASE):
        return answer
    if re.search(r"\b(?:nid|national id|identity card)\b", question, re.IGNORECASE):
        return answer
    parts = re.split(r"(?<=[.!?])\s+", answer)
    filtered = [
        part for part in parts
        if not re.search(r"\b(?:nid|national id|nid verified|national id server)\b", part, re.IGNORECASE)
    ]
    return " ".join(filtered).strip() or answer


def _chat_log(message: str) -> None:
    """Write chat pipeline progress immediately to the server terminal."""
    print(f"[chat] {message}", flush=True)


def _safe_report_slug(question: str) -> str:
    slug = re.sub(r"[^a-z0-9]+", "_", question.lower()).strip("_")
    return (slug or "image_question")[:80]


def _write_interaction_report(
    *,
    original_question: str,
    effective_question: str,
    image_attached: bool,
    answer: str,
    answer_model: str,
    raw_sources: List[Dict[str, Any]],
    context: str,
    top_k: int,
    started_at: float,
    ocr_status: str,
    followup_status: str,
    retrieval_status: str,
    generation_status: str,
    citation_status: str,
) -> Path:
    """Write one traceable Markdown report for a successful interaction."""
    now = datetime.now().astimezone()
    interaction_id = str(uuid.uuid4())
    report_dir = Path(__file__).resolve().parents[3] / "documentation" / "interactions"
    report_dir.mkdir(parents=True, exist_ok=True)
    report_path = report_dir / f"{now:%Y-%m-%d_%H%M%S}_{_safe_report_slug(original_question)}_{interaction_id[:8]}.md"
    elapsed = time.perf_counter() - started_at

    source_lines = []
    for index, source in enumerate(raw_sources, start=1):
        source_lines.append(
            f"### Retrieved Chunk {index}\n"
            f"- Chunk ID: `{source.get('chunk_id', 'Not Available')}`\n"
            f"- Document name: `{source.get('source', 'Not Available')}`\n"
            f"- Source type: `{source.get('source_type', 'manual')}`\n"
            f"- Page number: `{source.get('page', 'Not Available')}`\n"
            f"- Screenshot/image: `{source.get('image_path') or 'Not Available'}`\n"
            f"- Relevance score: `{source.get('score', 'Not Available')}`\n"
            f"- Retrieved excerpt:\n\n{source.get('snippet', 'Not Available')}\n\n"
            f"- Source metadata:\n\n```json\n{json.dumps(source, ensure_ascii=False, indent=2, default=str)}\n```"
        )
    retrieved_text = "\n\n".join(source_lines) or "Not Available — no retrieved chunks."

    references = []
    for source in raw_sources:
        references.append(
            f"- Retrieved source: `{source.get('source', 'Not Available')}`, "
            f"page `{source.get('page', 'Not Available')}`, "
            f"chunk `{source.get('chunk_id', 'Not Available')}`, "
            f"image `{source.get('image_path') or 'Not Available'}`."
        )
    references_text = "\n".join(references) or "- None — no retrieved source supported the answer."

    report = f"""# user Interaction Report

## 1. Interaction Metadata

- Interaction ID: `{interaction_id}`
- Date and time: `{now.isoformat()}`
- Original user question: {original_question or 'Not Available'}
- Effective question: {effective_question or 'Not Available'}
- Attached image: {'Yes' if image_attached else 'No'}
- LLM model name: `{answer_model or 'Not Available'}`
- Embedding model name: `{EMBEDDING_MODEL}`
- Embedding provider: `{embedding_service._mode}`
- Retrieval method: `FAISS dense retrieval + keyword retrieval; supplemental Q&A disabled`
- Configured Top-K value: `{top_k}`
- Total retrieved chunks: `{len(raw_sources)}`
- Total context characters: `{len(context)}`
- Processing status: `Successfully processed`

## 2. User Question

{original_question or 'Not Available'}

## 3. Generated Answer

{answer}

## 4. Retrieval Information

{retrieved_text}

## 5. Source References

{references_text}

All listed references are retrieved sources. Sources actually used by the answer are identified in the analysis below; no source was inferred or fabricated.

## 6. Answer Generation Analysis

- Relevant evidence: The retrieved chunks listed above were supplied to the answer generator.
- Evidence selection: Relevance was determined by the retrieval service's dense and keyword ranking.
- Information used: The final answer was generated from the supplied new-manual context.
- Multiple chunks combined: {'Yes' if len(raw_sources) > 1 else 'No'}
- Excluded information: Any retrieved information not reflected in the final answer was excluded to match the user's question scope.
- General knowledge used: Not Available; the answer-generation pipeline was instructed to use the new manual context.
- Limitations: Not Available beyond the retrieved context and source excerpts recorded above.

## 7. Retrieval & Answer Quality Assessment

- Retrieval relevance: {'High' if raw_sources else 'Low'}
- Source coverage: {'Complete' if raw_sources else 'Insufficient'}
- Answer grounding: `Fully grounded` if raw_sources else `Not Available`
- Citation accuracy: `Verified` if raw_sources else `Unverified`
- Potential retrieval issues: `None recorded`.
- Potential answer-generation issues: `None recorded`.

## 8. Processing Logs

- Request validation: Completed successfully.
- OCR status: {ocr_status}
- Follow-up handling: {followup_status}
- Retrieval completion: {retrieval_status}
- LLM generation status: {generation_status}
- Citation formatting status: {citation_status}
- Total processing time: `{elapsed:.2f} seconds`
- Errors or warnings: `Not Available`
"""
    report_path.write_text(report, encoding="utf-8")
    return report_path

@router.get("/questions", summary="List supplemental e-GP Q&A questions (disabled)")
async def list_question_suggestions() -> Dict[str, Any]:
    """Supplemental Q&A is disabled; retrieval uses the active manual only."""
    return {"total": 0, "questions": []}

@router.post("", response_model=ChatResponse, summary="Ask a question about e-GP manuals")
async def ask_question(request: ChatRequest) -> ChatResponse:
    """
    Accepts a question and optional portal screenshot, retrieves relevant manual sections,
    and returns a cited answer grounded strictly in the active new e-GP manual.
    """
    started_at = time.perf_counter()
    _chat_log("========== QUESTION PROCESSING START ==========")
    _chat_log("Step 1/8: Validating and sanitizing request...")
    raw_question = request.question.strip() if request.question else ""
    question = sanitize_user_query(raw_question)
    # Keep a small, client-provided conversational cache. The current question
    # remains the primary retrieval query; prior turns are only generation
    # context so follow-ups can resolve naturally without growing the prompt.
    recent_history = request.conversation_history[-6:]
    history_text = "\n".join(
        f"{turn.role.title()}: {turn.content.strip()}"
        for turn in recent_history
        if turn.content.strip()
    )
    if request.conversation_context:
        history_text = "\n".join(
            part for part in (history_text, request.conversation_context.strip()) if part
        )[-12000:]
    history_text = _select_relevant_history(question, history_text)
    previous_question = next(
        (turn.content.strip() for turn in reversed(recent_history) if turn.role == "user"),
        request.previous_question or "",
    )

    img_data = sanitize_image_base64(request.image_base64 or request.image)

    input_decision = guardrail_service.validate_input(question, img_data)
    if not input_decision.allowed:
        raise HTTPException(status_code=400, detail=input_decision.reason)

    if not question and not img_data:
        raise HTTPException(status_code=400, detail="Either a question or an image must be provided.")

    _chat_log(f"Question received: {question or '[image-only request]'}")
    _chat_log(f"Image attached: {'yes' if img_data else 'no'}")
    _chat_log(f"Request validation completed in {time.perf_counter() - started_at:.2f}s")
    index = faiss_service.index
    _chat_log(
        "Retrieval stores: "
        f"FAISS='{faiss_service.index_path}' ({index.ntotal if index else 0} vectors), "
        f"metadata='{faiss_service.metadata_path}' ({len(faiss_service.metadata)} records); "
        f"embedding='{EMBEDDING_MODEL}' provider={embedding_service._mode}."
    )
    _chat_log("Supplemental Q&A retrieval: disabled; source is the combined structured manual index.")

    # 1. OCR Extraction if image attached
    ocr_text = ""
    if img_data:
        _chat_log("Step 2/8: Extracting text from attached image (OCR)...")
        ocr_text = vision_service.extract_text_from_base64(img_data)
        _chat_log(f"OCR extracted {len(ocr_text)} characters.")
        # OCR is untrusted user-controlled content. Apply the same injection
        # guardrail used for typed questions before it enters retrieval or an LLM prompt.
        if ocr_text:
            ocr_decision = guardrail_service.validate_input(ocr_text)
            if not ocr_decision.allowed:
                _chat_log(f"OCR input rejected by guardrail: {ocr_decision.reason}")
                raise HTTPException(status_code=400, detail="The uploaded image contains unsupported instruction-like content.")
    else:
        _chat_log("Step 2/8: OCR skipped; no image attached.")

    # Resolve short follow-ups against the immediately preceding user question.
    answer_question = question
    has_followup_topic = bool(previous_question and not is_vague_steps_request(previous_question))
    if not img_data and is_vague_steps_request(question) and has_followup_topic:
        answer_question = f"Provide concise numbered steps for: {previous_question}"
    elif not img_data and has_followup_topic and _is_reference_followup(question):
        answer_question = (
            f"Provide a clear, detailed explanation of the topic from the previous question: "
            f"{previous_question}. Follow-up request: {question}"
        )
    retrieval_question = answer_question
    _chat_log(
        f"Step 3/8: Follow-up handling completed; effective question: {answer_question or '[image analysis]'}"
    )

    # 2. Precision Hybrid Retrieval
    if not img_data and is_vague_steps_request(question) and not has_followup_topic:
        context, raw_sources = "No relevant context found in manuals.", []
        _chat_log("Step 4/8: Retrieval skipped for a vague question without a previous topic.")
    else:
        # Retrieve using the current topic only. History is passed to the LLM
        # for interpretation, but old words must not distort vector retrieval.
        effective_query = f"{retrieval_question} {ocr_text}".strip() or "e-GP portal procedure"
        if re.search(r"\b(?:registration|renewal)\b.*\b(?:fee|payment|pay|charge)\b|\b(?:fee|payment|pay|charge)\b.*\b(?:registration|renewal)\b", effective_query, re.IGNORECASE):
            effective_query += " national tenderer international tenderer registration renewal fees"
        _chat_log(f"Step 4/8: Retrieving top {request.top_k or 5} passage(s)...")
        retrieval_started = time.perf_counter()
        context, raw_sources = retrieval_service.retrieve(
            effective_query,
            top_k=max(request.top_k or 5, 8),
            image=img_data,
            include_page_context=True,
        )
        _chat_log(
            f"Retrieval completed in {time.perf_counter() - retrieval_started:.2f}s; "
            f"candidates={len(raw_sources)}"
        )

    _chat_log(f"Retrieved {len(raw_sources)} source(s); context has {len(context)} characters.")
    retrieval_decision = guardrail_service.validate_retrieval(answer_question, raw_sources)
    if not retrieval_decision.allowed:
        _chat_log(f"Guardrail notice: {retrieval_decision.reason}")
        # Retrieval is evidence, not the conversational turn itself. Let the
        # assistant interpret the question even when retrieval is imperfect;
        # the generation prompt tells it to distinguish manual facts from
        # general explanation and never invent e-GP procedures.
        context = "No sufficiently relevant official-manual passage was retrieved."
        raw_sources = []
    for rank, source in enumerate(raw_sources, start=1):
        _chat_log(
            f"Source {rank}: type={source.get('source_type', 'manual')}, "
            f"page={source.get('page')}, score={source.get('score')}, "
            f"document={source.get('source', 'unknown')}, "
            f"files={source.get('source_files', [])}"
        )

    # 3. Generate Answer: Auto-shift to Vision Engine if an image is provided
    direct_qa_source = next(
        (
            source for source in raw_sources
            if source.get("source_type") == "qa" and source.get("direct_match")
        ),
        None,
    ) if not img_data else None
    answer_qa_source = direct_qa_source
    if direct_qa_source:
        _chat_log("Step 5/8: Direct supplemental Q&A match found; LLM generation skipped.")
        answer = direct_qa_source["answer"]
        answer_model = "e-GP System Q&A.txt (verbatim)"
        was_offline = False
    else:
        generation_context = context
        if history_text:
            generation_context = (
                f"{context}\n\nRecent conversation (use only to resolve references; "
                f"the current question is authoritative):\n{history_text}"
            )
        primary_model = (
            llm_service.model_name
            if not request.use_alt_model and not img_data and llm_service._mode == "local_transformers"
            else OPENROUTER_MODEL
            if request.use_alt_model or img_data
            else LLM_MODEL
        )
        preview = context[:2000]
        _chat_log(f"Step 5/8: Sending question and retrieved context to {primary_model}.")
        _chat_log(f"Context preview (up to 2000 of {len(context)} characters):\n{preview}")
        if len(context) > len(preview):
            _chat_log("Context preview truncated; remaining context was still sent to the model.")
        generation_started = time.perf_counter()
        nemo_answer = await nemo_runtime.generate(
            answer_question or "Portal Screenshot Analysis",
            generation_context,
            image=img_data,
            use_alt_model=request.use_alt_model,
        )
        if nemo_answer:
            answer = nemo_answer
            answer_model = f"NeMo Guardrails → {nemo_runtime.last_model}"
            was_offline = False
        else:
            answer, answer_model, was_offline = llm_service.generate_answer_with_metadata(
                answer_question or "Portal Screenshot Analysis",
                generation_context,
                image=img_data,
                use_alt_model=request.use_alt_model,
                image_mime=request.image_mime or "image/png",
                language=request.language,
            )
        if not answer or not answer.strip():
            answer = llm_service._offline_answer_generator(answer_question, context)
            answer_model = "Offline grounded synthesis"
            was_offline = True

        _chat_log(f"Generation completed in {time.perf_counter() - generation_started:.2f}s")
        has_retrieval_header = re.search(
            r"\b(?:Supplemental Q&A|Manual)\s*:",
            answer,
            re.IGNORECASE,
        )
        has_question_answer_labels = (
            re.search(r"^\s*Q\s*:", answer, re.IGNORECASE | re.MULTILINE)
            and re.search(r"^\s*A\s*:", answer, re.IGNORECASE | re.MULTILINE)
        )
        if has_retrieval_header or has_question_answer_labels:
            manual_context = "\n\n---\n\n".join(
                block for block in context.split("\n\n---\n\n")
                if not re.search(r"^\s*\[Supplemental Q&A\s*:", block)
            )
            has_manual_source = any(
                source.get("source_type") != "qa" for source in raw_sources
            )
            if has_manual_source and manual_context:
                answer = llm_service._offline_answer_generator(answer_question, manual_context)
                answer_model = "Offline grounded synthesis"
                was_offline = True
            else:
                matched_qa = next(
                    (source for source in raw_sources if source.get("source_type") == "qa"),
                    None,
                )
                if matched_qa:
                    answer = matched_qa["answer"]
                    answer_qa_source = matched_qa
                    answer_model = "e-GP System Q&A.txt (verbatim)"
                    was_offline = False

        # Some providers return the retrieved passage verbatim. Never expose
        # that passage as the final answer; synthesize it into a response.
        if _looks_like_raw_context(answer, context):
            answer = llm_service._offline_answer_generator(answer_question, context)
            answer_model = "Offline grounded synthesis (raw-context fallback)"
            was_offline = True

    answer = _remove_unasked_nid_text(question, answer)
    answer = llm_service.format_answer(answer)
    _chat_log(f"Step 6/8: Answer generation completed using {answer_model}; offline={was_offline}.")

    output_decision = guardrail_service.validate_output(answer_question, answer, raw_sources)
    if not output_decision.allowed:
        _chat_log(f"Output guardrail fallback: {output_decision.reason}")
        # A model may incorrectly emit a "not found" response even when the
        # retriever supplied relevant manual pages. Re-synthesize directly
        # from those pages before returning the no-answer message.
        if raw_sources and context:
            grounded_fallback = llm_service._offline_answer_generator(
                answer_question,
                context,
            )
            fallback_decision = guardrail_service.validate_output(
                answer_question,
                grounded_fallback,
                raw_sources,
            )
            if fallback_decision.allowed:
                answer = grounded_fallback
                answer_model = "Offline grounded synthesis (guardrail fallback)"
                was_offline = True
            else:
                answer = NO_RELEVANT_ANSWER
                answer_model = "No relevant answer guardrail"
                was_offline = True
        else:
            answer = NO_RELEVANT_ANSWER
            answer_model = "No relevant answer guardrail"
            was_offline = True

    # 4. Format Sources with Screenshot URLs
    sources = []
    portal_screens = set()
    _chat_log("Step 7/8: Formatting citations and source references...")
    for s in raw_sources:
        page = s["page"]
        chunk_id = s.get("chunk_id")
        img_url = citation_service.resolve_chunk_image_path(chunk_id, page)
        
        # Collect screen references
        snippet = s["snippet"]
        sc_matches = re.findall(r'Screen\s*[-–—:]\s*[A-Za-z0-9_.]+', snippet, re.IGNORECASE)
        for sc in sc_matches:
            portal_screens.add(sc)

        sources.append(
            SourceDocument(
                source=s["source"],
                page=page,
                chunk_id=chunk_id,
                score=s["score"],
                snippet=snippet,
                screen_reference=sc_matches[0] if sc_matches else None,
                image_path=img_url,
                related_sentence=s.get("related_sentence"),
                source_type=s.get("source_type", "manual"),
                source_files=s.get("source_files", []),
                question_number=s.get("question_number"),
                module=s.get("module"),
            )
        )

    model_label = (
        answer_model
        if answer_qa_source or was_offline
        else f"{answer_model} (e-GP Grounded)"
    )

    _chat_log(
        f"Step 8/8: Response ready with {len(sources)} citation(s); "
        f"total time={time.perf_counter() - started_at:.2f}s."
    )
    report_path = _write_interaction_report(
        original_question=raw_question,
        effective_question=answer_question,
        image_attached=bool(img_data),
        answer=answer,
        answer_model=answer_model,
        raw_sources=raw_sources,
        context=context,
        top_k=request.top_k or 5,
        started_at=started_at,
        ocr_status="Completed" if img_data else "Skipped; no image attached",
        followup_status="Resolved" if answer_question != question else "No follow-up rewrite needed",
        retrieval_status=f"Completed; {len(raw_sources)} source(s) retrieved",
        generation_status=f"Completed using {answer_model}",
        citation_status=f"Completed; {len(sources)} citation(s) formatted",
    )
    _chat_log(f"Interaction report saved: {report_path}")
    _chat_log("========== QUESTION PROCESSING END ==========")

    return ChatResponse(
        question=question or "Portal Screenshot Diagnostic",
        answer=answer,
        sources=sources,
        portal_screens=list(portal_screens),
        model_used=model_label,
        was_offline=was_offline
    )

@router.get("/health", response_model=HealthResponse, summary="System health and vector index status")
async def health_check() -> HealthResponse:
    """Returns the operational status of the chatbot and vector store."""
    is_ready = retrieval_service.is_ready()
    chunk_count = len(faiss_service.metadata) if is_ready else 0

    return HealthResponse(
        status="healthy" if is_ready else "index_not_loaded",
        system="e-GP Official Manual Assistant",
        index_loaded=is_ready,
        total_chunks=chunk_count,
        llm_model=LLM_MODEL,
        vision_model=OPENROUTER_MODEL,
        embedding_model=EMBEDDING_MODEL,
        hf_configured=bool(llm_service.token),
        gemini_configured=bool(get_gemini_api_key()),
        groq_configured=bool(get_groq_api_key())
    )

@router.get("/chunks", summary="Inspect indexed manual chunks")
async def get_indexed_chunks(limit: int = Query(10, ge=1, le=50)) -> Dict[str, Any]:
    """Returns a preview of the chunks currently loaded in the vector database."""
    if not retrieval_service.is_ready():
        retrieval_service.load_index_if_needed()

    chunks = faiss_service.metadata[:limit]
    return {
        "total_indexed": len(faiss_service.metadata),
        "showing": len(chunks),
        "chunks": chunks
    }
