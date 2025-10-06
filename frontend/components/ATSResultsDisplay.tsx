'use client'

import { CheckCircle, XCircle, AlertCircle, TrendingUp, FileText, Award } from 'lucide-react'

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

interface ATSResultsDisplayProps {
  result: ATSResult
}

export const ATSResultsDisplay = ({ result }: ATSResultsDisplayProps) => {
  const getScoreColor = (score: number) => {
    if (score >= 0.8) return 'text-green-600'
    if (score >= 0.6) return 'text-yellow-600'
    return 'text-red-600'
  }

  const getScoreIcon = (score: number) => {
    if (score >= 0.8) return <CheckCircle className="w-5 h-5 text-green-600" />
    if (score >= 0.6) return <AlertCircle className="w-5 h-5 text-yellow-600" />
    return <XCircle className="w-5 h-5 text-red-600" />
  }

  return (
    <div className="space-y-6">
      {/* Overall Score */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xl font-semibold text-gray-900">ATS Analysis Results</h3>
          <div className="flex items-center space-x-2">
            {getScoreIcon(result.overall_score)}
            <span className={`text-2xl font-bold ${getScoreColor(result.overall_score)}`}>
              {(result.overall_score * 100).toFixed(1)}%
            </span>
          </div>
        </div>
        
        <div className="w-full bg-gray-200 rounded-full h-3 mb-4">
          <div 
            className={`h-3 rounded-full ${
              result.overall_score >= 0.8 ? 'bg-green-500' :
              result.overall_score >= 0.6 ? 'bg-yellow-500' : 'bg-red-500'
            }`}
            style={{ width: `${result.overall_score * 100}%` }}
          />
        </div>
        
        <p className="text-gray-600">
          {result.overall_score >= 0.8 ? 
            "Excellent! Your resume is highly optimized for ATS systems." :
            result.overall_score >= 0.6 ?
            "Good score! Some improvements could help you rank higher." :
            "Your resume needs optimization to pass ATS screening effectively."
          }
        </p>
      </div>

      {/* Detailed Breakdown */}
      <div className="bg-white rounded-lg shadow p-6">
        <h4 className="text-lg font-semibold text-gray-900 mb-4">Score Breakdown</h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {Object.entries(result.detailed_breakdown).map(([category, score]) => (
            <div key={category} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <span className="text-sm font-medium text-gray-700">{category}</span>
              <div className="flex items-center space-x-2">
                {getScoreIcon(score)}
                <span className={`font-semibold ${getScoreColor(score)}`}>
                  {(score * 100).toFixed(0)}%
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Skills Analysis */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Matched Skills */}
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center space-x-2 mb-4">
            <CheckCircle className="w-5 h-5 text-green-600" />
            <h4 className="text-lg font-semibold text-gray-900">Matched Skills</h4>
          </div>
          <div className="space-y-2">
            {result.matched_skills.map((skill, index) => (
              <span
                key={index}
                className="inline-block px-3 py-1 bg-green-100 text-green-800 text-sm rounded-full mr-2 mb-2"
              >
                {skill}
              </span>
            ))}
          </div>
        </div>

        {/* Missing Skills */}
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center space-x-2 mb-4">
            <XCircle className="w-5 h-5 text-red-600" />
            <h4 className="text-lg font-semibold text-gray-900">Missing Skills</h4>
          </div>
          <div className="space-y-2">
            {result.missing_skills.map((skill, index) => (
              <span
                key={index}
                className="inline-block px-3 py-1 bg-red-100 text-red-800 text-sm rounded-full mr-2 mb-2"
              >
                {skill}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Strengths and Weaknesses */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Strengths */}
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center space-x-2 mb-4">
            <Award className="w-5 h-5 text-green-600" />
            <h4 className="text-lg font-semibold text-gray-900">Strengths</h4>
          </div>
          <ul className="space-y-2">
            {result.strengths.map((strength, index) => (
              <li key={index} className="flex items-start space-x-2">
                <CheckCircle className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                <span className="text-sm text-gray-700">{strength}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Recommendations */}
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center space-x-2 mb-4">
            <TrendingUp className="w-5 h-5 text-blue-600" />
            <h4 className="text-lg font-semibold text-gray-900">Recommendations</h4>
          </div>
          <ul className="space-y-2">
            {result.recommendations.map((recommendation, index) => (
              <li key={index} className="flex items-start space-x-2">
                <AlertCircle className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" />
                <span className="text-sm text-gray-700">{recommendation}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  )
}