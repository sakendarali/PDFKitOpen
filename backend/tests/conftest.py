import io
import pytest
import fitz
from PIL import Image

def create_sample_pdf(page_count: int = 3, title: str = "Test Doc", author: str = "PDFKit User") -> bytes:
    """Helper to generate a real, valid in-memory PDF."""
    doc = fitz.open()
    for i in range(page_count):
        page = doc.new_page(width=595, height=842)
        page.insert_text(fitz.Point(50, 100), f"Sample Page {i + 1}", fontsize=20)
        page.insert_text(fitz.Point(50, 150), f"Content on page {i + 1} for PDFKit Open testing.", fontsize=12)
        
    doc.set_metadata({
        "title": title,
        "author": author,
        "subject": "Automated Testing",
        "keywords": "test, pdf, pdfkit"
    })
    pdf_bytes = doc.tobytes()
    doc.close()
    return pdf_bytes

def create_sample_image(format: str = "JPEG", size: tuple[int, int] = (200, 200)) -> bytes:
    """Helper to generate a real, valid image in memory."""
    img = Image.new("RGB", size, color=(73, 109, 137))
    buf = io.BytesIO()
    img.save(buf, format=format)
    return buf.getvalue()

@pytest.fixture
def sample_pdf_3pages() -> bytes:
    return create_sample_pdf(3, title="Document 1")

@pytest.fixture
def sample_pdf_2pages() -> bytes:
    return create_sample_pdf(2, title="Document 2")

@pytest.fixture
def sample_jpeg() -> bytes:
    return create_sample_image("JPEG")

@pytest.fixture
def sample_png() -> bytes:
    return create_sample_image("PNG")
