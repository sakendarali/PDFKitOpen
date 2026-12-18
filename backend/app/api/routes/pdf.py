from typing import Optional
from fastapi import APIRouter, File, Form, HTTPException, UploadFile, status
from fastapi.responses import FileResponse

from app.utils.file_validation import (
    validate_uploaded_pdf,
    validate_uploaded_image
)
from app.services.merge_service import merge_pdfs
from app.services.split_service import split_pdf
from app.services.compress_service import compress_pdf
from app.services.image_service import convert_images_to_pdf
from app.services.metadata_service import get_pdf_metadata, update_pdf_metadata
from app.services.organize_service import rotate_pdf, reorder_pdf_pages, delete_pdf_pages
from app.services.watermark_service import add_watermark
from app.services.page_numbers_service import add_page_numbers
from app.services.convert_service import convert_pdf_to_images
from app.services.protect_service import protect_pdf
from app.services.download_manager import register_download, get_download_file

router = APIRouter(prefix="/pdf", tags=["PDF Operations"])

@router.post("/merge")
async def api_merge_pdfs(files: list[UploadFile] = File(...)):
    """Merge multiple PDF files into one."""
    if len(files) < 2:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="At least 2 PDF files are required for merging."
        )
        
    pdf_contents = []
    for file in files:
        content = await validate_uploaded_pdf(file)
        pdf_contents.append(content)
        
    result = merge_pdfs(pdf_contents)
    download_info = register_download(
        content=result["content"],
        filename="merged_document.pdf",
        mime_type="application/pdf"
    )
    
    return {
        "success": True,
        "message": f"Successfully merged {len(files)} documents ({result['page_count']} total pages).",
        "page_count": result["page_count"],
        **download_info
    }

@router.post("/split")
async def api_split_pdf(
    file: UploadFile = File(...),
    mode: str = Form("extract"), # 'extract', 'range', 'all'
    page_range: Optional[str] = Form("")
):
    """Split PDF by page range, extract pages, or split every page."""
    content = await validate_uploaded_pdf(file)
    result = split_pdf(content, mode=mode, page_range=page_range or "")
    
    download_info = register_download(
        content=result["content"],
        filename=result["filename"],
        mime_type=result["content_type"]
    )
    
    return {
        "success": True,
        "mode": mode,
        "page_count": result["page_count"],
        **download_info
    }

@router.post("/compress")
async def api_compress_pdf(
    file: UploadFile = File(...),
    level: str = Form("medium") # 'low', 'medium', 'high'
):
    """Compress PDF with chosen optimization level."""
    content = await validate_uploaded_pdf(file)
    result = compress_pdf(content, level=level)
    
    download_info = register_download(
        content=result["content"],
        filename=f"compressed_{file.filename or 'doc.pdf'}",
        mime_type="application/pdf"
    )
    
    return {
        "success": True,
        "level": level,
        "original_size": result["original_size"],
        "compressed_size": result["compressed_size"],
        "saved_bytes": result["saved_bytes"],
        "compression_ratio": result["compression_ratio"],
        "page_count": result["page_count"],
        **download_info
    }

@router.post("/image-to-pdf")
async def api_image_to_pdf(
    files: list[UploadFile] = File(...),
    page_size: str = Form("a4"),
    orientation: str = Form("auto"),
    margin: str = Form("small")
):
    """Convert multiple images (JPG, PNG, WebP) into a clean PDF."""
    if not files:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="No images provided.")
        
    image_contents = []
    for file in files:
        content, _ = await validate_uploaded_image(file)
        image_contents.append(content)
        
    result = convert_images_to_pdf(
        image_contents,
        page_size=page_size,
        orientation=orientation,
        margin=margin
    )
    
    download_info = register_download(
        content=result["content"],
        filename="converted_images.pdf",
        mime_type="application/pdf"
    )
    
    return {
        "success": True,
        "images_converted": len(files),
        "page_count": result["page_count"],
        **download_info
    }

@router.post("/metadata")
async def api_get_metadata(file: UploadFile = File(...)):
    """Inspect and retrieve all PDF metadata."""
    content = await validate_uploaded_pdf(file)
    meta = get_pdf_metadata(content)
    return {
        "success": True,
        "filename": file.filename,
        "metadata": meta
    }

@router.post("/metadata/update")
async def api_update_metadata(
    file: UploadFile = File(...),
    title: Optional[str] = Form(None),
    author: Optional[str] = Form(None),
    subject: Optional[str] = Form(None),
    keywords: Optional[str] = Form(None),
    creator: Optional[str] = Form(None),
    producer: Optional[str] = Form(None)
):
    """Update PDF metadata fields and return updated document."""
    content = await validate_uploaded_pdf(file)
    result = update_pdf_metadata(
        content,
        title=title,
        author=author,
        subject=subject,
        keywords=keywords,
        creator=creator,
        producer=producer
    )
    
    download_info = register_download(
        content=result["content"],
        filename=f"updated_{file.filename or 'doc.pdf'}",
        mime_type="application/pdf"
    )
    
    return {
        "success": True,
        "updated_metadata": result["metadata"],
        **download_info
    }

