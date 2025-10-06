'use client'

import { useState, useEffect, useCallback } from 'react'
import { apiClient } from '@/lib/api'
import { Upload, FileText, TrendingUp, Target } from 'lucide-react'
import { ATSResultsDisplay } from '@/components/ATSResultsDisplay'

// Types
interface Profession {
  id: string
  name: string
}

interface ATSResult {
  overall_score: number
  skill_match_score: number
  keyword_density_score: number
  format_score: number
  experience_relevance_score: number
  education_score: number
  matched_skills: string[]
  missing_skills: string[]
  recommendations: string[]
  strengths: string[]
  weaknesses: string[]
  detailed_breakdown: Record<string, number>
}

type TabType = 'overview' | 'profile' | 'jobs' | 'mock'

const FALLBACK_PROFESSIONS: Profession[] = [
  { id: 'software_engineer', name: 'Software Engineer' },
  { id: 'devops_engineer', name: 'DevOps Engineer' },
  { id: 'data_scientist', name: 'Data Scientist' },
  { id: 'cybersecurity_analyst', name: 'Cybersecurity Analyst' },
  { id: 'data_engineer', name: 'Data Engineer' },
  { id: 'product_manager', name: 'Product Manager' }
]

const TABS = [
  { id: 'overview' as const, label: 'Overview' },
  { id: 'profile' as const, label: 'Profile & Resume' },
  { id: 'jobs' as const, label: 'Job Matches' },
  { id: 'mock' as const, label: 'Mock Interviews' }
]

// Component definitions moved outside parent component
const StatCard = ({ icon: Icon, title, value, color }: {
  icon: typeof FileText
  title: string
  value: string | number
  color: string
}) => (
  <div className="bg-white rounded-lg shadow p-6">
    <div className="flex items-center">
      <Icon className={`w-8 h-8 ${color} mr-4`} />
      <div>
        <p className="text-sm text-gray-600">{title}</p>
        <p className="text-2xl font-semibold">{value}</p>
      </div>
    </div>
  </div>
)

const QuickActionCard = ({ 
  icon: Icon, 
  title, 
  onClick, 
  hoverColor 
}: {
  icon: typeof Upload
  title: string
  onClick: () => void
  hoverColor: string
}) => (
  <button
    onClick={onClick}
    className={`p-4 border-2 border-dashed border-gray-300 rounded-lg ${hoverColor} transition-colors`}
    type="button"
    aria-label={`Navigate to ${title}`}
  >
    <Icon className="w-8 h-8 text-gray-400 mx-auto mb-2" />
    <p className="text-sm text-gray-600">{title}</p>
  </button>
)

const OverviewTab = ({ atsResults, mockScores, jobRecommendations, setActiveTab }: {
  atsResults: ATSResult | null
  mockScores: number[]
  jobRecommendations: unknown[]
  setActiveTab: (tab: TabType) => void
}) => (
  <div className="space-y-6">
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      <StatCard
        icon={FileText}
        title="ATS Score"
        value={atsResults ? `${atsResults.overall_score.toFixed(1)}%` : 'N/A'}
        color="text-blue-600"
      />
      <StatCard
        icon={TrendingUp}
        title="Mock Interviews"
        value={mockScores.length}
        color="text-green-600"
      />
      <StatCard
        icon={Target}
        title="Job Matches"
        value={jobRecommendations.length}
        color="text-purple-600"
      />
    </div>

    <div className="bg-white rounded-lg shadow p-6">
      <h2 className="text-lg font-semibold mb-4">Quick Actions</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <QuickActionCard
          icon={Upload}
          title="Upload Resume"
          onClick={() => setActiveTab('profile')}
          hoverColor="hover:border-blue-500"
        />
        <QuickActionCard
          icon={TrendingUp}
          title="Take Mock Interview"
          onClick={() => setActiveTab('mock')}
          hoverColor="hover:border-green-500"
        />
      </div>
    </div>
  </div>
)

