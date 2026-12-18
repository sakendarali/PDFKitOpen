import fitz
from fastapi import HTTPException, status

def protect_pdf(
    pdf_content: bytes,
    user_password: str,
    owner_password: str = None
) -> dict:
    """
    Encrypts the PDF with user and/or owner passwords using standard encryption.
    """
    if not user_password:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Password cannot be empty."
        )
        
    try:
        doc = fitz.open(stream=pdf_content, filetype="pdf")
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Unable to read PDF: {str(e)}"
        )
        
    owner_pw = owner_password or user_password
    
    # Encrypt with PyMuPDF
    # perm permissions: print, copy, etc.
    output_bytes = doc.tobytes(
        deflate=True,
        garbage=3,
        encryption=fitz.PDF_ENCRYPT_AES_256,
        user_pw=user_password,
        owner_pw=owner_pw
    )
    page_count = doc.page_count
    doc.close()
    
    return {
        "content": output_bytes,
        "page_count": page_count,
        "file_size": len(output_bytes)
    }
