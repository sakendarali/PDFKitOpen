import io
import fitz
from PIL import Image
from fastapi import HTTPException, status

# Standard page dimensions in points (72 points per inch)
PAGE_SIZES = {
    "a4": (595.28, 841.89),       # width, height
    "letter": (612.0, 792.0),     # width, height
}

def convert_images_to_pdf(
    image_list: list[bytes],
    page_size: str = "a4",
    orientation: str = "auto",
    margin: str = "small"
) -> dict:
    """
    Converts a sequence of images (JPEG, PNG, WebP) into a single PDF.
    - page_size: 'a4', 'letter', 'fit'
    - orientation: 'auto', 'portrait', 'landscape'
    - margin: 'none', 'small', 'normal'
    """
    if not image_list:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="At least one image must be provided."
        )
        
    doc = fitz.open()
    
    # Margin in points
    margin_map = {
        "none": 0.0,
        "small": 20.0,
        "normal": 40.0
    }
    pad = margin_map.get(margin.lower(), 20.0)
    
    for idx, img_bytes in enumerate(image_list):
        try:
            pil_img = Image.open(io.BytesIO(img_bytes))
            img_w, img_h = pil_img.size
            
            # Determine target page width and height
            size_key = page_size.lower()
            if size_key in PAGE_SIZES:
                std_w, std_h = PAGE_SIZES[size_key]
                if orientation == "landscape":
                    pw, ph = max(std_w, std_h), min(std_w, std_h)
                elif orientation == "portrait":
                    pw, ph = min(std_w, std_h), max(std_w, std_h)
                else:  # auto
                    if img_w > img_h:
                        pw, ph = max(std_w, std_h), min(std_w, std_h)
                    else:
                        pw, ph = min(std_w, std_h), max(std_w, std_h)
            else:  # 'fit'
                pw = float(img_w + (pad * 2))
                ph = float(img_h + (pad * 2))
                
            page = doc.new_page(width=pw, height=ph)
            
            # Compute image placement rectangle inside margins
            avail_w = pw - (pad * 2)
            avail_h = ph - (pad * 2)
            
            if avail_w <= 0 or avail_h <= 0:
                avail_w, avail_h = pw, ph
                pad = 0.0
                
            # Maintain aspect ratio
            img_aspect = img_w / img_h
            box_aspect = avail_w / avail_h
            
            if img_aspect > box_aspect:
                target_w = avail_w
                target_h = target_w / img_aspect
            else:
                target_h = avail_h
                target_w = target_h * img_aspect
                
            # Center on page
            x0 = pad + (avail_w - target_w) / 2
            y0 = pad + (avail_h - target_h) / 2
            rect = fitz.Rect(x0, y0, x0 + target_w, y0 + target_h)
            
            page.insert_image(rect, stream=img_bytes)
            
        except Exception as e:
            doc.close()
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Failed to process image #{idx + 1}: {str(e)}"
            )
            
    pdf_bytes = doc.tobytes(deflate=True, garbage=3)
    page_count = doc.page_count
    doc.close()
    
    return {
        "content": pdf_bytes,
        "page_count": page_count,
        "file_size": len(pdf_bytes)
    }
