import pytest
import fitz
from app.services.merge_service import merge_pdfs
from app.services.split_service import split_pdf, parse_page_ranges
from app.services.compress_service import compress_pdf
from app.services.image_service import convert_images_to_pdf
from app.services.metadata_service import get_pdf_metadata, update_pdf_metadata
from app.services.organize_service import rotate_pdf, reorder_pdf_pages, delete_pdf_pages
from app.services.watermark_service import add_watermark
from app.services.page_numbers_service import add_page_numbers
from app.services.convert_service import convert_pdf_to_images
from app.services.protect_service import protect_pdf
from app.utils.cleanup import cleanup_old_files

def test_merge_pdfs(sample_pdf_3pages, sample_pdf_2pages):
    result = merge_pdfs([sample_pdf_3pages, sample_pdf_2pages])
    assert result["page_count"] == 5
    assert result["file_size"] > 0
    
    # Verify merged document can be opened and has 5 pages
    doc = fitz.open(stream=result["content"], filetype="pdf")
    assert doc.page_count == 5
    doc.close()

def test_split_pdf_extract(sample_pdf_3pages):
    # Extract page 1 and 3
    result = split_pdf(sample_pdf_3pages, mode="extract", page_range="1, 3")
    assert result["page_count"] == 2
    assert result["filename"] == "extracted.pdf"
    
    doc = fitz.open(stream=result["content"], filetype="pdf")
    assert doc.page_count == 2
    doc.close()

def test_split_pdf_all(sample_pdf_3pages):
    result = split_pdf(sample_pdf_3pages, mode="all")
    assert result["content_type"] == "application/zip"
    assert result["page_count"] == 3
    assert result["filename"] == "split_pages.zip"

def test_compress_pdf(sample_pdf_3pages):
    result = compress_pdf(sample_pdf_3pages, level="medium")
    assert result["page_count"] == 3
    assert result["compressed_size"] > 0
    assert "compression_ratio" in result

def test_image_to_pdf(sample_jpeg, sample_png):
    result = convert_images_to_pdf([sample_jpeg, sample_png], page_size="a4", orientation="portrait")
    assert result["page_count"] == 2
    
    doc = fitz.open(stream=result["content"], filetype="pdf")
    assert doc.page_count == 2
    doc.close()

def test_get_and_update_metadata(sample_pdf_3pages):
    meta = get_pdf_metadata(sample_pdf_3pages)
    assert meta["title"] == "Document 1"
    assert meta["page_count"] == 3
    
    updated = update_pdf_metadata(
        sample_pdf_3pages,
        title="New PDFKit Title",
        author="OpenSource Author",
        subject="Updated Subject"
    )
    assert updated["metadata"]["title"] == "New PDFKit Title"
    assert updated["metadata"]["author"] == "OpenSource Author"
    
    # Verify by reading back
    re_read = get_pdf_metadata(updated["content"])
    assert re_read["title"] == "New PDFKit Title"
    assert re_read["author"] == "OpenSource Author"

def test_rotate_pdf(sample_pdf_3pages):
    result = rotate_pdf(sample_pdf_3pages, rotation=90, pages="1")
    doc = fitz.open(stream=result["content"], filetype="pdf")
    assert doc[0].rotation == 90
    assert doc[1].rotation == 0
    doc.close()

def test_reorder_pdf(sample_pdf_3pages):
    # Order: page 3 first, then page 1
    result = reorder_pdf_pages(sample_pdf_3pages, [3, 1])
    assert result["page_count"] == 2
    doc = fitz.open(stream=result["content"], filetype="pdf")
    assert doc.page_count == 2
    doc.close()

def test_delete_pages(sample_pdf_3pages):
    # Delete page 2
    result = delete_pdf_pages(sample_pdf_3pages, "2")
    assert result["page_count"] == 2
    doc = fitz.open(stream=result["content"], filetype="pdf")
    assert doc.page_count == 2
    doc.close()

def test_watermark(sample_pdf_3pages):
    result = add_watermark(sample_pdf_3pages, text="SECRET TEST", opacity=0.4)
    assert result["page_count"] == 3
    assert len(result["content"]) > 0

def test_page_numbers(sample_pdf_3pages):
    result = add_page_numbers(sample_pdf_3pages, position="bottom-center")
    assert result["page_count"] == 3
    assert len(result["content"]) > 0

def test_pdf_to_images(sample_pdf_3pages):
    result = convert_pdf_to_images(sample_pdf_3pages, image_format="png", dpi=72)
    assert result["content_type"] == "application/zip"
    assert result["page_count"] == 3

def test_protect_pdf(sample_pdf_3pages):
    result = protect_pdf(sample_pdf_3pages, user_password="securepassword123")
    doc = fitz.open(stream=result["content"], filetype="pdf")
    assert doc.is_encrypted is True
    # Can authenticate
    auth_success = doc.authenticate("securepassword123")
    assert auth_success > 0
    doc.close()

def test_cleanup_function():
    # Cleanup should run without error
    count = cleanup_old_files(expiry_seconds=999999)
    assert isinstance(count, int)
