import io
import pytest
from fastapi.testclient import TestClient
from app.main import app
from app.core.config import settings

client = TestClient(app)

def test_health_check():
    response = client.get("/api/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "healthy"
    assert "PDFKit Open" in data["service"]

def test_api_merge_success(sample_pdf_3pages, sample_pdf_2pages):
    files = [
        ("files", ("doc1.pdf", io.BytesIO(sample_pdf_3pages), "application/pdf")),
        ("files", ("doc2.pdf", io.BytesIO(sample_pdf_2pages), "application/pdf"))
    ]
    response = client.post("/api/pdf/merge", files=files)
    assert response.status_code == 200
    data = response.json()
    assert data["success"] is True
    assert data["page_count"] == 5
    assert "download_url" in data
    
    # Verify download works
    dl_resp = client.get(data["download_url"])
    assert dl_resp.status_code == 200
    assert dl_resp.headers["content-type"] == "application/pdf"
    assert len(dl_resp.content) > 0

def test_api_split_success(sample_pdf_3pages):
    file = ("file", ("sample.pdf", io.BytesIO(sample_pdf_3pages), "application/pdf"))
    data = {"mode": "extract", "page_range": "1,2"}
    response = client.post("/api/pdf/split", files=[file], data=data)
    assert response.status_code == 200
    res_data = response.json()
    assert res_data["success"] is True
    assert res_data["page_count"] == 2
    assert "download_url" in res_data

def test_api_compress_success(sample_pdf_3pages):
    file = ("file", ("sample.pdf", io.BytesIO(sample_pdf_3pages), "application/pdf"))
    data = {"level": "medium"}
    response = client.post("/api/pdf/compress", files=[file], data=data)
    assert response.status_code == 200
    res_data = response.json()
    assert res_data["success"] is True
    assert "compression_ratio" in res_data
    assert "download_url" in res_data

def test_api_image_to_pdf_success(sample_jpeg, sample_png):
    files = [
        ("files", ("img1.jpg", io.BytesIO(sample_jpeg), "image/jpeg")),
        ("files", ("img2.png", io.BytesIO(sample_png), "image/png"))
    ]
    data = {"page_size": "a4", "orientation": "portrait", "margin": "small"}
    response = client.post("/api/pdf/image-to-pdf", files=files, data=data)
    assert response.status_code == 200
    res_data = response.json()
    assert res_data["success"] is True
    assert res_data["page_count"] == 2
    assert "download_url" in res_data

def test_api_metadata_read_and_update(sample_pdf_3pages):
    # Read metadata
    file = ("file", ("sample.pdf", io.BytesIO(sample_pdf_3pages), "application/pdf"))
    response = client.post("/api/pdf/metadata", files=[file])
    assert response.status_code == 200
    data = response.json()
    assert data["metadata"]["title"] == "Document 1"
    
    # Update metadata
    file_update = ("file", ("sample.pdf", io.BytesIO(sample_pdf_3pages), "application/pdf"))
    update_data = {"title": "Updated via API", "author": "New Author"}
    up_resp = client.post("/api/pdf/metadata/update", files=[file_update], data=update_data)
    assert up_resp.status_code == 200
    up_json = up_resp.json()
    assert up_json["updated_metadata"]["title"] == "Updated via API"
    assert up_json["updated_metadata"]["author"] == "New Author"

def test_api_rotate(sample_pdf_3pages):
    file = ("file", ("sample.pdf", io.BytesIO(sample_pdf_3pages), "application/pdf"))
    response = client.post("/api/pdf/rotate", files=[file], data={"rotation": 90, "pages": "1"})
    assert response.status_code == 200
    data = response.json()
    assert data["success"] is True
    assert data["rotation"] == 90

def test_api_reorder(sample_pdf_3pages):
    file = ("file", ("sample.pdf", io.BytesIO(sample_pdf_3pages), "application/pdf"))
    response = client.post("/api/pdf/reorder", files=[file], data={"new_order": "3,1,2"})
    assert response.status_code == 200
    data = response.json()
    assert data["success"] is True
    assert data["page_count"] == 3

def test_api_delete_pages(sample_pdf_3pages):
    file = ("file", ("sample.pdf", io.BytesIO(sample_pdf_3pages), "application/pdf"))
    response = client.post("/api/pdf/delete-pages", files=[file], data={"pages": "2"})
    assert response.status_code == 200
    data = response.json()
    assert data["success"] is True
    assert data["remaining_pages"] == 2

def test_api_watermark(sample_pdf_3pages):
    file = ("file", ("sample.pdf", io.BytesIO(sample_pdf_3pages), "application/pdf"))
    response = client.post("/api/pdf/watermark", files=[file], data={"text": "CONFIDENTIAL", "opacity": 0.3})
    assert response.status_code == 200
    data = response.json()
    assert data["success"] is True

def test_api_page_numbers(sample_pdf_3pages):
    file = ("file", ("sample.pdf", io.BytesIO(sample_pdf_3pages), "application/pdf"))
    response = client.post("/api/pdf/page-numbers", files=[file], data={"position": "bottom-center"})
    assert response.status_code == 200
    data = response.json()
    assert data["success"] is True

def test_api_protect(sample_pdf_3pages):
    file = ("file", ("sample.pdf", io.BytesIO(sample_pdf_3pages), "application/pdf"))
    response = client.post("/api/pdf/protect", files=[file], data={"password": "securePass123"})
    assert response.status_code == 200
    data = response.json()
    assert data["success"] is True

def test_api_to_images(sample_pdf_3pages):
    file = ("file", ("sample.pdf", io.BytesIO(sample_pdf_3pages), "application/pdf"))
    response = client.post("/api/pdf/to-images", files=[file], data={"format": "png", "dpi": 100})
    assert response.status_code == 200
    data = response.json()
    assert data["success"] is True
    assert data["format"] == "png"

def test_api_corrupted_pdf_rejected():
    corrupted_bytes = b"%PDF-1.4 completely broken binary trash that is not valid pdf"
    file = ("file", ("broken.pdf", io.BytesIO(corrupted_bytes), "application/pdf"))
    response = client.post("/api/pdf/split", files=[file], data={"mode": "extract", "page_range": "1"})
    assert response.status_code == 400
    assert "corrupted" in response.json()["detail"].lower()

def test_api_invalid_signature_rejected():
    fake_pdf = b"Hello I am just a plain text file pretending to be a PDF"
    file = ("file", ("fake.pdf", io.BytesIO(fake_pdf), "application/pdf"))
    response = client.post("/api/pdf/metadata", files=[file])
    assert response.status_code == 400
    assert "valid pdf header" in response.json()["detail"].lower()

def test_api_empty_file_rejected():
    empty_bytes = b""
    file = ("file", ("empty.pdf", io.BytesIO(empty_bytes), "application/pdf"))
    response = client.post("/api/pdf/compress", files=[file])
    assert response.status_code == 400
    assert "empty" in response.json()["detail"].lower()

def test_api_oversized_file_rejected(monkeypatch):
    # Temporarily set MAX_FILE_SIZE_BYTES to 100 bytes to test size guard
    monkeypatch.setattr(settings, "MAX_FILE_SIZE_BYTES", 100)
    oversized_bytes = b"%PDF-1.4" + b"A" * 200
    file = ("file", ("oversized.pdf", io.BytesIO(oversized_bytes), "application/pdf"))
    response = client.post("/api/pdf/compress", files=[file])
    assert response.status_code == 413
    assert "exceeds maximum allowed size" in response.json()["detail"].lower()

def test_api_download_nonexistent():
    response = client.get("/api/pdf/download/nonexistent-id-0000")
    assert response.status_code == 404
