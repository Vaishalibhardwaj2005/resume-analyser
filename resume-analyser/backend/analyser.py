import re
import spacy
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

# Load spaCy model (run: python -m spacy download en_core_web_sm)
nlp = spacy.load("en_core_web_sm")

# Common tech skills database
SKILLS_DB = {
    "python", "javascript", "typescript", "react", "node.js", "nodejs",
    "fastapi", "django", "flask", "sql", "postgresql", "mysql", "mongodb",
    "aws", "azure", "gcp", "docker", "kubernetes", "ci/cd", "git", "github",
    "rest api", "graphql", "html", "css", "tailwind", "bootstrap",
    "machine learning", "deep learning", "nlp", "data science", "pandas",
    "numpy", "tensorflow", "pytorch", "scikit-learn", "excel", "tableau",
    "powerbi", "linux", "bash", "shell scripting", "agile", "scrum", "jira"
}

SECTIONS_EXPECTED = [
    "experience", "education", "skills", "projects", "summary", "objective"
]

def analyze_resume(text: str, job_description: str = "") -> dict:
    doc = nlp(text.lower())
    clean_text = re.sub(r'\s+', ' ', text).strip()
    
    # 1. Word count
    word_count = len(clean_text.split())
    
    # 2. Skills extraction
    found_skills = set()
    text_lower = text.lower()
    for skill in SKILLS_DB:
        # Use word boundaries for better matching
        pattern = r'\b' + re.escape(skill) + r'\b'
        if re.search(pattern, text_lower):
            found_skills.add(skill)
    
    # 3. Section detection
    found_sections = []
    for section in SECTIONS_EXPECTED:
        if section in text_lower:
            found_sections.append(section)
    section_score = len(found_sections) / len(SECTIONS_EXPECTED)
    
    # 4. Contact info detection
    has_email = bool(re.search(r'[\w\.-]+@[\w\.-]+\.\w+', text))
    has_phone = bool(re.search(r'[\+\(]?[1-9][0-9 .\-\(\)]{8,}[0-9]', text))
    has_linkedin = "linkedin.com" in text_lower
    
    # 5. Action verbs & quantifiable achievements
    action_verbs = ["led", "managed", "developed", "built", "created", "designed",
                    "implemented", "optimized", "reduced", "increased", "improved",
                    "architected", "deployed", "automated", "streamlined"]
    verb_count = sum(1 for verb in action_verbs if verb in text_lower)
    
    quantified = bool(re.search(r'\d+%|\d+\s*(years?|months?|x|times?)', text_lower))
    
    # 6. Job match score (if JD provided)
    match_score = 0.0
    if job_description and len(job_description) > 20:
        vectorizer = TfidfVectorizer(stop_words='english')
        tfidf = vectorizer.fit_transform([text, job_description])
        match_score = float(cosine_similarity(tfidf[0:1], tfidf[1:2])[0][0])
    
    # 7. Overall Score (0-100)
    score = 0
    score += min(20, word_count / 25)           # Length: ~500 words = 20 pts
    score += section_score * 25                  # Sections: 25 pts
    score += min(15, len(found_skills))          # Skills: 15 pts max
    score += 10 if has_email else 0              # Contact: 10 pts
    score += 5 if has_phone else 0
    score += 5 if has_linkedin else 0
    score += min(15, verb_count)                 # Action verbs: 15 pts
    score += 10 if quantified else 0             # Quantified results: 10 pts
    score += match_score * 10                    # Job match: 10 pts max
    
    score = min(100, round(score))
    
    # 8. Generate suggestions
    suggestions = []
    if word_count < 300:
        suggestions.append("Your resume is too short. Aim for 400-600 words.")
    if len(found_sections) < 4:
        suggestions.append(f"Missing sections: add {', '.join([s for s in SECTIONS_EXPECTED if s not in found_sections][:3])}.")
    if not has_email:
        suggestions.append("Add a professional email address.")
    if not has_linkedin:
        suggestions.append("Include your LinkedIn profile URL.")
    if len(found_skills) < 5:
        suggestions.append("Add more relevant technical skills (e.g., frameworks, tools, cloud platforms).")
    if verb_count < 5:
        suggestions.append("Use more action verbs (Led, Built, Optimized, Implemented, etc.).")
    if not quantified:
        suggestions.append("Quantify achievements with numbers (e.g., 'Improved performance by 40%').")
    if match_score < 0.3 and job_description:
        suggestions.append("Your resume has low similarity to the job description. Tailor keywords.")
    
    return {
        "score": score,
        "word_count": word_count,
        "skills_found": sorted(list(found_skills)),
        "skills_count": len(found_skills),
        "sections_found": found_sections,
        "sections_missing": [s for s in SECTIONS_EXPECTED if s not in found_sections],
        "has_email": has_email,
        "has_phone": has_phone,
        "has_linkedin": has_linkedin,
        "action_verbs": verb_count,
        "quantified_achievements": quantified,
        "job_match_score": round(match_score * 100, 1) if job_description else None,
        "suggestions": suggestions,
        "raw_text_preview": clean_text[:500] + "..." if len(clean_text) > 500 else clean_text
    }