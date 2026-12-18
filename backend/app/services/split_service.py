import io
import zipfile
import fitz
from fastapi import HTTPException, status

def parse_page_ranges(range_str: str, max_pages: int) -> list[int]:
    """
    Parses a string like "1-3, 5, 8-10" into 0-based page indices.
    Validates against max_pages.
    """
    pages: set[int] = set()
    parts = range_str.replace(" ", "").split(",")
    
    for part in parts:
        if not part:
            continue
        if "-" in part:
            sub = part.split("-")
            if len(sub) != 2:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=f"Invalid range format '{part}'. Use format like '1-3' or '5'."
                )
            try:
                start = int(sub[0])
                end = int(sub[1])
            except ValueError:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=f"Range values must be integers in '{part}'."
                )
            if start > end:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=f"Range start ({start}) cannot be greater than end ({end})."
                )
            if start < 1 or end > max_pages:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=f"Range '{part}' out of bounds. Document has {max_pages} pages (1-indexed)."
                )
            for p in range(start, end + 1):
                pages.add(p - 1)
        else:
            try:
                p = int(part)
            except ValueError:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=f"Page number must be an integer: '{part}'."
                )
            if p < 1 or p > max_pages:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=f"Page {p} out of bounds. Document has {max_pages} pages."
                )
            pages.add(p - 1)
            
    if not pages:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No valid pages specified in range."
        )
        
    return sorted(list(pages))

def split_pdf(pdf_content: bytes, mode: str = "extract", page_range: str = "") -> dict:
    """
    Splits or extracts pages from a PDF.
    mode:
      - 'extract': extracts specified 1-based page range into a single PDF
      - 'all': splits every single page into individual PDFs returned in a ZIP file
      - 'range': extracts specified ranges into a single PDF
    """
    try:
        doc = fitz.open(stream=pdf_content, filetype="pdf")
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Unable to read PDF file: {str(e)}"
        )
        
    total_pages = doc.page_count
    if total_pages == 0:
        doc.close()
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="PDF document has 0 pages."
        )
        
    if mode == "all":
        # Split every page into its own PDF and zip them
        zip_buffer = io.BytesIO()
        with zipfile.ZipFile(zip_buffer, "w", zipfile.ZIP_DEFLATED) as zip_file:
            for page_idx in range(total_pages):
                single_doc = fitz.open()
                single_doc.insert_pdf(doc, from_page=page_idx, to_page=page_idx)
                page_pdf_bytes = single_doc.tobytes(deflate=True)
                single_doc.close()
                zip_file.writestr(f"page_{page_idx + 1}.pdf", page_pdf_bytes)
                
        doc.close()
        zip_bytes = zip_buffer.getvalue()
        return {
            "content": zip_bytes,
            "filename": "split_pages.zip",
            "content_type": "application/zip",
            "page_count": total_pages,
            "file_size": len(zip_bytes)
        }
        
    elif mode in ["extract", "range"]:
        if not page_range:
            doc.close()
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Page range must be provided for extract or range mode."
            )
            
        selected_pages = parse_page_ranges(page_range, total_pages)
        new_doc = fitz.open()
        
        for p_idx in selected_pages:
            new_doc.insert_pdf(doc, from_page=p_idx, to_page=p_idx)
            
        result_bytes = new_doc.tobytes(deflate=True, garbage=3)
        result_page_count = new_doc.page_count
        new_doc.close()
        doc.close()
        
        return {
            "content": result_bytes,
            "filename": "extracted.pdf",
            "content_type": "application/pdf",
            "page_count": result_page_count,
            "file_size": len(result_bytes)
        }
    else:
        doc.close()
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Unknown split mode: '{mode}'. Must be 'extract', 'range', or 'all'."
        )
