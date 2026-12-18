import asyncio
import logging
from contextlib import asynccontextmanager
from fastapi import FastAPI, Request, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.core.config import settings
from app.utils.cleanup import cleanup_old_files
from app.api.routes.pdf import router as pdf_router

# Setup logging
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s"
)
logger = logging.getLogger("pdfkit")

async def periodic_cleanup_task():
    """Background loop to periodically purge expired temp files."""
    while True:
        try:
            await asyncio.sleep(1800)  # Every 30 minutes
            removed = cleanup_old_files()
            if removed > 0:
                logger.info(f"Cleaned up {removed} expired temporary files.")
        except asyncio.CancelledError:
            break
        except Exception as e:
            logger.error(f"Error during periodic cleanup: {e}")

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup: ensure directories exist and do initial cleanup
    settings.TEMP_DIR.mkdir(parents=True, exist_ok=True)
    settings.DOWNLOAD_DIR.mkdir(parents=True, exist_ok=True)
    settings.UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
    cleanup_old_files()
    
    task = asyncio.create_task(periodic_cleanup_task())
    logger.info("PDFKit Open Backend initialized successfully.")
    yield
    # Shutdown
    task.cancel()
    try:
        await task
    except asyncio.CancelledError:
        pass
    logger.info("PDFKit Open Backend shutting down.")

app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
    description="High-performance, privacy-focused open source PDF utility API.",
    lifespan=lifespan
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Global exception handler
@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    logger.error(f"Unhandled server error on {request.url.path}: {exc}", exc_info=True)
    return JSONResponse(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        content={"detail": "An internal server error occurred while processing the document."}
    )

# Health check endpoint
@app.get("/api/health", tags=["System"])
async def health_check():
    return {
        "status": "healthy",
        "service": "PDFKit Open API",
        "version": settings.VERSION
    }

# Register PDF operations
app.include_router(pdf_router, prefix=settings.API_PREFIX)
