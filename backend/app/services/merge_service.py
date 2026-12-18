import io
import fitz  # PyMuPDF
from fastapi import HTTPException, status

def merge_pdfs(pdf_contents: list[bytes]) -> dict:
    """
    Merges multiple PDF byte streams into a single PDF.
    Returns:
        {
            "content": bytes,
            "page_count": int,
            "file_size": int
        }
    """
    if not pdf_contents:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="At least one PDF file must be provided to merge."
        )
        
    merged_doc = fitz.open()
    
    try:
        total_pages = 0
        for idx, content in enumerate(pdf_contents):
            try:
                doc = fitz.open(stream=content, filetype="pdf")
                merged_doc.insert_pdf(doc)
                total_pages += doc.page_count
                doc.close()
            except Exception as e:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=f"Failed to merge document #{idx + 1}: {str(e)}"
                )
                
        output_buffer = io.BytesIO()
        merged_doc.save(output_buffer, deflate=True, garbage=3)
        merged_bytes = output_buffer.getvalue()
        merged_doc.close()
        
        return {
            "content": merged_bytes,
            "page_count": total_pages,
            "file_size": len(merged_bytes)
        }
    except HTTPException:
        merged_doc.close()
        raise
    except Exception as e:
        merged_doc.close()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Unexpected error while merging PDFs: {str(e)}"
        )
