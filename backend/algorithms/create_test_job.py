import requests
import json

# Create a test job for ATS testing
def create_test_job():
    job_data = {
        "title": "DevOps Engineer",
        "description": "We are looking for a skilled DevOps Engineer with experience in cloud platforms, automation, and CI/CD pipelines.",
        "requirements": [
            {"skill": "AWS", "weight": 9, "required": True},
            {"skill": "Python", "weight": 8, "required": True},
            {"skill": "Kubernetes", "weight": 8, "required": False},
            {"skill": "Jenkins", "weight": 7, "required": False},
            {"skill": "Docker", "weight": 7, "required": False},
            {"skill": "Terraform", "weight": 6, "required": False},
            {"skill": "Linux", "weight": 6, "required": False}
        ],
        "location": "San Francisco, CA",
        "offersSponsorship": True,
        "maxCandidates": 50,
        "atsThreshold": 0.7,
        "aiInterviewThreshold": 0.7
    }
    
    try:
        response = requests.post(
            "http://localhost:8000/api/jobs?recruiter_id=test_recruiter",
            json=job_data,
            headers={"Content-Type": "application/json"}
        )
        
        if response.status_code == 200:
            result = response.json()
            print(f"✅ Test job created successfully!")
            print(f"Job ID: {result['jobId']}")
            return result['jobId']
        else:
            print(f"❌ Failed to create job: {response.status_code}")
            print(response.text)
            return None
            
    except Exception as e:
        print(f"❌ Error creating job: {e}")
        return None

if __name__ == "__main__":
    print("Creating test job for ATS testing...")
    create_test_job()