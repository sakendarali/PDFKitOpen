# PDFKit Open

A modern, high-performance, and privacy-focused open-source PDF toolkit built with FastAPI, PyMuPDF, and Next.js.

- **Repository:** https://github.com/sakendarali/PDFKitOpen
- **GitHub Pages:** https://sakendarali.github.io/PDFKitOpen/

## Overview

PDFKit Open provides a full suite of document utilities for organizing, compressing, and transforming PDF documents without subscription paywalls, data harvesting, or server-side tracking.

### Core Features

- **PDF Merge**: Combine multiple PDF files into a single document with drag-and-drop file ordering.
- **PDF Split**: Extract specific pages, ranges (e.g., `1-3, 5`), or separate all pages into a ZIP archive.
- **PDF Compress**: Optimize file sizes with Low, Medium, and High compression profiles while preserving document vectors.
- **Image to PDF**: Convert JPG, PNG, and WebP images into formatted PDFs with custom page sizes (A4, Letter, Fit) and orientations.
- **PDF Metadata**: Inspect and update document properties (Title, Author, Subject, Keywords, Creator).
- **PDF to Images**: Render pages to JPG or PNG images bundled in a ZIP archive.
- **Rotate Pages**: Rotate documents by 90°, 180°, or 270° clockwise.
- **Reorder & Delete Pages**: Customize page sequences or strip unwanted pages.
- **Watermark**: Stamp custom text overlays with customizable opacity and rotation angles.
- **Page Numbers**: Add automated page numbers with customizable header/footer placement.
- **Password Protection**: Encrypt sensitive PDF files using standard AES-256 encryption.

## Technology Stack

- **Frontend**: Next.js 16 (App Router), TypeScript, Tailwind CSS, Lucide Icons
- **Backend**: Python 3.12+, FastAPI, PyMuPDF (fitz), pypdf, Pillow
- **Containerization**: Docker, Docker Compose

## Quick Start (Local Development)

### 1. Backend Setup

```bash
cd backend
python -m venv venv
# On Windows:
venv\Scripts\activate
# On Linux/macOS:
source venv/bin/activate

pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

The API will be available at `http://localhost:8000`. You can inspect interactive Swagger documentation at `http://localhost:8000/docs`.

### 2. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:3000` in your browser.

## Running with Docker Compose

Run the entire ecosystem with a single command:

```bash
docker compose up --build
```

- Web UI: `http://localhost:3000`
- API Backend: `http://localhost:8000`

## GitHub Pages Deployment

The frontend can be exported as a static site and deployed automatically to GitHub Pages via [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) on every push to `main`:

1. In your GitHub repository, go to **Settings → Pages** and set **Source** to **GitHub Actions**.
2. *(Optional)* Add a repository variable `NEXT_PUBLIC_API_URL` (**Settings → Secrets and variables → Actions → Variables**) pointing to your hosted FastAPI backend URL so PDF processing requests work on the static site.

To test the static export locally:

```bash
cd frontend
GITHUB_PAGES=true npm run build
```

## Automated Tests

Run the backend Pytest suite:

```bash
pytest backend/tests -v
```

## Security & Privacy Model

1. **In-Memory & Temporary Buffers**: Uploaded documents are processed in sandboxed temporary storage with randomized identifiers.
2. **Auto-Purge**: Background cleanup workers continuously delete temporary files older than the configured expiry threshold (default 60 minutes).
3. **No Content Indexing**: Document text is never logged, indexed, or shared with third-party APIs.
4. **Input Sanitization**: File magic bytes, signatures, and PDF structural integrity are strictly verified before execution.

## License

This project is licensed under the MIT License. See [LICENSE](LICENSE) for details.
