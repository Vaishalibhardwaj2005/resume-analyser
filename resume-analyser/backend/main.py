import os
import re
import json
import uuid
import asyncio
from datetime import datetime, timedelta
from typing import Optional, List, Dict, Any
from dotenv import load_dotenv
from fastapi import FastAPI, File, UploadFile, HTTPException, Depends, status, Form, BackgroundTasks
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import create_engine, Column, String, Integer, DateTime, Text, Boolean, ForeignKey, Float
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker, Session, relationship
from pydantic import BaseModel, EmailStr, Field
from passlib.context import CryptContext
from jose import JWTError, jwt
import aiofiles
import PyPDF2
import docx
from PIL import Image
import pytesseract
import httpx
from email_validator import validate_email, EmailNotValidError
import resend

# Load configuration before initializing the database or app.
load_dotenv()

# === Configuration ===
DATABASE_URL = os.getenv("DATABASE_URL", "postgresql://user:password@localhost/resume_db")
SECRET_KEY = os.getenv("SECRET_KEY")
if not SECRET_KEY:
    raise RuntimeError("SECRET_KEY must be set in the environment or backend/.env")
ALGORITHM = os.getenv("ALGORITHM", "HS256")
ACCESS_TOKEN_EXPIRE_MINUTES = int(os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", 30))
OLLAMA_API_URL = os.getenv("OLLAMA_API_URL", "http://localhost:11434/api/generate")
OLLAMA_MODEL = os.getenv("OLLAMA_MODEL", "gemma:3b")
RESEND_API_KEY = os.getenv("RESEND_API_KEY")
FRONTEND_URL = os.getenv("FRONTEND_URL", "http://localhost:5173")

# === Database Setup ===
engine = create_engine(DATABASE_URL)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

# === Password Hashing ===
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="token")

