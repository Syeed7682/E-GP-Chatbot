"""Tests for the active registration-manual retrieval pipeline."""
import sys
from pathlib import Path

BACKEND_DIR = Path(__file__).resolve().parent.parent
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

from app.services.embedding_service import EmbeddingService
from app.services.retrieval_service import (
    RetrievalService,
    expand_related_chunks,
    retrieval_service,
)


def test_embedding_provider_failure_disables_semantic_search():
    class FailedInferenceClient:
        def feature_extraction(self, *args, **kwargs):
            raise RuntimeError("inference unavailable")

    service = EmbeddingService.__new__(EmbeddingService)
    service.model_name = "test-model"
    service.token = ""
    service.dimension = 1024
    service._hf_client = FailedInferenceClient()
    service._local_model = None
    service._mode = "hf_api"

    vector = service.embed_text("registration manual query")

    assert vector.shape == (1024,)
    assert service.semantic_search_available is False
    assert service._hf_client is None


def test_retrieval_service_ready():
    assert retrieval_service.load_index_if_needed() is True


def test_current_registration_retrieval_uses_active_corpus():
    retrieval_service.load_index_if_needed()
    context, sources = retrieval_service.retrieve(
        "What documents are required for a national tenderer during registration?",
        top_k=5,
    )
    assert sources
    assert "registration" in context.lower()
    assert max(source.get("page", 0) for source in sources) <= 27


def test_current_registration_query_retrieves_multiple_user_types():
    retrieval_service.load_index_if_needed()
    context, sources = retrieval_service.retrieve(
        "Compare the required registration documents for national and international users.",
        top_k=5,
    )
    assert len(sources) >= 2
    assert "national" in context.lower()
    assert "international" in context.lower()


def test_section_expansion_keeps_split_chunks_together():
    records = [
        {"document_id": "manual", "section_id": "registration", "procedure_id": "docs", "chunk_id": "a"},
        {"document_id": "manual", "section_id": "registration", "procedure_id": "docs", "chunk_id": "b"},
        {"document_id": "manual", "section_id": "other", "procedure_id": "docs", "chunk_id": "c"},
    ]
    expanded = expand_related_chunks(records, [records[0]], window=0, max_chunks=10)
    assert [chunk["chunk_id"] for chunk in expanded[:2]] == ["a", "b"]


def test_dense_only_retrieval_skips_keyword_ranker():
    class DenseEmbedding:
        semantic_search_available = True

        def embed_text(self, question):
            return [1.0]

    dense_chunk = {
        "chunk_id": 1,
        "page": 3,
        "source": "registration manual",
        "text": "The dense result is returned from the registration manual.",
    }

    class DenseIndex:
        index = object()
        metadata = [dense_chunk]

        def load(self):
            return True

        def search(self, query_vector, top_k):
            return [{"score": 0.8, "chunk": dense_chunk}]

    class EmptyQA:
        def search(self, question, limit=3):
            return []

    retrieval = RetrievalService(emb_service=DenseEmbedding(), f_service=DenseIndex(), q_service=EmptyQA())

    def fail_if_keyword_ranker_runs(*args, **kwargs):
        raise AssertionError("dense-only retrieval must not run keyword ranking")

    retrieval._keyword_rank = fail_if_keyword_ranker_runs
    context, sources = retrieval.retrieve("registration question", use_keyword_search=False)

    assert "dense result" in context
    assert [source["page"] for source in sources] == [3]