@router.post("/to-images")
async def api_pdf_to_images(
    file: UploadFile = File(...),
    format: str = Form("jpg"),
    dpi: int = Form(150)
):
    """Convert PDF pages to image archive (ZIP)."""
    content = await validate_uploaded_pdf(file)
    result = convert_pdf_to_images(content, image_format=format, dpi=dpi)
    
    download_info = register_download(
        content=result["content"],
        filename=result["filename"],
        mime_type="application/zip"
    )
    
    return {
        "success": True,
        "format": format,
        "page_count": result["page_count"],
        **download_info
    }

@router.post("/rotate")
async def api_rotate_pdf(
    file: UploadFile = File(...),
    rotation: int = Form(90),
    pages: str = Form("all")
):
    """Rotate PDF pages by 90, 180, or 270 degrees."""
    content = await validate_uploaded_pdf(file)
    result = rotate_pdf(content, rotation=rotation, pages=pages)
    
    download_info = register_download(
        content=result["content"],
        filename=f"rotated_{file.filename or 'doc.pdf'}",
        mime_type="application/pdf"
    )
    
    return {
        "success": True,
        "rotation": rotation,
        "page_count": result["page_count"],
        **download_info
    }

@router.post("/reorder")
async def api_reorder_pdf(
    file: UploadFile = File(...),
    new_order: str = Form(...) # Comma-separated 1-based page numbers e.g. "3,1,2"
):
    """Reorder PDF pages according to list of page numbers."""
    content = await validate_uploaded_pdf(file)
    try:
        order_list = [int(p.strip()) for p in new_order.split(",") if p.strip()]
    except ValueError:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="new_order must be a comma-separated list of integer page numbers (e.g. '3,1,2')."
        )
    if not order_list:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="new_order cannot be empty."
        )
        
    result = reorder_pdf_pages(content, order_list)
    download_info = register_download(
        content=result["content"],
        filename=f"reordered_{file.filename or 'doc.pdf'}",
        mime_type="application/pdf"
    )
    
    return {
        "success": True,
        "page_count": result["page_count"],
        **download_info
    }

@router.post("/delete-pages")
async def api_delete_pages(
    file: UploadFile = File(...),
    pages: str = Form(...) # e.g. "1, 3, 5-7"
):
    """Delete selected pages from PDF."""
    content = await validate_uploaded_pdf(file)
    result = delete_pdf_pages(content, pages)
    
    download_info = register_download(
        content=result["content"],
        filename=f"modified_{file.filename or 'doc.pdf'}",
        mime_type="application/pdf"
    )
    
    return {
        "success": True,
        "remaining_pages": result["page_count"],
        **download_info
    }

@router.post("/watermark")
async def api_watermark(
    file: UploadFile = File(...),
    text: str = Form("CONFIDENTIAL"),
    opacity: float = Form(0.3),
    font_size: int = Form(48),
    rotation: int = Form(45)
):
    """Apply diagonal text watermark across pages."""
    content = await validate_uploaded_pdf(file)
    result = add_watermark(
        content,
        text=text,
        opacity=opacity,
        font_size=font_size,
        rotation=rotation
    )
    
    download_info = register_download(
        content=result["content"],
        filename=f"watermarked_{file.filename or 'doc.pdf'}",
        mime_type="application/pdf"
    )
    
    return {
        "success": True,
        "page_count": result["page_count"],
        **download_info
    }

@router.post("/page-numbers")
async def api_page_numbers(
    file: UploadFile = File(...),
    position: str = Form("bottom-center"),
    format_style: str = Form("Page {page} of {total}"),
    font_size: int = Form(10),
    start_num: int = Form(1)
):
    """Stamp page numbers onto PDF pages."""
    content = await validate_uploaded_pdf(file)
    result = add_page_numbers(
        content,
        position=position,
        format_style=format_style,
        font_size=font_size,
        start_num=start_num
    )
    
    download_info = register_download(
        content=result["content"],
        filename=f"numbered_{file.filename or 'doc.pdf'}",
        mime_type="application/pdf"
    )
    
    return {
        "success": True,
        "page_count": result["page_count"],
        **download_info
    }

@router.post("/protect")
async def api_protect_pdf(
    file: UploadFile = File(...),
    password: str = Form(...)
):
    """Encrypt and password protect a PDF."""
    content = await validate_uploaded_pdf(file)
    result = protect_pdf(content, user_password=password)
    
    download_info = register_download(
        content=result["content"],
        filename=f"protected_{file.filename or 'doc.pdf'}",
        mime_type="application/pdf"
    )
    
    return {
        "success": True,
        "page_count": result["page_count"],
        **download_info
    }

@router.get("/download/{file_id}")
async def api_download_file(file_id: str):
    """Download a generated PDF or ZIP artifact securely."""
    return get_download_file(file_id)