# === Models ===
class User(Base):
    __tablename__ = "users"
    
    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    email = Column(String, unique=True, index=True, nullable=False)
    name = Column(String, nullable=False)
    password_hash = Column(String, nullable=False)
    role = Column(String, default="user")
    is_verified = Column(Boolean, default=False)
    verification_token = Column(String, unique=True, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    
    resumes = relationship("Resume", back_populates="user", cascade="all, delete-orphan")

class Resume(Base):
    __tablename__ = "resumes"
    
    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id = Column(String, ForeignKey("users.id"), nullable=False)
    filename = Column(String, nullable=False)
    file_path = Column(String)
    text_content = Column(Text)
    uploaded_at = Column(DateTime, default=datetime.utcnow)
    
    user = relationship("User", back_populates="resumes")
    analysis = relationship("Analysis", back_populates="resume", cascade="all, delete-orphan")

class Analysis(Base):
    __tablename__ = "analyses"
    
    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    resume_id = Column(String, ForeignKey("resumes.id"), nullable=False)
    job_description = Column(Text)
    score = Column(Float)
    feedback = Column(Text)
    suggestions = Column(Text)
    improvement_areas = Column(Text)
    created_at = Column(DateTime, default=datetime.utcnow)
    
    resume = relationship("Resume", back_populates="analysis")

Base.metadata.create_all(bind=engine)

# === Pydantic Schemas ===
class UserCreate(BaseModel):
    email: EmailStr
    name: str
    password: str

class UserResponse(BaseModel):
    id: str
    email: str
    name: str
    role: str
    is_verified: bool
    created_at: datetime

class Token(BaseModel):
    access_token: str
    token_type: str
    user: UserResponse

class ResumeUploadResponse(BaseModel):
    id: str
    filename: str
    text_content: str
    uploaded_at: datetime

class AnalysisRequest(BaseModel):
    job_description: str

class AnalysisResponse(BaseModel):
    id: str
    resume_id: str
    score: float
    feedback: str
    suggestions: str
    improvement_areas: str
    created_at: datetime
    skills_match: Optional[List[str]] = []
    missing_skills: Optional[List[str]] = []
    recommendations: Optional[List[str]] = []

class VerificationRequest(BaseModel):
    email: EmailStr
    token: str

# === FastAPI App ===
app = FastAPI(title="Resume Analyzer API")

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=[FRONTEND_URL],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# === Helper Functions ===
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

def get_password_hash(password):
    return pwd_context.hash(password)

def verify_password(plain_password, hashed_password):
    return pwd_context.verify(plain_password, hashed_password)

def create_access_token(data: dict, expires_delta: Optional[timedelta] = None):
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

async def get_current_user(token: str = Depends(oauth2_scheme), db: Session = Depends(get_db)):
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        user_id: str = payload.get("sub")
        if user_id is None:
            raise credentials_exception
    except JWTError:
        raise credentials_exception
    user = db.query(User).filter(User.id == user_id).first()
    if user is None:
        raise credentials_exception
    return user

async def get_current_active_user(current_user: User = Depends(get_current_user)):
    if not current_user.is_verified:
        raise HTTPException(status_code=400, detail="Email not verified")
    return current_user

def is_admin(user: User = Depends(get_current_active_user)):
    if user.role != "admin":
        raise HTTPException(status_code=403, detail="Admin privileges required")
    return user

# OCR is optional - skip if not installed
try:
    from PIL import Image
    import pytesseract
    OCR_AVAILABLE = True
except ImportError:
    OCR_AVAILABLE = False
    print("OCR not available - image files will be skipped")

def extract_text_from_file(file_path: str, filename: str) -> str:
    """Extract text from various file formats"""
    try:
        if filename.lower().endswith('.pdf'):
            with open(file_path, 'rb') as file:
                pdf_reader = PyPDF2.PdfReader(file)
                text = ""
                for page in pdf_reader.pages:
                    text += page.extract_text()
                return text
        elif filename.lower().endswith('.docx'):
            doc = docx.Document(file_path)
            text = ""
            for paragraph in doc.paragraphs:
                text += paragraph.text + "\n"
            return text
        elif filename.lower().endswith('.txt'):
            with open(file_path, 'r', encoding='utf-8') as file:
                return file.read()
        elif filename.lower().endswith(('.png', '.jpg', '.jpeg', '.gif', '.bmp')):
            if OCR_AVAILABLE:
                image = Image.open(file_path)
                text = pytesseract.image_to_string(image)
                return text
            else:
                return "OCR not available - please install Pillow and pytesseract"
        else:
            return ""
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Error extracting text: {str(e)}")
async def analyze_with_ollama(resume_text: str, job_description: str) -> Dict[str, Any]:
    """Analyze resume using Ollama"""
    prompt = f"""
    Analyze this resume for the following job description.
    
    Resume:
    {resume_text}
    
    Job Description:
    {job_description}
    
    Provide a comprehensive analysis in JSON format with the following fields:
    1. score: A number from 0-100 based on match quality
    2. feedback: A detailed paragraph about overall assessment
    3. suggestions: Specific actionable improvements
    4. improvement_areas: Key areas that need improvement
    5. skills_match: List of skills from resume that match job description
    6. missing_skills: List of skills from job description missing in resume
    7. recommendations: Specific recommendations for improvement
    
    Return only valid JSON, no other text.
    """
    
    try:
        async with httpx.AsyncClient(timeout=60.0) as client:
            response = await client.post(
                OLLAMA_API_URL,
                json={
                    "model": OLLAMA_MODEL,
                    "prompt": prompt,
                    "stream": False
                }
            )
            if response.status_code == 200:
                result = response.json()
                ai_response = result.get("response", "")
                # Extract JSON from response
                json_match = re.search(r'\{.*\}', ai_response, re.DOTALL)
                if json_match:
                    return json.loads(json_match.group())
                else:
                    raise ValueError("No JSON found in AI response")
            else:
                raise HTTPException(status_code=500, detail="Ollama API error")
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"AI analysis error: {str(e)}")

def generate_verification_token():
    return str(uuid.uuid4())

async def send_verification_email(email: str, token: str, name: str):
    """Send verification email using Resend"""
    if not RESEND_API_KEY:
        return
    try:
        resend.api_key = RESEND_API_KEY
        verification_url = f"{FRONTEND_URL}/verify-email?token={token}&email={email}"
        
        params = {
            "from": "onboarding@resend.dev",
            "to": [email],
            "subject": "Verify your email - Resume Analyzer",
            "html": f"""
            <h1>Welcome to Resume Analyzer, {name}!</h1>
            <p>Please verify your email address by clicking the link below:</p>
            <a href="{verification_url}">Verify Email</a>
            <p>This link will expire in 24 hours.</p>
            """
        }
        resend.Emails.send(params)
    except Exception as e:
        print(f"Email send error: {str(e)}")