const ProfileTab = ({ 
  selectedProfession,
  setSelectedProfession,
  professions,
  handleFileUpload,
  resumeText,
  handleTextChange,
  handleResumeSubmit,
  isSubmitDisabled,
  isUploading,
  atsResults
}: {
  selectedProfession: string
  setSelectedProfession: (profession: string) => void
  professions: Profession[]
  handleFileUpload: (event: React.ChangeEvent<HTMLInputElement>) => void
  resumeText: string
  handleTextChange: (value: string) => void
  handleResumeSubmit: () => void
  isSubmitDisabled: boolean
  isUploading: boolean
  atsResults: ATSResult | null
}) => (
  <div className="space-y-6">
    <div className="bg-white rounded-lg shadow p-6">
      <h2 className="text-lg font-semibold mb-4">Resume Upload & ATS Analysis</h2>
      
      <div className="space-y-4">
        <div>
          <label htmlFor="profession-select" className="block text-sm font-medium text-gray-700 mb-2">
            Select Your Profession
          </label>
          <select
            id="profession-select"
            value={selectedProfession}
            onChange={(e) => setSelectedProfession(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            required
            aria-label="Select your profession"
          >
            <option value="">Choose your profession...</option>
            {professions.map((prof) => (
              <option key={prof.id} value={prof.id}>
                {prof.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="resume-upload" className="block text-sm font-medium text-gray-700 mb-2">
            Upload Resume (PDF or Text File)
          </label>
          <input
            id="resume-upload"
            type="file"
            accept=".pdf,.txt"
            onChange={handleFileUpload}
            className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
            aria-label="Upload resume file"
          />
        </div>

        <div>
          <label htmlFor="resume-text" className="block text-sm font-medium text-gray-700 mb-2">
            Or Paste Resume Text
          </label>
          <textarea
            id="resume-text"
            value={resumeText}
            onChange={(e) => handleTextChange(e.target.value)}
            rows={10}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            placeholder="Paste your resume text here..."
            aria-label="Paste resume text"
          />
        </div>

        <button
          onClick={handleResumeSubmit}
          disabled={isSubmitDisabled}
          type="button"
          className={`w-full py-3 px-6 rounded-lg transition-colors font-medium ${
            isSubmitDisabled
              ? 'bg-gray-400 cursor-not-allowed text-white'
              : 'bg-blue-600 hover:bg-blue-700 text-white focus:ring-2 focus:ring-blue-500 focus:ring-offset-2'
          }`}
          aria-label="Analyze resume with ATS"
        >
          {isUploading ? 'Processing...' : 'Analyze Resume with ATS'}
        </button>

        {atsResults && (
          <div className="mt-6">
            <ATSResultsDisplay result={atsResults} />
          </div>
        )}
      </div>
    </div>
  </div>
)

const JobsTab = () => (
  <div className="bg-white rounded-lg shadow p-6">
    <h2 className="text-lg font-semibold mb-4">Job Recommendations</h2>
    <p className="text-gray-600">Upload your resume first to get personalized job recommendations.</p>
  </div>
)

const MockTab = () => (
  <div className="bg-white rounded-lg shadow p-6">
    <h2 className="text-lg font-semibold mb-4">Mock Interviews</h2>
    <p className="text-gray-600">Practice interviews to improve your chances. Coming soon!</p>
  </div>
)

export default function CandidateDashboard() {
  const [activeTab, setActiveTab] = useState<TabType>('overview')
  const [resumeFile, setResumeFile] = useState<File | null>(null)
  const [resumeText, setResumeText] = useState('')
  const [selectedProfession, setSelectedProfession] = useState('')
  const [professions, setProfessions] = useState<Profession[]>([])
  const [atsResults, setAtsResults] = useState<ATSResult | null>(null)
  const [isUploading, setIsUploading] = useState(false)
  const [mockScores] = useState<number[]>([])
  const [jobRecommendations] = useState<unknown[]>([])

  const loadProfessions = useCallback(async () => {
    try {
      const result = await apiClient.getProfessions() as { professions?: Profession[] }
      
      if (result?.professions) {
        setProfessions(result.professions)
        return
      }
      
      throw new Error('Invalid API response format')
    } catch (error) {
      console.error('Failed to load professions:', error)
      setProfessions(FALLBACK_PROFESSIONS)
    }
  }, [])

  useEffect(() => {
    loadProfessions()
  }, [loadProfessions])

  const handleFileUpload = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    setResumeFile(file)
    setResumeText('')

    if (file.type === 'text/plain') {
      const reader = new FileReader()
      reader.onload = (e) => {
        const text = e.target?.result as string
        setResumeText(text)
      }
      reader.readAsText(file)
    }
  }, [])

  const handleTextChange = useCallback((value: string) => {
    setResumeText(value)
    if (value.trim()) {
      setResumeFile(null)
    }
  }, [])

  const handleResumeSubmit = useCallback(async () => {
    if ((!resumeFile && !resumeText.trim()) || !selectedProfession) return

    setIsUploading(true)
    try {
      const result = resumeFile 
        ? await apiClient.analyzeResumeFile(resumeFile, selectedProfession)
        : await apiClient.analyzeResumeText(resumeText, selectedProfession)
      
      // Transform the result to match our interface
      const transformedResult: ATSResult = {
        overall_score: result.overall_score || 0,
        skill_match_score: result.skill_match_score || 0,
        keyword_density_score: result.keyword_density_score || 0,
        format_score: result.format_score || 0,
        experience_relevance_score: result.experience_relevance_score || 0,
        education_score: result.education_score || 0,
        matched_skills: result.matched_skills || [],
        missing_skills: result.missing_critical_skills || result.missing_skills || [],
        recommendations: result.recommendations || [],
        strengths: result.strengths || [],
        weaknesses: result.weaknesses || [],
        detailed_breakdown: {
          'Technical Skills': result.skill_match_score || 0,
          'Keyword Optimization': result.keyword_density_score || 0,
          'Format Quality': result.format_score || 0,
          'Experience Relevance': result.experience_relevance_score || 0,
          'Education': result.education_score || 0
        }
      }
      
      setAtsResults(transformedResult)
    } catch (error) {
      console.error('Failed to process resume:', error)
    } finally {
      setIsUploading(false)
    }
  }, [resumeFile, resumeText, selectedProfession])

  const isSubmitDisabled = (!resumeFile && !resumeText.trim()) || !selectedProfession || isUploading

  const renderTabContent = () => {
    switch (activeTab) {
      case 'overview':
        return <OverviewTab atsResults={atsResults} mockScores={mockScores} jobRecommendations={jobRecommendations} setActiveTab={setActiveTab} />
      case 'profile':
        return <ProfileTab 
          selectedProfession={selectedProfession}
          setSelectedProfession={setSelectedProfession}
          professions={professions}
          handleFileUpload={handleFileUpload}
          resumeText={resumeText}
          handleTextChange={handleTextChange}
          handleResumeSubmit={handleResumeSubmit}
          isSubmitDisabled={isSubmitDisabled}
          isUploading={isUploading}
          atsResults={atsResults}
        />
      case 'jobs':
        return <JobsTab />
      case 'mock':
        return <MockTab />
      default:
        return <OverviewTab atsResults={atsResults} mockScores={mockScores} jobRecommendations={jobRecommendations} setActiveTab={setActiveTab} />
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <h1 className="text-3xl font-bold text-gray-900">Candidate Dashboard</h1>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        <nav className="mb-8" role="tablist" aria-label="Dashboard navigation">
          <div className="flex space-x-8">
            {TABS.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                type="button"
                className={`py-2 px-1 border-b-2 font-medium text-sm transition-colors ${
                  activeTab === tab.id
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
                role="tab"
                aria-selected={activeTab === tab.id}
                aria-controls={`${tab.id}-panel`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </nav>

        <section
          id={`${activeTab}-panel`}
          role="tabpanel"
          aria-labelledby={`${activeTab}-tab`}
        >
          {renderTabContent()}
        </section>
      </main>
    </div>
  )
}