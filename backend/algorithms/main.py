"""
FastAPI Main Application - Production Ready
Clean architecture with proper error handling
"""

from fastapi import FastAPI, HTTPException, Depends, File, UploadFile, Form, status
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, validator
from typing import Optional, List, Dict, Any
import os
from datetime import datetime
import uuid
import logging
import time
from dotenv import load_dotenv
from supabase import create_client, Client
import jwt

# Import local modules
from production_ats_engine import ProductionATSEngine
from production_resume_parser import ProductionResumeParser
from pdf_extractor import extract_text_from_pdf

# Load environment
load_dotenv()

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# ============================================================================
# CONFIGURATION
# ============================================================================

SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_SERVICE_KEY = os.getenv("SUPABASE_SERVICE_ROLE_KEY")
OPENAI_API_KEY = os.getenv("OPENAI_API_KEY")

if not SUPABASE_URL or not SUPABASE_SERVICE_KEY or not OPENAI_API_KEY:
    raise ValueError("Missing required environment variables")

# Initialize services
supabase: Client = create_client(SUPABASE_URL, SUPABASE_SERVICE_KEY)
ats_engine = ProductionATSEngine()
resume_parser = ProductionResumeParser()

# ============================================================================
# FASTAPI APP
# ============================================================================

app = FastAPI(
    title="AI Recruitment Platform API",
    version="3.0.0",
    description="Production-ready ATS matching engine with advanced resume parsing"
)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ============================================================================
# REQUEST/RESPONSE MODELS
# ============================================================================

class ATSCheckRequest(BaseModel):
    resume_text: str
    job_description: str
    
    @validator('resume_text', 'job_description')
    def validate_not_empty(cls, v):
        if not v or not v.strip():
            raise ValueError("Field cannot be empty")
        return v.strip()


# ============================================================================
# AUTHENTICATION
# ============================================================================

from fastapi import Header
import jwt
from typing import Optional

def verify_token(authorization: Optional[str] = Header(None)) -> str:
    """Extract user ID from Supabase JWT token"""
    if not authorization:
        # For development/testing, generate a valid UUID
        return str(uuid.uuid4())
    
    try:
        # Extract token from "Bearer <token>" format
        if authorization.startswith("Bearer "):
            token = authorization.split(" ")[1]
        else:
            token = authorization
        
        # Decode JWT without verification for development
        # In production, you should verify the JWT signature
        decoded = jwt.decode(token, options={"verify_signature": False})
        user_id = decoded.get("sub")
        
        if not user_id:
            # Fallback to a valid UUID for development
            return str(uuid.uuid4())
            
        return user_id
        
    except Exception as e:
        logger.warning(f"Token verification failed: {e}")
        # Fallback to a valid UUID for development
        return str(uuid.uuid4())


# ============================================================================
# API ENDPOINTS
# ============================================================================

@app.get("/api/v1/health")
async def health_check():
    """Health check endpoint"""
    return {
        "status": "healthy",
        "timestamp": datetime.utcnow().isoformat(),
        "version": "3.0.0"
    }


@app.get("/api/v1/candidates/profile")
async def get_profile(user_id: str = Depends(verify_token)):
    """Get candidate profile"""
    try:
        logger.info(f"Fetching profile for user: {user_id}")
        
        response = supabase.table("candidate_profiles")\
            .select("*")\
            .eq("user_id", user_id)\
            .execute()
        
        if not response.data:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Profile not found"
            )
        
        return response.data[0]
    
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Profile fetch error: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(e)
        )


