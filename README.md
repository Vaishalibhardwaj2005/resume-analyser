# Resume Analyzer

Resume Analyzer helps job seekers compare a resume with a job description, review a match score, and get actionable suggestions.

## Screenshots

![Sign-in page](resume-analyser/frontend/public/screenshots/login.png)
![Registration page](resume-analyser/frontend/public/screenshots/register.png)
![Dashboard with sample resume](resume-analyser/frontend/public/screenshots/dashboard.png)

Old passwords need no command. Just change them wherever you've used them.

## Features

- Upload resumes in PDF, DOCX, TXT, and common image formats (OCR).
- Compare resume content with a job description using Ollama.
- Review match scores, suggestions, and saved analysis history.
- Use JWT authentication with user and admin roles.
- Export analysis reports as PDF.

## Stack

- **Backend:** FastAPI, SQLAlchemy, PostgreSQL, JWT, Pillow, pytesseract
- **Frontend:** React 19, Vite, Tailwind CSS, React Router, Chart.js
- **AI:** Ollama (required for resume analysis)
- **Email:** Resend (required to send registration verification emails)

## Requirements

- Python 3.10+
- Node.js 20.19+ or 22.12+ (required by the current Vite release)
- PostgreSQL
- Tesseract OCR installed on the system to process image uploads
- Ollama for resume analysis
- A Resend API key for email verification (or create accounts with `create_users.py`)

## Setup

Clone this repository:

```bash
git clone https://github.com/Vaishalibhardwaj2005/resume-analyser.git
cd resume-analyser
```

### Backend

Create a PostgreSQL database, then configure the backend:

```bash
cd resume-analyser/backend
cp ../../resume-analyser/.env.example .env
```

Set `DATABASE_URL`, `SECRET_KEY`, and the account passwords in `backend/.env`. Generate a unique signing key, for example:

```bash
python -c "import secrets; print(secrets.token_urlsafe(32))"
```

Install dependencies and run the API:

```bash
python -m venv .venv
# Linux/macOS:
source .venv/bin/activate
# Windows PowerShell:
# .venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn main:app --reload
```

The API and interactive docs are available at `http://localhost:8000` and `http://localhost:8000/docs`.

To create the configured admin and demo accounts, open another terminal in `backend`, activate the virtual environment, then run:

```bash
python create_users.py
```

The script requires `ADMIN_PASSWORD`, `TEST_USER_PASSWORD`, and `DEMO_USER_PASSWORD` in `.env`; choose new values and do not reuse passwords from another service.

### Frontend

In another terminal:

```bash
cd resume-analyser/frontend
npm ci
npm run dev
```

Open `http://localhost:5173`. The backend allows requests from `FRONTEND_URL` (default: `http://localhost:5173`); set it to the exact origin where the frontend is hosted.

## Configuration

See [`resume-analyser/.env.example`](resume-analyser/.env.example) for supported environment variable names. Never commit `.env` or real credentials. `SECRET_KEY` is required: the backend exits during startup if it is missing or blank.

## API

The API provides registration, email verification, login, resume upload and analysis, and admin endpoints. Open `/docs` on the running backend for the complete endpoint schema.