import io
import PyPDF2
from docx import Document

def extract_text(file_bytes: bytes, filename: str) -> str:
    text = ""
    lower_name = filename.lower()
    
    if lower_name.endswith(".pdf"):
        reader = PyPDF2.PdfReader(io.BytesIO(file_bytes))
        for page in reader.pages:
            page_text = page.extract_text()
            if page_text:
                text += page_text + "\n"
    elif lower_name.endswith(".docx"):
        doc = Document(io.BytesIO(file_bytes))
        for para in doc.paragraphs:
            text += para.text + "\n"
    else:
        raise ValueError("Only PDF and DOCX files are supported.")
    
    return text.strip()