import fitz
from fastapi import HTTPException, status
from app.services.split_service import parse_page_ranges

def rotate_pdf(pdf_content: bytes, rotation: int = 90, pages: str = "all") -> dict:
    """
    Rotates pages in PDF by 90, 180, or 270 degrees clockwise.
    pages: 'all' or comma-separated/ranges like '1-3, 5'
    """
    if rotation not in [90, 180, 270]:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Rotation must be 90, 180, or 270 degrees."
        )
        
    try:
        doc = fitz.open(stream=pdf_content, filetype="pdf")
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Unable to read PDF: {str(e)}"
        )
        
    total_pages = doc.page_count
    if total_pages == 0:
        doc.close()
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="PDF has 0 pages.")
        
    if pages.strip().lower() == "all":
        target_indices = list(range(total_pages))
    else:
        target_indices = parse_page_ranges(pages, total_pages)
        
    for p_idx in target_indices:
        page = doc[p_idx]
        current_rot = page.rotation
        page.set_rotation((current_rot + rotation) % 360)
        
    output_bytes = doc.tobytes(deflate=True, garbage=3)
    doc.close()
    
    return {
        "content": output_bytes,
        "page_count": total_pages,
        "file_size": len(output_bytes)
    }

def reorder_pdf_pages(pdf_content: bytes, new_order: list[int]) -> dict:
    """
    Reorders pages in PDF according to 1-based index list new_order.
    E.g. [3, 1, 2] means page 3 becomes first, page 1 second, page 2 third.
    """
    try:
        doc = fitz.open(stream=pdf_content, filetype="pdf")
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Unable to read PDF: {str(e)}"
        )
        
    total_pages = doc.page_count
    
    # Validate indices
    for p in new_order:
        if p < 1 or p > total_pages:
            doc.close()
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Invalid page index {p}. Document has {total_pages} pages."
            )
            
    new_doc = fitz.open()
    for p in new_order:
        new_doc.insert_pdf(doc, from_page=p - 1, to_page=p - 1)
        
    output_bytes = new_doc.tobytes(deflate=True, garbage=3)
    page_count = new_doc.page_count
    new_doc.close()
    doc.close()
    
    return {
        "content": output_bytes,
        "page_count": page_count,
        "file_size": len(output_bytes)
    }

def delete_pdf_pages(pdf_content: bytes, pages_to_delete: str) -> dict:
    """
    Deletes specified pages from PDF.
    pages_to_delete: e.g. "1, 3, 5-7" (1-based)
    """
    try:
        doc = fitz.open(stream=pdf_content, filetype="pdf")
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Unable to read PDF: {str(e)}"
        )
        
    total_pages = doc.page_count
    del_indices = set(parse_page_ranges(pages_to_delete, total_pages))
    
    if len(del_indices) >= total_pages:
        doc.close()
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cannot delete all pages in the document. At least one page must remain."
        )
        
    new_doc = fitz.open()
    for idx in range(total_pages):
        if idx not in del_indices:
            new_doc.insert_pdf(doc, from_page=idx, to_page=idx)
            
    output_bytes = new_doc.tobytes(deflate=True, garbage=3)
    page_count = new_doc.page_count
    new_doc.close()
    doc.close()
    
    return {
        "content": output_bytes,
        "page_count": page_count,
        "file_size": len(output_bytes)
    }