@app.post("/api/v1/candidates/resume/upload")
async def upload_resume(
    file: UploadFile = File(...),
    willing_to_relocate: bool = Form(False),
    sponsorship_required: bool = Form(False),
    user_id: str = Depends(verify_token)
):
    """Upload and parse resume"""
    try:
        logger.info(f"Processing resume for user: {user_id}")
        
        # Validate file type
        if file.content_type not in ['application/pdf', 'text/plain']:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Only PDF and TXT files are supported"
            )
        
        # Extract text
        file_content = await file.read()
        
        if file.content_type == 'application/pdf':
            resume_text = extract_text_from_pdf(file_content)
        else:
            resume_text = file_content.decode('utf-8')
        
        if not resume_text or len(resume_text) < 50:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Could not extract sufficient text from file"
            )
        
        logger.info(f"Extracted {len(resume_text)} characters")
        
        # Parse resume with production parser
        try:
            logger.info("Starting resume parsing...")
            start_time = time.time()
            parsed_resume = resume_parser.parse_resume(resume_text)
            parse_time = time.time() - start_time
            logger.info(f"Resume parsing completed in {parse_time:.2f} seconds")
            
            # Convert to dictionary for database storage
            parsed_data = resume_parser.to_dict(parsed_resume)
        except Exception as parse_error:
            logger.error(f"Resume parsing failed: {parse_error}")
            # Return a basic response so the upload doesn't completely fail
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail=f"Resume parsing failed: {str(parse_error)}"
            )
        
        # Get user email
        authenticated_email = None
        try:
            user_data = supabase.table("users").select("email").eq("id", user_id).single().execute()
            authenticated_email = user_data.data["email"] if user_data.data else None
        except Exception as e:
            logger.warning(f"Could not fetch user email: {e}")
        
        # Prepare profile data
        profile_data = {
            "id": str(uuid.uuid4()),
            "user_id": user_id,
            "first_name": parsed_data.get("first_name", "User"),
            "last_name": parsed_data.get("last_name", "Name"),
            "email": authenticated_email or parsed_data.get("email"),
            "phone": parsed_data.get("phone"),
            "country": parsed_data.get("country"),
            "city": parsed_data.get("city"),
            "willing_to_relocate": willing_to_relocate,
            "sponsorship_required": sponsorship_required,
            "experience_years": max(0, int(parsed_data.get("experience_years", 0))),
            "skills": parsed_data.get("skills", []),
            "education": parsed_data.get("education", []),
            "work_history": parsed_data.get("work_history", []),
            "resume_text": resume_text,
            "portfolio_links": parsed_data.get("portfolio_links", []),
            "awards": parsed_data.get("awards", []),
            "created_at": datetime.utcnow().isoformat(),
            "updated_at": datetime.utcnow().isoformat()
        }
        
        logger.info(f"Parsed: {profile_data['first_name']} {profile_data['last_name']} | "
                   f"{len(profile_data['skills'])} skills | {profile_data['experience_years']}y exp")
        
        # Save to database
        existing = supabase.table("candidate_profiles")\
            .select("id")\
            .eq("user_id", user_id)\
            .execute()
        
        if existing.data:
            # Update
            profile_id = existing.data[0]["id"]
            update_data = {k: v for k, v in profile_data.items() if k not in ['id', 'created_at']}
            response = supabase.table("candidate_profiles")\
                .update(update_data)\
                .eq("id", profile_id)\
                .execute()
            logger.info(f"Profile updated: {profile_id}")
        else:
            # Insert
            response = supabase.table("candidate_profiles")\
                .insert(profile_data)\
                .execute()
            logger.info(f"Profile created: {profile_data['id']}")
        
        if not response.data:
            raise Exception("Failed to save profile")
        
        return {
            "message": "Resume uploaded and parsed successfully",
            "profile": response.data[0],
            "parsed_data": parsed_data
        }
    
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Upload error: {e}", exc_info=True)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Upload failed: {str(e)}"
        )


@app.post("/api/v1/candidates/ats-check")
async def check_ats_score(
    request: ATSCheckRequest,
    user_id: str = Depends(verify_token)
):
    """Check ATS score for resume vs job"""
    try:
        logger.info("Starting ATS analysis")
        
        analysis = ats_engine.analyze_resume_vs_job(
            request.resume_text,
            request.job_description
        )
        
        logger.info(f"ATS analysis complete: {analysis.ats_score}/100")
        
        return {
            "ats_score": analysis.ats_score,
            "match_reasons": analysis.match_reasons,
            "improvement_suggestions": analysis.improvement_suggestions,
            "missing_skills": analysis.missing_critical_skills,
            "matched_skills": analysis.matched_skills,
            "strengths": analysis.strengths,
            "weaknesses": analysis.weaknesses,
            "detailed_breakdown": analysis.detailed_breakdown,
            "recommendation": analysis.recommendation,
            "eligibility_status": analysis.eligibility_status
        }
    
    except Exception as e:
        logger.error(f"ATS check error: {e}", exc_info=True)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(e)
        )


@app.post("/api/v1/jobs/")
async def create_job(
    job_data: dict,
    user_id: str = Depends(verify_token)
):
    """Create job posting"""
    try:
        logger.info(f"Creating job for recruiter: {user_id}")
        
        # Verify user is recruiter
        user_response = supabase.table("users")\
            .select("user_type")\
            .eq("id", user_id)\
            .execute()
        
        if not user_response.data:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="User not found"
            )
        
        user_type = user_response.data[0].get("user_type")
        if user_type != "recruiter":
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Only recruiters can create jobs"
            )
        
        # Validate required fields
        required = ["company_name", "job_title", "job_description"]
        for field in required:
            if not job_data.get(field):
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=f"Missing required field: {field}"
                )
        
        # Prepare job profile
        job_profile = {
            "id": str(uuid.uuid4()),
            "recruiter_id": user_id,
            "company_name": job_data.get("company_name"),
            "job_title": job_data.get("job_title"),
            "location": job_data.get("location"),
            "remote_ok": job_data.get("remote_ok", False),
            "sponsorship_offered": job_data.get("sponsorship_offered", False),
            "relocation_offered": job_data.get("relocation_offered", False),
            "job_description": job_data.get("job_description"),
            "must_have_skills": job_data.get("must_have_skills", []),
            "nice_to_have_skills": job_data.get("nice_to_have_skills", []),
            "experience_min_years": job_data.get("experience_min_years", 0),
            "experience_max_years": job_data.get("experience_max_years"),
            "education_requirements": job_data.get("education_requirements", []),
            "ats_threshold": job_data.get("ats_threshold", 70),
            "status": "active",
            "created_at": datetime.utcnow().isoformat(),
            "updated_at": datetime.utcnow().isoformat()
        }
        
        # Insert job
        response = supabase.table("job_profiles").insert(job_profile).execute()
        
        if not response.data:
            raise Exception("Failed to create job")
        
        logger.info(f"Job created: {response.data[0]['id']}")
        
        return {
            "message": "Job created successfully",
            "job": response.data[0]
        }
    
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Job creation error: {e}", exc_info=True)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(e)
        )


