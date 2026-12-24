"""
Chat Schemas (app/schemas/chat.py).
Defines request and response structures for the chat API.
"""
from typing import List, Literal, Optional, Union
from pydantic import BaseModel, Field, field_validator

class ChatMessage(BaseModel):
    """One prior turn supplied by the client for conversational context."""
    role: Literal["user", "assistant"]
    content: str = Field(..., min_length=1, max_length=6000)


class ChatRequest(BaseModel):
    """Payload for submitting a chat query."""
    question: str = Field(..., description="User query text", min_length=1)
    conversation_history: List[ChatMessage] = Field(
        default_factory=list,
        description="Previous conversation turns, newest turns are most useful",
    )
    conversation_context: Optional[str] = Field(
        None,
        max_length=12000,
        description="Formatted previous conversation context from the client",
    )
    previous_question: Optional[str] = Field(None, description="Previous user question for resolving a short follow-up")
    image: Optional[str] = Field(None, description="Base64 encoded screenshot or image URL")
    image_base64: Optional[str] = Field(None, description="Alias for image base64")
    image_name: Optional[str] = Field(None, description="Optional uploaded image filename")
    image_mime: Optional[str] = Field("image/png", description="MIME type of the uploaded image")
    top_k: Optional[int] = Field(5, description="Number of manual chunks to retrieve", ge=1, le=20)
    use_alt_model: bool = Field(False, description="Use the E2 Groq vision-language model")
    language: str = Field("en", pattern="^(en|bn)$", description="Response language: English or Bangla")

    @field_validator("question", "previous_question", mode="before")
    @classmethod
    def coerce_text(cls, value):
        """Accept numeric JSON values while keeping the internal API text-based."""
        if value is None:
            return value
        return str(value).strip()

    @field_validator("top_k", mode="before")
    @classmethod
    def coerce_top_k(cls, value):
        """Accept integer top_k values sent either as JSON numbers or strings."""
        if value is None or value == "":
            return None
        if isinstance(value, bool):
            raise ValueError("top_k must be an integer, not a boolean")
        try:
            return int(value)
        except (TypeError, ValueError) as exc:
            raise ValueError("top_k must be an integer") from exc

class SourceDocument(BaseModel):
    """Reference to a manual passage or supplemental Q&A entry."""
    source: str = Field("Official e-GP Procuring Entity Manual", description="Document name")
    page: Optional[int] = Field(None, description="Page number in official PDF, when applicable")
    chunk_id: Optional[Union[int, str]] = Field(None, description="Unique indexed chunk, when applicable")
    score: float = Field(..., description="Relevance similarity score")
    snippet: str = Field(..., description="Representative excerpt text")
    screen_reference: Optional[str] = Field(None, description="Portal screen identifier (e.g. Screen - D50)")
    image_path: Optional[str] = Field(None, description="Extracted screenshot image path if available")
    related_sentence: Optional[str] = Field(None, description="Related sentence or caption for the image")
    source_type: str = Field("manual", description="Source kind: manual or qa")
    source_files: List[str] = Field(default_factory=list, description="Files containing the source content")
    question_number: Optional[int] = Field(None, description="Question number for supplemental Q&A sources")
    module: Optional[str] = Field(None, description="Module title for supplemental Q&A sources")

class ChatResponse(BaseModel):
    """Chatbot response containing answer and citations."""
    question: str
    answer: str
    sources: List[SourceDocument] = []
    portal_screens: List[str] = []
    model_used: str = "openai/gpt-oss-20b (e-GP Grounded)"
    was_offline: bool = False

class HealthResponse(BaseModel):
    """API health and vector index diagnostic status."""
    status: str
    system: str = "e-GP Official Manual Assistant"
    index_loaded: bool
    total_chunks: int
    llm_model: str
    vision_model: str = "nvidia/nemotron-3-ultra-550b-a55b:free"
    embedding_model: str
    hf_configured: bool = False
    gemini_configured: bool = Field(False, description="Whether a Gemini API key is configured as a hosted answer fallback")
    groq_configured: bool = Field(False, description="Whether a Groq API key is configured for E1/E2 answer generation")
