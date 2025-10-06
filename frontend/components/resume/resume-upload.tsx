'use client'

import { useState } from 'react'
import { Upload, FileText } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface ResumeUploadProps {
  hasResume: boolean
  onUpload: (file: File, preferences: { willingToRelocate: boolean; sponsorshipRequired: boolean }) => Promise<void>
}

export function ResumeUpload({ hasResume, onUpload }: ResumeUploadProps) {
  const [uploading, setUploading] = useState(false)
  const [analyzing, setAnalyzing] = useState(false)
  const [willingToRelocate, setWillingToRelocate] = useState(false)
  const [sponsorshipRequired, setSponsorshipRequired] = useState(false)

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    if (file.size > 10 * 1024 * 1024) {
      alert('File size must be less than 10MB')
      return
    }

    setUploading(true)
    setAnalyzing(true)

    try {
      await onUpload(file, { willingToRelocate, sponsorshipRequired })
    } catch (error) {
      console.error('Upload error:', error)
      alert(`❌ ${error instanceof Error ? error.message : 'Upload failed'}`)
    } finally {
      setUploading(false)
      setAnalyzing(false)
      event.target.value = ''
    }
  }

  return (
    <div className="bg-white/70 backdrop-blur-sm rounded-3xl p-8 border border-white/20 shadow-xl">
      <div className="text-center">
        <div className="w-20 h-20 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-2xl flex items-center justify-center mx-auto mb-6">
          <Upload className="text-white" size={32} />
        </div>
        <h2 className="text-2xl font-bold text-gray-900 mb-4">
          {hasResume ? 'Update Resume' : 'Upload Resume'}
        </h2>
        <p className="text-gray-600 mb-8 max-w-md mx-auto">
          {hasResume 
            ? 'Upload a new resume to update your profile and get fresh job matches.' 
            : 'Upload your resume and let our AI extract your information automatically.'}
        </p>
        
        {/* Preferences */}
        <div className="flex justify-center space-x-8 mb-8">
          <label className="flex items-center space-x-3 cursor-pointer">
            <input
              type="checkbox"
              checked={willingToRelocate}
              onChange={(e) => setWillingToRelocate(e.target.checked)}
              className="w-5 h-5 text-blue-600 rounded focus:ring-blue-500"
            />
            <span className="text-gray-700">Willing to relocate</span>
          </label>
          <label className="flex items-center space-x-3 cursor-pointer">
            <input
              type="checkbox"
              checked={sponsorshipRequired}
              onChange={(e) => setSponsorshipRequired(e.target.checked)}
              className="w-5 h-5 text-blue-600 rounded focus:ring-blue-500"
            />
            <span className="text-gray-700">Need visa sponsorship</span>
          </label>
        </div>

        {/* Upload Area */}
        <div className="relative">
          <input
            type="file"
            accept=".pdf,.txt"
            onChange={handleFileChange}
            disabled={uploading}
            className="hidden"
            id="resume-upload"
          />
          <label
            htmlFor="resume-upload"
            className={`inline-flex items-center space-x-3 px-8 py-4 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-2xl font-semibold cursor-pointer hover:from-blue-700 hover:to-indigo-700 transform hover:scale-105 transition-all duration-200 shadow-lg ${uploading ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            <FileText size={20} />
            <span>
              {uploading ? 'Processing...' : 
               analyzing ? 'Analyzing...' : 
               (hasResume ? 'Update Resume' : 'Upload Resume')}
            </span>
          </label>
        </div>

        {analyzing && (
          <div className="mt-6 p-6 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-2xl border border-blue-200">
            <div className="flex flex-col items-center space-y-4">
              <div className="flex items-center space-x-3">
                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600" />
                <p className="text-blue-700 font-semibold">
                  🤖 AI is analyzing your resume...
                </p>
              </div>
              <div className="text-center">
                <p className="text-sm text-blue-600 mb-2">Comprehensive Resume Worded-style analysis in progress...</p>
                <p className="text-xs text-blue-500 mb-3">This usually takes 10-15 seconds for detailed analysis</p>
                <div className="w-64 bg-blue-200 rounded-full h-2">
                  <div className="bg-blue-600 h-2 rounded-full animate-pulse" style={{width: '70%'}} />
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}