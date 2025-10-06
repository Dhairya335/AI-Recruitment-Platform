'use client'

import { CandidateProfile } from '@/types'

interface ProfileDetailsProps {
  profile: CandidateProfile
}

export function ProfileDetails({ profile }: ProfileDetailsProps) {
  return (
    <div className="bg-white/70 backdrop-blur-sm rounded-3xl p-8 border border-white/20 shadow-xl">
      <h2 className="text-2xl font-bold text-gray-900 mb-6">Your Profile</h2>
      
      <div className="space-y-8">
        {/* Personal Information */}
        <div className="grid md:grid-cols-2 gap-8">
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-semibold mb-4 text-gray-900">Personal Information</h3>
              <div className="space-y-3">
                {[
                  { label: 'Name', value: `${profile.first_name} ${profile.last_name}` },
                  { label: 'Email', value: profile.email || 'Not provided' },
                  { label: 'Phone', value: profile.phone || 'Not provided' },
                  { label: 'Location', value: profile.city && profile.country ? `${profile.city}, ${profile.country}` : 'Not provided' },
                  { label: 'Experience', value: `${profile.experience_years} years` },
                  { label: 'Willing to relocate', value: profile.willing_to_relocate ? 'Yes' : 'No' },
                  { label: 'Sponsorship required', value: profile.sponsorship_required ? 'Yes' : 'No' }
                ].map((item) => (
                  <div key={item.label} className="flex justify-between">
                    <span className="text-gray-600">{item.label}:</span>
                    <span className="font-medium">{item.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
          
          <div>
            <h3 className="text-lg font-semibold mb-4 text-gray-900">Skills ({profile.skills?.length || 0})</h3>
            <div className="max-h-64 overflow-y-auto">
              {profile.skills && profile.skills.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {profile.skills.map((skill, index) => (
                    <span key={index} className="px-3 py-2 bg-gradient-to-r from-blue-100 to-indigo-100 text-blue-700 rounded-lg text-sm font-medium whitespace-nowrap border border-blue-200 hover:from-blue-200 hover:to-indigo-200 transition-colors">
                      {skill}
                    </span>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 bg-gray-50 rounded-lg border border-gray-200">
                  <p className="text-gray-500 italic">No skills extracted</p>
                  <p className="text-sm text-gray-400 mt-1">Upload a detailed resume to extract your skills</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Education */}
        <div>
          <h3 className="text-lg font-semibold mb-4 text-gray-900">Education ({profile.education?.length || 0})</h3>
          {profile.education && profile.education.length > 0 ? (
            <div className="space-y-4">
              {profile.education.map((edu, index) => (
                <div key={index} className="p-4 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg border border-blue-100">
                  <h4 className="font-semibold text-gray-900 mb-1">{edu.degree || 'Degree not specified'}</h4>
                  <p className="text-blue-600 font-medium mb-2">{edu.institution || 'Institution not specified'}</p>
                  <div className="flex flex-wrap gap-4 text-sm text-gray-500">
                    {edu.year && <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded">Year: {edu.year}</span>}
                    {edu.field && <span className="px-2 py-1 bg-indigo-100 text-indigo-700 rounded">Field: {edu.field}</span>}
                    {edu.gpa && <span className="px-2 py-1 bg-purple-100 text-purple-700 rounded">GPA: {edu.gpa}</span>}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 bg-gray-50 rounded-lg border border-gray-200">
              <p className="text-gray-500 italic">No education information extracted</p>
              <p className="text-sm text-gray-400 mt-1">Upload a detailed resume to extract education details</p>
            </div>
          )}
        </div>

        {/* Work History */}
        <div>
          <h3 className="text-lg font-semibold mb-4 text-gray-900">Work History ({profile.work_history?.length || 0})</h3>
          {profile.work_history && profile.work_history.length > 0 ? (
            <div className="space-y-4">
              {profile.work_history.map((work, index) => (
                <div key={index} className="p-4 bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg border border-green-100">
                  <h4 className="font-semibold text-gray-900 mb-1">{work.position || 'Position not specified'}</h4>
                  <p className="text-green-600 font-medium mb-1">{work.company || 'Company not specified'}</p>
                  <p className="text-sm text-gray-500 mb-3 px-2 py-1 bg-green-100 text-green-700 rounded inline-block">{work.duration || 'Duration not specified'}</p>
                  {work.description && (
                    <p className="text-sm text-gray-700 mt-3 leading-relaxed bg-white/50 p-3 rounded border">{work.description}</p>
                  )}
                  {work.technologies && work.technologies.length > 0 && (
                    <div className="mt-3">
                      <p className="text-xs font-medium text-gray-600 mb-2">Technologies Used:</p>
                      <div className="flex flex-wrap gap-1">
                        {work.technologies.map((tech: string, techIndex: number) => (
                          <span key={techIndex} className="px-2 py-1 bg-green-200 text-green-800 rounded text-xs font-medium">
                            {tech}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                  {work.achievements && work.achievements.length > 0 && (
                    <div className="mt-3">
                      <p className="text-xs font-medium text-gray-600 mb-2">Key Achievements:</p>
                      <ul className="list-disc list-inside text-sm text-gray-700 space-y-1 bg-white/50 p-3 rounded border">
                        {work.achievements.map((achievement: string, achIndex: number) => (
                          <li key={achIndex}>{achievement}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 bg-gray-50 rounded-lg border border-gray-200">
              <p className="text-gray-500 italic">No work history extracted</p>
              <p className="text-sm text-gray-400 mt-1">Upload a detailed resume to extract work experience</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}