@echo off
echo ============================================
echo Setting up with Python 3.11
echo ============================================
echo.

echo Step 1: Checking Python 3.11...
py -3.11 --version
if errorlevel 1 (
    echo Python 3.11 not found!
    echo Please install Python 3.11 from:
    echo https://www.python.org/downloads/release/python-3110/
    pause
    exit
)

echo Step 2: Removing old venv...
if exist venv (
    rmdir /s venv
)

echo Step 3: Creating virtual environment with Python 3.11...
py -3.11 -m venv venv

echo Step 4: Activating virtual environment...
call venv\Scripts\activate

echo Step 5: Upgrading pip...
python -m pip install --upgrade pip

echo Step 6: Installing dependencies...
pip install fastapi==0.104.1
pip install uvicorn[standard]==0.24.0
pip install sqlalchemy==2.0.23
pip install psycopg2-binary==2.9.9
pip install python-dotenv==1.0.0
pip install pydantic==2.5.0
pip install python-jose[cryptography]==3.3.0
pip install passlib[bcrypt]==1.7.4
pip install python-multipart==0.0.6
pip install aiofiles==23.2.1
pip install PyPDF2==3.0.1
pip install python-docx==1.1.0
pip install httpx==0.25.1
pip install email-validator==2.1.0
pip install resend==0.8.0

echo.
echo ============================================
echo Setup complete!
echo To run: python main_sqlite.py
echo ============================================
echo.

pause