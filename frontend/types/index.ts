export type UserType = 'recruiter' | 'candidate'

export interface User {
  id: string
  email: string
  type: UserType
}

export interface RecruiterProfile {
  company: string
  position: string
  name: string
}

export interface CandidateProfile {
  id: string
  first_name: string
  last_name: string
  email?: string
  phone?: string
  country?: string
  city?: string
  experience_years: number
  skills: string[]
  education: EducationEntry[]
  work_history: WorkHistoryEntry[]
  resume_text?: string
  willing_to_relocate: boolean
  sponsorship_required: boolean
  portfolio_links?: string[]
  awards?: AwardEntry[]
  projects?: ProjectEntry[]
  certifications?: CertificationEntry[]
  languages?: LanguageEntry[]
  publications?: string[]
  volunteer_experience?: VolunteerEntry[]
}

export interface EducationEntry {
  degree?: string
  institution?: string
  year?: string
  field?: string
  gpa?: string
}

export interface WorkHistoryEntry {
  company?: string
  position?: string
  duration?: string
  description?: string
  technologies?: string[]
  achievements?: string[]
}

export interface ProjectEntry {
  name?: string
  description?: string
  technologies?: string[]
  impact?: string
}

export interface CertificationEntry {
  name?: string
  issuer?: string
  year?: string
  expiry?: string
}

export interface AwardEntry {
  title?: string
  year?: string
  description?: string
}

export interface LanguageEntry {
  language?: string
  proficiency?: string
}

export interface VolunteerEntry {
  organization?: string
  role?: string
  duration?: string
  description?: string
}

export interface JobMatch {
  job: any
  ats_score: number
  match_reasons: string[]
  improvement_suggestions: string[]
  is_eligible: boolean
}

export interface Education {
  institution: string
  degree: string
  field: string
  graduationYear: number
  isIvyLeague: boolean
}

export interface Experience {
  company: string
  position: string
  duration: number
  isMaang: boolean
  isNasdaq: boolean
}

export interface Skill {
  name: string
  proficiency: number
  yearsOfExperience: number
}

export interface JobPosting {
  id: string
  recruiterId: string
  title: string
  description: string
  requirements: JobRequirement[]
  location: string
  offersSponsorship: boolean
  maxCandidates: number
  atsThreshold: number
  aiInterviewThreshold: number
  status: 'active' | 'closed'
}

export interface JobRequirement {
  skill: string
  weight: number
  required: boolean
}

export interface CandidateMatch {
  candidate: CandidateProfile
  atsScore: number
  aiInterviewScore?: number
  matchType: 'automated' | 'exception' | 'priority'
  overallScore: number
}