"""
Database Configuration and Models
Supabase integration with Pydantic models
"""

import os
from supabase import create_client, Client
from pydantic import BaseModel, EmailStr
from typing import Optional, List, Dict, Any
from datetime import datetime
from dotenv import load_dotenv

load_dotenv()

# ============================================================================
# SUPABASE CLIENT
# ============================================================================

SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_ANON_KEY = os.getenv("SUPABASE_ANON_KEY")
SUPABASE_SERVICE_KEY = os.getenv("SUPABASE_SERVICE_ROLE_KEY")

if not SUPABASE_URL or not SUPABASE_ANON_KEY:
    raise ValueError("SUPABASE_URL and SUPABASE_ANON_KEY must be set")

# Client for authentication
supabase_client: Client = create_client(SUPABASE_URL, SUPABASE_ANON_KEY)

# Service client for backend operations (bypasses RLS)
supabase_service: Client = create_client(SUPABASE_URL, SUPABASE_SERVICE_KEY) if SUPABASE_SERVICE_KEY else supabase_client


# ============================================================================
# PYDANTIC MODELS
# ============================================================================

class UserCreate(BaseModel):
    """User registration model"""
    email: EmailStr
    password: str
    user_type: str  # 'recruiter' or 'candidate'


class UserResponse(BaseModel):
    """User response model"""
    id: str
    email: str
    user_type: Optional[str]
    created_at: datetime


class CandidateProfileCreate(BaseModel):
    """Candidate profile creation model"""
    first_name: str
    last_name: str
    email: Optional[EmailStr] = None
    phone: Optional[str] = None
    country: Optional[str] = None
    city: Optional[str] = None
    willing_to_relocate: bool = False
    sponsorship_required: bool = False
    experience_years: int = 0
    skills: List[str] = []
    education: List[Dict[str, Any]] = []
    work_history: List[Dict[str, Any]] = []
    resume_text: Optional[str] = None
    portfolio_links: List[str] = []
    awards: List[Dict[str, Any]] = []


class CandidateProfileResponse(BaseModel):
    """Candidate profile response model"""
    id: str
    user_id: str
    first_name: str
    last_name: str
    email: Optional[str]
    phone: Optional[str]
    country: Optional[str]
    city: Optional[str]
    willing_to_relocate: bool
    sponsorship_required: bool
    experience_years: int
    skills: List[str]
    education: List[Dict[str, Any]]
    work_history: List[Dict[str, Any]]
    resume_text: Optional[str]
    portfolio_links: List[str]
    awards: List[Dict[str, Any]]
    created_at: datetime
    updated_at: datetime


class JobProfileCreate(BaseModel):
    """Job profile creation model"""
    company_name: str
    job_title: str
    location: Optional[str] = None
    remote_ok: bool = False
    sponsorship_offered: bool = False
    relocation_offered: bool = False
    job_description: str
    must_have_skills: List[str] = []
    nice_to_have_skills: List[str] = []
    experience_min_years: int = 0
    experience_max_years: Optional[int] = None
    education_requirements: List[str] = []
    ats_threshold: int = 70
    ai_interview_threshold: int = 70
    max_ai_interviews: int = 50
    max_candidates_visible: int = 100


class JobProfileResponse(BaseModel):
    """Job profile response model"""
    id: str
    recruiter_id: str
    company_name: str
    job_title: str
    location: Optional[str]
    remote_ok: bool
    sponsorship_offered: bool
    relocation_offered: bool
    job_description: str
    must_have_skills: List[str]
    nice_to_have_skills: List[str]
    experience_min_years: int
    experience_max_years: Optional[int]
    education_requirements: List[str]
    ats_threshold: int
    status: str
    created_at: datetime
    updated_at: datetime


class ATSCheckResponse(BaseModel):
    """ATS check response model"""
    ats_score: int
    match_reasons: List[str]
    improvement_suggestions: List[str]
    missing_skills: List[str]
    matched_skills: List[str]
    strengths: List[str]
    weaknesses: List[str]
    detailed_breakdown: Dict[str, Any]


# ============================================================================
# DATABASE SERVICE
# ============================================================================

