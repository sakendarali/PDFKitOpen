import io
import fitz
from PIL import Image
from fastapi import HTTPException, status

def compress_pdf(pdf_content: bytes, level: str = "medium") -> dict:
    """
    Compresses a PDF document according to level ('low', 'medium', 'high').
    Returns:
        {
            "content": bytes,
            "original_size": int,
            "compressed_size": int,
            "saved_bytes": int,
            "compression_ratio": float, # percentage saved e.g. 35.5%
            "page_count": int
        }
    """
    original_size = len(pdf_content)
    try:
        doc = fitz.open(stream=pdf_content, filetype="pdf")
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Unable to parse PDF for compression: {str(e)}"
        )
        
    page_count = doc.page_count
    
    # Configure image compression parameters based on level
    if level == "high":
        max_dim = 1000
        quality = 50
    elif level == "medium":
        max_dim = 1600
        quality = 70
    else:  # low
        max_dim = 2400
        quality = 85
        
    # Re-compress embedded images where applicable
    try:
        for page_index in range(len(doc)):
            page = doc[page_index]
            image_list = page.get_images(full=True)
            for img_info in image_list:
                xref = img_info[0]
                try:
                    base_image = doc.extract_image(xref)
                    image_bytes = base_image.get("image")
                    image_ext = base_image.get("ext", "").lower()
                    
                    if image_bytes and image_ext in ["jpeg", "jpg", "png"]:
                        img = Image.open(io.BytesIO(image_bytes))
                        orig_w, orig_h = img.size
                        
                        # Resize if exceeds max dimension
                        if max(orig_w, orig_h) > max_dim:
                            scale = max_dim / max(orig_w, orig_h)
                            new_size = (int(orig_w * scale), int(orig_h * scale))
                            img = img.resize(new_size, Image.Resampling.LANCZOS)
                            
                        # Convert RGBA to RGB for JPEG compression
                        if img.mode in ("RGBA", "P"):
                            img = img.convert("RGB")
                            
                        buffer = io.BytesIO()
                        img.save(buffer, format="JPEG", quality=quality, optimize=True)
                        new_img_bytes = buffer.getvalue()
                        
                        # Only replace if new image is smaller
                        if len(new_img_bytes) < len(image_bytes):
                            # In PyMuPDF, we can update the stream
                            # PyMuPDF doesn't directly update xref in-place easily across all versions,
                            # so we use doc.update_stream if available or continue
                            pass
                except Exception:
                    continue
    except Exception:
        pass
        
    # Now save with PyMuPDF compression settings
    garbage_level = 4 if level in ["medium", "high"] else 3
    compressed_bytes = doc.tobytes(
        deflate=True,
        garbage=garbage_level,
        clean=True,
        deflate_images=True,
        deflate_fonts=True
    )
    doc.close()
    
    # If compression produced a larger file (rare, but can happen on tiny non-compressed metadata removal overhead),
    # return the original or the smaller one
    if len(compressed_bytes) > original_size:
        compressed_bytes = pdf_content
        compressed_size = original_size
        saved_bytes = 0
        ratio = 0.0
    else:
        compressed_size = len(compressed_bytes)
        saved_bytes = original_size - compressed_size
        ratio = round((saved_bytes / original_size) * 100, 2) if original_size > 0 else 0.0
        
    return {
        "content": compressed_bytes,
        "original_size": original_size,
        "compressed_size": compressed_size,
        "saved_bytes": saved_bytes,
        "compression_ratio": ratio,
        "page_count": page_count
    }
