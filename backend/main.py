
import os
import secrets
import hashlib
from io import BytesIO
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException, UploadFile, File, Depends
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError
from sqlalchemy import text
from pypdf import PdfReader
from groq import Groq
import json
import re
from html import unescape
from datetime import datetime, timedelta, timezone
from urllib.parse import urlencode, quote
from urllib.request import Request, urlopen
import resend
from pydantic import BaseModel, Field, EmailStr

from models import JobListing, JobMatch, SavedJob

from database import SessionLocal
from models import User
from schemas import UserRegister, UserLogin, TokenResponse
from auth import hash_password, verify_password, create_access_token, verify_access_token
from models import Application

from schemas import (
    UserRegister,
    UserLogin,
    TokenResponse,
    ApplicationCreate,
    ApplicationUpdate,
    ApplicationResponse
)
class JobMatcherRequest(BaseModel):
    resume_text: str = Field(min_length=50, max_length=12000)

class SaveJobRequest(BaseModel):
    job_id: int
    # Password reset request schemas

class ForgotPasswordRequest(BaseModel):
    email: str


class ResetPasswordRequest(BaseModel):
    token: str
    new_password: str = Field(min_length=8)

# Load environment variables
load_dotenv()

api_key = os.getenv("GROQ_API_KEY")
client = Groq(api_key=api_key) if api_key else None

app = FastAPI(title="Careerly API")

RESEND_API_KEY = os.getenv("RESEND_API_KEY")
EMAIL_FROM = os.getenv("EMAIL_FROM")
FRONTEND_URL = os.getenv(
    "FRONTEND_URL",
    "https://localhost:5173"
)

if RESEND_API_KEY:
    resend.api_key = RESEND_API_KEY


# React frontend connection
app.add_middleware(
    CORSMiddleware,
    allow_origins=["https://localhost:5173",
      "https://careerly-psi.vercel.app",],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

bearer_scheme = HTTPBearer()
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
# ---------------------------------
# PASSWORD RESET HELPERS
# ---------------------------------

def hash_reset_token(token: str) -> str:
    return hashlib.sha256(
        token.encode("utf-8")
    ).hexdigest()


def send_password_reset_email(email: str, token: str):

    if not RESEND_API_KEY or not EMAIL_FROM:
        raise RuntimeError(
            "Resend email configuration is missing."
        )

    reset_link = (
        f"{FRONTEND_URL}/reset-password"
        f"?token={quote(token, safe='')}"
    )

    params = {
        "from": EMAIL_FROM,
        "to": [email],
        "subject": "Reset your Careerly password",
        "html": f"""
        <div style="font-family: Arial, sans-serif;
                    max-width: 560px; margin: auto; padding: 25px;">

            <h2 style="color: #6c5ce7;">Careerly</h2>

            <h3>Password Reset Request</h3>

            <p>
                We received a request to reset your Careerly password.
            </p>

            <p>
                Click below to create a new password.
            </p>

            <a href="{reset_link}"
               style="display:inline-block;
                      padding:12px 22px;
                      background:#6c5ce7;
                      color:white;
                      text-decoration:none;
                      border-radius:7px;">
                Reset Password
            </a>

            <p>This link expires in 15 minutes.</p>

            <p>
                If you did not request this, ignore this email.
            </p>

            <p>Careerly Team</p>
        </div>
        """
    }

    return resend.Emails.send(params)

def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(bearer_scheme),
    db: Session = Depends(get_db)
):
    token = credentials.credentials
    user_id = verify_access_token(token)

    if user_id is None:
        raise HTTPException(
            status_code=401,
            detail="Invalid or expired login. Please log in again."
        )

    user = db.query(User).filter(User.id == user_id).first()

    if user is None:
        raise HTTPException(status_code=401, detail="User not found.")

    return user


@app.get("/me")
def get_my_profile(current_user: User = Depends(get_current_user)):
    return {
        "id": current_user.id,
        "full_name": current_user.full_name,
        "email": current_user.email
    }


@app.get("/")
def home():
    return {"message": "Welcome to Careerly API!"}


@app.get("/health")
def health():
    return {"status": "Backend is running successfully"}


# ---------------------------------
# USER REGISTRATION
# ---------------------------------

