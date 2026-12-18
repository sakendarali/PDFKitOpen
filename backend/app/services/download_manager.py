import os
import time
from pathlib import Path
from fastapi import HTTPException, status
from fastapi.responses import FileResponse
from app.core.config import settings
from app.core.security import generate_secure_file_id, sanitize_filename, validate_safe_path

# Store metadata for downloads in memory: file_id -> {path, filename, mime_type, timestamp}
_DOWNLOAD_CACHE: dict[str, dict] = {}

def register_download(
    content: bytes,
    filename: str,
    mime_type: str = "application/pdf"
) -> dict:
    """
    Saves generated content securely into DOWNLOAD_DIR and returns download info.
    """
    file_id = generate_secure_file_id()
    safe_name = sanitize_filename(filename)
    stored_name = f"{file_id}_{safe_name}"
    target_path = settings.DOWNLOAD_DIR / stored_name
    
    validate_safe_path(settings.DOWNLOAD_DIR, target_path)
    
    with open(target_path, "wb") as f:
        f.write(content)
        
    info = {
        "file_id": file_id,
        "path": target_path,
        "filename": safe_name,
        "mime_type": mime_type,
        "size": len(content),
        "created_at": time.time()
    }
    _DOWNLOAD_CACHE[file_id] = info
    
    return {
        "file_id": file_id,
        "filename": safe_name,
        "file_size": len(content),
        "download_url": f"{settings.API_PREFIX}/pdf/download/{file_id}"
    }

def get_download_file(file_id: str) -> FileResponse:
    """
    Retrieves and serves registered download file.
    """
    info = _DOWNLOAD_CACHE.get(file_id)
    if not info:
        # Fallback: check if file with this prefix exists in DOWNLOAD_DIR
        matches = list(settings.DOWNLOAD_DIR.glob(f"{file_id}_*"))
        if matches:
            target_path = matches[0]
            safe_name = target_path.name.split("_", 1)[1] if "_" in target_path.name else target_path.name
            mime_type = "application/zip" if safe_name.endswith(".zip") else "application/pdf"
            info = {
                "file_id": file_id,
                "path": target_path,
                "filename": safe_name,
                "mime_type": mime_type
            }
        else:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="File not found or expired. Please process the document again."
            )
            
    target_path = Path(info["path"])
    validate_safe_path(settings.DOWNLOAD_DIR, target_path)
    
    if not target_path.exists():
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Requested file does not exist on disk or has been cleaned up."
        )
        
    return FileResponse(
        path=str(target_path),
        filename=info["filename"],
        media_type=info["mime_type"],
        headers={"Content-Disposition": f'attachment; filename="{info["filename"]}"'}
    )
