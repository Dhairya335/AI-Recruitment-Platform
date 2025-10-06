'use client'

import { useState } from 'react'
import { JobPosting, CandidateMatch } from '@/types'
import { JobCreationForm } from '@/components/JobCreationForm'
import { CandidateList } from '@/components/CandidateList'
import { apiClient } from '@/lib/api'
import { Plus, Users, Briefcase } from 'lucide-react'

export default function RecruiterDashboard() {
  const [activeTab, setActiveTab] = useState<'overview' | 'jobs' | 'candidates'>('overview')
  const [showJobForm, setShowJobForm] = useState(false)
  const [jobs, setJobs] = useState<JobPosting[]>([])
  const [selectedJob, setSelectedJob] = useState<JobPosting | null>(null)
  const [candidates, setCandidates] = useState<CandidateMatch[]>([])
  const [candidateCategory, setCandidateCategory] = useState<'all' | 'automated' | 'exception' | 'priority'>('all')
  const [isLoading, setIsLoading] = useState(false)

  const handleJobCreate = async (jobData: Omit<JobPosting, 'id' | 'recruiterId' | 'status'>) => {
    try {
      setIsLoading(true)
      const result = await apiClient.createJob(jobData, 'recruiter_1')
      
      const newJob: JobPosting = {
        id: result.jobId,
        recruiterId: 'recruiter_1',
        status: 'active',
        ...jobData
      }
      
      setJobs(prev => [...prev, newJob])
      setShowJobForm(false)
    } catch (error) {
      console.error('Failed to create job:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleJobSelect = async (job: JobPosting) => {
    setSelectedJob(job)
    setActiveTab('candidates')
    await loadCandidatesForJob(job.id)
  }

  const loadCandidatesForJob = async (jobId: string) => {
    try {
      setIsLoading(true)
      const result = await apiClient.getJobCandidates(jobId, candidateCategory)
      setCandidates(result.candidates || [])
    } catch (error) {
      console.error('Failed to load candidates:', error)
      setCandidates([])
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <h1 className="text-3xl font-bold text-gray-900">Recruiter Dashboard</h1>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="mb-8">
          <nav className="flex space-x-8">
            {[
              { id: 'overview', label: 'Overview' },
              { id: 'jobs', label: 'Jobs' },
              { id: 'candidates', label: 'Candidates' }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`py-2 px-1 border-b-2 font-medium text-sm ${
                  activeTab === tab.id
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </nav>
        </div>

        {activeTab === 'overview' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center">
                <Briefcase className="w-8 h-8 text-blue-600 mr-4" />
                <div>
                  <p className="text-sm text-gray-600">Active Jobs</p>
                  <p className="text-2xl font-semibold">{jobs.length}</p>
                </div>
              </div>
            </div>
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center">
                <Users className="w-8 h-8 text-green-600 mr-4" />
                <div>
                  <p className="text-sm text-gray-600">Candidates</p>
                  <p className="text-2xl font-semibold">{candidates.length}</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'jobs' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-semibold">Job Postings</h2>
              <button
                onClick={() => setShowJobForm(true)}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center"
              >
                <Plus className="w-4 h-4 mr-2" />
                Create Job
              </button>
            </div>

            {showJobForm && (
              <div className="bg-white rounded-lg shadow-lg p-6">
                <JobCreationForm
                  onSubmit={handleJobCreate}
                  onCancel={() => setShowJobForm(false)}
                  isLoading={isLoading}
                />
              </div>
            )}

            <div className="grid gap-6">
              {jobs.map((job) => (
                <div key={job.id} className="bg-white rounded-lg shadow p-6">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="text-xl font-semibold">{job.title}</h3>
                      <p className="text-gray-600">{job.location}</p>
                    </div>
                    <button
                      onClick={() => handleJobSelect(job)}
                      className="text-blue-600 hover:text-blue-800"
                    >
                      View Candidates →
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'candidates' && (
          <div className="space-y-6">
            <h2 className="text-2xl font-semibold">
              Candidates {selectedJob && `for ${selectedJob.title}`}
            </h2>
            
            <div className="flex space-x-2">
              {(['all', 'automated', 'exception', 'priority'] as const).map((category) => (
                <button
                  key={category}
                  onClick={() => setCandidateCategory(category)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium ${
                    candidateCategory === category
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {category.charAt(0).toUpperCase() + category.slice(1)}
                </button>
              ))}
            </div>

            <CandidateList
              candidates={candidates}
              isLoading={isLoading}
              category={candidateCategory}
            />
          </div>
        )}
      </div>
    </div>
  )
}