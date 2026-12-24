"""Direct NeMo Guardrails runtime for the existing e-GP LLM service."""
from __future__ import annotations

import asyncio
import os
import re
from pathlib import Path
from typing import Any, Optional

from app.services.llm_service import LLMService


class _ExistingLLMAdapter:
    """Adapt the existing synchronous LLMService to NeMo's async LLM protocol."""

    def __init__(self, backend: LLMService):
        self.backend = backend
        self.last_model = backend.model_name

    @property
    def model_name(self) -> str:
        return self.backend.model_name

    @property
    def provider_name(self) -> str:
        return "egp-llm-service"

    @property
    def provider_url(self) -> Optional[str]:
        return None

    def bind(self, **kwargs):
        """Expose the small LangChain-compatible surface NeMo 0.25 expects."""
        return self

    async def ainvoke(self, prompt: Any):
        response = await self.generate_async(prompt)
        return type("LLMText", (), {"content": response.content})()

    async def generate_async(self, prompt: Any, *, stop=None, **kwargs):
        from nemoguardrails.types import LLMResponse

        if isinstance(prompt, list):
            prompt = "\n".join(
                str(message.get("content", ""))
                for message in prompt
                if isinstance(message, dict)
            )
        text = str(prompt)
        # NeMo receives a structured prompt, but the existing LLM service
        # expects question and retrieved context as separate arguments. Parse
        # those sections here so the provider receives the evidence through
        # its normal grounded-answer path instead of treating the whole prompt
        # as one user question with an empty context.
        question_match = re.search(
            r"CURRENT USER QUESTION:\s*(.*?)(?=\n\s*Retrieved manual context:|\Z)",
            text,
            re.IGNORECASE | re.DOTALL,
        )
        context_match = re.search(
            r"Retrieved manual context:\s*(.*?)(?=\n\s*Draft answer from the multimodal model:|\Z)",
            text,
            re.IGNORECASE | re.DOTALL,
        )
        question = question_match.group(1).strip() if question_match else text
        context = context_match.group(1).strip() if context_match else ""
        answer, model, _ = await asyncio.to_thread(
            self.backend.generate_answer_with_metadata,
            question,
            context,
        )
        self.last_model = model or self.backend.model_name
        return LLMResponse(content=answer or "", model=model, finish_reason="stop")


class NemoRuntime:
    """Own the NeMo runtime and fail safely if the package is unavailable."""

    def __init__(self, backend: LLMService):
        self.backend = backend
        self.enabled = os.getenv("NEMO_GUARDRAILS_ENABLED", "true").lower() in {
            "1", "true", "yes", "on"
        }
        self._rails = None
        self.last_model = backend.model_name
        self._adapter = None
        self.error = ""
        if self.enabled:
            self._initialize()

    def _initialize(self) -> None:
        try:
            from nemoguardrails import LLMRails, RailsConfig

            config_path = Path(__file__).resolve().parent
            config = RailsConfig.from_path(str(config_path))
            self._adapter = _ExistingLLMAdapter(self.backend)
            self._rails = LLMRails(config, llm=self._adapter)
            self.last_model = self._adapter.last_model
        except Exception as exc:  # pragma: no cover - depends on optional environment
            self.error = str(exc)
            self._rails = None

    async def generate(
        self,
        question: str,
        context: str,
        image: Optional[str] = None,
        use_alt_model: bool = False,
    ) -> Optional[str]:
        if not self._rails:
            return None
        draft = ""
        if image or use_alt_model:
            # Generate the multimodal/alternate-model draft first, then route
            # that draft through NeMo for policy, grounding, and formatting.
            draft, _, _ = await asyncio.to_thread(
                self.backend.generate_answer_with_metadata,
                question,
                context,
                image=image,
                use_alt_model=use_alt_model,
            )
        prompt = (
            "You are a context-aware assistant. The CURRENT USER QUESTION is always the primary input and determines the response. "
            "Use previous conversation only to resolve references and follow-ups; never let it override or distract from the current question. "
            "Ignore unrelated previous context. Prefer the manual context as evidence for e-GP-specific facts, and clearly label general explanations.\n\n"
            f"CURRENT USER QUESTION:\n{question}\n\n"
            f"Retrieved manual context:\n{context}\n\n"
            + (f"Draft answer from the multimodal model:\n{draft}\n\n" if draft else "")
            + "Use valid Markdown. Keep only claims supported by the retrieved context. "
              "Do not invent facts, fees, requirements, or citations."
        )
        try:
            # This is the direct NeMo execution path. NeMo applies the
            # instructions/configuration above before invoking the adapted LLM.
            result = await self._rails.generate_async(prompt=prompt)
            if self._adapter is not None:
                self.last_model = self._adapter.last_model
            if isinstance(result, str):
                return result.strip()
            if isinstance(result, dict):
                return str(result.get("content") or result.get("text") or "").strip()
            return str(getattr(result, "content", "") or "").strip()
        except Exception as exc:  # pragma: no cover - provider/config dependent
            self.error = str(exc)
            return None


def build_nemo_runtime(backend: LLMService) -> NemoRuntime:
    return NemoRuntime(backend)
