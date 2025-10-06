"""
Production-Grade Resume Parser
Advanced AI-powered resume analysis with comprehensive data extraction
"""

import openai
import json
import re
from typing import Dict, List, Any, Optional, Tuple
from datetime import datetime
import os
from dotenv import load_dotenv
import time
import logging
from dataclasses import dataclass
from enum import Enum

load_dotenv()

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

class ExperienceLevel(Enum):
    ENTRY = "entry"
    MID = "mid"
    SENIOR = "senior"
    LEAD = "lead"
    EXECUTIVE = "executive"

class Profession(Enum):
    SOFTWARE_ENGINEER = "software_engineer"
    DEVOPS_ENGINEER = "devops_engineer"
    DATA_SCIENTIST = "data_scientist"
    DATA_ENGINEER = "data_engineer"
    CYBERSECURITY_ANALYST = "cybersecurity_analyst"
    PRODUCT_MANAGER = "product_manager"

@dataclass
class ParsedResume:
    """Comprehensive resume data structure"""
    # Personal Information
    first_name: str
    last_name: str
    email: Optional[str]
    phone: Optional[str]
    country: Optional[str]
    city: Optional[str]
    linkedin_url: Optional[str]
    github_url: Optional[str]
    portfolio_url: Optional[str]
    
    # Professional Summary
    experience_years: int
    current_role: Optional[str]
    current_company: Optional[str]
    professional_summary: Optional[str]
    
    # Skills & Technologies
    technical_skills: List[str]
    soft_skills: List[str]
    programming_languages: List[str]
    frameworks: List[str]
    databases: List[str]
    cloud_platforms: List[str]
    tools: List[str]
    methodologies: List[str]
    
    # Education
    education: List[Dict[str, Any]]
    
    # Work Experience
    work_history: List[Dict[str, Any]]
    
    # Projects
    projects: List[Dict[str, Any]]
    
    # Certifications
    certifications: List[Dict[str, Any]]
    
    # Additional Information
    awards: List[Dict[str, Any]]
    publications: List[str]
    languages: List[Dict[str, str]]
    volunteer_experience: List[Dict[str, Any]]
    
    # Analysis Results
    resume_analysis: Optional[Dict[str, Any]] = None
    profession_analysis: Optional[Dict[str, Any]] = None

