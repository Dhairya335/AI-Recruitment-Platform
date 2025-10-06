'use client'

import { useState, useEffect, useCallback } from 'react'
import { supabase } from '@/lib/auth'

interface JobMatch {
  job: any
  ats_score: number
  match_reasons: string[]
  improvement_suggestions: string[]
  is_eligible: boolean
}

interface UseJobMatchesReturn {
  jobMatches: JobMatch[]
  loading: boolean
  error: string | null
  refetch: () => Promise<void>
}

export function useJobMatches(): UseJobMatchesReturn {
  const [jobMatches, setJobMatches] = useState<JobMatch[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchJobMatches = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)
      
      const token = (await supabase.auth.getSession()).data.session?.access_token
      
      if (!token) {
        setError('No authentication token available')
        return
      }
      
      const response = await fetch('http://localhost:8000/api/v1/candidates/matches', {
        headers: { 'Authorization': `Bearer ${token}` }
      })
      
      if (response.ok) {
        const data = await response.json()
        setJobMatches(data.matches || [])
      } else {
        const errorText = await response.text()
        setError(`Failed to fetch job matches: ${errorText}`)
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error occurred')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchJobMatches()
  }, [fetchJobMatches])

  return {
    jobMatches,
    loading,
    error,
    refetch: fetchJobMatches
  }
}