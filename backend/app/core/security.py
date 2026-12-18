import uuid
import re
from pathlib import Path
from fastapi import HTTPException, status
from app.core.config import settings

SAFE_FILENAME_REGEX = re.compile(r'^[a-zA-Z0-9_\-\.]+$')

def generate_secure_file_id() -> str:
    """Generate unique file identifier for temporary storage and downloads."""
    return f"{uuid.uuid4().hex}"

def sanitize_filename(filename: str) -> str:
    """Sanitize filename to prevent path traversal and shell injection."""
    cleaned = Path(filename).name
    # Strip any characters that are not alphanumeric, dot, dash, underscore
    cleaned = re.sub(r'[^\w\.\-]', '_', cleaned)
    if not cleaned or cleaned.startswith('.'):
        cleaned = f"file_{uuid.uuid4().hex[:8]}.pdf"
    return cleaned

def validate_safe_path(base_dir: Path, target_path: Path) -> Path:
    """Ensure path does not escape allowed directory."""
    resolved_base = base_dir.resolve()
    resolved_target = target_path.resolve()
    try:
        resolved_target.relative_to(resolved_base)
    except ValueError:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid file path or path traversal detected."
        )
    return resolved_target
