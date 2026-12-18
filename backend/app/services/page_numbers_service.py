import fitz
from fastapi import HTTPException, status

def add_page_numbers(
    pdf_content: bytes,
    position: str = "bottom-center",
    format_style: str = "Page {page} of {total}",
    font_size: int = 10,
    start_num: int = 1,
    color_rgb: tuple[float, float, float] = (0.2, 0.2, 0.2)
) -> dict:
    """
    Adds formatted page numbers to each page of the document.
    position: 'bottom-center', 'bottom-right', 'bottom-left', 'top-center', 'top-right'
    format_style: e.g. 'Page {page} of {total}' or '{page}'
    """
    try:
        doc = fitz.open(stream=pdf_content, filetype="pdf")
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Unable to read PDF: {str(e)}"
        )
        
    total_pages = doc.page_count
    
    for idx, page in enumerate(doc):
        curr_page = start_num + idx
        num_str = format_style.format(page=curr_page, total=total_pages)
        
        rect = page.rect
        margin = 36  # 0.5 inch from edge
        
        # Calculate X, Y based on position
        if position == "bottom-right":
            x = rect.width - margin - (len(num_str) * font_size * 0.55)
            y = rect.height - margin
        elif position == "bottom-left":
            x = margin
            y = rect.height - margin
        elif position == "top-center":
            x = (rect.width - (len(num_str) * font_size * 0.55)) / 2
            y = margin + font_size
        elif position == "top-right":
            x = rect.width - margin - (len(num_str) * font_size * 0.55)
            y = margin + font_size
        else:  # 'bottom-center'
            x = (rect.width - (len(num_str) * font_size * 0.55)) / 2
            y = rect.height - margin
            
        page.insert_text(
            fitz.Point(x, y),
            num_str,
            fontsize=font_size,
            color=color_rgb
        )
        
    output_bytes = doc.tobytes(deflate=True, garbage=3)
    doc.close()
    
    return {
        "content": output_bytes,
        "page_count": total_pages,
        "file_size": len(output_bytes)
    }
