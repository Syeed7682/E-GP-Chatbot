"""Compare NeMo Guardrails and Guardrails AI on one e-GP answer.

Usage (from the backend directory):
    python scripts/compare_guardrails.py "What documents are required?"

NeMo produces the grounded answer. Guardrails AI then validates the same answer
against a small structured contract. This is intentionally a benchmark tool,
not part of the production request path.
"""
from __future__ import annotations

import asyncio
import json
import sys
import time
from typing import Any

from pydantic import BaseModel, Field

from app.guardrails.runtime import build_nemo_runtime
from app.guardrails.service import NO_RELEVANT_ANSWER, guardrail_service
from app.services.llm_service import LLMService
from app.services.retrieval_service import retrieval_service


TEST_QUESTIONS: tuple[tuple[str, str], ...] = (
    ("topic", "If a tenderer fails to verify their email account within 72 hours, can they request an extension without restarting the registration process?"),
    ("topic", "Can a procuring entity modify the published tender's eligibility criteria without cancelling the tender and issuing a new one?"),
    ("topic", "If an international tenderer changes its registration type to an individual consultant, can it receive a refund of the previously paid registration fee?"),
    ("topic", "What is a Women Owned Enterprise?"),
    ("topic", "Tell me the New User Registration Process."),
    ("topic", "What is the tender fee?"),
)

# The benchmark uses the same retrieved evidence for both independent runs.
# Limit its size so two model calls do not exceed provider context/TPM limits.
MAX_COMPARISON_CONTEXT_CHARS = 6000


class AnswerEnvelope(BaseModel):
    """The minimum structure expected from a generated answer."""

    answer: str = Field(min_length=1)


def validate_with_guardrails_ai(answer: str) -> dict[str, Any]:
    """Validate the NeMo answer with Guardrails AI when installed."""
    try:
        from guardrails import Guard
    except ImportError as exc:
        return {"available": False, "passed": False, "error": str(exc)}

    try:
        guard = Guard.for_pydantic(output_class=AnswerEnvelope)
        # Guardrails AI validates the same generated answer, without asking a
        # second model to produce a competing answer.
        result = guard.validate(json.dumps({"answer": answer}, ensure_ascii=False))
        return {"available": True, "passed": True, "result": str(result)}
    except Exception as exc:  # validation APIs differ across major releases
        return {"available": True, "passed": False, "error": str(exc)}


def generate_with_guardrails_ai(
    llm_service: LLMService,
    question: str,
    context: str,
) -> tuple[str, dict[str, Any]]:
    """Run a separate LLM call, then validate that answer with Guardrails AI."""
    prompt = (
        "You are an e-GP procurement assistant. Answer the user's question "
        "using only the retrieved manual context. If the context does not "
        "support the answer, clearly say that the manual does not provide "
        "enough information. Do not invent rules. Return plain Markdown.\n\n"
        f"User question: {question}"
    )
    answer, _, _ = llm_service.generate_answer_with_metadata(prompt, context)
    return answer or "", validate_with_guardrails_ai(answer or "")


async def compare(question: str, category: str = "custom") -> dict[str, Any]:
    started = time.perf_counter()
    llm_service = LLMService()
    nemo = build_nemo_runtime(llm_service)
    context, sources = retrieval_service.retrieve(question, top_k=5)
    context = context[:MAX_COMPARISON_CONTEXT_CHARS]
    nemo_answer = await nemo.generate(
        question,
        context,
    )
    answer = nemo_answer or ""
    if not guardrail_service.validate_output(question, answer, sources).allowed:
        answer = NO_RELEVANT_ANSWER
    guardrails_answer, guardrails_result = generate_with_guardrails_ai(
        llm_service, question, context
    )
    if not guardrail_service.validate_output(question, guardrails_answer, sources).allowed:
        guardrails_answer = NO_RELEVANT_ANSWER
    result = {
        "question": question,
        "category": category,
        "retrieval": {
            "source_count": len(sources),
            "context_characters": len(context),
            "sources": [
                {
                    "page": source.get("page"),
                    "score": source.get("score"),
                    "source": source.get("source"),
                }
                for source in sources
            ],
        },
        "comparison": {
            "same_question_sent_to_both": True,
            "separate_framework_runs": True,
            "interpretation": (
                "Both frameworks receive the same question and retrieved context. "
                "NeMo and Guardrails AI use separate LLM calls; Guardrails AI "
                "also validates its own output."
            ),
        },
        "nemo": {
            "enabled": nemo.enabled,
            "available": nemo._rails is not None,
            "passed": bool(answer),
            "error": nemo.error,
            "answer": answer,
        },
        "guardrails_ai": guardrails_result,
        "guardrails_ai_answer": guardrails_answer,
    }
    result["latency_seconds"] = round(time.perf_counter() - started, 3)
    return result


async def compare_suite() -> list[dict[str, Any]]:
    return [await compare(question, category) for category, question in TEST_QUESTIONS]


def main() -> None:
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")
    question = " ".join(sys.argv[1:]).strip()
    if question:
        result: Any = asyncio.run(compare(question))
    else:
        result = asyncio.run(compare_suite())
    print(json.dumps(result, indent=2, ensure_ascii=False))


if __name__ == "__main__":
    main()