@app.post("/register", status_code=201)
def register(user_data: UserRegister, db: Session = Depends(get_db)):

    email = user_data.email.strip().lower()

    existing_user = db.query(User).filter(
        User.email == email
    ).first()

    if existing_user:
        raise HTTPException(
            status_code=409,
            detail="An account with this email already exists."
        )

    new_user = User(
        full_name=user_data.full_name.strip(),
        email=email,
        hashed_password=hash_password(user_data.password)
    )

    try:
        db.add(new_user)
        db.commit()
        db.refresh(new_user)

    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=409,
            detail="An account with this email already exists."
        )

    return {
        "message": "Account created successfully!",
        "user": {
            "id": new_user.id,
            "full_name": new_user.full_name,
            "email": new_user.email
        }
    }


# ---------------------------------
# USER LOGIN
# ---------------------------------

@app.post("/login", response_model=TokenResponse)
def login(user_data: UserLogin, db: Session = Depends(get_db)):

    email = user_data.email.strip().lower()

    user = db.query(User).filter(
        User.email == email
    ).first()

    if not user or not verify_password(
        user_data.password,
        user.hashed_password
    ):
        raise HTTPException(
            status_code=401,
            detail="Incorrect email or password."
        )

    access_token = create_access_token(user.id)

    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user": user,
         
    }
# ---------------------------------
# FORGOT PASSWORD
# ---------------------------------

@app.post("/forgot-password")
def forgot_password(
    request: ForgotPasswordRequest,
    db: Session = Depends(get_db)
):

    email = request.email.strip().lower()

    success_message = (
        "If an account exists with this email, "
        "a password reset link will be sent."
    )

    user = db.query(User).filter(
        User.email == email
    ).first()

    if not user:
        return {"message": success_message}

    now = datetime.now(timezone.utc)

    # Invalidate previous unused tokens.
    db.execute(
        text("""
            UPDATE password_reset_tokens
            SET used_at = :now
            WHERE email = :email
            AND used_at IS NULL
        """),
        {"now": now, "email": email}
    )

    raw_token = secrets.token_urlsafe(32)

    token_hash = hash_reset_token(raw_token)

    expires_at = now + timedelta(minutes=15)

    db.execute(
        text("""
            INSERT INTO password_reset_tokens
            (email, token_hash, expires_at)
            VALUES (:email, :token_hash, :expires_at)
        """),
        {
            "email": email,
            "token_hash": token_hash,
            "expires_at": expires_at
        }
    )

    db.commit()

    try:
        send_password_reset_email(email, raw_token)

    except Exception as error:

        print("Password reset email failed:", str(error))

        db.execute(
            text("""
                UPDATE password_reset_tokens
                SET used_at = :now
                WHERE token_hash = :token_hash
            """),
            {
                "now": datetime.now(timezone.utc),
                "token_hash": token_hash
            }
        )

        db.commit()

    return {"message": success_message}
# ---------------------------------
# RESET PASSWORD
# ---------------------------------

@app.post("/reset-password")
def reset_password(
    request: ResetPasswordRequest,
    db: Session = Depends(get_db)
):

    now = datetime.now(timezone.utc)

    token_hash = hash_reset_token(request.token)

    reset_record = db.execute(
        text("""
            SELECT email, expires_at, used_at
            FROM password_reset_tokens
            WHERE token_hash = :token_hash
        """),
        {"token_hash": token_hash}
    ).mappings().first()

    if not reset_record:
        raise HTTPException(
            status_code=400,
            detail="Invalid or expired password reset link."
        )

    if reset_record["used_at"] is not None:
        raise HTTPException(
            status_code=400,
            detail="This password reset link has already been used."
        )

    if reset_record["expires_at"] <= now:
        raise HTTPException(
            status_code=400,
            detail="This password reset link has expired."
        )

    user = db.query(User).filter(
        User.email == reset_record["email"]
    ).first()

    if not user:
        raise HTTPException(
            status_code=400,
            detail="Invalid password reset request."
        )

    try:

        user.hashed_password = hash_password(
            request.new_password
        )

        db.execute(
            text("""
                UPDATE password_reset_tokens
                SET used_at = :now
                WHERE token_hash = :token_hash
            """),
            {
                "now": now,
                "token_hash": token_hash
            }
        )

        db.execute(
            text("""
                UPDATE password_reset_tokens
                SET used_at = :now
                WHERE email = :email
                AND used_at IS NULL
            """),
            {
                "now": now,
                "email": user.email
            }
        )

        db.commit()

    except Exception:
        db.rollback()

        raise HTTPException(
            status_code=500,
            detail="Unable to reset password. Please try again."
        )

    return {
        "message": "Password reset successfully. You can now log in."
    }


