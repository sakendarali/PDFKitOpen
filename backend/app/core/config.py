import os
from pathlib import Path
from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    PROJECT_NAME: str = "PDFKit Open API"
    VERSION: str = "1.0.0"
    API_PREFIX: str = "/api"
    
    # Storage & Processing
    BASE_DIR: Path = Path(__file__).resolve().parent.parent.parent
    TEMP_DIR: Path = BASE_DIR / "temp_storage"
    DOWNLOAD_DIR: Path = TEMP_DIR / "downloads"
    UPLOAD_DIR: Path = TEMP_DIR / "uploads"
    
    # Security & Limits
    MAX_FILE_SIZE_BYTES: int = 100 * 1024 * 1024  # 100MB limit
    FILE_EXPIRY_MINUTES: int = 60  # Delete temporary files older than 60 mins
    ALLOWED_PDF_MIMES: list[str] = [
        "application/pdf",
        "application/x-pdf",
        "application/acrobat",
        "applications/vnd.pdf",
        "text/pdf"
    ]
    ALLOWED_IMAGE_MIMES: list[str] = [
        "image/jpeg",
        "image/png",
        "image/webp"
    ]
    
    # CORS
    CORS_ORIGINS: list[str] = [
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "http://localhost:8000",
        "*"
    ]

    class Config:
        env_file = ".env"
        extra = "allow"

settings = Settings()

# Ensure processing directories exist
settings.TEMP_DIR.mkdir(parents=True, exist_ok=True)
settings.DOWNLOAD_DIR.mkdir(parents=True, exist_ok=True)
settings.UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
