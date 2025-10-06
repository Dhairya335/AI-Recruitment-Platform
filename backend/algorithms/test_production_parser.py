"""
Test script for the production resume parser
"""

import os
import sys
from dotenv import load_dotenv
from production_resume_parser import ProductionResumeParser
from pdf_extractor import extract_text_from_pdf

load_dotenv()

def test_with_sample_resume():
    """Test with a sample resume text"""
    
    sample_resume = """
    DHAIRYA PATEL
    GitHub | LinkedIn | dhairyapatel335@gmail.com | Arbutus, MD | (667)-802-0584

    EXPERIENCE
    ZeleCloud, Client - CareFirst BCBS                                                Maryland, USA
    DevOps Engineer II                                                          Feb 2023 - Present
    • Deployed multi-AZ EKS clusters with custom networking, ingress, and shared storage, enabling resilient scaling and reliable operation of 100+ microservices.
    • Containerized 50+ legacy on-prem applications with Docker and migrated to AWS EKS, improving scalability and reducing compute costs by ~30%.
    • Standardized Kubernetes deployments with 50+ Helm charts and ArgoCD GitOps pipelines, improving CI/CD reliability and deployment efficiency.
    • Established observability with CloudWatch, Prometheus, AlertManager, Grafana, and OpenSearch logging, achieving full telemetry, and reducing MTTR by 50%.
    • Automated AWS infrastructure provisioning with Service Catalog and CloudFormation, delivering reusable templates, and reducing setup time by 80%.
    • Orchestrated AWS Bedrock with IAM / S3 / VPC security / API Gateway and RAG pipelines (LangChain, SageMaker, Lambda), fine-tuning LLMs to reduce knowledge retrieval from ~25s to <10s.

    Softvan Private Limited                                                      Gujarat, India
    Devops Engineer                                                        Jun 2019 - Dec 2020
    • Standardized AWS multi-account infrastructure with 40+ Terraform modules across compute, networking, storage, and security, reducing provisioning time by 70%.
    • Configured AWS Security Hub via Terraform across 12 accounts and embedded Checkov/Trivy scans in CI/CD pipelines to enforce security checks and prevent misconfigurations.
    • Developed Ansible playbooks to provision, patch, and apply CIS-compliant security baselines on 200+ Linux/Windows servers, reducing manual operations by 60%.
    • Architected CI/CD pipelines for 50+ services with Jenkins (Groovy), Bitbucket webhooks, Python/Shell automation, Docker caching, and SonarQube gates, delivering consistent, production-ready artifacts.

    Epoch Research Institute Private Limited                                     Gujarat, India
    Web Developer Intern                                                   Mar 2018 - Aug 2018
    • Designed a MERN-based assessment platform on AWS EC2, S3, CloudFront, supporting 5K+ users with <200 ms latency.
    • Implemented serverless APIs using AWS Lambda, API Gateway, DynamoDB, and Kafka, reducing peak load costs by 35%.
    • Delivered CI/CD pipelines with GitHub Actions, CodeBuild, and CodeDeploy, integrating CloudWatch Alarms and SNS/SQS to improve deployment reliability and reduce release issues by 30%.

    EDUCATION
    University of Maryland, Baltimore County (UMBC)                              Maryland, USA
    Master's in Computer Science                                           Jan 2021 - Dec 2022

    Gujarat Technological University                                             Gujarat, India
    Bachelor of Engineering in Computer Engineering                        Aug 2016 - Jun 2020

    SKILLS
    Cloud & Infrastructure: AWS, Kubernetes, Terraform, Azure (supporting: Lambda, API Gateway, S3, EC2, DynamoDB, IAM, CloudFormation, OpenSearch, CloudWatch, EventBridge, Step Functions, SNS/SQS, CloudTrail)
    CI/CD & DevOps: Jenkins, GitHub Actions, AWS CodePipeline, Ansible, Docker, SonarQube, Prometheus, Grafana
    AI/ML & Data Engineering: AWS Bedrock, SageMaker, LangChain, RAG, LLM Fine-Tuning, Vector Search, Prompt Engineering, Knowledge Base Integration, Embedding Optimization, API Gateway–Lambda Orchestration
    Languages & Scripting: Python, Shell, Java, React/Redux, Node.js, MongoDB, Express, TypeScript, C++, SQL
    """
    
    parser = ProductionResumeParser()
    
    print("Testing Production Resume Parser...")
    print("=" * 50)
    
    try:
        parsed_resume = parser.parse_resume(sample_resume)
        
        print(f"Name: {parsed_resume.first_name} {parsed_resume.last_name}")
        print(f"Email: {parsed_resume.email}")
        print(f"Phone: {parsed_resume.phone}")
        print(f"Experience Years: {parsed_resume.experience_years}")
        print(f"Current Role: {parsed_resume.current_role}")
        print(f"Current Company: {parsed_resume.current_company}")
        
        print(f"\nTechnical Skills ({len(parsed_resume.technical_skills)}):")
        for skill in parsed_resume.technical_skills[:10]:
            print(f"  - {skill}")
        
        print(f"\nProgramming Languages ({len(parsed_resume.programming_languages)}):")
        for lang in parsed_resume.programming_languages:
            print(f"  - {lang}")
        
        print(f"\nCloud Platforms ({len(parsed_resume.cloud_platforms)}):")
        for platform in parsed_resume.cloud_platforms:
            print(f"  - {platform}")
        
        print(f"\nFrameworks ({len(parsed_resume.frameworks)}):")
        for framework in parsed_resume.frameworks:
            print(f"  - {framework}")
        
        print(f"\nEducation ({len(parsed_resume.education)}):")
        for edu in parsed_resume.education:
            print(f"  - {edu.get('degree', 'N/A')} from {edu.get('institution', 'N/A')}")
        
        print(f"\nWork History ({len(parsed_resume.work_history)}):")
        for work in parsed_resume.work_history:
            print(f"  - {work.get('position', 'N/A')} at {work.get('company', 'N/A')}")
        
        # Test dictionary conversion
        resume_dict = parser.to_dict(parsed_resume)
        print(f"\nDictionary conversion successful with {len(resume_dict)} fields")
        print(f"Total skills in dict: {len(resume_dict.get('skills', []))}")
        
        print("\n" + "=" * 50)
        print("[PASS] Production parser test PASSED!")
        
        return True
        
    except Exception as e:
        print(f"[FAIL] Production parser test FAILED: {e}")
        import traceback
        traceback.print_exc()
        return False

