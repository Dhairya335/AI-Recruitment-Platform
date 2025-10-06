'use client'

import { CandidateMatch } from '@/types'
import { User } from 'lucide-react'

interface CandidateListProps {
  candidates: CandidateMatch[]
  isLoading: boolean
  category: 'all' | 'automated' | 'exception' | 'priority'
}

export const CandidateList = ({ candidates, isLoading, category }: CandidateListProps) => {
  if (isLoading) {
    return (
      <div className="space-y-4">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="bg-white rounded-lg shadow p-6 animate-pulse">
            <div className="flex items-start space-x-4">
              <div className="w-12 h-12 bg-gray-200 rounded-full" />
              <div className="flex-1 space-y-2">
                <div className="h-4 bg-gray-200 rounded w-1/4" />
                <div className="h-3 bg-gray-200 rounded w-1/3" />
              </div>
            </div>
          </div>
        ))}
      </div>
    )
  }

  if (candidates.length === 0) {
    return (
      <div className="text-center py-12 bg-white rounded-lg shadow">
        <User className="mx-auto w-12 h-12 text-gray-400 mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">No candidates found</h3>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {candidates.map((candidateMatch, index) => {
        const candidate = candidateMatch.candidate
        
        return (
          <div key={index} className="bg-white rounded-lg shadow p-6">
            <div className="flex items-start justify-between">
              <div className="flex items-start space-x-4 flex-1">
                <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                  <User className="w-6 h-6 text-blue-600" />
                </div>
                
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-gray-900">{candidate.name}</h3>
                  <p className="text-gray-600">{candidate.location}</p>
                  <span className={`inline-block px-2 py-1 rounded-full text-xs font-medium mt-2 ${
                    candidateMatch.matchType === 'automated' ? 'bg-blue-100 text-blue-800' :
                    candidateMatch.matchType === 'exception' ? 'bg-orange-100 text-orange-800' :
                    'bg-green-100 text-green-800'
                  }`}>
                    {candidateMatch.matchType}
                  </span>
                </div>
              </div>

              <div className="text-right">
                <p className="text-sm text-gray-500">Overall Score</p>
                <p className="text-lg font-semibold text-green-600">
                  {(candidateMatch.overallScore * 100).toFixed(1)}%
                </p>
                <button className="mt-2 px-4 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700">
                  View Profile
                </button>
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}