class ProductionResumeParser:
    """Production-grade resume parser with advanced AI analysis"""
    
    def __init__(self):
        self.client = openai.OpenAI(
            api_key=os.getenv("OPENAI_API_KEY"),
            timeout=8.0,
            max_retries=0
        )
        self.resume_worded_prompt = self._load_resume_worded_prompt()
        self.profession_prompts = self._load_profession_prompts()
        
        # Comprehensive skill databases
        self.skill_databases = self._initialize_skill_databases()
        
    def _load_resume_worded_prompt(self) -> Dict[str, Any]:
        """Load Resume Worded prompt template"""
        try:
            with open('resume_worded_prompt.json', 'r') as f:
                return json.load(f)
        except Exception as e:
            logger.warning(f"Could not load resume worded prompt: {e}")
            return {}
    
    def _load_profession_prompts(self) -> Dict[str, Any]:
        """Load profession-specific prompts"""
        try:
            with open('profession_prompts.json', 'r') as f:
                return json.load(f)
        except Exception as e:
            logger.warning(f"Could not load profession prompts: {e}")
            return {}
    
    def _initialize_skill_databases(self) -> Dict[str, List[str]]:
        """Initialize comprehensive skill databases"""
        return {
            "programming_languages": [
                "Python", "Java", "JavaScript", "TypeScript", "C++", "C#", "Go", "Rust", 
                "PHP", "Ruby", "Swift", "Kotlin", "Scala", "R", "MATLAB", "Perl", 
                "Shell", "Bash", "PowerShell", "C", "Objective-C", "Dart", "Elixir", 
                "Haskell", "Clojure", "F#", "VB.NET", "COBOL", "Fortran"
            ],
            "web_technologies": [
                "HTML", "CSS", "SASS", "SCSS", "Less", "Bootstrap", "Tailwind CSS", 
                "Material-UI", "Ant Design", "jQuery", "AJAX", "JSON", "XML", 
                "REST API", "GraphQL", "SOAP", "WebSocket", "OAuth", "JWT"
            ],
            "frontend_frameworks": [
                "React", "Angular", "Vue.js", "Svelte", "Ember.js", "Backbone.js", 
                "Next.js", "Nuxt.js", "Gatsby", "Remix", "SvelteKit", "Quasar", 
                "Ionic", "React Native", "Flutter", "Xamarin"
            ],
            "backend_frameworks": [
                "Node.js", "Express.js", "Django", "Flask", "FastAPI", "Spring Boot", 
                "Spring Framework", "Laravel", "Symfony", "Ruby on Rails", "ASP.NET", 
                "ASP.NET Core", "Gin", "Echo", "Fiber", "Actix", "Rocket"
            ],
            "databases": [
                "MySQL", "PostgreSQL", "MongoDB", "Redis", "SQLite", "Oracle", 
                "SQL Server", "Cassandra", "DynamoDB", "Elasticsearch", "Neo4j", 
                "CouchDB", "InfluxDB", "TimescaleDB", "MariaDB", "Firebase", 
                "Supabase", "PlanetScale", "Fauna"
            ],
            "cloud_platforms": [
                "AWS", "Microsoft Azure", "Google Cloud Platform", "GCP", "Heroku", 
                "DigitalOcean", "Linode", "Vercel", "Netlify", "Railway", "Render", 
                "Fly.io", "PlanetScale", "Cloudflare", "IBM Cloud", "Oracle Cloud"
            ],
            "devops_tools": [
                "Docker", "Kubernetes", "Terraform", "Ansible", "Jenkins", "GitLab CI", 
                "GitHub Actions", "CircleCI", "Travis CI", "Azure DevOps", "Bamboo", 
                "TeamCity", "Puppet", "Chef", "Vagrant", "Helm", "ArgoCD", "Spinnaker"
            ],
            "monitoring_tools": [
                "Prometheus", "Grafana", "ELK Stack", "Splunk", "New Relic", "Datadog", 
                "AppDynamics", "Dynatrace", "Sentry", "Rollbar", "Bugsnag", "LogRocket", 
                "Honeycomb", "Jaeger", "Zipkin", "OpenTelemetry"
            ],
            "data_tools": [
                "Apache Spark", "Apache Kafka", "Apache Airflow", "Pandas", "NumPy", 
                "Scikit-learn", "TensorFlow", "PyTorch", "Keras", "XGBoost", "LightGBM", 
                "Apache Hadoop", "Apache Hive", "Apache Flink", "Databricks", "Snowflake", 
                "dbt", "Great Expectations", "MLflow", "Kubeflow", "Apache Beam"
            ],
            "security_tools": [
                "OWASP", "Burp Suite", "Nessus", "Metasploit", "Wireshark", "Nmap", 
                "Snort", "Splunk", "QRadar", "CrowdStrike", "SentinelOne", "Okta", 
                "Auth0", "HashiCorp Vault", "AWS IAM", "Azure AD", "Ping Identity"
            ],
            "methodologies": [
                "Agile", "Scrum", "Kanban", "DevOps", "CI/CD", "TDD", "BDD", "DDD", 
                "Waterfall", "Lean", "Six Sigma", "ITIL", "SAFe", "XP", "Crystal", 
                "Feature-Driven Development", "Rapid Application Development"
            ]
        }
    
    def parse_resume(self, resume_text: str, profession: str = "software_engineer", 
                    experience_level: str = "mid") -> ParsedResume:
        """
        Parse resume with comprehensive analysis
        
        Args:
            resume_text: Raw resume text
            profession: Target profession for analysis
            experience_level: Experience level (entry, mid, senior, lead, executive)
            
        Returns:
            ParsedResume: Comprehensive parsed resume data
        """
        if not resume_text or not resume_text.strip():
            return self._get_empty_resume()
        
        logger.info(f"Starting comprehensive resume parsing for {len(resume_text)} characters")
        start_time = time.time()
        
        try:
            # Step 1: Extract structured data using AI
            structured_data = self._extract_structured_data(resume_text)
            
            # Step 2: Enhance with pattern matching
            enhanced_data = self._enhance_with_pattern_matching(structured_data, resume_text)
            
            # Step 3: Categorize and validate skills
            categorized_skills = self._categorize_skills(enhanced_data.get('all_skills', []))
            
            # Step 4: Create ParsedResume object
            parsed_resume = self._create_parsed_resume(enhanced_data, categorized_skills)
            
            # Step 5: Add profession-specific analysis (optional)
            try:
                if profession in self.profession_prompts:
                    parsed_resume.profession_analysis = self._analyze_for_profession(
                        resume_text, profession, experience_level
                    )
            except Exception as e:
                logger.warning(f"Profession analysis skipped: {e}")
            
            # Step 6: Add Resume Worded-style analysis (optional)
            try:
                if self.resume_worded_prompt:
                    parsed_resume.resume_analysis = self._resume_worded_analysis(
                        resume_text, profession, experience_level
                    )
            except Exception as e:
                logger.warning(f"Resume Worded analysis skipped: {e}")
            
            total_time = time.time() - start_time
            logger.info(f"Resume parsing completed in {total_time:.2f} seconds")
            logger.info(f"Extracted: {len(parsed_resume.technical_skills)} technical skills, "
                       f"{len(parsed_resume.work_history)} work entries, "
                       f"{len(parsed_resume.education)} education entries")
            
            return parsed_resume
            
        except Exception as e:
            logger.error(f"Resume parsing failed: {e}")
            return self._fallback_parse(resume_text)
    
    def _extract_structured_data(self, text: str) -> Dict[str, Any]:
        """Extract structured data using AI with comprehensive prompting"""
        
        # Limit text to prevent timeouts while maintaining quality
        text_sample = text[:2500] if len(text) > 2500 else text
        
        prompt = f"""You are an expert resume parser. Extract ALL information from this resume with maximum detail and accuracy.

CRITICAL INSTRUCTIONS:
1. Extract EVERY piece of information available
2. Be thorough and comprehensive - don't miss anything
3. For skills: Extract ALL technical skills, tools, languages, frameworks, methodologies
4. For work history: Extract ALL jobs with detailed responsibilities and achievements
5. For education: Extract ALL degrees, certifications, courses
6. For projects: Extract ALL projects with technologies and impact
7. Return ONLY valid JSON - no explanations

JSON Schema:
{{
  "personal_info": {{
    "first_name": "string",
    "last_name": "string",
    "email": "email or null",
    "phone": "phone or null",
    "country": "country or null",
    "city": "city or null",
    "linkedin_url": "LinkedIn URL or null",
    "github_url": "GitHub URL or null",
    "portfolio_url": "Portfolio URL or null"
  }},
  "professional_summary": {{
    "experience_years": number,
    "current_role": "current job title or null",
    "current_company": "current company or null",
    "summary": "professional summary or null"
  }},
  "all_skills": ["ALL skills - technical, soft, tools, languages, frameworks, methodologies, certifications"],
  "education": [{{
    "degree": "degree name",
    "institution": "university/college name",
    "year": "graduation year",
    "field": "field of study",
    "gpa": "GPA if mentioned",
    "honors": "honors/distinctions if any",
    "relevant_coursework": ["relevant courses"]
  }}],
  "work_history": [{{
    "company": "company name",
    "position": "job title",
    "start_date": "start date",
    "end_date": "end date or Present",
    "duration": "employment period",
    "location": "job location",
    "description": "detailed job responsibilities",
    "achievements": ["specific achievements with metrics"],
    "technologies": ["technologies/tools used"],
    "team_size": "team size if mentioned",
    "reporting_structure": "reporting structure if mentioned"
  }}],
  "projects": [{{
    "name": "project name",
    "description": "detailed project description",
    "technologies": ["technologies used"],
    "role": "your role in project",
    "duration": "project duration",
    "impact": "measurable impact/results",
    "url": "project URL if available"
  }}],
  "certifications": [{{
    "name": "certification name",
    "issuer": "issuing organization",
    "year": "year obtained",
    "expiry": "expiry date if applicable",
    "credential_id": "credential ID if available"
  }}],
  "awards": [{{
    "title": "award title",
    "year": "year received",
    "issuer": "issuing organization",
    "description": "award description"
  }}],
  "publications": ["research papers, articles, blog posts with details"],
  "languages": [{{
    "language": "language name",
    "proficiency": "proficiency level (native, fluent, conversational, basic)"
  }}],
  "volunteer_experience": [{{
    "organization": "organization name",
    "role": "volunteer role",
    "duration": "time period",
    "description": "volunteer activities and impact"
  }}]
}}

Resume text:
{text_sample}

Extract ALL information comprehensively. Return valid JSON only."""

        try:
            logger.info("Extracting structured data with AI...")
            start_time = time.time()
            
            response = self.client.chat.completions.create(
                model="gpt-4o-mini",
                messages=[{"role": "user", "content": prompt}],
                temperature=0.1,
                max_tokens=2500
            )
            
            api_time = time.time() - start_time
            logger.info(f"AI extraction completed in {api_time:.2f} seconds")
            
            content = response.choices[0].message.content.strip()
            
            # Clean JSON response
            if '```json' in content:
                content = content.split('```json')[1].split('```')[0]
            elif '```' in content:
                content = content.split('```')[1]
            
            parsed_data = json.loads(content)
            logger.info(f"Successfully parsed structured data with {len(parsed_data)} sections")
            
            return parsed_data
            
        except Exception as e:
            logger.error(f"AI structured extraction failed: {e}")
            return self._fallback_structured_extraction(text)
    
    def _enhance_with_pattern_matching(self, ai_data: Dict[str, Any], 
                                     original_text: str) -> Dict[str, Any]:
        """Enhance AI results with pattern matching for missing data"""
        
        logger.info("Enhancing data with pattern matching...")
        
        # Enhance personal info
        personal_info = ai_data.get('personal_info', {})
        
        if not personal_info.get('email'):
            email_match = re.search(r'\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b', original_text)
            if email_match:
                personal_info['email'] = email_match.group()
        
        if not personal_info.get('phone'):
            phone_patterns = [
                r'\b(?:\+?1[-.]?)?(?:\([0-9]{3}\)|[0-9]{3})[-.]?[0-9]{3}[-.]?[0-9]{4}\b',
                r'\b(?:\+\d{1,3}[-.]?)?\d{3,4}[-.]?\d{3,4}[-.]?\d{3,4}\b'
            ]
            for pattern in phone_patterns:
                phone_match = re.search(pattern, original_text)
                if phone_match:
                    personal_info['phone'] = phone_match.group()
                    break
        
        # Extract URLs
        if not personal_info.get('linkedin_url'):
            linkedin_match = re.search(r'linkedin\.com/in/[^\s]+', original_text, re.IGNORECASE)
            if linkedin_match:
                personal_info['linkedin_url'] = f"https://{linkedin_match.group()}"
        
        if not personal_info.get('github_url'):
            github_match = re.search(r'github\.com/[^\s]+', original_text, re.IGNORECASE)
            if github_match:
                personal_info['github_url'] = f"https://{github_match.group()}"
        
        # Enhance skills with pattern matching
        current_skills = set(ai_data.get('all_skills', []))
        pattern_skills = self._extract_skills_with_patterns(original_text)
        all_skills = list(current_skills.union(set(pattern_skills)))
        
        ai_data['personal_info'] = personal_info
        ai_data['all_skills'] = all_skills
        
        # Enhance experience calculation
        if not ai_data.get('professional_summary', {}).get('experience_years'):
            exp_years = self._calculate_experience_years(original_text)
            if 'professional_summary' not in ai_data:
                ai_data['professional_summary'] = {}
            ai_data['professional_summary']['experience_years'] = exp_years
        
        return ai_data
    
    def _extract_skills_with_patterns(self, text: str) -> List[str]:
        """Extract skills using comprehensive pattern matching"""
        
        found_skills = []
        text_upper = text.upper()
        
        # Search all skill databases
        for category, skills in self.skill_databases.items():
            for skill in skills:
                # Use word boundaries for exact matches
                pattern = r'\b' + re.escape(skill.upper()) + r'\b'
                if re.search(pattern, text_upper):
                    found_skills.append(skill)
        
        # Extract from skills sections
        skill_section_patterns = [
            r'(?i)(?:technical\s+)?skills?[:\s]*([^\n]*(?:\n[^\n]*){0,10})',
            r'(?i)technologies?[:\s]*([^\n]*(?:\n[^\n]*){0,10})',
            r'(?i)competencies[:\s]*([^\n]*(?:\n[^\n]*){0,10})',
            r'(?i)expertise[:\s]*([^\n]*(?:\n[^\n]*){0,10})'
        ]
        
        for pattern in skill_section_patterns:
            matches = re.findall(pattern, text)
            for match in matches:
                # Split by common delimiters
                section_skills = re.split(r'[,;•\-\*\n\|]', match)
                for skill in section_skills:
                    clean_skill = skill.strip()
                    if 2 < len(clean_skill) < 30 and clean_skill not in found_skills:
                        found_skills.append(clean_skill)
        
        return list(set(found_skills))[:50]  # Remove duplicates and limit
    
    def _categorize_skills(self, all_skills: List[str]) -> Dict[str, List[str]]:
        """Categorize skills into different types"""
        
        categorized = {
            'technical_skills': [],
            'soft_skills': [],
            'programming_languages': [],
            'frameworks': [],
            'databases': [],
            'cloud_platforms': [],
            'tools': [],
            'methodologies': []
        }
        
        # Soft skills database
        soft_skills_db = [
            "Leadership", "Communication", "Teamwork", "Problem Solving", "Critical Thinking",
            "Time Management", "Project Management", "Analytical Skills", "Creativity",
            "Adaptability", "Collaboration", "Mentoring", "Public Speaking", "Negotiation",
            "Strategic Planning", "Decision Making", "Conflict Resolution", "Emotional Intelligence"
        ]
        
        for skill in all_skills:
            skill_upper = skill.upper()
            categorized_flag = False
            
            # Check each category
            for category, db_skills in self.skill_databases.items():
                for db_skill in db_skills:
                    if skill_upper == db_skill.upper():
                        if category == 'programming_languages':
                            categorized['programming_languages'].append(skill)
                        elif category in ['frontend_frameworks', 'backend_frameworks']:
                            categorized['frameworks'].append(skill)
                        elif category == 'databases':
                            categorized['databases'].append(skill)
                        elif category == 'cloud_platforms':
                            categorized['cloud_platforms'].append(skill)
                        elif category in ['devops_tools', 'monitoring_tools', 'data_tools', 'security_tools']:
                            categorized['tools'].append(skill)
                        elif category == 'methodologies':
                            categorized['methodologies'].append(skill)
                        else:
                            categorized['technical_skills'].append(skill)
                        categorized_flag = True
                        break
                if categorized_flag:
                    break
            
            # Check soft skills
            if not categorized_flag:
                for soft_skill in soft_skills_db:
                    if skill_upper == soft_skill.upper():
                        categorized['soft_skills'].append(skill)
                        categorized_flag = True
                        break
            
            # If not categorized, add to technical skills
            if not categorized_flag and len(skill) > 2:
                categorized['technical_skills'].append(skill)
        
        # Remove duplicates and limit counts
        for category in categorized:
            categorized[category] = list(set(categorized[category]))[:20]
        
        return categorized
    
    def _create_parsed_resume(self, structured_data: Dict[str, Any], 
                            categorized_skills: Dict[str, List[str]]) -> ParsedResume:
        """Create ParsedResume object from structured data"""
        
        personal_info = structured_data.get('personal_info', {})
        prof_summary = structured_data.get('professional_summary', {})
        
        return ParsedResume(
            # Personal Information
            first_name=personal_info.get('first_name', 'User'),
            last_name=personal_info.get('last_name', 'Name'),
            email=personal_info.get('email'),
            phone=personal_info.get('phone'),
            country=personal_info.get('country'),
            city=personal_info.get('city'),
            linkedin_url=personal_info.get('linkedin_url'),
            github_url=personal_info.get('github_url'),
            portfolio_url=personal_info.get('portfolio_url'),
            
            # Professional Summary
            experience_years=max(0, int(prof_summary.get('experience_years', 0))),
            current_role=prof_summary.get('current_role'),
            current_company=prof_summary.get('current_company'),
            professional_summary=prof_summary.get('summary'),
            
            # Skills & Technologies
            technical_skills=categorized_skills.get('technical_skills', []),
            soft_skills=categorized_skills.get('soft_skills', []),
            programming_languages=categorized_skills.get('programming_languages', []),
            frameworks=categorized_skills.get('frameworks', []),
            databases=categorized_skills.get('databases', []),
            cloud_platforms=categorized_skills.get('cloud_platforms', []),
            tools=categorized_skills.get('tools', []),
            methodologies=categorized_skills.get('methodologies', []),
            
            # Other sections
            education=structured_data.get('education', []),
            work_history=structured_data.get('work_history', []),
            projects=structured_data.get('projects', []),
            certifications=structured_data.get('certifications', []),
            awards=structured_data.get('awards', []),
            publications=structured_data.get('publications', []),
            languages=structured_data.get('languages', []),
            volunteer_experience=structured_data.get('volunteer_experience', [])
        )
    
    def _analyze_for_profession(self, resume_text: str, profession: str, 
                              experience_level: str) -> Optional[Dict[str, Any]]:
        """Analyze resume for specific profession"""
        
        profession_config = self.profession_prompts.get(profession, {})
        if not profession_config:
            return None
        
        system_prompt = profession_config.get('system', '')
        instructions = profession_config.get('instructions', '')
        instructions = instructions.replace('{{EXPERIENCE_LEVEL}}', experience_level)
        instructions = instructions.replace('{{RESUME_TEXT}}', resume_text[:2000])
        
        try:
            logger.info(f"Running profession-specific analysis for {profession}")
            
            response = self.client.chat.completions.create(
                model="gpt-4o-mini",
                messages=[
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": instructions}
                ],
                temperature=0.2,
                max_tokens=2000
            )
            
            content = response.choices[0].message.content.strip()
            
            try:
                return json.loads(content)
            except:
                return {"expert_feedback": content}
                
        except Exception as e:
            logger.error(f"Profession analysis failed: {e}")
            return None
    
    def _resume_worded_analysis(self, resume_text: str, profession: str, 
                              experience_level: str) -> Optional[Dict[str, Any]]:
        """Perform Resume Worded-style analysis"""
        
        if not self.resume_worded_prompt:
            return None
        
        system_prompt = self.resume_worded_prompt.get('system', '')
        instructions = self.resume_worded_prompt.get('instructions', '')
        
        instructions = instructions.replace('{{PROFESSION}}', profession.replace('_', ' ').title())
        instructions = instructions.replace('{{EXPERIENCE_LEVEL}}', experience_level)
        instructions = instructions.replace('{{RESUME_TEXT}}', resume_text[:2000])
        
        schema = self.resume_worded_prompt.get('schema', {})
        full_prompt = f"{instructions}\n\nReturn analysis in this JSON format:\n{json.dumps(schema, indent=2)}"
        
        try:
            logger.info("Running Resume Worded analysis")
            
            response = self.client.chat.completions.create(
                model="gpt-4o-mini",
                messages=[
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": full_prompt}
                ],
                temperature=0.1,
                max_tokens=3000
            )
            
            content = response.choices[0].message.content.strip()
            
            if '```json' in content:
                content = content.split('```json')[1].split('```')[0]
            elif '```' in content:
                content = content.split('```')[1]
            
            return json.loads(content)
            
        except Exception as e:
            logger.error(f"Resume Worded analysis failed: {e}")
            return None
    
    def _calculate_experience_years(self, text: str) -> int:
        """Calculate years of experience from text"""
        
        # Look for explicit experience mentions
        exp_patterns = [
            r'(\d+)\+?\s*years?\s*(?:of\s*)?experience',
            r'experience[:\s]*(\d+)\+?\s*years?',
            r'(\d+)\+?\s*yrs?\s*exp',
            r'(\d+)\+?\s*years?\s*in\s*(?:software|development|engineering|tech)'
        ]
        
        for pattern in exp_patterns:
            matches = re.findall(pattern, text, re.IGNORECASE)
            if matches:
                return min(int(matches[0]), 30)
        
        # Fallback: calculate from work history years
        years = re.findall(r'\b(20\d{2})\b', text)
        if years:
            earliest_year = min(int(y) for y in years)
            if earliest_year >= 2000:
                return min(2024 - earliest_year, 30)
        
        return 0
    
    def _fallback_structured_extraction(self, text: str) -> Dict[str, Any]:
        """Comprehensive fallback extraction using advanced pattern matching"""
        
        logger.info("Using comprehensive fallback pattern matching extraction")
        
        result = {
            'personal_info': {},
            'professional_summary': {},
            'all_skills': [],
            'education': [],
            'work_history': [],
            'projects': [],
            'certifications': [],
            'awards': [],
            'publications': [],
            'languages': [],
            'volunteer_experience': []
        }
        
        # Extract personal information
        result['personal_info'] = self._extract_personal_info_patterns(text)
        
        # Extract skills
        result['all_skills'] = self._extract_skills_with_patterns(text)
        
        # Extract experience years
        result['professional_summary']['experience_years'] = self._calculate_experience_years(text)
        
        # Extract education
        result['education'] = self._extract_education_patterns(text)
        
        # Extract work history
        result['work_history'] = self._extract_work_history_patterns(text)
        
        # Extract current role and company
        current_info = self._extract_current_position(text)
        result['professional_summary'].update(current_info)
        
        return result
    
    def _fallback_parse(self, text: str) -> ParsedResume:
        """Complete fallback parsing"""
        
        logger.info("Using complete fallback parsing")
        
        structured_data = self._fallback_structured_extraction(text)
        categorized_skills = self._categorize_skills(structured_data.get('all_skills', []))
        
        return self._create_parsed_resume(structured_data, categorized_skills)
    
    def _extract_personal_info_patterns(self, text: str) -> Dict[str, Any]:
        """Extract personal information using patterns"""
        
        personal_info = {}
        
        # Extract name from first line or header
        lines = text.split('\n')
        first_line = lines[0].strip() if lines else ''
        
        # Look for name patterns
        name_patterns = [
            r'^([A-Z][a-z]+)\s+([A-Z][a-z]+)(?:\s+[A-Z][a-z]+)?$',  # First Last or First Middle Last
            r'^([A-Z]+)\s+([A-Z]+)$'  # FIRST LAST
        ]
        
        for pattern in name_patterns:
            name_match = re.search(pattern, first_line)
            if name_match:
                personal_info['first_name'] = name_match.group(1).capitalize()
                personal_info['last_name'] = name_match.group(2).capitalize()
                break
        
        # Extract email
        email_match = re.search(r'\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b', text)
        if email_match:
            personal_info['email'] = email_match.group()
            
            # If no name found, try to extract from email
            if 'first_name' not in personal_info:
                name_part = personal_info['email'].split('@')[0]
                name_parts = re.split(r'[._\d]+', name_part)
                if len(name_parts) >= 2:
                    personal_info['first_name'] = name_parts[0].capitalize()
                    personal_info['last_name'] = name_parts[1].capitalize()
        
        # Extract phone
        phone_patterns = [
            r'\b(?:\+?1[-.]?)?(?:\([0-9]{3}\)|[0-9]{3})[-.]?[0-9]{3}[-.]?[0-9]{4}\b',
            r'\b(?:\+\d{1,3}[-.]?)?\d{3,4}[-.]?\d{3,4}[-.]?\d{3,4}\b'
        ]
        
        for pattern in phone_patterns:
            phone_match = re.search(pattern, text)
            if phone_match:
                personal_info['phone'] = phone_match.group()
                break
        
        # Extract location
        location_patterns = [
            r'([A-Z][a-z]+),\s*([A-Z]{2})\b',  # City, State
            r'([A-Z][a-z]+),\s*([A-Z][a-z]+)\b'  # City, Country
        ]
        
        for pattern in location_patterns:
            location_match = re.search(pattern, text)
            if location_match:
                personal_info['city'] = location_match.group(1)
                personal_info['country'] = location_match.group(2)
                break
        
        # Extract URLs
        linkedin_match = re.search(r'linkedin\.com/in/[^\s]+', text, re.IGNORECASE)
        if linkedin_match:
            personal_info['linkedin_url'] = f"https://{linkedin_match.group()}"
        
        github_match = re.search(r'github\.com/[^\s]+', text, re.IGNORECASE)
        if github_match:
            personal_info['github_url'] = f"https://{github_match.group()}"
        
        return personal_info
    
    def _extract_education_patterns(self, text: str) -> List[Dict[str, Any]]:
        """Extract education with proper degree and institution names"""
        
        education = []
        
        # Look for education section
        education_section = re.search(r'(?i)education[:\s]*([\s\S]*?)(?=\n\s*(?:experience|skills|projects|certifications)[:\s]|$)', text)
        if education_section:
            edu_text = education_section.group(1)
        else:
            edu_text = text
        
        # Split by potential education entries
        edu_blocks = re.split(r'\n(?=[A-Z][^\n]*(?:University|College|Institute|School))', edu_text)
        
        for block in edu_blocks[:3]:  # Limit to 3 entries
            if len(block.strip()) < 10:
                continue
                
            lines = [line.strip() for line in block.strip().split('\n') if line.strip()]
            if not lines:
                continue
            
            edu_entry = {
                "institution": "",
                "degree": "",
                "field": "",
                "year": "",
                "gpa": "",
                "honors": ""
            }
            
            # Parse institution (usually first line with University/College)
            for line in lines:
                if any(word in line for word in ['University', 'College', 'Institute', 'School']):
                    # Extract institution name
                    institution_match = re.search(r'([^\n,]+(?:University|College|Institute|School)[^\n,]*)', line)
                    if institution_match:
                        edu_entry["institution"] = institution_match.group(1).strip()
                    
                    # Extract location if present
                    location_match = re.search(r'([A-Z][a-z]+,\s*[A-Z]{2,}|[A-Z][a-z]+,\s*[A-Z][a-z]+)$', line)
                    if location_match:
                        edu_entry["location"] = location_match.group(1)
                    break
            
            # Parse degree information
            for line in lines:
                # Look for degree patterns
                degree_patterns = [
                    r"(Master'?s?)\s+(?:of|in)\s+([^\n,]+)",
                    r"(Bachelor'?s?)\s+(?:of|in)\s+([^\n,]+)",
                    r"(PhD|Ph\.?D\.?)\s+(?:in)?\s*([^\n,]*)",
                    r"(M\.?S\.?|M\.?A\.?|MBA|B\.?S\.?|B\.?A\.?)\s+(?:in)?\s*([^\n,]*)"
                ]
                
                for pattern in degree_patterns:
                    degree_match = re.search(pattern, line, re.IGNORECASE)
                    if degree_match:
                        edu_entry["degree"] = degree_match.group(1)
                        if degree_match.group(2).strip():
                            edu_entry["field"] = degree_match.group(2).strip()
                        break
                
                # Extract year
                year_match = re.search(r'(\d{4})(?:\s*[-–]\s*(\d{4}))?', line)
                if year_match:
                    if year_match.group(2):  # Range like 2016-2020
                        edu_entry["year"] = year_match.group(2)  # Graduation year
                    else:
                        edu_entry["year"] = year_match.group(1)
                
                # Extract GPA
                gpa_match = re.search(r'GPA[:\s]*(\d+\.\d+)', line, re.IGNORECASE)
                if gpa_match:
                    edu_entry["gpa"] = gpa_match.group(1)
            
            # Clean up and validate
            if not edu_entry["degree"] and not edu_entry["field"]:
                # Try to infer from context
                for line in lines:
                    if any(field in line.lower() for field in ['computer science', 'engineering', 'science', 'arts', 'business']):
                        edu_entry["field"] = line.strip()
                        break
            
            # Set defaults if missing
            if not edu_entry["degree"]:
                if 'master' in edu_entry.get("field", "").lower():
                    edu_entry["degree"] = "Master's"
                elif 'bachelor' in edu_entry.get("field", "").lower():
                    edu_entry["degree"] = "Bachelor's"
                else:
                    edu_entry["degree"] = "Degree"
            
            if not edu_entry["institution"]:
                edu_entry["institution"] = "Institution"
            
            # Validate entry
            if edu_entry["institution"] and len(edu_entry["institution"]) > 3:
                education.append(edu_entry)
        
        return education[:2]  # Return max 2 entries
    
    def _extract_work_history_patterns(self, text: str) -> List[Dict[str, Any]]:
        """Extract work history with detailed descriptions and achievements"""
        
        work_history = []
        
        # Look for experience section
        exp_section = re.search(r'(?i)(?:experience|work\s+history|employment)[:\s]*([\s\S]*?)(?=\n\s*(?:education|skills|projects|certifications|awards)[:\s]|$)', text)
        if exp_section:
            exp_text = exp_section.group(1)
        else:
            exp_text = text
        
        # Split by job entries - look for company/position patterns
        job_blocks = re.split(r'\n(?=[A-Z][^\n]*(?:,|\n)[^\n]*(?:Engineer|Developer|Manager|Analyst|Scientist|Consultant|Director|Lead|Senior|Junior|Intern))', exp_text)
        
        for block in job_blocks[:4]:  # Limit to 4 entries
            if len(block.strip()) < 20:  # Skip short blocks
                continue
                
            lines = [line.strip() for line in block.strip().split('\n') if line.strip()]
            if len(lines) < 2:
                continue
            
            work_entry = {
                "company": "",
                "position": "",
                "duration": "",
                "location": "",
                "description": "",
                "achievements": [],
                "technologies": []
            }
            
            # Parse first few lines for company, position, dates
            first_line = lines[0]
            second_line = lines[1] if len(lines) > 1 else ""
            
            # Pattern 1: Company, Position format
            if ',' in first_line:
                parts = first_line.split(',', 1)
                work_entry["company"] = parts[0].strip()
                work_entry["position"] = parts[1].strip()
            # Pattern 2: Position at Company format
            elif ' at ' in first_line:
                parts = first_line.split(' at ', 1)
                work_entry["position"] = parts[0].strip()
                work_entry["company"] = parts[1].strip()
            else:
                # Assume first line is company or position
                if any(title in first_line.lower() for title in ['engineer', 'developer', 'manager', 'analyst', 'scientist']):
                    work_entry["position"] = first_line
                    work_entry["company"] = second_line if second_line else "Company"
                else:
                    work_entry["company"] = first_line
                    work_entry["position"] = second_line if second_line else "Position"
            
            # Extract dates and location
            date_location_line = ""
            for line in lines[1:4]:  # Check next few lines for dates
                if re.search(r'\d{4}', line) or 'present' in line.lower():
                    date_location_line = line
                    break
            
            if date_location_line:
                # Extract location (usually at the end)
                location_match = re.search(r'([A-Z][a-z]+(?:\s+[A-Z][a-z]+)*,\s*[A-Z]{2,}|[A-Z][a-z]+,\s*[A-Z][a-z]+)$', date_location_line)
                if location_match:
                    work_entry["location"] = location_match.group(1)
                    date_location_line = date_location_line.replace(location_match.group(1), '').strip()
                
                # Extract duration
                date_match = re.search(r'([A-Z][a-z]+\s+\d{4})\s*[-–]\s*([A-Z][a-z]+\s+\d{4}|Present)', date_location_line)
                if date_match:
                    work_entry["duration"] = f"{date_match.group(1)} - {date_match.group(2)}"
                    work_entry["start_date"] = date_match.group(1)
                    work_entry["end_date"] = date_match.group(2)
            
            # Extract bullet points and achievements
            bullet_points = []
            technologies = set()
            
            for line in lines[2:]:  # Skip company/position lines
                line = line.strip()
                if not line or len(line) < 10:
                    continue
                    
                # Skip date/location lines
                if re.search(r'\d{4}', line) and ('present' in line.lower() or '-' in line):
                    continue
                
                # Clean bullet points
                clean_line = re.sub(r'^[•\-\*]\s*', '', line)
                if len(clean_line) > 15:
                    bullet_points.append(clean_line)
                    
                    # Extract technologies from bullet points
                    for category, skills in self.skill_databases.items():
                        for skill in skills:
                            if skill.lower() in clean_line.lower():
                                technologies.add(skill)
            
            # Set description and achievements
            if bullet_points:
                work_entry["description"] = bullet_points[0] if bullet_points else "Job responsibilities and achievements"
                work_entry["achievements"] = bullet_points[:5]  # First 5 bullet points
            else:
                work_entry["description"] = "Job responsibilities and achievements"
            
            work_entry["technologies"] = list(technologies)[:10]  # Limit technologies
            
            # Validate entry
            if (work_entry["company"] and len(work_entry["company"]) > 2 and 
                work_entry["position"] and len(work_entry["position"]) > 2):
                work_history.append(work_entry)
        
        return work_history[:3]  # Return max 3 entries
    
    def _extract_current_position(self, text: str) -> Dict[str, Any]:
        """Extract current role and company"""
        
        current_info = {}
        
        # Look for "Present" or "Current" in work history
        current_patterns = [
            r'([^\n,]+?)\s*[,\n]\s*([^\n,]+?)\s*[\n\s]*\w+\s+\d{4}\s*[-–]\s*(?:Present|Current)',
            r'([^\n,]+?)\s*[-–]\s*([^\n,]+?)\s*[\n\s]*\w+\s+\d{4}\s*[-–]\s*(?:Present|Current)'
        ]
        
        for pattern in current_patterns:
            match = re.search(pattern, text, re.IGNORECASE)
            if match:
                current_info['current_company'] = match.group(1).strip()
                current_info['current_role'] = match.group(2).strip()
                break
        
        return current_info
    
    def _get_empty_resume(self) -> ParsedResume:
        """Return empty resume structure"""
        
        return ParsedResume(
            first_name="User",
            last_name="Name",
            email=None,
            phone=None,
            country=None,
            city=None,
            linkedin_url=None,
            github_url=None,
            portfolio_url=None,
            experience_years=0,
            current_role=None,
            current_company=None,
            professional_summary=None,
            technical_skills=[],
            soft_skills=[],
            programming_languages=[],
            frameworks=[],
            databases=[],
            cloud_platforms=[],
            tools=[],
            methodologies=[],
            education=[],
            work_history=[],
            projects=[],
            certifications=[],
            awards=[],
            publications=[],
            languages=[],
            volunteer_experience=[]
        )
    
    def to_dict(self, parsed_resume: ParsedResume) -> Dict[str, Any]:
        """Convert ParsedResume to dictionary for database storage"""
        
        return {
            "first_name": parsed_resume.first_name,
            "last_name": parsed_resume.last_name,
            "email": parsed_resume.email,
            "phone": parsed_resume.phone,
            "country": parsed_resume.country,
            "city": parsed_resume.city,
            "experience_years": parsed_resume.experience_years,
            "skills": (parsed_resume.technical_skills + parsed_resume.soft_skills + 
                     parsed_resume.programming_languages + parsed_resume.frameworks +
                     parsed_resume.databases + parsed_resume.cloud_platforms +
                     parsed_resume.tools + parsed_resume.methodologies),
            "education": parsed_resume.education,
            "work_history": parsed_resume.work_history,
            "projects": parsed_resume.projects,
            "certifications": parsed_resume.certifications,
            "portfolio_links": [
                url for url in [parsed_resume.linkedin_url, parsed_resume.github_url, 
                               parsed_resume.portfolio_url] if url
            ],
            "awards": parsed_resume.awards,
            "languages": parsed_resume.languages,
            "publications": parsed_resume.publications,
            "volunteer_experience": parsed_resume.volunteer_experience
        }