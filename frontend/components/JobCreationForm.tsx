'use client'

import { useState } from 'react'
import { JobPosting, JobRequirement } from '@/types'
import { Plus, X } from 'lucide-react'

interface JobCreationFormProps {
  onSubmit: (jobData: Omit<JobPosting, 'id' | 'recruiterId' | 'status'>) => void
  onCancel: () => void
  isLoading: boolean
}

export const JobCreationForm = ({ onSubmit, onCancel, isLoading }: JobCreationFormProps) => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    location: '',
    offersSponsorship: false,
    maxCandidates: 50,
    atsThreshold: 0.7,
    aiInterviewThreshold: 0.7,
    requirements: [] as JobRequirement[]
  })

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  const handleAddRequirement = () => {
    const newRequirement: JobRequirement = {
      skill: '',
      weight: 5,
      required: false
    }
    setFormData(prev => ({
      ...prev,
      requirements: [...prev.requirements, newRequirement]
    }))
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSubmit(formData)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold text-gray-900">Create Job</h3>
        <button type="button" onClick={onCancel}>
          <X className="w-6 h-6" />
        </button>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <input
          type="text"
          value={formData.title}
          onChange={(e) => handleInputChange('title', e.target.value)}
          placeholder="Job Title"
          className="w-full px-4 py-3 border border-gray-300 rounded-lg"
          required
        />
        <input
          type="text"
          value={formData.location}
          onChange={(e) => handleInputChange('location', e.target.value)}
          placeholder="Location"
          className="w-full px-4 py-3 border border-gray-300 rounded-lg"
          required
        />
      </div>

      <textarea
        value={formData.description}
        onChange={(e) => handleInputChange('description', e.target.value)}
        placeholder="Job Description"
        rows={4}
        className="w-full px-4 py-3 border border-gray-300 rounded-lg"
        required
      />

      <div className="flex items-center">
        <input
          type="checkbox"
          checked={formData.offersSponsorship}
          onChange={(e) => handleInputChange('offersSponsorship', e.target.checked)}
          className="w-4 h-4 text-blue-600 border-gray-300 rounded"
        />
        <label className="ml-2 text-sm text-gray-700">
          Offers visa sponsorship
        </label>
      </div>

      <div>
        <div className="flex items-center justify-between mb-4">
          <h4 className="text-lg font-medium text-gray-900">Skills</h4>
          <button type="button" onClick={handleAddRequirement} className="text-blue-600">
            <Plus className="w-4 h-4" />
          </button>
        </div>
        
        {formData.requirements.map((req, index) => (
          <div key={index} className="border p-4 rounded-lg mb-4">
            <input
              type="text"
              value={req.skill}
              onChange={(e) => {
                const newReqs = [...formData.requirements]
                newReqs[index].skill = e.target.value
                setFormData(prev => ({ ...prev, requirements: newReqs }))
              }}
              placeholder="Skill name"
              className="w-full px-3 py-2 border rounded-lg mb-2"
            />
            <div className="flex items-center">
              <input
                type="checkbox"
                checked={req.required}
                onChange={(e) => {
                  const newReqs = [...formData.requirements]
                  newReqs[index].required = e.target.checked
                  setFormData(prev => ({ ...prev, requirements: newReqs }))
                }}
                className="w-4 h-4 mr-2"
              />
              <label className="text-sm">Required</label>
            </div>
          </div>
        ))}
      </div>

      <div className="flex justify-end space-x-4">
        <button type="button" onClick={onCancel} className="px-6 py-3 border rounded-lg">
          Cancel
        </button>
        <button
          type="submit"
          disabled={isLoading}
          className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400"
        >
          {isLoading ? 'Creating...' : 'Create Job'}
        </button>
      </div>
    </form>
  )
}