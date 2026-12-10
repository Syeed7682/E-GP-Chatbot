"""
Core Configuration Settings.
Loads and centralizes settings from environment variables.
"""
import os
from pathlib import Path
from dotenv import load_dotenv

# Ensure .env is loaded from project root
ROOT_DIR = Path(__file__).resolve().parent.parent.parent.parent
load_dotenv(ROOT_DIR / ".env")


def _data_path_env(name: str, default: str) -> Path:
    """Return a configured data path, rejecting stale legacy JSON index paths."""
    configured = os.getenv(name, "").strip()
    value = configured or default
    if name in {"PROCESSED_DATA_PATH", "FAISS_METADATA_PATH"} and value.lower().endswith(".json"):
        value = value[:-5] + ".parquet"
    path = Path(value)
    return path if path.is_absolute() else ROOT_DIR / path

class Settings:
    PROJECT_NAME: str = "e-GP Official Manual Assistant"
    VERSION: str = "2.0.0"
    
    # LLM Settings
    GROQ_API_KEY: str = os.getenv("GROQ_API_KEY", "").strip()
    GROQ_TEXT_MODEL: str = os.getenv("GROQ_TEXT_MODEL", "openai/gpt-oss-20b").strip()
    GROQ_VISION_MODEL: str = os.getenv("GROQ_VISION_MODEL", "qwen/qwen3.8-27b").strip()
    GEMINI_API_KEY: str = os.getenv("GEMINI_API_KEY", "").strip()
    GEMINI_MODEL: str = os.getenv("GEMINI_MODEL", "gemini-flash-latest").strip()
    HF_TOKEN: str = os.getenv("HF_TOKEN", "").strip()
    LOCAL_LLM_MODEL: str = os.getenv("LOCAL_LLM_MODEL", "Qwen/Qwen2.5-VL-3B-Instruct").strip()
    LLM_MODEL: str = GROQ_TEXT_MODEL
    USE_LOCAL_LLM: bool = os.getenv("USE_LOCAL_LLM", "false").lower() in ("true", "1", "yes")
    
    # Embedding Settings
    EMBEDDING_MODEL: str = os.getenv("EMBEDDING_MODEL", "BAAI/bge-m3").strip()
    
    # Retrieval Settings
    VECTOR_DB: str = os.getenv("VECTOR_DB", "faiss").strip()
    TOP_K: int = int(os.getenv("TOP_K", "5"))
    
    # Host and Port Settings
    BACKEND_HOST: str = os.getenv("BACKEND_HOST", "127.0.0.1").strip()
    BACKEND_PORT: int = int(os.getenv("BACKEND_PORT", "8000"))
    FRONTEND_PORT: int = int(os.getenv("FRONTEND_PORT", "3000"))
    CORS_ORIGINS: list[str] = [
        origin.strip().rstrip("/")
        for origin in os.getenv(
            "CORS_ORIGINS",
            "http://localhost:3000,http://127.0.0.1:3000",
        ).split(",")
        if origin.strip()
    ]
    CORS_ORIGIN_REGEX: str = os.getenv(
        "CORS_ORIGIN_REGEX",
        r"https://[a-zA-Z0-9-]+\.netlify\.app",
    ).strip()
    
    # Directory Paths
    PROJECT_ROOT: Path = ROOT_DIR
    # Parquet is the only runtime data layer. CSV/PDF files are source material
    # for offline ingestion and are never read by the serving application.
    DATA_RAW_DIR: Path = ROOT_DIR / os.getenv("DATA_RAW_DIR", "data/structured")
    PARQUET_DATA_DIR: Path = _data_path_env("PARQUET_DATA_DIR", "data/structured/metadata")
    # Kept for compatibility with offline QA/parser tests; not used by retrieval.
    QA_DATA_PATH: Path = _data_path_env("QA_DATA_PATH", "data/structured/metadata/qa.txt")
    QA_DOCX_PATH: Path = _data_path_env("QA_DOCX_PATH", "data/structured/metadata/qa.docx")
    PROCESSED_DATA_PATH: Path = _data_path_env("PROCESSED_DATA_PATH", "data/structured/metadata/pdf_manual.parquet")
    FAISS_INDEX_PATH: Path = _data_path_env("FAISS_INDEX_PATH", "data/structured/indexes/pdf_manual.faiss")
    FAISS_METADATA_PATH: Path = _data_path_env("FAISS_METADATA_PATH", "data/structured/metadata/pdf_manual.parquet")
    # Additional Parquet datasets are available for offline validation only.
    REGISTRATION_DATA_PATH: Path = _data_path_env("REGISTRATION_DATA_PATH", "data/structured/metadata/registration_csv.parquet")
    GROUND_TRUTH_DATA_PATH: Path = _data_path_env("GROUND_TRUTH_DATA_PATH", "data/structured/metadata/ground_truth_csv.parquet")
    EXTRACTED_IMAGES_DIR: Path = ROOT_DIR / "data/structured/images"

settings = Settings()