class SupabaseService:
    """Service for database operations"""
    
    @staticmethod
    def create_user(email: str, password: str, user_type: str) -> Optional[Dict]:
        """Create new user"""
        try:
            auth_response = supabase_client.auth.sign_up({
                "email": email,
                "password": password
            })
            
            if auth_response.user:
                user_data = {
                    "id": auth_response.user.id,
                    "email": email,
                    "user_type": user_type
                }
                
                response = supabase_service.table("users").insert(user_data).execute()
                return response.data[0] if response.data else None
            
            return None
        except Exception as e:
            print(f"Error creating user: {e}")
            return None
    
    @staticmethod
    def authenticate_user(email: str, password: str):
        """Authenticate user"""
        try:
            response = supabase_client.auth.sign_in_with_password({
                "email": email,
                "password": password
            })
            return response.user if response.user else None
        except Exception as e:
            print(f"Error authenticating user: {e}")
            return None
    
    @staticmethod
    def get_user_profile(user_id: str) -> Optional[Dict]:
        """Get user profile"""
        try:
            response = supabase_service.table("users").select("*").eq("id", user_id).execute()
            return response.data[0] if response.data else None
        except Exception as e:
            print(f"Error getting user profile: {e}")
            return None
    
    @staticmethod
    def create_candidate_profile(profile_data: dict) -> Optional[Dict]:
        """Create candidate profile"""
        try:
            response = supabase_service.table("candidate_profiles").insert(profile_data).execute()
            return response.data[0] if response.data else None
        except Exception as e:
            print(f"Error creating candidate profile: {e}")
            return None
    
    @staticmethod
    def update_candidate_profile(user_id: str, profile_data: dict) -> Optional[Dict]:
        """Update candidate profile"""
        try:
            response = supabase_service.table("candidate_profiles")\
                .update(profile_data)\
                .eq("user_id", user_id)\
                .execute()
            return response.data[0] if response.data else None
        except Exception as e:
            print(f"Error updating candidate profile: {e}")
            return None
    
    @staticmethod
    def get_candidate_profile(user_id: str) -> Optional[Dict]:
        """Get candidate profile"""
        try:
            response = supabase_service.table("candidate_profiles")\
                .select("*")\
                .eq("user_id", user_id)\
                .execute()
            return response.data[0] if response.data else None
        except Exception as e:
            print(f"Error getting candidate profile: {e}")
            return None
    
    @staticmethod
    def create_job_profile(job_data: dict) -> Optional[Dict]:
        """Create job profile"""
        try:
            response = supabase_service.table("job_profiles").insert(job_data).execute()
            return response.data[0] if response.data else None
        except Exception as e:
            print(f"Error creating job profile: {e}")
            return None
    
    @staticmethod
    def get_active_jobs(limit: int = 10) -> List[Dict]:
        """Get active jobs"""
        try:
            response = supabase_service.table("job_profiles")\
                .select("*")\
                .eq("status", "active")\
                .limit(limit)\
                .execute()
            return response.data or []
        except Exception as e:
            print(f"Error getting active jobs: {e}")
            return []
    
    @staticmethod
    def get_recruiter_jobs(recruiter_id: str) -> List[Dict]:
        """Get recruiter's jobs"""
        try:
            response = supabase_service.table("job_profiles")\
                .select("*")\
                .eq("recruiter_id", recruiter_id)\
                .execute()
            return response.data or []
        except Exception as e:
            print(f"Error getting recruiter jobs: {e}")
            return []
    
    @staticmethod
    def save_screening_result(screening_data: dict) -> Optional[Dict]:
        """Save screening result"""
        try:
            response = supabase_service.table("screening_results")\
                .upsert(screening_data, on_conflict="candidate_id,job_id")\
                .execute()
            return response.data[0] if response.data else None
        except Exception as e:
            print(f"Error saving screening result: {e}")
            return None
    
    @staticmethod
    def get_job_matches(candidate_id: str) -> List[Dict]:
        """Get job matches for candidate"""
        try:
            response = supabase_service.table("screening_results")\
                .select("""
                    *,
                    job_profiles (
                        id,
                        company_name,
                        job_title,
                        location,
                        remote_ok,
                        sponsorship_offered,
                        job_description
                    )
                """)\
                .eq("candidate_id", candidate_id)\
                .gte("ats_score", 60)\
                .execute()
            return response.data or []
        except Exception as e:
            print(f"Error getting job matches: {e}")
            return []