# ---------------------------------
# GROQ AI TEST
# ---------------------------------

@app.get("/test-ai")
def test_ai():

    if not client:
        raise HTTPException(
            status_code=500,
            detail="GROQ_API_KEY is missing."
        )

    try:
        response = client.chat.completions.create(
            model="openai/gpt-oss-120b",
            messages=[
                {
                    "role": "user",
                    "content": "Introduce yourself briefly as Careerly's AI assistant."
                }
            ]
        )

        return {
            "status": "success",
            "ai_response": response.choices[0].message.content
        }

    except Exception:
        raise HTTPException(
            status_code=500,
            detail="AI service is currently unavailable."
        )


# ---------------------------------
# AI RESUME ANALYSIS
# ---------------------------------

@app.post("/analyze-resume")
async def analyze_resume(file: UploadFile = File(...)):

    if not file.filename.lower().endswith(".pdf"):
        raise HTTPException(
            status_code=400,
            detail="Please upload a PDF file."
        )

    try:
        contents = await file.read()

        if len(contents) > 5 * 1024 * 1024:
            raise HTTPException(
                status_code=413,
                detail="PDF must be smaller than 5 MB."
            )

        pdf = PdfReader(BytesIO(contents))

        resume_text = ""

        for page in pdf.pages:
            resume_text += page.extract_text() or ""

        if not resume_text.strip():
            raise HTTPException(
                status_code=400,
                detail="Could not extract text from this PDF."
            )

        if not client:
            raise HTTPException(
                status_code=500,
                detail="Groq API key is missing."
            )

        response = client.chat.completions.create(
            model="openai/gpt-oss-120b",
            messages=[
                {
                    "role": "system",
                    "content": """
                    You are Careerly, an AI career assistant.

                    Analyze only information explicitly present in
                    the uploaded resume.

                    Never invent names, education, dates, employers,
                    projects, experience, skills, certifications,
                    achievements, or numerical results.

                    If information is missing, write:
                    Not found in the resume.

                    Clearly separate resume facts from your
                    recommendations.

                    Provide a concise, professional report with:
                    1. Candidate skills
                    2. Education
                    3. Projects and experience
                    4. Suitable job roles
                    5. Missing or weak skills
                    6. Resume improvement suggestions
                    """
                },
                {
                    "role": "user",
                    "content": f"""
                    Analyze the following resume:

                    {resume_text[:12000]}
                    """
                }
            ]
        )

        return {
            "status": "success",
            "filename": file.filename,
            "extracted_text": resume_text,
            "ai_analysis": response.choices[0].message.content
        }

    except HTTPException:
        raise

    except Exception:
        raise HTTPException(
            status_code=500,
            detail="Resume analysis failed. Please try again."
        )
