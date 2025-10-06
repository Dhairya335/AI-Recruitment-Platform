'use client'

import { Star, Briefcase, Zap, Clock } from 'lucide-react'
import { CandidateProfile } from '@/types'

interface StatsCardsProps {
  profile: CandidateProfile | null
  jobMatchesCount: number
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

export function StatsCards({ profile, jobMatchesCount }: StatsCardsProps) {
  const stats = [
    {
      label: 'Profile Score',
      value: profile ? calculateProfileScore(profile) : '0%',
      icon: Star,
      gradient: 'from-blue-500 to-blue-600',
      iconColor: 'text-blue-200'
    },
    {
      label: 'Job Matches',
      value: jobMatchesCount.toString(),
      icon: Briefcase,
      gradient: 'from-green-500 to-green-600',
      iconColor: 'text-green-200'
    },
    {
      label: 'Skills',
      value: (profile?.skills?.length || 0).toString(),
      icon: Zap,
      gradient: 'from-purple-500 to-purple-600',
      iconColor: 'text-purple-200'
    },
    {
      label: 'Experience',
      value: `${profile?.experience_years || 0}y`,
      icon: Clock,
      gradient: 'from-orange-500 to-orange-600',
      iconColor: 'text-orange-200'
    }
  ]

  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
      {stats.map((stat) => {
        const Icon = stat.icon
        return (
          <div key={stat.label} className={`bg-gradient-to-br ${stat.gradient} p-6 rounded-2xl text-white`}>
            <div className="flex items-center justify-between">
              <div>
                <p className={`${stat.iconColor} opacity-80`}>{stat.label}</p>
                <p className="text-3xl font-bold">{stat.value}</p>
              </div>
              <Icon className={stat.iconColor} size={32} />
            </div>
          </div>
        )
      })}
    </div>
  )
}