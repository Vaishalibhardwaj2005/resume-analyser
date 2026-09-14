# Resume Analyzer Pro

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![FastAPI](https://img.shields.io/badge/FastAPI-005571?style=flat&logo=fastapi)](https://fastapi.tiangolo.com/)
[![React](https://img.shields.io/badge/React-20232A?style=flat&logo=react&logoColor=61DAFB)](https://reactjs.org/)

A powerful AI-powered resume analysis application that helps job seekers optimize their resumes for specific job descriptions.

## 🚀 Features

### Core Features
- **Multi-format Support**: Upload resumes in PDF, DOCX, TXT, and image formats (PNG, JPG, JPEG, GIF, BMP) with OCR support
- **AI-Powered Analysis**: Uses Ollama with Gemma 3B model for intelligent resume evaluation
- **Job Description Matching**: Compare resumes against job descriptions with detailed analysis
- **Detailed Scoring**: Get percentage-based match scores with visual charts
- **Improvement Suggestions**: AI-generated recommendations for resume optimization
- **Historical Data**: Store and track all resume analyses with timestamps

### User Features
- **User Authentication**: Secure JWT-based authentication with email verification
- **Role-Based Access**: User and Admin roles with different permissions
- **Dashboard**: View all resumes and their analysis status
- **Download Reports**: Export analysis results as PDF
- **Resume Management**: Upload, view, analyze, and delete resumes

### Admin Features
- **Admin Dashboard**: Platform-wide statistics and metrics
- **User Management**: View all users and their details
- **Platform Analytics**: Visual charts for users, resumes, and analyses
- **System Monitoring**: Track platform usage and performance

## 🛠️ Tech Stack

### Backend
- **Framework**: FastAPI (Python)
- **Database**: PostgreSQL with SQLAlchemy ORM
- **Authentication**: JWT with bcrypt password hashing
- **AI Integration**: Ollama with Gemma 3B model
- **File Processing**: PyPDF2, python-docx, pytesseract (OCR)
- **Email**: Resend API for email verification

### Frontend
- **Framework**: React 18 with Hooks
- **Build Tool**: Vite for fast development
- **Styling**: Tailwind CSS with custom animations
- **Charts**: Chart.js for data visualization
- **Routing**: React Router v6
- **HTTP Client**: Axios with interceptors
- **Animations**: Framer Motion for smooth UI transitions
- **PDF Generation**: jsPDF for report downloads

## 📋 Prerequisites

- Python 3.8+
- Node.js 16+
- PostgreSQL (or Neon DB account)
- Ollama with Gemma 3B model installed
- Resend API key (for email verification)

## 🔧 Installation

### 1. Clone the Repository
```bash
git clone https://github.com/yourusername/resume-analyzer-pro.git
cd resume-analyzer-pro