# Get all applications for logged-in user
@app.get("/applications", response_model=list[ApplicationResponse])
def get_applications(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return db.query(Application).filter(
        Application.user_id == current_user.id
    ).order_by(Application.id.desc()).all()


# Add application
@app.post("/applications", response_model=ApplicationResponse)
def create_application(
    application: ApplicationCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    new_application = Application(
        **application.model_dump(),
        user_id=current_user.id
    )

    db.add(new_application)
    db.commit()
    db.refresh(new_application)

    return new_application


# Update application
@app.put("/applications/{application_id}", response_model=ApplicationResponse)
def update_application(
    application_id: int,
    updated_data: ApplicationUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    application = db.query(Application).filter(
        Application.id == application_id,
        Application.user_id == current_user.id
    ).first()

    if not application:
        raise HTTPException(status_code=404, detail="Application not found.")

    for key, value in updated_data.model_dump().items():
        setattr(application, key, value)

    db.commit()
    db.refresh(application)

    return application


# Delete application
@app.delete("/applications/{application_id}")
def delete_application(
    application_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    application = db.query(Application).filter(
        Application.id == application_id,
        Application.user_id == current_user.id
    ).first()

    if not application:
        raise HTTPException(status_code=404, detail="Application not found.")

    db.delete(application)
    db.commit()

    return {"message": "Application deleted successfully."}


def clean_job_description(value):
    """Convert the provider's HTML description into readable text."""
    value = re.sub(r"<[^>]+>", " ", value or "")
    value = unescape(value)
    return re.sub(r"\s+", " ", value).strip()


def parse_job_date(value):
    if not value:
        return None

    try:
        return datetime.fromisoformat(value.replace("Z", "+00:00"))
    except (ValueError, AttributeError):
        return None



def fetch_jobicy_jobs():
    params = {
        "count": 100,
        "order": "newest"
    }

    jobs_by_id = {}
    cursor = None

    # Retrieve up to 300 recent listings.
    for page in range(3):
        page_params = params.copy()

        if cursor:
            page_params["cursor"] = cursor

        url = "https://jobicy.com/api/jobs?" + urlencode(page_params)

        request = Request(
            url,
            headers={
                "Accept": "application/json",
                "User-Agent": "CareerlyJobMatcher/1.0"
            }
        )

        try:
            with urlopen(request, timeout=30) as response:
                data = json.loads(response.read().decode("utf-8"))

        except Exception as e:
            print("Jobicy API error:", str(e))
            raise HTTPException(
                status_code=502,
                detail="Job provider is temporarily unavailable."
            )

        if data.get("success") is False:
            raise HTTPException(
                status_code=502,
                detail=data.get("error", "Job provider returned an error.")
            )

        page_jobs = data.get("jobs", [])

        print(f"Jobicy page {page + 1}: {len(page_jobs)} jobs")

        for job in page_jobs:
            job_id = job.get("id")

            if job_id is not None:
                jobs_by_id[str(job_id)] = job

        cursor = data.get("nextCursor")

        if not cursor or not data.get("hasMore", False):
            break

    return list(jobs_by_id.values())



def filter_early_career_remote_jobs(jobs):
    filtered = []

    excluded_title_words = [
        "senior",
        "staff engineer",
        "principal",
        "director",
        "lead engineer",
        "engineering manager",
        "software engineer ii",
        "software engineer iii"
    ]

    allowed_levels = {
        "entry-level",
        "junior"
    }

    allowed_types = {
        "internship",
        "full-time",
        "part-time"
    }

    allowed_locations = [
        "india",
        "anywhere",
        "worldwide",
        "global",
        "asia",
        "apac"
    ]

    for job in jobs:
        title = str(job.get("jobTitle", "")).strip()
        company = str(job.get("companyName", "")).strip()
        job_url = str(job.get("url", "")).strip()
        location = str(job.get("jobGeo", "")).lower().strip()

        if not title or not company or not job_url:
            continue

        if not any(place in location for place in allowed_locations):
            continue

        title_lower = title.lower()

        if any(word in title_lower for word in excluded_title_words):
            continue

        # Check official experience-level slugs.
        raw_levels = job.get("jobLevelSlugs") or []

        if isinstance(raw_levels, str):
            raw_levels = [raw_levels]

        levels = {
            str(value).lower().strip().replace("_", "-")
            for value in raw_levels
        }

        if levels and not levels.intersection(allowed_levels):
            continue

        # If slugs are missing, reject only clearly senior labels.
        if not levels:
            level_name = str(
                job.get("jobLevel", "")
            ).lower().strip()

            if level_name in {"senior", "midweight", "director"}:
                continue

        # Check official employment-type slugs.
        raw_types = job.get("jobTypeSlugs") or []

        if isinstance(raw_types, str):
            raw_types = [raw_types]

        types = {
            str(value).lower().strip().replace("_", "-")
            for value in raw_types
        }

        if not types:
            raw_types = job.get("jobType", [])

            if isinstance(raw_types, str):
                raw_types = [raw_types]

            types = {
                str(value).lower().strip().replace(" ", "-")
                for value in raw_types
            }

        if types and not types.intersection(allowed_types):
            continue

        filtered.append(job)

    return filtered

def get_resume_keywords(text):
    stop_words = {
        "the", "and", "for", "with", "from", "this", "that",
        "you", "your", "are", "was", "have", "has", "will",
        "into", "using", "used", "about", "their", "they",
        "our", "not", "but", "all", "can", "who", "what",
        "when", "where", "which", "while", "than", "then",
        "also", "such", "been", "being", "work", "working"
    }

    words = re.findall(r"[a-zA-Z][a-zA-Z0-9+#.]*", text.lower())

    return {
        word for word in words
        if len(word) > 2 and word not in stop_words
    }


def shortlist_jobs(resume_text, jobs, limit=12):
    """
    Select a small group of potentially relevant jobs
    before asking the AI to evaluate them.
    """
    resume_keywords = get_resume_keywords(resume_text)

    scored_jobs = []

    for job in jobs:
        searchable_text = " ".join([
            str(job.get("jobTitle", "")),
            str(job.get("jobExcerpt", "")),
            clean_job_description(job.get("jobDescription", ""))[:2500],
            " ".join(job.get("jobIndustry", []) or []),
        ]).lower()

        job_keywords = get_resume_keywords(searchable_text)
        overlap = len(resume_keywords.intersection(job_keywords))

        scored_jobs.append((overlap, job))

    scored_jobs.sort(key=lambda item: item[0], reverse=True)

    return [job for _, job in scored_jobs[:limit]]


@app.post("/job-matcher/search")
def search_matching_jobs(
    request_data: JobMatcherRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if not client:
        raise HTTPException(
            status_code=500,
            detail="Groq API key is missing."
        )

    resume_text = request_data.resume_text.strip()

    if len(resume_text) < 50:
        raise HTTPException(
            status_code=400,
            detail="Please provide a valid resume."
        )

    
    # 1. Fetch real published vacancies.
    jobs = fetch_jobicy_jobs()

    source_job_count = len(jobs)

    print("DEBUG 1 - Jobs received:", source_job_count)


    # TEMPORARY DIAGNOSTICS: inspect raw Jobicy listings.
    from collections import Counter

    print("\n========== RAW JOB DATA ANALYSIS ==========")

    print(
        "GEO DISTRIBUTION:",
        Counter(
            str(job.get("jobGeo", "Missing"))
            for job in jobs
        ).most_common(25)
    )

    print(
        "LEVEL DISTRIBUTION:",
        Counter(
            str(job.get("jobLevel", "Missing"))
            for job in jobs
        )
    )

    print(
        "LEVEL SLUG DISTRIBUTION:",
        Counter(
            str(slug)
            for job in jobs
            for slug in (job.get("jobLevelSlugs") or [])
        )
    )

    print(
        "TYPE DISTRIBUTION:",
        Counter(
            str(slug)
            for job in jobs
            for slug in (job.get("jobTypeSlugs") or [])
        )
    )

    print("\nSAMPLE RAW JOBS:")

    for job in jobs[:15]:
        print({
            "id": job.get("id"),
            "title": job.get("jobTitle"),
            "geo": job.get("jobGeo"),
            "level": job.get("jobLevel"),
            "level_slugs": job.get("jobLevelSlugs"),
            "type": job.get("jobType"),
            "type_slugs": job.get("jobTypeSlugs")
        })

    print("========== END RAW JOB ANALYSIS ==========\n")


    # 2. Apply early-career and remote-location filters.
    jobs = filter_early_career_remote_jobs(jobs)

    filtered_job_count = len(jobs)

    print("DEBUG 2 - Jobs after filtering:", filtered_job_count)

    if not jobs:
        return {
            "status": "success",
            "source": "Jobicy",
            "jobs_received_from_source": source_job_count,
            "jobs_after_filtering": filtered_job_count,
            "total_matches": 0,
            "jobs": [],
            "message": "No suitable job listings are currently available."
        }

    # 3. Shortlist jobs using resume keyword overlap.
    shortlisted_jobs = shortlist_jobs(resume_text, jobs)
    print("DEBUG 3 - Shortlisted jobs:", len(shortlisted_jobs))

    if not shortlisted_jobs:
        return {
            "status": "success",
            "source": "Jobicy",
            "jobs_received_from_source": source_job_count,
            "jobs_after_filtering": filtered_job_count,
            "total_matches": 0,
            "jobs": [],
            "message": "No suitable jobs were shortlisted. Please try again later."
        }

    # Prepare the complete shortlist for Groq.
    ai_job_data = []
    
  

    for job in shortlisted_jobs:

        ai_job_data.append({
            "job_id": job.get("id"),
            "title": job.get("jobTitle"),
            "company": job.get("companyName"),
            "location": job.get("jobGeo"),
            "employment_type": job.get("jobType", []),
            "employment_type_slugs": job.get("jobTypeSlugs", []),
            "experience_level": job.get("jobLevel"),
            "experience_level_slugs": job.get("jobLevelSlugs", []),
            "job_excerpt": clean_job_description(
                job.get("jobExcerpt", "")
            )[:1500],
            "description": clean_job_description(
                job.get("jobDescription", "")
            )[:4000],
            "industries": job.get("jobIndustry", []),
            "published_date": job.get("pubDate")
        })

        print("\n========== SHORTLISTED JOB ==========")
        print("ID:", job.get("id"))
        print("TITLE:", job.get("jobTitle"))
        print("COMPANY:", job.get("companyName"))
        print("LOCATION:", job.get("jobGeo"))
        print("LEVEL:", job.get("jobLevel"))
        print("LEVEL SLUGS:", job.get("jobLevelSlugs"))
        print("TYPE:", job.get("jobType"))
        print("TYPE SLUGS:", job.get("jobTypeSlugs"))
        print("DESCRIPTION:", str(job.get("jobExcerpt", ""))[:1000])
        print("=====================================")

    print("DEBUG - Jobs sent to Groq:", len(ai_job_data))
    

       

# 4. Ask Groq to compare actual vacancies with the resume.

    system_prompt = """
    You are Careerly's professional AI job-matching engine.

    Your task is to identify genuinely suitable opportunities
    for a student, fresher, intern or junior candidate.

    MATCHING RULES:
        
            1. Compare the candidate's actual resume with each job's
            title, excerpt, description, skills and experience requirements.
        
            2. Do not automatically reject a job just because its
            experience_level is "Any" or its level metadata is missing.
            Examine the actual job description before deciding.
        
            3. A Full-Time job can be suitable for a fresher if its
            actual responsibilities and requirements are appropriate
            for an early-career candidate.
        
            4. Do not recommend a job if it clearly requires:
            - Senior, lead, principal or management experience.
            - Several years of professional experience that the
                candidate does not have.
            - Advanced mandatory skills that are essential to the role
                and absent from the resume.
        
            5. Separate essential requirements from preferred skills.
            Missing preferred skills should not automatically
            disqualify a candidate.
        
            6. Recognize closely related skills when justified.
            For example, SQL and PostgreSQL are related.
            However, do not claim that knowing SQL proves expertise
            in PostgreSQL internals or database administration.
        
            7. Evaluate the overall suitability, not just the number
            of matching keywords.
        
            8. Do not invent candidate skills, job requirements,
            companies, job IDs or experience.
        
            9. A job with unknown experience level can be considered
            if its actual responsibilities are appropriate for
            an early-career candidate.
        
            10. Only recommend jobs with a reasonable overall fit.
                Use a score of at least 45 for a recommendation.
                Never increase scores just to produce results.
        
            11. A remote job must be geographically suitable for
                a candidate applying from India. APAC or worldwide
                eligibility may be considered, but do not assume
                every remote job is open to India.
        
            12. Use only the supplied job IDs.
        
            For every rejected job, provide a short reason so that
            Careerly can explain why no recommendation was made.
        
            Return only JSON matching the required response schema.
        """
    user_prompt = f"""
    CANDIDATE RESUME:
    {resume_text[:10000]}

    REAL JOB LISTINGS:
    {json.dumps(ai_job_data, ensure_ascii=False)}

    Evaluate every supplied job carefully.

    Return suitable recommendations in "matches".

    Return unsuitable jobs in "rejected_jobs" with a brief,
    specific reason for rejection.

    Do not create a recommendation if the job is genuinely
    unsuitable for this candidate.
    """

    try:
        ai_response = client.chat.completions.create(
            model="openai/gpt-oss-120b",
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": user_prompt}
            ],
            temperature=0.1,
            max_completion_tokens=2500,
            response_format={
                "type": "json_schema",
                "json_schema": {
                    "name": "careerly_job_matches",
                    "strict": True,
                    "schema": {
                        "type": "object",
                        "properties": {
                            "matches": {
                                "type": "array",
                                "items": {
                                    "type": "object",
                                    "properties": {
                                        "job_id": {
                                            "type": "integer"
                                        },
                                        "match_score": {
                                            "type": "integer"
                                        },
                                        "matched_skills": {
                                            "type": "array",
                                            "items": {"type": "string"}
                                        },
                                        "missing_skills": {
                                            "type": "array",
                                            "items": {"type": "string"}
                                        },
                                        "explanation": {
                                            "type": "string"
                                        }
                                    },
                                    "required": [
                                        "job_id",
                                        "match_score",
                                        "matched_skills",
                                        "missing_skills",
                                        "explanation"
                                    ],
                                    "additionalProperties": False
                                }
                            },
                            "rejected_jobs": {
                                "type": "array",
                                "items": {
                                    "type": "object",
                                    "properties": {
                                        "job_id": {
                                            "type": "integer"
                                        },
                                        "reason": {
                                            "type": "string"
                                        }
                                    },
                                    "required": [
                                        "job_id",
                                        "reason"
                                    ],
                                    "additionalProperties": False
                                }
                            }
                        },
                        "required": [
                            "matches",
                            "rejected_jobs"
                        ],
                        "additionalProperties": False
                    }
                }
            }
        )

        ai_content = ai_response.choices[0].message.content

        print("DEBUG 4 - Groq raw response:", ai_content)

        ai_result = json.loads(ai_content or "{}")

        print(
            "DEBUG 5 - AI matches:",
            len(ai_result.get("matches", []))
        )

        print(
            "DEBUG 6 - AI rejected jobs:",
            ai_result.get("rejected_jobs", [])
        )

                # 5. Match AI results with real Jobicy listings.
        shortlisted_lookup = {
            str(job.get("id")): job
            for job in shortlisted_jobs
        }

        valid_matches = ai_result.get("matches", [])
        recommended_jobs = []

        for match in valid_matches:

            source_job_id = str(match.get("job_id", ""))

            original_job = shortlisted_lookup.get(source_job_id)

            # Ignore any job ID that was not supplied to Groq.
            if not original_job:
                continue

            try:
                match_score = int(match.get("match_score", 0))
            except (TypeError, ValueError):
                continue

            if match_score < 45 or match_score > 100:
                continue

            employment_types = original_job.get("jobType") or []

            if isinstance(employment_types, str):
                employment_type = employment_types
            else:
                employment_type = ", ".join(
                    str(item) for item in employment_types
                )

            # Find the existing job in Neon.
            db_job = db.query(JobListing).filter(
                JobListing.source == "Jobicy",
                JobListing.source_job_id == source_job_id
            ).first()

            # Create it if it does not already exist.
            if not db_job:
                db_job = JobListing(
                    source="Jobicy",
                    source_job_id=source_job_id,
                    company=str(
                        original_job.get("companyName", "")
                    )[:200],
                    title=str(
                        original_job.get("jobTitle", "")
                    )[:200],
                    location=str(
                        original_job.get("jobGeo", "")
                    )[:255],
                    description=clean_job_description(
                        original_job.get("jobDescription")
                        or original_job.get("jobExcerpt", "")
                    ),
                    job_url=str(original_job.get("url", "")),
                    workplace_type="Remote",
                    employment_type=employment_type[:50],
                    country=None,
                    posted_at=parse_job_date(
                        original_job.get("pubDate")
                    ),
                    is_active=1
                )

                db.add(db_job)
                db.flush()

            else:
                # Refresh existing listing information.
                db_job.company = str(
                    original_job.get("companyName", "")
                )[:200]

                db_job.title = str(
                    original_job.get("jobTitle", "")
                )[:200]

                db_job.location = str(
                    original_job.get("jobGeo", "")
                )[:255]

                db_job.description = clean_job_description(
                    original_job.get("jobDescription")
                    or original_job.get("jobExcerpt", "")
                )

                db_job.job_url = str(original_job.get("url", ""))

                db_job.workplace_type = "Remote"
                db_job.employment_type = employment_type[:50]
                db_job.posted_at = parse_job_date(
                    original_job.get("pubDate")
                )
                db_job.is_active = 1

            # Find the existing user's AI match.
            db_match = db.query(JobMatch).filter(
                JobMatch.user_id == current_user.id,
                JobMatch.job_listing_id == db_job.id
            ).first()

            matched_skills = match.get("matched_skills", [])
            missing_skills = match.get("missing_skills", [])
            explanation = match.get("explanation", "")

            if not isinstance(matched_skills, list):
                matched_skills = []

            if not isinstance(missing_skills, list):
                missing_skills = []

            if not db_match:
                db_match = JobMatch(
                    user_id=current_user.id,
                    job_listing_id=db_job.id,
                    match_score=match_score,
                    matched_skills=matched_skills,
                    missing_skills=missing_skills,
                    explanation=str(explanation)
                )

                db.add(db_match)

            else:
                db_match.match_score = match_score
                db_match.matched_skills = matched_skills
                db_match.missing_skills = missing_skills
                db_match.explanation = str(explanation)

            recommended_jobs.append({
                "job_id": db_job.id,
                "title": db_job.title,
                "company": db_job.company,
                "location": db_job.location,
                "workplace_type": db_job.workplace_type,
                "employment_type": db_job.employment_type,
                "job_url": db_job.job_url,
                "match_score": match_score,
                "matched_skills": matched_skills,
                "missing_skills": missing_skills,
                "explanation": str(explanation),
                "source": db_job.source
            })

        # Save all listings and matches together.
        try:
            db.commit()

        except Exception:
            db.rollback()
            raise HTTPException(
                status_code=500,
                detail="Could not save job recommendations. Please try again."
            )

        recommended_jobs.sort(
            key=lambda job: job["match_score"],
            reverse=True
        )
                # Prepare rejected jobs for frontend display.
        rejected_jobs = []

        for rejected in ai_result.get("rejected_jobs", []):
            source_job_id = str(rejected.get("job_id", ""))

            original_job = shortlisted_lookup.get(source_job_id)

            if not original_job:
                continue

            rejected_jobs.append({
                "job_id": source_job_id,
                "title": original_job.get("jobTitle", "Unknown role"),
                "company": original_job.get("companyName", "Unknown company"),
                "location": original_job.get("jobGeo", "Not specified"),
                "reason": rejected.get(
                    "reason",
                    "This role did not meet the candidate's current profile."
                )
            })

        print("DEBUG - Final recommendations:", len(recommended_jobs))

        return {
            "status": "success",
            "source": "Jobicy",
            "jobs_received_from_source": source_job_count,
            "jobs_after_filtering": filtered_job_count,
            "shortlisted_jobs": len(shortlisted_jobs),
            "total_matches": len(recommended_jobs),
            "jobs": recommended_jobs,
            "rejected_jobs": rejected_jobs,
            "message": (
                "AI job recommendations generated successfully."
                if recommended_jobs
                else "No suitable AI job matches were found. Try again when new vacancies are available."
            ),
            "source_notice": "Job listings are sourced from Jobicy. Check each employer's eligibility requirements before applying."
        }

    except Exception as e:
        print("Groq matching error:", str(e))

        raise HTTPException(
            status_code=502,
            detail="AI job matching failed. Please try again."
        )
                                       



        
# ---------------------------------
# SAVED JOBS
# ---------------------------------

# 1. Save a job
@app.post("/saved-jobs")
def save_job(
    request_data: SaveJobRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # Check whether this job exists.
    job = db.query(JobListing).filter(
        JobListing.id == request_data.job_id
    ).first()

    if not job:
        raise HTTPException(
            status_code=404,
            detail="Job not found."
        )

    # Prevent duplicate saved jobs.
    existing = db.query(SavedJob).filter(
        SavedJob.user_id == current_user.id,
        SavedJob.job_listing_id == job.id
    ).first()

    if existing:
        return {
            "status": "success",
            "message": "Job is already saved."
        }

    new_saved_job = SavedJob(
        user_id=current_user.id,
        job_listing_id=job.id
    )

    try:
        db.add(new_saved_job)
        db.commit()
        db.refresh(new_saved_job)

    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=409,
            detail="This job is already saved."
        )

    return {
        "status": "success",
        "message": "Job saved successfully.",
        "saved_job_id": new_saved_job.id
    }


# 2. Get all saved jobs for logged-in user
@app.get("/saved-jobs")
def get_saved_jobs(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    saved_jobs = (
        db.query(SavedJob, JobListing)
        .join(
            JobListing,
            SavedJob.job_listing_id == JobListing.id
        )
        .filter(SavedJob.user_id == current_user.id)
        .order_by(SavedJob.saved_at.desc())
        .all()
    )

    results = []

    for saved, job in saved_jobs:

        match = db.query(JobMatch).filter(
            JobMatch.user_id == current_user.id,
            JobMatch.job_listing_id == job.id
        ).first()

        results.append({
            "saved_job_id": saved.id,
            "job_id": job.id,
            "company": job.company,
            "title": job.title,
            "location": job.location,
            "workplace_type": job.workplace_type,
            "employment_type": job.employment_type,
            "job_url": job.job_url,
            "match_score": match.match_score if match else None,
            "matched_skills": match.matched_skills if match else [],
            "missing_skills": match.missing_skills if match else [],
            "explanation": match.explanation if match else None,
            "saved_at": saved.saved_at
        })

    return {
        "status": "success",
        "total_saved": len(results),
        "saved_jobs": results
    }


# 3. Remove a saved job
@app.delete("/saved-jobs/{job_id}")
def delete_saved_job(
    job_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    saved_job = db.query(SavedJob).filter(
        SavedJob.job_listing_id == job_id,
        SavedJob.user_id == current_user.id
    ).first()

    if not saved_job:
        raise HTTPException(
            status_code=404,
            detail="Saved job not found."
        )

    db.delete(saved_job)
    db.commit()

    return {
        "status": "success",
        "message": "Saved job removed successfully."
    }
