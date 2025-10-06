'use client';

import React, { useState } from 'react';
import { supabase } from '../lib/auth';
import { Target, CheckCircle, AlertCircle, TrendingUp, FileText } from 'lucide-react';

interface ATSCheckerProps {
  profile: any;
}

interface ATSResult {
  ats_score: number;
  match_reasons: string[];
  improvement_suggestions: string[];
  missing_skills: string[];
  matched_skills: string[];
  strengths: string[];
  weaknesses: string[];
  detailed_breakdown: any;
}

export default function ATSChecker({ profile }: ATSCheckerProps) {
  const [jobDescription, setJobDescription] = useState('');
  const [checking, setChecking] = useState(false);
  const [result, setResult] = useState<ATSResult | null>(null);

  const handleATSCheck = async () => {
    if (!jobDescription.trim()) {
      alert('Please enter a job description');
      return;
    }

    setChecking(true);
    try {
      const token = (await supabase.auth.getSession()).data.session?.access_token;
      const response = await fetch('http://localhost:8000/api/v1/candidates/ats-check', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          resume_text: profile.resume_text,
          job_description: jobDescription
        })
      });

      if (response.ok) {
        const data = await response.json();
        setResult(data);
      } else {
        const error = await response.text();
        alert(`ATS check failed: ${error}`);
      }
    } catch (error) {
      console.error('ATS check error:', error);
      alert('ATS check failed. Please try again.');
    } finally {
      setChecking(false);
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getScoreBg = (score: number) => {
    if (score >= 80) return 'bg-green-50 border-green-200';
    if (score >= 60) return 'bg-yellow-50 border-yellow-200';
    return 'bg-red-50 border-red-200';
  };

  return (
    <div className="space-y-6">
      {/* Input Section */}
      <div className="bg-white rounded-2xl p-6 border border-gray-100">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Job Description</h3>
        <textarea
          value={jobDescription}
          onChange={(e) => setJobDescription(e.target.value)}
          placeholder="Paste the job description here to check your ATS compatibility..."
          className="w-full h-40 p-4 border border-gray-300 rounded-xl resize-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          disabled={checking}
        />
        <div className="flex justify-between items-center mt-4">
          <p className="text-sm text-gray-500">
            {jobDescription.length} characters
          </p>
          <button
            onClick={handleATSCheck}
            disabled={checking || !jobDescription.trim()}
            className="px-6 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl font-semibold hover:from-blue-700 hover:to-indigo-700 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {checking ? 'Analyzing...' : 'Check ATS Score'}
          </button>
        </div>
      </div>

      {/* Results Section */}
      {result && (
        <div className="space-y-6">
          {/* Score Overview */}
          <div className={`rounded-2xl p-6 border-2 ${getScoreBg(result.ats_score)}`}>
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-2xl font-bold text-gray-900">ATS Compatibility Score</h3>
                <p className="text-gray-600">How well your resume matches this job</p>
              </div>
              <div className="text-right">
                <div className={`text-5xl font-bold ${getScoreColor(result.ats_score)}`}>
                  {result.ats_score}%
                </div>
                <p className="text-sm text-gray-500">
                  {result.ats_score >= 80 ? 'Excellent Match' : 
                   result.ats_score >= 60 ? 'Good Match' : 'Needs Improvement'}
                </p>
              </div>
            </div>
          </div>

          {/* Detailed Breakdown */}
          <div className="grid md:grid-cols-2 gap-6">
            {/* Strengths */}
            <div className="bg-white rounded-2xl p-6 border border-gray-100">
              <div className="flex items-center mb-4">
                <CheckCircle className="text-green-500 mr-2" size={20} />
                <h4 className="font-semibold text-gray-900">Strengths</h4>
              </div>
              <ul className="space-y-2">
                {result.match_reasons.map((reason, index) => (
                  <li key={index} className="text-sm text-gray-600 flex items-start">
                    <div className="w-2 h-2 bg-green-500 rounded-full mr-2 mt-2 flex-shrink-0"></div>
                    {reason}
                  </li>
                ))}
              </ul>
            </div>

            {/* Areas for Improvement */}
            <div className="bg-white rounded-2xl p-6 border border-gray-100">
              <div className="flex items-center mb-4">
                <TrendingUp className="text-blue-500 mr-2" size={20} />
                <h4 className="font-semibold text-gray-900">Improvements</h4>
              </div>
              <ul className="space-y-2">
                {result.improvement_suggestions.map((suggestion, index) => (
                  <li key={index} className="text-sm text-gray-600 flex items-start">
                    <div className="w-2 h-2 bg-blue-500 rounded-full mr-2 mt-2 flex-shrink-0"></div>
                    {suggestion}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Skills Analysis */}
          <div className="bg-white rounded-2xl p-6 border border-gray-100">
            <h4 className="font-semibold text-gray-900 mb-4">Skills Analysis</h4>
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <h5 className="font-medium text-green-700 mb-2">Matched Skills</h5>
                <div className="flex flex-wrap gap-2">
                  {result.matched_skills.map((skill, index) => (
                    <span key={index} className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm">
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
              <div>
                <h5 className="font-medium text-red-700 mb-2">Missing Skills</h5>
                <div className="flex flex-wrap gap-2">
                  {result.missing_skills.map((skill, index) => (
                    <span key={index} className="px-3 py-1 bg-red-100 text-red-700 rounded-full text-sm">
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}