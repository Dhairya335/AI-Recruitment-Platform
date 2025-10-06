'use client'

import { useState } from 'react'
import { BarChart3, Briefcase, User, Target, MessageCircle } from 'lucide-react'
import { useAuth } from '../lib/auth'
import { useCandidateProfile } from '../hooks/use-candidate-profile'
import { useJobMatches } from '../hooks/use-job-matches'
import { DashboardHeader } from './dashboard/dashboard-header'
import { DashboardTabs } from './dashboard/dashboard-tabs'
import { StatsCards } from './dashboard/stats-cards'
import { ProfileSummary } from './profile/profile-summary'
import { ProfileDetails } from './profile/profile-details'
import { ResumeUpload } from './resume/resume-upload'
import ATSChecker from './ATSChecker'

export default function ModernCandidateDashboard() {
  const { logout, forceLogout, supabaseUser } = useAuth()
  const [activeTab, setActiveTab] = useState('dashboard')
  const { profile, loading: profileLoading, uploadResume } = useCandidateProfile()
  const { jobMatches, loading: matchesLoading } = useJobMatches()

  const tabs = [
    { id: 'dashboard', label: 'Dashboard', icon: BarChart3 },
    { id: 'jobs', label: 'Job Matches', icon: Briefcase },
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'ats', label: 'ATS Check', icon: Target },
    { id: 'interview', label: 'Mock Interview', icon: MessageCircle },
  ]

  const handleResumeUpload = async (file: File, preferences: { willingToRelocate: boolean; sponsorshipRequired: boolean }) => {
    await uploadResume(file, preferences)
    alert('✅ Resume uploaded and analyzed successfully!')
    setTimeout(() => {
      setActiveTab('profile')
    }, 1500)
  }

  if (profileLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      <DashboardHeader 
        userName={profile?.first_name || 'Candidate'} 
        userEmail={supabaseUser?.email}
        onLogout={logout}
        onForceLogout={forceLogout}
      />

      <div className="max-w-7xl mx-auto px-6 py-8">
        <DashboardTabs 
          tabs={tabs} 
          activeTab={activeTab} 
          onTabChange={setActiveTab} 
        />

        {activeTab === 'dashboard' && (
          <div className="space-y-8 animate-in slide-in-from-bottom-4 duration-500">
            <StatsCards profile={profile} jobMatchesCount={jobMatches.length} />
            <ResumeUpload 
              hasResume={!!profile?.resume_text} 
              onUpload={handleResumeUpload} 
            />
            {profile && <ProfileSummary profile={profile} />}
          </div>
        )}

        {activeTab === 'profile' && (
          <div className="animate-in slide-in-from-bottom-4 duration-500">
            {profile ? (
              <ProfileDetails profile={profile} />
            ) : (
              <div className="bg-white/70 backdrop-blur-sm rounded-3xl p-8 border border-white/20 shadow-xl">
                <div className="text-center py-12">
                  <User className="mx-auto mb-4 text-gray-400" size={64} />
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">No Profile Data</h3>
                  <p className="text-gray-500 mb-6">Upload your resume to see your detailed profile information</p>
                  <button
                    onClick={() => setActiveTab('dashboard')}
                    className="px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl font-semibold hover:from-blue-700 hover:to-indigo-700 transition-all duration-200"
                  >
                    Upload Resume
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'ats' && (
          <div className="animate-in slide-in-from-bottom-4 duration-500">
            <div className="bg-white/70 backdrop-blur-sm rounded-3xl p-8 border border-white/20 shadow-xl">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">ATS Score Checker</h2>
              
              {!profile?.resume_text ? (
                <div className="text-center py-12">
                  <Target className="mx-auto mb-4 text-gray-400" size={64} />
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">Upload Resume First</h3>
                  <p className="text-gray-500 mb-6">Upload your resume to check ATS compatibility against job descriptions</p>
                  <button
                    onClick={() => setActiveTab('dashboard')}
                    className="px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl font-semibold hover:from-blue-700 hover:to-indigo-700 transition-all duration-200"
                  >
                    Upload Resume
                  </button>
                </div>
              ) : (
                <ATSChecker profile={profile} />
              )}
            </div>
          </div>
        )}

        {activeTab === 'interview' && (
          <div className="animate-in slide-in-from-bottom-4 duration-500">
            <div className="bg-white/70 backdrop-blur-sm rounded-3xl p-8 border border-white/20 shadow-xl">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Mock Interview</h2>
              <div className="text-center py-12">
                <MessageCircle className="mx-auto mb-4 text-gray-400" size={64} />
                <p className="text-gray-500">Coming soon - Practice with AI interviews</p>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'jobs' && (
          <div className="animate-in slide-in-from-bottom-4 duration-500">
            <div className="bg-white/70 backdrop-blur-sm rounded-3xl p-8 border border-white/20 shadow-xl">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Job Matches</h2>
              {matchesLoading ? (
                <div className="text-center py-12">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
                  <p className="text-gray-600">Finding your perfect matches...</p>
                </div>
              ) : jobMatches.length === 0 ? (
                <div className="text-center py-12">
                  <Briefcase className="mx-auto mb-4 text-gray-400" size={64} />
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">No matches yet</h3>
                  <p className="text-gray-500 mb-6">{!profile?.resume_text ? 'Upload your resume to see AI-powered job matches' : 'No active jobs match your profile yet'}</p>
                  {!profile?.resume_text && (
                    <button
                      onClick={() => setActiveTab('dashboard')}
                      className="px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl font-semibold hover:from-blue-700 hover:to-indigo-700 transition-all duration-200"
                    >
                      Upload Resume
                    </button>
                  )}
                </div>
              ) : (
                <div className="space-y-6">
                  {jobMatches.map((match, index) => (
                    <div key={index} className="bg-gradient-to-r from-white to-blue-50 rounded-2xl p-6 border border-blue-100 shadow-lg hover:shadow-xl transition-all duration-300">
                      <div className="flex justify-between items-start mb-4">
                        <div className="flex-1">
                          <h3 className="text-xl font-bold text-gray-900 mb-2">{match.job.job_title}</h3>
                          <p className="text-blue-600 font-semibold mb-1">{match.job.company_name}</p>
                          <p className="text-gray-600 text-sm mb-3">{match.job.location || 'Remote'}</p>
                        </div>
                        <div className="text-right">
                          <div className={`inline-flex items-center px-4 py-2 rounded-full text-sm font-bold ${
                            match.ats_score >= 80 ? 'bg-green-100 text-green-800' :
                            match.ats_score >= 60 ? 'bg-yellow-100 text-yellow-800' :
                            'bg-red-100 text-red-800'
                          }`}>
                            {match.ats_score}% Match
                          </div>
                          <p className={`text-xs mt-1 font-medium ${
                            match.is_eligible ? 'text-green-600' : 'text-red-600'
                          }`}>
                            {match.is_eligible ? '✓ Eligible' : '✗ Below Threshold'}
                          </p>
                        </div>
                      </div>
                      
                      <div className="grid md:grid-cols-2 gap-6">
                        <div>
                          <h4 className="font-semibold text-gray-800 mb-2">Why you're a good fit:</h4>
                          <ul className="space-y-1">
                            {match.match_reasons.slice(0, 3).map((reason, idx) => (
                              <li key={idx} className="text-sm text-gray-700 flex items-start">
                                <span className="text-green-500 mr-2">•</span>
                                {reason}
                              </li>
                            ))}
                          </ul>
                        </div>
                        
                        <div>
                          <h4 className="font-semibold text-gray-800 mb-2">Your matching skills:</h4>
                          <div className="flex flex-wrap gap-2">
                            {match.matched_skills.slice(0, 6).map((skill, idx) => (
                              <span key={idx} className="px-2 py-1 bg-green-100 text-green-800 rounded-md text-xs font-medium">
                                {skill}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>
                      
                      {match.missing_skills && match.missing_skills.length > 0 && (
                        <div className="mt-4 p-3 bg-yellow-50 rounded-lg border border-yellow-200">
                          <h4 className="font-semibold text-yellow-800 mb-2">Skills to improve:</h4>
                          <div className="flex flex-wrap gap-2">
                            {match.missing_skills.slice(0, 4).map((skill, idx) => (
                              <span key={idx} className="px-2 py-1 bg-yellow-100 text-yellow-800 rounded-md text-xs">
                                {skill}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                      
                      <div className="mt-4 flex justify-between items-center">
                        <div className="flex items-center space-x-4 text-sm text-gray-500">
                          {match.job.remote_ok && <span className="flex items-center"><span className="w-2 h-2 bg-green-500 rounded-full mr-1"></span>Remote OK</span>}
                          {match.job.sponsorship_offered && <span className="flex items-center"><span className="w-2 h-2 bg-blue-500 rounded-full mr-1"></span>Sponsorship</span>}
                          <span>Posted: {new Date(match.job.created_at).toLocaleDateString()}</span>
                        </div>
                        <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium">
                          View Details
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}