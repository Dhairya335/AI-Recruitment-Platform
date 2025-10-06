"""
Production ATS Scoring Engine
Advanced job matching with comprehensive analysis
"""

import openai
import json
import re
from typing import Dict, List, Any, Optional, Tuple
from datetime import datetime
import os
from dotenv import load_dotenv
import logging
from dataclasses import dataclass
from production_resume_parser import ParsedResume

load_dotenv()

logger = logging.getLogger(__name__)

@dataclass
class ATSAnalysis:
    """Comprehensive ATS analysis results"""
    ats_score: int
    match_reasons: List[str]
    improvement_suggestions: List[str]
    missing_critical_skills: List[str]
    matched_skills: List[str]
    strengths: List[str]
    weaknesses: List[str]
    detailed_breakdown: Dict[str, Any]
    recommendation: str
    eligibility_status: str

class ProductionATSEngine:
    """Production-grade ATS scoring engine"""
    
    def __init__(self):
        self.client = openai.OpenAI(
            api_key=os.getenv("OPENAI_API_KEY"),
            timeout=10.0,
            max_retries=1
        )
    
    def analyze_resume_vs_job(self, resume_text: str, job_description: str, 
                            parsed_resume: Optional[ParsedResume] = None) -> ATSAnalysis:
        """
        Comprehensive ATS analysis of resume against job description
        
        Args:
            resume_text: Raw resume text
            job_description: Job description text
            parsed_resume: Optional pre-parsed resume data
            
        Returns:
            ATSAnalysis: Comprehensive analysis results
        """
        try:
            logger.info("Starting comprehensive ATS analysis")
            
            # Extract job requirements
            job_requirements = self._extract_job_requirements(job_description)
            
            # Get skills from parsed resume or extract from text
            if parsed_resume:
                candidate_skills = self._get_all_skills_from_parsed_resume(parsed_resume)
                candidate_experience = parsed_resume.experience_years
            else:
                candidate_skills = self._extract_skills_from_text(resume_text)
                candidate_experience = self._extract_experience_years(resume_text)
            
            # Perform detailed matching analysis
            matching_analysis = self._perform_detailed_matching(
                candidate_skills, job_requirements, resume_text, job_description
            )
            
            # Calculate final ATS score
            ats_score = self._calculate_ats_score(
                matching_analysis, candidate_experience, job_requirements
            )
            
            # Generate recommendations and insights
            recommendations = self._generate_recommendations(
                matching_analysis, ats_score, job_requirements
            )
            
            return ATSAnalysis(
                ats_score=ats_score,
                match_reasons=matching_analysis['match_reasons'],
                improvement_suggestions=recommendations['improvements'],
                missing_critical_skills=matching_analysis['missing_critical_skills'],
                matched_skills=matching_analysis['matched_skills'],
                strengths=matching_analysis['strengths'],
                weaknesses=matching_analysis['weaknesses'],
                detailed_breakdown=matching_analysis['detailed_breakdown'],
                recommendation=recommendations['recommendation'],
                eligibility_status=recommendations['eligibility_status']
            )
            
        except Exception as e:
            logger.error(f"ATS analysis failed: {e}")
            return self._get_fallback_analysis()
    
    def _extract_job_requirements(self, job_description: str) -> Dict[str, Any]:
        """Extract structured requirements from job description using AI"""
        
        prompt = f"""Extract job requirements from this job description. Return ONLY valid JSON.

JSON Schema:
{{
  "required_skills": ["must-have technical skills"],
  "preferred_skills": ["nice-to-have skills"],
  "experience_years": {{
    "minimum": number,
    "preferred": number
  }},
  "education_requirements": ["degree requirements"],
  "key_responsibilities": ["main job responsibilities"],
  "technologies": ["specific technologies mentioned"],
  "industry_keywords": ["industry-specific terms"],
  "soft_skills": ["required soft skills"],
  "certifications": ["required/preferred certifications"]
}}

Job Description:
{job_description[:2000]}

Return valid JSON only."""

        try:
            response = self.client.chat.completions.create(
                model="gpt-4o-mini",
                messages=[{"role": "user", "content": prompt}],
                temperature=0.1,
                max_tokens=2000
            )
            
            content = response.choices[0].message.content.strip()
            
            if '```json' in content:
                content = content.split('```json')[1].split('```')[0]
            elif '```' in content:
                content = content.split('```')[1]
            
            return json.loads(content)
            
        except Exception as e:
            logger.error(f"Job requirements extraction failed: {e}")
            return self._fallback_job_requirements(job_description)
    
    def _get_all_skills_from_parsed_resume(self, parsed_resume: ParsedResume) -> List[str]:
        """Get all skills from parsed resume"""
        
        all_skills = []
        all_skills.extend(parsed_resume.technical_skills)
        all_skills.extend(parsed_resume.programming_languages)
        all_skills.extend(parsed_resume.frameworks)
        all_skills.extend(parsed_resume.databases)
        all_skills.extend(parsed_resume.cloud_platforms)
        all_skills.extend(parsed_resume.tools)
        all_skills.extend(parsed_resume.methodologies)
        all_skills.extend(parsed_resume.soft_skills)
        
        return list(set(all_skills))  # Remove duplicates
    
    def _perform_detailed_matching(self, candidate_skills: List[str], 
                                 job_requirements: Dict[str, Any],
                                 resume_text: str, job_description: str) -> Dict[str, Any]:
        """Perform detailed matching analysis using AI"""
        
        prompt = f"""Perform comprehensive ATS matching analysis. Return ONLY valid JSON.

CANDIDATE SKILLS: {', '.join(candidate_skills[:30])}
JOB REQUIREMENTS: {json.dumps(job_requirements, indent=2)}

Analyze the match and return:
{{
  "matched_skills": ["skills that match job requirements"],
  "missing_critical_skills": ["critical skills candidate lacks"],
  "skill_match_percentage": number,
  "experience_match": {{
    "candidate_level": "entry/mid/senior/lead",
    "job_level": "entry/mid/senior/lead",
    "match_score": number
  }},
  "strengths": ["candidate's key strengths for this role"],
  "weaknesses": ["areas where candidate falls short"],
  "match_reasons": ["specific reasons why candidate matches"],
  "detailed_breakdown": {{
    "technical_skills_score": number,
    "experience_score": number,
    "education_score": number,
    "keyword_density_score": number,
    "overall_relevance_score": number
  }}
}}

Resume excerpt: {resume_text[:1000]}
Job excerpt: {job_description[:1000]}

Return valid JSON only."""

        try:
            response = self.client.chat.completions.create(
                model="gpt-4o-mini",
                messages=[{"role": "user", "content": prompt}],
                temperature=0.1,
                max_tokens=2500
            )
            
            content = response.choices[0].message.content.strip()
            
            if '```json' in content:
                content = content.split('```json')[1].split('```')[0]
            elif '```' in content:
                content = content.split('```')[1]
            
            return json.loads(content)
            
        except Exception as e:
            logger.error(f"Detailed matching analysis failed: {e}")
            return self._fallback_matching_analysis(candidate_skills, job_requirements)
    
    def _calculate_ats_score(self, matching_analysis: Dict[str, Any], 
                           candidate_experience: int, 
                           job_requirements: Dict[str, Any]) -> int:
        """Calculate final ATS score based on multiple factors"""
        
        try:
            # Get individual scores from detailed breakdown
            breakdown = matching_analysis.get('detailed_breakdown', {})
            
            technical_score = breakdown.get('technical_skills_score', 0)
            experience_score = breakdown.get('experience_score', 0)
            education_score = breakdown.get('education_score', 0)
            keyword_score = breakdown.get('keyword_density_score', 0)
            relevance_score = breakdown.get('overall_relevance_score', 0)
            
            # Weighted calculation
            weights = {
                'technical_skills': 0.35,
                'experience': 0.25,
                'keyword_density': 0.20,
                'overall_relevance': 0.15,
                'education': 0.05
            }
            
            final_score = (
                technical_score * weights['technical_skills'] +
                experience_score * weights['experience'] +
                keyword_score * weights['keyword_density'] +
                relevance_score * weights['overall_relevance'] +
                education_score * weights['education']
            )
            
            # Ensure score is within bounds
            return max(0, min(100, int(final_score)))
            
        except Exception as e:
            logger.error(f"ATS score calculation failed: {e}")
            # Fallback calculation
            skill_match_pct = matching_analysis.get('skill_match_percentage', 0)
            return max(0, min(100, int(skill_match_pct)))
    
    def _generate_recommendations(self, matching_analysis: Dict[str, Any], 
                                ats_score: int, 
                                job_requirements: Dict[str, Any]) -> Dict[str, Any]:
        """Generate recommendations and insights"""
        
        missing_skills = matching_analysis.get('missing_critical_skills', [])
        matched_skills = matching_analysis.get('matched_skills', [])
        
        # Generate improvement suggestions
        improvements = []
        
        if missing_skills:
            improvements.append(f"Add these critical skills: {', '.join(missing_skills[:5])}")
        
        if ats_score < 70:
            improvements.append("Include more relevant keywords from the job description")
            improvements.append("Quantify your achievements with specific metrics")
            improvements.append("Tailor your resume more closely to this specific role")
        
        if len(matched_skills) < 5:
            improvements.append("Highlight more technical skills that match the job requirements")
        
        # Generate overall recommendation
        if ats_score >= 85:
            recommendation = "Excellent match! Apply immediately. Your profile strongly aligns with the job requirements."
            eligibility_status = "highly_recommended"
        elif ats_score >= 70:
            recommendation = "Good match. Consider applying after addressing minor gaps in your profile."
            eligibility_status = "recommended"
        elif ats_score >= 60:
            recommendation = "Possible match. Address key missing skills before applying."
            eligibility_status = "conditional"
        else:
            recommendation = "Not a strong match. Focus on building required skills first."
            eligibility_status = "not_recommended"
        
        return {
            'improvements': improvements[:5],  # Limit to top 5
            'recommendation': recommendation,
            'eligibility_status': eligibility_status
        }
    
    def _extract_skills_from_text(self, text: str) -> List[str]:
        """Fallback skill extraction from text"""
        
        # Common tech skills for pattern matching
        tech_skills = [
            'Python', 'Java', 'JavaScript', 'TypeScript', 'React', 'Angular', 'Vue',
            'Node.js', 'Django', 'Flask', 'Spring', 'MySQL', 'PostgreSQL', 'MongoDB',
            'AWS', 'Azure', 'GCP', 'Docker', 'Kubernetes', 'Git', 'Linux', 'Agile',
            'Scrum', 'CI/CD', 'DevOps', 'Machine Learning', 'AI', 'Data Science'
        ]
        
        found_skills = []
        text_upper = text.upper()
        
        for skill in tech_skills:
            if re.search(r'\b' + re.escape(skill.upper()) + r'\b', text_upper):
                found_skills.append(skill)
        
        return found_skills
    
    def _extract_experience_years(self, text: str) -> int:
        """Extract years of experience from text"""
        
        exp_patterns = [
            r'(\d+)\+?\s*years?\s*(?:of\s*)?experience',
            r'experience[:\s]*(\d+)\+?\s*years?'
        ]
        
        for pattern in exp_patterns:
            matches = re.findall(pattern, text, re.IGNORECASE)
            if matches:
                return min(int(matches[0]), 50)
        
        return 0
    
    def _fallback_job_requirements(self, job_description: str) -> Dict[str, Any]:
        """Fallback job requirements extraction"""
        
        return {
            "required_skills": [],
            "preferred_skills": [],
            "experience_years": {"minimum": 0, "preferred": 3},
            "education_requirements": [],
            "key_responsibilities": [],
            "technologies": [],
            "industry_keywords": [],
            "soft_skills": [],
            "certifications": []
        }
    
    def _fallback_matching_analysis(self, candidate_skills: List[str], 
                                  job_requirements: Dict[str, Any]) -> Dict[str, Any]:
        """Fallback matching analysis"""
        
        required_skills = job_requirements.get('required_skills', [])
        matched_skills = [skill for skill in candidate_skills if skill in required_skills]
        missing_skills = [skill for skill in required_skills if skill not in candidate_skills]
        
        skill_match_pct = (len(matched_skills) / max(len(required_skills), 1)) * 100
        
        return {
            "matched_skills": matched_skills,
            "missing_critical_skills": missing_skills,
            "skill_match_percentage": skill_match_pct,
            "experience_match": {
                "candidate_level": "mid",
                "job_level": "mid",
                "match_score": 70
            },
            "strengths": ["General technical background"],
            "weaknesses": ["May need to develop specific job-related skills"],
            "match_reasons": ["Basic skill alignment"],
            "detailed_breakdown": {
                "technical_skills_score": skill_match_pct,
                "experience_score": 70,
                "education_score": 70,
                "keyword_density_score": 60,
                "overall_relevance_score": 65
            }
        }
    
    def _get_fallback_analysis(self) -> ATSAnalysis:
        """Fallback analysis when everything fails"""
        
        return ATSAnalysis(
            ats_score=50,
            match_reasons=["Basic profile analysis completed"],
            improvement_suggestions=["Upload a detailed resume for better analysis"],
            missing_critical_skills=["Unable to determine specific requirements"],
            matched_skills=["General background"],
            strengths=["Professional experience"],
            weaknesses=["Need more detailed information"],
            detailed_breakdown={
                "technical_skills_score": 50,
                "experience_score": 50,
                "education_score": 50,
                "keyword_density_score": 50,
                "overall_relevance_score": 50
            },
            recommendation="Please provide more detailed resume information for accurate analysis",
            eligibility_status="insufficient_data"
        )