'use client'

import { User, Zap, Target } from 'lucide-react'
import { CandidateProfile } from '@/types'

interface ProfileSummaryProps {
  profile: CandidateProfile
}

function calculateProfileScore(profile: CandidateProfile): string {
  let score = 0
  const maxScore = 100
  
  if (profile.first_name && profile.last_name && profile.first_name !== 'User') score += 10
  if (profile.email) score += 5
  if (profile.phone) score += 5
  if (profile.country && profile.city) score += 5
  if (profile.resume_text) score += 25
  if (profile.skills && profile.skills.length > 0) {
    score += Math.min(20, Math.floor(profile.skills.length / 2))
  }
  if (profile.experience_years > 0 && profile.experience_years < 100) score += 15
  if (profile.education && profile.education.length > 0) score += 10
  if (profile.work_history && profile.work_history.length > 0) score += 5
  
  return `${Math.min(score, maxScore)}%`
}

export function ProfileSummary({ profile }: ProfileSummaryProps) {
  const summaryCards = [
    {
      icon: User,
      title: `${profile.first_name} ${profile.last_name}`,
      subtitle: profile.city && profile.country ? `${profile.city}, ${profile.country}` : 'Location not specified',
      gradient: 'from-blue-50 to-indigo-50',
      border: 'border-blue-100',
      iconBg: 'from-blue-500 to-indigo-500'
    },
    {
      icon: Zap,
      title: `${profile.skills?.length || 0} Skills`,
      subtitle: `${profile.experience_years} years experience`,
      gradient: 'from-green-50 to-emerald-50',
      border: 'border-green-100',
      iconBg: 'from-green-500 to-green-600'
    },
    {
      icon: Target,
      title: calculateProfileScore(profile),
      subtitle: 'Profile Completeness',
      gradient: 'from-purple-50 to-violet-50',
      border: 'border-purple-100',
      iconBg: 'from-purple-500 to-purple-600'
    }
  ]

  const quickStats = [
    { label: 'Education', value: profile.education?.length || 0 },
    { label: 'Work History', value: profile.work_history?.length || 0 },
    { label: 'Projects', value: profile.projects?.length || 0 },
    { label: 'Certifications', value: profile.certifications?.length || 0 }
  ]

  return (
    <div className="bg-white/70 backdrop-blur-sm rounded-3xl p-8 border border-white/20 shadow-xl">
      <h2 className="text-2xl font-bold text-gray-900 mb-8">Profile Summary</h2>
      
      <div className="grid md:grid-cols-3 gap-8">
        {summaryCards.map((card, index) => {
          const Icon = card.icon
          return (
            <div key={index} className={`text-center p-6 bg-gradient-to-br ${card.gradient} rounded-2xl border ${card.border}`}>
              <div className={`w-16 h-16 bg-gradient-to-r ${card.iconBg} rounded-2xl flex items-center justify-center mx-auto mb-4`}>
                <Icon className="text-white" size={24} />
              </div>
              <h3 className="font-semibold text-gray-900 text-lg mb-2">{card.title}</h3>
              <p className="text-gray-600 text-sm">{card.subtitle}</p>
            </div>
          )
        })}
      </div>
      
      <div className="mt-8 grid grid-cols-2 md:grid-cols-4 gap-4">
        {quickStats.map((stat) => (
          <div key={stat.label} className="text-center p-4 bg-white/50 rounded-xl border border-gray-100">
            <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
            <p className="text-sm text-gray-600">{stat.label}</p>
          </div>
        ))}
      </div>
    </div>
  )
}