import io
import zipfile
import fitz
from fastapi import HTTPException, status

def convert_pdf_to_images(
    pdf_content: bytes,
    image_format: str = "jpg",
    dpi: int = 150
) -> dict:
    """
    Renders PDF pages to images (jpg or png).
    Returns a zip archive containing images for each page.
    """
    image_format = image_format.lower()
    if image_format not in ["jpg", "jpeg", "png"]:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="image_format must be 'jpg', 'jpeg', or 'png'."
        )
        
    ext = "jpg" if image_format in ["jpg", "jpeg"] else "png"
    
    try:
        doc = fitz.open(stream=pdf_content, filetype="pdf")
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Unable to read PDF: {str(e)}"
        )
        
    page_count = doc.page_count
    if page_count == 0:
        doc.close()
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="PDF has 0 pages.")
        
    # Zoom matrix from 72 dpi base
    zoom = dpi / 72.0
    mat = fitz.Matrix(zoom, zoom)
    
    zip_buffer = io.BytesIO()
    with zipfile.ZipFile(zip_buffer, "w", zipfile.ZIP_DEFLATED) as zip_file:
        for p_idx in range(page_count):
            page = doc[p_idx]
            pix = page.get_pixmap(matrix=mat)
            if ext == "jpg":
                img_data = pix.tobytes("jpeg")
            else:
                img_data = pix.tobytes("png")
            zip_file.writestr(f"page_{p_idx + 1}.{ext}", img_data)
            
    doc.close()
    zip_bytes = zip_buffer.getvalue()
    
    return {
        "content": zip_bytes,
        "filename": f"pdf_images_{ext}.zip",
        "content_type": "application/zip",
        "page_count": page_count,
        "file_size": len(zip_bytes)
    }
