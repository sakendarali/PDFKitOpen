import time
import os
import shutil
import logging
from pathlib import Path
from app.core.config import settings

logger = logging.getLogger("pdfkit.cleanup")

def cleanup_old_files(expiry_seconds: int = None) -> int:
    """
    Removes temporary files older than expiry_seconds (defaults to FILE_EXPIRY_MINUTES * 60).
    Returns count of removed files.
    """
    if expiry_seconds is None:
        expiry_seconds = settings.FILE_EXPIRY_MINUTES * 60
        
    now = time.time()
    deleted_count = 0
    
    target_dirs = [settings.TEMP_DIR, settings.DOWNLOAD_DIR, settings.UPLOAD_DIR]
    
    for directory in target_dirs:
        if not directory.exists():
            continue
        for item in directory.glob("*"):
            try:
                # Check modification / creation time
                file_age = now - item.stat().st_mtime
                if file_age > expiry_seconds:
                    if item.is_file():
                        item.unlink()
                        deleted_count += 1
                    elif item.is_dir() and item != settings.DOWNLOAD_DIR and item != settings.UPLOAD_DIR:
                        shutil.rmtree(item, ignore_errors=True)
                        deleted_count += 1
            except Exception as e:
                logger.warning(f"Failed to clean up temporary file {item}: {e}")
                
    return deleted_count

def delete_file_safely(file_path: Path | str) -> bool:
    """Safely delete a file if it exists."""
    try:
        p = Path(file_path)
        if p.exists() and p.is_file():
            p.unlink()
            return True
    except Exception as e:
        logger.warning(f"Error deleting file {file_path}: {e}")
    return False
