"""
PDF text extraction utility
"""

import PyPDF2
import io
from typing import Optional

def extract_text_from_pdf(pdf_content: bytes) -> Optional[str]:
    """Extract text from PDF bytes"""
    try:
        pdf_reader = PyPDF2.PdfReader(io.BytesIO(pdf_content))
        text = ""
        
        for page in pdf_reader.pages:
            text += page.extract_text() + "\n"
        
        return text.strip()
    except Exception as e:
        print(f"Error extracting PDF text: {e}")
        return None