def test_with_pdf_file():
    """Test with the actual PDF file if it exists"""
    
    pdf_path = "../../DhairyaPatel_Resume.pdf"
    
    if not os.path.exists(pdf_path):
        print(f"PDF file not found at {pdf_path}")
        return False
    
    try:
        print("\nTesting with actual PDF file...")
        print("=" * 50)
        
        # Extract text from PDF
        with open(pdf_path, 'rb') as f:
            pdf_content = f.read()
        
        resume_text = extract_text_from_pdf(pdf_content)
        
        if not resume_text:
            print("[FAIL] Failed to extract text from PDF")
            return False
        
        print(f"Extracted {len(resume_text)} characters from PDF")
        
        # Parse with production parser
        parser = ProductionResumeParser()
        parsed_resume = parser.parse_resume(resume_text)
        
        print(f"Name: {parsed_resume.first_name} {parsed_resume.last_name}")
        print(f"Email: {parsed_resume.email}")
        print(f"Phone: {parsed_resume.phone}")
        print(f"Experience Years: {parsed_resume.experience_years}")
        print(f"Total Skills: {len(parsed_resume.technical_skills + parsed_resume.programming_languages + parsed_resume.frameworks + parsed_resume.cloud_platforms + parsed_resume.tools)}")
        print(f"Education Entries: {len(parsed_resume.education)}")
        print(f"Work History Entries: {len(parsed_resume.work_history)}")
        
        print("\n[PASS] PDF parsing test PASSED!")
        return True
        
    except Exception as e:
        print(f"[FAIL] PDF parsing test FAILED: {e}")
        import traceback
        traceback.print_exc()
        return False

if __name__ == "__main__":
    print("Production Resume Parser Test Suite")
    print("=" * 60)
    
    # Test 1: Sample resume text
    test1_passed = test_with_sample_resume()
    
    # Test 2: PDF file (if available)
    test2_passed = test_with_pdf_file()
    
    print("\n" + "=" * 60)
    print("TEST SUMMARY:")
    print(f"Sample Text Test: {'[PASS] PASSED' if test1_passed else '[FAIL] FAILED'}")
    print(f"PDF File Test: {'[PASS] PASSED' if test2_passed else '[FAIL] FAILED'}")
    
    if test1_passed:
        print("\n[SUCCESS] Production parser is working correctly!")
        print("You can now use it in your application.")
    else:
        print("\n[WARNING] There are issues with the production parser.")
        print("Please check the error messages above.")