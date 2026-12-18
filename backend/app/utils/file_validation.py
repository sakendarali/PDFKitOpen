from fastapi import HTTPException, UploadFile, status
import fitz  # PyMuPDF
from app.core.config import settings

PDF_MAGIC_BYTES = b"%PDF-"
PNG_MAGIC_BYTES = b"\x89PNG\r\n\x1a\n"
JPEG_MAGIC_BYTES = b"\xff\xd8\xff"
WEBP_RIFF_BYTES = b"RIFF"
WEBP_MARKER = b"WEBP"

def validate_pdf_signature(content: bytes) -> bool:
    """Validate that the byte content starts with PDF magic header."""
    # Some PDFs have comments or a few bytes before %PDF- (standard allows up to first 1024 bytes)
    header_chunk = content[:1024]
    return PDF_MAGIC_BYTES in header_chunk

def validate_image_signature(content: bytes) -> tuple[bool, str]:
    """Validate if content is valid JPEG, PNG, or WebP."""
    if len(content) < 12:
        return False, "unknown"
    if content.startswith(JPEG_MAGIC_BYTES):
        return True, "image/jpeg"
    if content.startswith(PNG_MAGIC_BYTES):
        return True, "image/png"
    if content.startswith(WEBP_RIFF_BYTES) and content[8:12] == WEBP_MARKER:
        return True, "image/webp"
    return False, "unknown"

async def validate_uploaded_pdf(file: UploadFile) -> bytes:
    """
    Validates uploaded file size, magic bytes, and readable PDF structure.
    Returns the file content bytes.
    """
    content = await file.read()
    
    if len(content) == 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Uploaded file '{file.filename}' is empty."
        )
        
    if len(content) > settings.MAX_FILE_SIZE_BYTES:
        raise HTTPException(
            status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            detail=f"File '{file.filename}' exceeds maximum allowed size of {settings.MAX_FILE_SIZE_BYTES // (1024 * 1024)}MB."
        )
        
    if not validate_pdf_signature(content):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"File '{file.filename}' does not have a valid PDF header or signature."
        )
        
    # Verify PDF integrity with PyMuPDF
    try:
        doc = fitz.open(stream=content, filetype="pdf")
        if doc.page_count < 1 and not doc.is_pdf:
            doc.close()
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"File '{file.filename}' has no valid pages."
            )
        doc.close()
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"File '{file.filename}' is corrupted or cannot be parsed as a valid PDF: {str(e)}"
        )
        
    return content

async def validate_uploaded_image(file: UploadFile) -> tuple[bytes, str]:
    """
    Validates uploaded image file size and magic bytes.
    Returns (bytes, mime_type).
    """
    content = await file.read()
    
    if len(content) == 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Uploaded image '{file.filename}' is empty."
        )
        
    if len(content) > settings.MAX_FILE_SIZE_BYTES:
        raise HTTPException(
            status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            detail=f"Image '{file.filename}' exceeds maximum size of {settings.MAX_FILE_SIZE_BYTES // (1024 * 1024)}MB."
        )
        
    is_valid, mime_type = validate_image_signature(content)
    if not is_valid:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"File '{file.filename}' is not a supported image format (JPEG, PNG, WebP)."
        )
        
    return content, mime_type