# === Auth Routes ===
@app.post("/api/register", response_model=UserResponse)
async def register(user_data: UserCreate, background_tasks: BackgroundTasks, db: Session = Depends(get_db)):
    # Check if user exists
    existing_user = db.query(User).filter(User.email == user_data.email).first()
    if existing_user:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    # Validate email
    try:
        valid = validate_email(user_data.email)
        email = valid.email
    except EmailNotValidError:
        raise HTTPException(status_code=400, detail="Invalid email format")
    
    # Create user
    verification_token = generate_verification_token()
    user = User(
        id=str(uuid.uuid4()),
        email=email,
        name=user_data.name,
        password_hash=get_password_hash(user_data.password),
        verification_token=verification_token,
        is_verified=False
    )
    
    db.add(user)
    db.commit()
    db.refresh(user)
    
    # Send verification email
    background_tasks.add_task(send_verification_email, user.email, verification_token, user.name)
    
    return UserResponse(
        id=user.id,
        email=user.email,
        name=user.name,
        role=user.role,
        is_verified=user.is_verified,
        created_at=user.created_at
    )

@app.post("/api/verify-email")
async def verify_email(verification_data: VerificationRequest, db: Session = Depends(get_db)):
    user = db.query(User).filter(
        User.email == verification_data.email,
        User.verification_token == verification_data.token
    ).first()
    
    if not user:
        raise HTTPException(status_code=400, detail="Invalid verification token or email")
    
    user.is_verified = True
    user.verification_token = None
    db.commit()
    
    return {"message": "Email verified successfully"}

@app.post("/api/login", response_model=Token)
async def login(form_data: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == form_data.username).first()
    if not user or not verify_password(form_data.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    if not user.is_verified:
        raise HTTPException(status_code=400, detail="Please verify your email first")
    
    access_token = create_access_token(data={"sub": user.id})
    
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user": UserResponse(
            id=user.id,
            email=user.email,
            name=user.name,
            role=user.role,
            is_verified=user.is_verified,
            created_at=user.created_at
        )
    }

@app.get("/api/users/me", response_model=UserResponse)
async def get_current_user_info(current_user: User = Depends(get_current_active_user)):
    return UserResponse(
        id=current_user.id,
        email=current_user.email,
        name=current_user.name,
        role=current_user.role,
        is_verified=current_user.is_verified,
        created_at=current_user.created_at
    )

