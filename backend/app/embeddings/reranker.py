"""Cross-encoder reranker for retrieved e-GP manual evidence."""
import json
import logging
import os
import re
import requests
from typing import Any, Dict, List

logger = logging.getLogger(__name__)
_SHARED_RERANKER = None


class DocumentReranker:
    """Reranks retrieved documents through OpenRouter instead of a local model."""

    def __init__(self, model_name: str | None = None, use_fp16: bool = False):
        self.model_name = model_name or os.getenv("OPENROUTER_MODEL", "")
        self.use_fp16 = use_fp16
        self.api_key = os.getenv("OPENROUTER_API_KEY", "").strip()
        self.timeout = float(os.getenv("RERANKER_REQUEST_TIMEOUT", "15"))
        logger.info("Initialized OpenRouter reranker: %s", self.model_name)

    @staticmethod
    def _lexical_score(query: str, text: str) -> float:
        terms = set(re.findall(r"[a-z0-9]+", query.lower()))
        words = set(re.findall(r"[a-z0-9]+", text.lower()))
        return len(terms & words) / max(len(terms), 1)

    def _fallback(self, query: str, documents: List[Dict[str, Any]], top_k: int) -> List[Dict[str, Any]]:
        ranked = sorted(
            documents,
            key=lambda doc: self._lexical_score(
                query, doc.get("text") or doc.get("content") or doc.get("page_content", "")
            ),
            reverse=True,
        )
        return [{**doc, "rerank_score": self._lexical_score(
            query, doc.get("text") or doc.get("content") or doc.get("page_content", "")
        )} for doc in ranked[:top_k]]
    def rerank(self, query: str, documents: List[Dict[str, Any]], top_k: int = 7) -> List[Dict[str, Any]]:
        """
        Reranks a list of candidate documents against the query.
        Returns the top_k most relevant documents with 'rerank_score'.
        """
        if not documents:
            return []

        if not self.api_key or not self.model_name:
            return self._fallback(query, documents, top_k)
        numbered = "\n".join(
            f"{i}: {(doc.get('text') or doc.get('content') or doc.get('page_content', ''))[:1200]}"
            for i, doc in enumerate(documents)
        )
        payload = {
            "model": self.model_name,
            "temperature": 0,
            "max_tokens": max(128, len(documents) * 12),
            "messages": [
                {"role": "system", "content": "Return only a JSON array of objects with keys index and score. Score each passage from 0 to 1 for relevance to the query."},
                {"role": "user", "content": f"Query: {query}\nPassages:\n{numbered}"},
            ],
        }
        try:
            response = requests.post(
                "https://openrouter.ai/api/v1/chat/completions",
                headers={"Authorization": f"Bearer {self.api_key}", "Content-Type": "application/json"},
                json=payload,
                timeout=self.timeout,
            )
            response.raise_for_status()
            content = response.json()["choices"][0]["message"].get("content", "")
            content = re.sub(r"^```(?:json)?|```$", "", content.strip()).strip()
            scores = json.loads(content)
            by_index = {
                int(item["index"]): max(0.0, min(1.0, float(item["score"])))
                for item in scores
            }
            ranked = sorted(
                ((doc, by_index.get(i, 0.0)) for i, doc in enumerate(documents)),
                key=lambda item: item[1], reverse=True,
            )
            return [{**doc, "rerank_score": score} for doc, score in ranked[:top_k]]
        except Exception as exc:
            logger.warning("OpenRouter reranking failed; using lexical fallback: %s", exc)
            return self._fallback(query, documents, top_k)


def get_shared_reranker() -> DocumentReranker:
    """Load the cross-encoder once and reuse it across retrieval service instances."""
    global _SHARED_RERANKER
    if _SHARED_RERANKER is None:
        _SHARED_RERANKER = DocumentReranker()
    return _SHARED_RERANKER

