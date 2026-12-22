"""Cross-encoder reranker for retrieved e-GP manual evidence."""
import logging
from typing import Any, Dict, List

logger = logging.getLogger(__name__)
_SHARED_RERANKER = None


class DocumentReranker:
    """Reranks retrieved candidate documents using cross-attention scoring."""

    def __init__(self, model_name: str = "BAAI/bge-reranker-v2-m3", use_fp16: bool = False):
        self.model_name = model_name
        self.use_fp16 = use_fp16
        self.model = None
        self._init_model()

    def _init_model(self) -> None:
        try:
            from FlagEmbedding import FlagReranker
            self.model = FlagReranker(self.model_name, use_fp16=self.use_fp16)
            logger.info("Initialized DocumentReranker: %s", self.model_name)
        except Exception as e:
            raise RuntimeError(
                f"Reranker model '{self.model_name}' could not be loaded. "
                "Install FlagEmbedding and ensure the model is available; "
                "heuristic reranking is disabled."
            ) from e
    def rerank(self, query: str, documents: List[Dict[str, Any]], top_k: int = 7) -> List[Dict[str, Any]]:
        """
        Reranks a list of candidate documents against the query.
        Returns the top_k most relevant documents with 'rerank_score'.
        """
        if not documents:
            return []

        try:
            pairs = [
                [query, (doc.get("text") or doc.get("content") or doc.get("page_content", ""))[:1024]]
                for doc in documents
            ]
            scores = self.model.compute_score(pairs, normalize=True)
            if not isinstance(scores, list):
                scores = [scores]
            ranked = sorted(zip(documents, scores), key=lambda x: x[1], reverse=True)
            return [{**doc, "rerank_score": float(score)} for doc, score in ranked[:top_k]]
        except Exception as e:
            raise RuntimeError("Cross-encoder reranking failed; refusing to use unreranked results.") from e


def get_shared_reranker() -> DocumentReranker:
    """Load the cross-encoder once and reuse it across retrieval service instances."""
    global _SHARED_RERANKER
    if _SHARED_RERANKER is None:
        _SHARED_RERANKER = DocumentReranker()
    return _SHARED_RERANKER

