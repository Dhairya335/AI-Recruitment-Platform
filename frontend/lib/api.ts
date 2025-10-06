import { supabase } from './auth';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

class APIClient {
  private async getHeaders(includeAuth: boolean = true): Promise<HeadersInit> {
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
    };

    if (includeAuth) {
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.access_token) {
        headers['Authorization'] = `Bearer ${session.access_token}`;
      }
    }

    return headers;
  }

  private async request<T>(endpoint: string, options: RequestInit = {}, includeAuth: boolean = true): Promise<T> {
    const url = `${API_BASE_URL}${endpoint}`;
    
    const config: RequestInit = {
      headers: {
        ...(await this.getHeaders(includeAuth)),
        ...options.headers,
      },
      ...options,
    };

    try {
      const response = await fetch(url, config);
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ detail: 'Unknown error' }));
        throw new Error(errorData.detail || `HTTP error! status: ${response.status}`);
      }
      
      return await response.json();
    } catch (error) {
      if (error instanceof TypeError && error.message.includes('fetch')) {
        throw new Error('Network error: Unable to connect to backend server. Please ensure the backend is running on http://localhost:8000');
      }
      throw error;
    }
  }

  private async postFormData(endpoint: string, formData: FormData, includeAuth: boolean = true) {
    const headers: HeadersInit = {};
    if (includeAuth) {
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.access_token) {
        headers['Authorization'] = `Bearer ${session.access_token}`;
      }
    }

    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      method: 'POST',
      headers,
      body: formData,
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ detail: 'Unknown error' }));
      throw new Error(errorData.detail || `HTTP error! status: ${response.status}`);
    }

    return response.json();
  }

  // Auth endpoints
  async register(email: string, password: string, userType: 'recruiter' | 'candidate') {
    return this.request('/api/v1/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        email,
        password,
        user_type: userType
      })
    }, false);
  }

  async login(email: string, password: string) {
    const formData = new FormData();
    formData.append('email', email);
    formData.append('password', password);
    
    return this.postFormData('/api/v1/auth/login', formData, false);
  }

  async getCurrentUser() {
    return this.request('/api/v1/auth/me');
  }

  // Job endpoints
  async createJob(jobData: any) {
    return this.request('/api/v1/jobs/', {
      method: 'POST',
      body: JSON.stringify(jobData),
    });
  }

  async getJobs() {
    return this.request('/api/v1/jobs/');
  }

  async getJob(jobId: string) {
    return this.request(`/api/v1/jobs/${jobId}`);
  }

  // Candidate endpoints
  async createCandidateProfile(profileData: any) {
    return this.request('/api/v1/candidates/profile', {
      method: 'POST',
      body: JSON.stringify(profileData),
    });
  }

  async getCandidateProfile() {
    return this.request('/api/v1/candidates/profile');
  }

  async uploadResume(file: File) {
    const formData = new FormData();
    formData.append('file', file);
    
    return this.postFormData('/api/v1/candidates/resume/upload', formData);
  }

  async checkATSScore(resumeText: string, jobDescription: string) {
    return this.request('/api/v1/candidates/ats-check', {
      method: 'POST',
      body: JSON.stringify({
        resume_text: resumeText,
        job_description: jobDescription
      })
    });
  }

  async getJobMatches() {
    return this.request('/api/v1/candidates/matches');
  }

  async startMockInterview(jobRole: string) {
    const formData = new FormData();
    formData.append('job_role', jobRole);
    
    return this.postFormData('/api/v1/candidates/mock-interview', formData);
  }

  // Legacy methods for backward compatibility
  async createCandidate(candidateData: any) {
    return this.createCandidateProfile(candidateData);
  }

  async parseResumes(candidateIds: string[], jobId: string) {
    throw new Error('Method not implemented in new API structure');
  }

  async getJobCandidates(jobId: string, category: string = 'all') {
    throw new Error('Method not implemented in new API structure');
  }

  async getProfessions() {
    return { professions: [] };
  }

  async analyzeResumeFile(file: File, profession: string) {
    const formData = new FormData();
    formData.append('file', file);
    
    const uploadResult = await this.postFormData('/api/v1/candidates/resume/upload', formData);
    return uploadResult;
  }

  async analyzeResumeText(text: string, profession: string) {
    const blob = new Blob([text], { type: 'text/plain' });
    const file = new File([blob], 'resume.txt', { type: 'text/plain' });
    return this.analyzeResumeFile(file, profession);
  }

  // Health check
  async healthCheck() {
    return this.request('/api/v1/health', {}, false);
  }
}

