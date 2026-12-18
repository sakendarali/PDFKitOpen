import fitz
from fastapi import HTTPException, status

def add_watermark(
    pdf_content: bytes,
    text: str = "CONFIDENTIAL",
    font_size: int = 50,
    opacity: float = 0.3,
    color_rgb: tuple[float, float, float] = (0.5, 0.5, 0.5),
    rotation: int = 45
) -> dict:
    """
    Overlays a diagonal or custom-angled watermark text on every page of the PDF.
    Supports arbitrary angle rotation using morph matrix.
    """
    if not text.strip():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Watermark text cannot be empty."
        )
        
    try:
        doc = fitz.open(stream=pdf_content, filetype="pdf")
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Unable to read PDF: {str(e)}"
        )
        
    for page in doc:
        rect = page.rect
        center_x = rect.width / 2
        center_y = rect.height / 2
        
        # Center the text anchor
        text_len = len(text)
        point = fitz.Point(center_x - (text_len * font_size * 0.25), center_y)
        
        if rotation % 90 == 0:
            page.insert_text(
                point,
                text,
                fontsize=font_size,
                color=color_rgb,
                rotate=rotation,
                fill_opacity=opacity
            )
        else:
            # Arbitrary rotation using morph
            morph_point = fitz.Point(center_x, center_y)
            morph_matrix = fitz.Matrix(rotation)
            page.insert_text(
                point,
                text,
                fontsize=font_size,
                color=color_rgb,
                morph=(morph_point, morph_matrix),
                fill_opacity=opacity
            )
        
    output_bytes = doc.tobytes(deflate=True, garbage=3)
    page_count = doc.page_count
    doc.close()
    
    return {
        "content": output_bytes,
        "page_count": page_count,
        "file_size": len(output_bytes)
    }