# === Resume Routes ===
@app.post("/api/resumes/upload", response_model=ResumeUploadResponse)
async def upload_resume(
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    # Validate file type
    allowed_extensions = ['.pdf', '.docx', '.txt', '.png', '.jpg', '.jpeg', '.gif', '.bmp']
    filename = file.filename
    file_ext = os.path.splitext(filename)[1].lower()
    
    if file_ext not in allowed_extensions:
        raise HTTPException(status_code=400, detail=f"File type {file_ext} not supported")
    
    # Save file
    file_id = str(uuid.uuid4())
    upload_dir = "uploads"
    os.makedirs(upload_dir, exist_ok=True)
    file_path = os.path.join(upload_dir, f"{file_id}_{filename}")
    
    async with aiofiles.open(file_path, 'wb') as out_file:
        content = await file.read()
        await out_file.write(content)
    
    # Extract text
    try:
        text_content = extract_text_from_file(file_path, filename)
    except Exception as e:
        os.remove(file_path)
        raise HTTPException(status_code=400, detail=f"Error processing file: {str(e)}")
    
    # Save to database
    resume = Resume(
        id=file_id,
        user_id=current_user.id,
        filename=filename,
        file_path=file_path,
        text_content=text_content
    )
    
    db.add(resume)
    db.commit()
    db.refresh(resume)
    
    return ResumeUploadResponse(
        id=resume.id,
        filename=resume.filename,
        text_content=resume.text_content[:500] + "..." if len(resume.text_content) > 500 else resume.text_content,
        uploaded_at=resume.uploaded_at
    )

@app.post("/api/resumes/{resume_id}/analyze", response_model=AnalysisResponse)
async def analyze_resume(
    resume_id: str,
    analysis_request: AnalysisRequest,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    # Get resume
    resume = db.query(Resume).filter(
        Resume.id == resume_id,
        Resume.user_id == current_user.id
    ).first()
    
    if not resume:
        raise HTTPException(status_code=404, detail="Resume not found")
    
    if not resume.text_content or len(resume.text_content.strip()) < 10:
        raise HTTPException(status_code=400, detail="Resume text content is too short or empty")
    
    # Analyze with AI
    try:
        analysis_result = await analyze_with_ollama(
            resume.text_content,
            analysis_request.job_description
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Analysis failed: {str(e)}")
    
    # Save analysis
    analysis = Analysis(
        id=str(uuid.uuid4()),
        resume_id=resume_id,
        job_description=analysis_request.job_description,
        score=analysis_result.get("score", 0),
        feedback=analysis_result.get("feedback", ""),
        suggestions=analysis_result.get("suggestions", ""),
        improvement_areas=analysis_result.get("improvement_areas", "")
    )
    
    db.add(analysis)
    db.commit()
    db.refresh(analysis)
    
    return AnalysisResponse(
        id=analysis.id,
        resume_id=analysis.resume_id,
        score=analysis.score,
        feedback=analysis.feedback,
        suggestions=analysis.suggestions,
        improvement_areas=analysis.improvement_areas,
        skills_match=analysis_result.get("skills_match", []),
        missing_skills=analysis_result.get("missing_skills", []),
        recommendations=analysis_result.get("recommendations", []),
        created_at=analysis.created_at
    )

@app.get("/api/resumes", response_model=List[ResumeUploadResponse])
async def get_user_resumes(
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    resumes = db.query(Resume).filter(Resume.user_id == current_user.id).all()
    return [
        ResumeUploadResponse(
            id=r.id,
            filename=r.filename,
            text_content=r.text_content[:100] + "..." if r.text_content and len(r.text_content) > 100 else r.text_content or "",
            uploaded_at=r.uploaded_at
        )
        for r in resumes
    ]

@app.get("/api/resumes/{resume_id}/analysis", response_model=List[AnalysisResponse])
async def get_resume_analyses(
    resume_id: str,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    resume = db.query(Resume).filter(
        Resume.id == resume_id,
        Resume.user_id == current_user.id
    ).first()
    
    if not resume:
        raise HTTPException(status_code=404, detail="Resume not found")
    
    analyses = db.query(Analysis).filter(Analysis.resume_id == resume_id).order_by(Analysis.created_at.desc()).all()
    return [
        AnalysisResponse(
            id=a.id,
            resume_id=a.resume_id,
            score=a.score,
            feedback=a.feedback,
            suggestions=a.suggestions,
            improvement_areas=a.improvement_areas,
            skills_match=[],
            missing_skills=[],
            recommendations=[],
            created_at=a.created_at
        )
        for a in analyses
    ]

@app.delete("/api/resumes/{resume_id}")
async def delete_resume(
    resume_id: str,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    resume = db.query(Resume).filter(
        Resume.id == resume_id,
        Resume.user_id == current_user.id
    ).first()
    
    if not resume:
        raise HTTPException(status_code=404, detail="Resume not found")
    
    # Delete file
    if resume.file_path and os.path.exists(resume.file_path):
        os.remove(resume.file_path)
    
    db.delete(resume)
    db.commit()
    
    return {"message": "Resume deleted successfully"}

# === Admin Routes ===
@app.get("/api/admin/users", response_model=List[UserResponse])
async def get_all_users(
    admin_user: User = Depends(is_admin),
    db: Session = Depends(get_db)
):
    users = db.query(User).all()
    return [
        UserResponse(
            id=u.id,
            email=u.email,
            name=u.name,
            role=u.role,
            is_verified=u.is_verified,
            created_at=u.created_at
        )
        for u in users
    ]

@app.get("/api/admin/statistics")
async def get_statistics(
    admin_user: User = Depends(is_admin),
    db: Session = Depends(get_db)
):
    total_users = db.query(User).count()
    total_resumes = db.query(Resume).count()
    total_analyses = db.query(Analysis).count()
    avg_score = db.query(Analysis).with_entities(func.avg(Analysis.score)).scalar() or 0
    
    return {
        "total_users": total_users,
        "total_resumes": total_resumes,
        "total_analyses": total_analyses,
        "average_score": round(avg_score, 2)
    }

@app.get("/api/admin/users/{user_id}/resumes")
async def get_user_resumes_admin(
    user_id: str,
    admin_user: User = Depends(is_admin),
    db: Session = Depends(get_db)
):
    resumes = db.query(Resume).filter(Resume.user_id == user_id).all()
    return [
        {
            "id": r.id,
            "filename": r.filename,
            "uploaded_at": r.uploaded_at,
            "text_content": r.text_content[:200] + "..." if r.text_content and len(r.text_content) > 200 else r.text_content or "",
            "analysis_count": len(r.analysis)
        }
        for r in resumes
    ]

# === Root endpoint ===
@app.get("/")
async def root():
    return {"message": "Resume Analyzer API", "status": "running"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)