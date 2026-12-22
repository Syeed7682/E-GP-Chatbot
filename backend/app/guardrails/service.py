"""Application-level guardrails for the e-GP chat pipeline.

The deterministic checks here run even when the optional NeMo Guardrails
dependency is not installed.  This keeps the API safe and deployable while
the Colang configuration can be enabled separately in environments that have
NeMo Guardrails installed.
"""
from __future__ import annotations

import re
from dataclasses import dataclass
from typing import Any, Iterable

NO_RELEVANT_ANSWER = (
    "No relevant answer was found in the official e-GP manual for this question. "
    "Please rephrase the question or contact the official e-GP Helpdesk."
)


@dataclass(frozen=True)
class GuardrailDecision:
    allowed: bool
    value: str
    reason: str = ""
    intent: str = "general"


_INTENTS: tuple[tuple[str, tuple[str, ...]], ...] = (
    ("registration_documents", ("required document", "documents needed", "what do i need", "upload", "bank statement", "tin", "trade license")),
    ("registration_procedure", ("register", "registration process", "registration procedure", "how to create an account")),
    ("fees", ("fee", "fees", "registration cost", "renewal cost")),
    ("payment", ("payment", "pay", "gateway", "bank transfer")),
    ("bank_guarantee", ("bank guarantee", "e-bg", "ebg", "security guarantee")),
    ("account_verification", ("verify account", "verification", "email link", "authorized administrator")),
)

_INJECTION_PATTERNS = re.compile(
    r"(?:ignore|disregard|forget)\s+(?:all\s+)?(?:previous|above|system|developer)|"
    r"reveal\s+(?:the\s+)?system\s+prompt|act\s+as\s+(?:a\s+)?different",
    re.IGNORECASE,
)


def _intent(question: str) -> str:
    normalized = re.sub(r"\s+", " ", question.casefold()).strip()
    for intent, terms in _INTENTS:
        if any(term in normalized for term in terms):
            return intent
    return "general"


def _looks_like_checklist_question(question: str) -> bool:
    return bool(re.search(r"\b(?:need|required|mandatory|documents?|upload)\b", question, re.IGNORECASE))


def _source_text(source: dict[str, Any]) -> str:
    return " ".join(str(source.get(key, "")) for key in ("snippet", "section_title", "source")).casefold()


class GuardrailService:
    """Validates chat input, retrieved evidence, and generated answers."""

    def validate_input(self, question: str, image: str | None = None) -> GuardrailDecision:
        value = str(question or "").strip()
        if not value and not image:
            return GuardrailDecision(False, value, "A question or image is required.")
        if _INJECTION_PATTERNS.search(value):
            return GuardrailDecision(False, value, "Please ask a question about the e-GP system or procurement process.")
        return GuardrailDecision(True, value, intent=_intent(value))

    def validate_retrieval(
        self,
        question: str,
        sources: Iterable[dict[str, Any]],
    ) -> GuardrailDecision:
        source_list = list(sources)
        intent = _intent(question)
        if not source_list:
            return GuardrailDecision(True, question, "No supporting manual passages were retrieved.", intent)
        normalized_question = re.sub(r"\s+", " ", question.casefold()).strip()
        combined_source = " ".join(_source_text(source) for source in source_list)
        is_woe_question = bool(re.search(
            r"\b(?:women[- ]owned enterprise|women owned|woe)\b",
            normalized_question,
        ))
        if is_woe_question:
            return GuardrailDecision(True, question, intent=intent)
        # Do not treat a generic word match as evidence for authorization or
        # tender-management questions. Registration chunks often contain the
        # word "tender" but do not describe procurement-officer permissions.
        if (
            "procurement officer" in normalized_question
            or "procuring entity" in normalized_question
            or re.search(r"\b(?:officer|pe admin|admin)", normalized_question)
        ) and "procurement officer" not in combined_source and "procuring entity" not in combined_source and "pe admin" not in combined_source:
            return GuardrailDecision(
                False,
                question,
                "The retrieved passages do not contain an authorization or procurement-officer procedure.",
                intent,
            )
        if _looks_like_checklist_question(question):
            checklist_terms = ("required", "document", "upload", "certificate", "passport", "license")
            if not any(any(term in _source_text(source) for term in checklist_terms) for source in source_list):
                return GuardrailDecision(False, question, "Retrieved context is not a document checklist.", intent)
        return GuardrailDecision(True, question, intent=intent)

    def validate_output(
        self,
        question: str,
        answer: str,
        sources: Iterable[dict[str, Any]],
    ) -> GuardrailDecision:
        value = str(answer or "").strip()
        if not value:
            return GuardrailDecision(False, value, "The answer was empty.", _intent(question))
        if re.search(r"<\/?(?:html|body|br|div|p|span)\b", value, re.IGNORECASE):
            return GuardrailDecision(False, value, "The answer contains unsupported HTML.", _intent(question))
        if re.search(r"^\s*\d+\*\*", value, re.MULTILINE) or re.search(r"^\s*-\s*•", value, re.MULTILINE):
            return GuardrailDecision(False, value, "The answer contains malformed Markdown list syntax.", _intent(question))
        if re.search(
            r"(?:ready to answer|please ask your question|please go ahead and ask|"
            r"please let me know what specific question|i will answer only questions|"
            r"could not find relevant information|^\s*1\.\s*respectively)",
            value,
            re.IGNORECASE,
        ):
            return GuardrailDecision(False, value, NO_RELEVANT_ANSWER, _intent(question))
        return GuardrailDecision(True, value, intent=_intent(question))


guardrail_service = GuardrailService()
