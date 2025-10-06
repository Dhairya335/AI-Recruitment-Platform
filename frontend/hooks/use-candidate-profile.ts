'use client'

import { useState, useEffect, useCallback } from 'react'
import { supabase } from '@/lib/auth'
import { CandidateProfile } from '@/types'

interface UseProfileReturn {
  profile: CandidateProfile | null
  loading: boolean
  error: string | null
  refetch: () => Promise<void>
  uploadResume: (file: File, preferences: { willingToRelocate: boolean; sponsorshipRequired: boolean }) => Promise<void>
}

export function useCandidateProfile(): UseProfileReturn {
  const [profile, setProfile] = useState<CandidateProfile | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchProfile = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)
      
      const session = await supabase.auth.getSession()
      const token = session.data.session?.access_token
      
      if (!token) {
        setError('No authentication token available')
        return
      }
      
      const response = await fetch('http://localhost:8000/api/v1/candidates/profile', {
        headers: { 
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      })
      
      if (response.ok) {
        const data = await response.json()
        setProfile(data)
      } else if (response.status === 404) {
        setProfile(null)
      } else {
        const errorText = await response.text()
        setError(`Failed to fetch profile: ${errorText}`)
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error occurred')
    } finally {
      setLoading(false)
    }
  }, [])

  const uploadResume = useCallback(async (
    file: File, 
    preferences: { willingToRelocate: boolean; sponsorshipRequired: boolean }
  ) => {
    const session = await supabase.auth.getSession()
    const token = session.data.session?.access_token
    
    if (!token) throw new Error('Authentication required')

    const formData = new FormData()
    formData.append('file', file)
    formData.append('willing_to_relocate', preferences.willingToRelocate.toString())
    formData.append('sponsorship_required', preferences.sponsorshipRequired.toString())

    const response = await fetch('http://localhost:8000/api/v1/candidates/resume/upload', {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${token}` },
      body: formData
    })
    
    if (!response.ok) {
      const errorText = await response.text()
      throw new Error(`Upload failed: ${errorText}`)
    }

    // Refresh profile after successful upload
    setTimeout(() => {
      fetchProfile()
    }, 1500)
  }, [fetchProfile])

  useEffect(() => {
    fetchProfile()
  }, [fetchProfile])

  return {
    profile,
    loading,
    error,
    refetch: fetchProfile,
    uploadResume
  }
}