export const apiClient = new APIClient();

// User types
export interface User {
  id: string;
  email: string;
  user_type: 'recruiter' | 'candidate';
  created_at: string;
}

export interface AuthResponse {
  access_token: string;
  token_type: string;
  user: User;
}

// Job types
export interface JobProfile {
  id: string;
  recruiter_id: string;
  company_name: string;
  job_title: string;
  location?: string;
  remote_ok: boolean;
  sponsorship_offered: boolean;
  relocation_offered: boolean;
  job_description: string;
  must_have_skills: string[];
  nice_to_have_skills: string[];
  experience_min_years: number;
  experience_max_years?: number;
  education_requirements: string[];
  scoring_weights: Record<string, number>;
  ats_threshold: number;
  ai_interview_threshold: number;
  max_ai_interviews: number;
  max_candidates_visible: number;
  status: 'draft' | 'active' | 'paused' | 'closed';
  created_at: string;
  updated_at: string;
}

export interface JobProfileCreate {
  company_name: string;
  job_title: string;
  location?: string;
  remote_ok?: boolean;
  sponsorship_offered?: boolean;
  relocation_offered?: boolean;
  job_description: string;
  must_have_skills?: string[];
  nice_to_have_skills?: string[];
  experience_min_years?: number;
  experience_max_years?: number;
  education_requirements?: string[];
  scoring_weights?: Record<string, number>;
  ats_threshold?: number;
  ai_interview_threshold?: number;
  max_ai_interviews?: number;
  max_candidates_visible?: number;
}

// Candidate types
export interface CandidateProfile {
  id: string;
  user_id: string;
  first_name: string;
  last_name: string;
  phone?: string;
  country?: string;
  city?: string;
  willing_to_relocate: boolean;
  sponsorship_required: boolean;
  experience_years: number;
  education: EducationItem[];
  skills: string[];
  work_history: WorkHistoryItem[];
  resume_text?: string;
  resume_url?: string;
  portfolio_links: string[];
  awards: AwardItem[];
  created_at: string;
  updated_at: string;
}

export interface CandidateProfileCreate {
  first_name: string;
  last_name: string;
  phone?: string;
  country?: string;
  city?: string;
  willing_to_relocate?: boolean;
  sponsorship_required?: boolean;
  experience_years?: number;
  education?: EducationItem[];
  skills?: string[];
  work_history?: WorkHistoryItem[];
  resume_text?: string;
  resume_url?: string;
  portfolio_links?: string[];
  awards?: AwardItem[];
}

export interface EducationItem {
  degree: string;
  institution: string;
  year: number;
  gpa?: number;
}

export interface WorkHistoryItem {
  company: string;
  role: string;
  start_date: string;
  end_date?: string;
  description: string;
}

export interface AwardItem {
  title: string;
  organization: string;
  year: number;
  description?: string;
}

// ATS types
export interface ATSCheckRequest {
  job_description: string;
  resume_text: string;
}

export interface ATSCheckResponse {
  ats_score: number;
  match_reasons: string[];
  improvement_suggestions: string[];
  missing_skills: string[];
  matched_skills: string[];
  strengths: string[];
  weaknesses: string[];
  detailed_breakdown: Record<string, any>;
}

// Job match types
export interface JobMatch {
  job: JobProfile;
  ats_score: number;
  match_reasons: string[];
  improvement_suggestions: string[];
  is_eligible: boolean;
}

export interface JobMatchesResponse {
  matches: JobMatch[];
}

// Mock interview types
export interface MockInterviewQuestion {
  question: string;
  expected_answer_guidelines: string;
}

export interface MockInterviewResponse {
  session_id: string;
  job_role: string;
  questions: MockInterviewQuestion[];
  instructions: string;
}

// Legacy types for backward compatibility
export interface Candidate {
  id: string;
  name: string;
  email: string;
  education: EducationItem[];
  experience: WorkHistoryItem[];
  skills: { name: string; level: string; yearsOfExperience: number }[];
  location: string;
  sponsorshipRequired: boolean;
  resumeText: string;
}

export interface Job {
  id: string;
  title: string;
  description: string;
  requirements: { skill: string; level: string; yearsRequired: number }[];
  location: string;
  offersSponsorship: boolean;
  maxCandidates: number;
  atsThreshold: number;
  aiInterviewThreshold: number;
}

export interface Profession {
  id: string;
  name: string;
}

// API Error type
export interface APIError {
  detail: string;
}