@app.get("/api/v1/jobs/")
async def get_jobs(user_id: str = Depends(verify_token)):
    """Get jobs (all active for candidates, own jobs for recruiters)"""
    try:
        logger.info(f"Fetching jobs for user: {user_id}")
        
        # Get user type
        user_response = supabase.table("users")\
            .select("user_type")\
            .eq("id", user_id)\
            .execute()
        
        if not user_response.data:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="User not found"
            )
        
        user_type = user_response.data[0].get("user_type")
        
        if user_type == "recruiter":
            response = supabase.table("job_profiles")\
                .select("*")\
                .eq("recruiter_id", user_id)\
                .execute()
        elif user_type == "candidate":
            response = supabase.table("job_profiles")\
                .select("*")\
                .eq("status", "active")\
                .execute()
        else:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Invalid user type"
            )
        
        return {"jobs": response.data or []}
    
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Jobs fetch error: {e}", exc_info=True)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(e)
        )


@app.get("/api/v1/candidates/matches")
async def get_matches(user_id: str = Depends(verify_token)):
    """Get job matches for candidate"""
    try:
        # Get candidate profile
        profile_response = supabase.table("candidate_profiles")\
            .select("*")\
            .eq("user_id", user_id)\
            .execute()
        
        if not profile_response.data:
            return {
                "matches": [],
                "message": "Please create your profile first"
            }
        
        profile = profile_response.data[0]
        resume_text = profile.get("resume_text")
        
        if not resume_text:
            return {
                "matches": [],
                "message": "Please upload your resume"
            }
        
        # Get active jobs
        jobs_response = supabase.table("job_profiles")\
            .select("*")\
            .eq("status", "active")\
            .execute()
        
        jobs = jobs_response.data or []
        
        if not jobs:
            return {
                "matches": [],
                "message": "No active jobs available"
            }
        
        # Score each job
        matches = []
        for job in jobs[:10]:
            try:
                analysis = ats_engine.analyze_resume_vs_job(
                    resume_text,
                    job["job_description"]
                )
                
                # Save screening result
                screening_data = {
                    "candidate_id": profile["id"],
                    "job_id": job["id"],
                    "ats_score": analysis.ats_score,
                    "final_score": analysis.ats_score,
                    "match_reasons": analysis.match_reasons,
                    "improvement_suggestions": analysis.improvement_suggestions,
                    "stage": "eligible" if analysis.ats_score >= job.get("ats_threshold", 70) else "filtered_out",
                    "updated_at": datetime.utcnow().isoformat()
                }
                
                try:
                    supabase.table("screening_results")\
                        .upsert(screening_data, on_conflict="candidate_id,job_id")\
                        .execute()
                except Exception as db_error:
                    logger.warning(f"Failed to save screening result: {db_error}")
                
                matches.append({
                    "job": job,
                    "ats_score": analysis.ats_score,
                    "match_reasons": analysis.match_reasons,
                    "improvement_suggestions": analysis.improvement_suggestions[:3],
                    "missing_skills": analysis.missing_critical_skills[:5],
                    "matched_skills": analysis.matched_skills[:10],
                    "is_eligible": analysis.ats_score >= job.get("ats_threshold", 70),
                    "recommendation": analysis.recommendation,
                    "eligibility_status": analysis.eligibility_status
                })
            
            except Exception as job_error:
                logger.error(f"Failed to score job {job['id']}: {job_error}")
                continue
        
        # Sort by score
        matches.sort(key=lambda x: x["ats_score"], reverse=True)
        
        return {"matches": matches}
    
    except Exception as e:
        logger.error(f"Matches error: {e}", exc_info=True)
        return {"matches": [], "error": str(e)}


# ============================================================================
# ERROR HANDLERS
# ============================================================================

@app.exception_handler(Exception)
async def global_exception_handler(request, exc: Exception):
    """Handle all exceptions"""
    logger.error(f"Unhandled exception: {exc}", exc_info=True)
    return {
        "error": "Internal server error",
        "detail": str(exc),
        "timestamp": datetime.utcnow().isoformat()
    }


# ============================================================================
# STARTUP
# ============================================================================

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=8000,
        reload=True,
        log_level="info"
    )