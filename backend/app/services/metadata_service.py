import fitz
from fastapi import HTTPException, status

def get_pdf_metadata(pdf_content: bytes) -> dict:
    """
    Extracts all metadata and structural info from a PDF.
    """
    try:
        doc = fitz.open(stream=pdf_content, filetype="pdf")
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Unable to read PDF metadata: {str(e)}"
        )
        
    meta = doc.metadata or {}
    page_count = doc.page_count
    is_encrypted = doc.is_encrypted
    doc.close()
    
    return {
        "title": meta.get("title") or "",
        "author": meta.get("author") or "",
        "subject": meta.get("subject") or "",
        "keywords": meta.get("keywords") or "",
        "creator": meta.get("creator") or "",
        "producer": meta.get("producer") or "",
        "creation_date": meta.get("creationDate") or "",
        "mod_date": meta.get("modDate") or "",
        "page_count": page_count,
        "is_encrypted": is_encrypted,
        "format": meta.get("format") or "PDF"
    }

def update_pdf_metadata(
    pdf_content: bytes,
    title: str = None,
    author: str = None,
    subject: str = None,
    keywords: str = None,
    creator: str = None,
    producer: str = None
) -> dict:
    """
    Updates PDF metadata fields and returns modified PDF bytes.
    """
    try:
        doc = fitz.open(stream=pdf_content, filetype="pdf")
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Unable to open PDF to update metadata: {str(e)}"
        )
        
    meta = doc.metadata or {}
    
    if title is not None:
        meta["title"] = title
    if author is not None:
        meta["author"] = author
    if subject is not None:
        meta["subject"] = subject
    if keywords is not None:
        meta["keywords"] = keywords
    if creator is not None:
        meta["creator"] = creator
    if producer is not None:
        meta["producer"] = producer
        
    doc.set_metadata(meta)
    
    output_bytes = doc.tobytes(deflate=True, garbage=3)
    page_count = doc.page_count
    doc.close()
    
    return {
        "content": output_bytes,
        "page_count": page_count,
        "file_size": len(output_bytes),
        "metadata": meta
    }
