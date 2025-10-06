#!/usr/bin/env python3
"""
Create test jobs for job matching
"""

import os
import uuid
from datetime import datetime
from dotenv import load_dotenv
from supabase import create_client, Client

load_dotenv()

SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_SERVICE_KEY = os.getenv("SUPABASE_SERVICE_ROLE_KEY")

if not SUPABASE_URL or not SUPABASE_SERVICE_KEY:
    print("❌ Missing Supabase credentials")
    exit(1)

supabase: Client = create_client(SUPABASE_URL, SUPABASE_SERVICE_KEY)

def create_test_jobs():
    """Create test jobs that match Dhairya's profile"""
    
    test_jobs = [
        {
            "id": str(uuid.uuid4()),
            "company_name": "TechCorp Solutions",
            "job_title": "Senior DevOps Engineer",
            "location": "Maryland, USA",
            "remote_ok": True,
            "sponsorship_offered": True,
            "relocation_offered": True,
            "job_description": "We are seeking a Senior DevOps Engineer with expertise in AWS, Kubernetes, and CI/CD automation. The ideal candidate will have experience with containerization, infrastructure as code, and cloud-native technologies. You'll work with Docker, Terraform, Jenkins, and help scale our microservices architecture.",
            "must_have_skills": ["AWS", "Kubernetes", "Docker", "Python", "Jenkins", "Terraform"],
            "nice_to_have_skills": ["Helm", "Grafana", "Prometheus", "ArgoCD", "MongoDB", "React"],
            "experience_min_years": 5,
            "experience_max_years": 10,
            "education_requirements": ["Bachelor's in Computer Science", "Master's preferred"],
            "ats_threshold": 70,
            "ai_interview_threshold": 70,
            "max_ai_interviews": 50,
            "max_candidates_visible": 100,
            "status": "active",
            "recruiter_id": str(uuid.uuid4()),
            "created_at": datetime.utcnow().isoformat(),
            "updated_at": datetime.utcnow().isoformat()
        },
        {
            "id": str(uuid.uuid4()),
            "company_name": "CloudTech Inc",
            "job_title": "DevOps Engineer II",
            "location": "Remote",
            "remote_ok": True,
            "sponsorship_offered": False,
            "relocation_offered": False,
            "job_description": "Join our team as a DevOps Engineer II. You will work with AWS infrastructure, implement CI/CD pipelines, and manage containerized applications using Kubernetes and Docker. Experience with monitoring tools like Grafana and Prometheus is a plus.",
            "must_have_skills": ["AWS", "Docker", "CI/CD", "Linux", "Python"],
            "nice_to_have_skills": ["Kubernetes", "Terraform", "Jenkins", "Ansible", "Shell"],
            "experience_min_years": 3,
            "experience_max_years": 8,
            "education_requirements": ["Bachelor's in Engineering"],
            "ats_threshold": 65,
            "ai_interview_threshold": 65,
            "max_ai_interviews": 30,
            "max_candidates_visible": 75,
            "status": "active",
            "recruiter_id": str(uuid.uuid4()),
            "created_at": datetime.utcnow().isoformat(),
            "updated_at": datetime.utcnow().isoformat()
        },
        {
            "id": str(uuid.uuid4()),
            "company_name": "StartupXYZ",
            "job_title": "Full Stack Developer",
            "location": "San Francisco, CA",
            "remote_ok": False,
            "sponsorship_offered": True,
            "relocation_offered": True,
            "job_description": "Looking for a Full Stack Developer with experience in React, Node.js, and cloud technologies. Experience with AWS and containerization is a plus. You'll work on building scalable web applications and APIs.",
            "must_have_skills": ["React", "Node.js", "JavaScript", "TypeScript"],
            "nice_to_have_skills": ["AWS", "Docker", "MongoDB", "Python", "Express"],
            "experience_min_years": 2,
            "experience_max_years": 6,
            "education_requirements": ["Bachelor's degree"],
            "ats_threshold": 60,
            "ai_interview_threshold": 60,
            "max_ai_interviews": 25,
            "max_candidates_visible": 50,
            "status": "active",
            "recruiter_id": str(uuid.uuid4()),
            "created_at": datetime.utcnow().isoformat(),
            "updated_at": datetime.utcnow().isoformat()
        }
    ]
    
    try:
        # Insert test jobs
        response = supabase.table("job_profiles").insert(test_jobs).execute()
        
        if response.data:
            print(f"✅ Created {len(response.data)} test jobs successfully!")
            for job in response.data:
                print(f"   - {job['job_title']} at {job['company_name']}")
        else:
            print("❌ Failed to create test jobs")
            
    except Exception as e:
        print(f"Error creating test jobs: {e}")

if __name__ == "__main__":
    print("Creating test jobs for job matching...")
    create_test_jobs()