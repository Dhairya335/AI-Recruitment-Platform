'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '../lib/auth';
import { apiClient, JobProfile, JobProfileCreate } from '../lib/api';
import { DashboardHeader } from './dashboard/dashboard-header';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Label } from './ui/label';
import { Alert, AlertDescription } from './ui/alert';
import { 
  Plus, 
  Briefcase, 
  Users, 
  Target, 
  Settings,
  MapPin,
  Clock,
  DollarSign,
  Globe,
  Building,
  FileText,
  TrendingUp
} from 'lucide-react';

export default function RecruiterDashboard() {
  const { user, logout, forceLogout, supabaseUser } = useAuth();
  const [jobs, setJobs] = useState<JobProfile[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('jobs');
  const [showCreateJob, setShowCreateJob] = useState(false);

  useEffect(() => {
    loadJobs();
  }, []);

  const loadJobs = async () => {
    try {
      const response = await apiClient.getJobs();
      setJobs(response.jobs || []);
    } catch (err: any) {
      console.error('Failed to load jobs:', err);
      setJobs([]);
      setError('Failed to load jobs');
    }
  };

  const handleCreateJob = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const formData = new FormData(e.currentTarget as HTMLFormElement);
    
    // Parse skills from comma-separated strings
    const mustHaveSkills = (formData.get('mustHaveSkills') as string)
      .split(',')
      .map(s => s.trim())
      .filter(Boolean);
    
    const niceToHaveSkills = (formData.get('niceToHaveSkills') as string)
      .split(',')
      .map(s => s.trim())
      .filter(Boolean);

    const educationRequirements = (formData.get('educationRequirements') as string)
      .split(',')
      .map(s => s.trim())
      .filter(Boolean);

    const jobData: JobProfileCreate = {
      company_name: formData.get('companyName') as string,
      job_title: formData.get('jobTitle') as string,
      location: formData.get('location') as string,
      remote_ok: formData.get('remoteOk') === 'on',
      sponsorship_offered: formData.get('sponsorshipOffered') === 'on',
      relocation_offered: formData.get('relocationOffered') === 'on',
      job_description: formData.get('jobDescription') as string,
      must_have_skills: mustHaveSkills,
      nice_to_have_skills: niceToHaveSkills,
      experience_min_years: parseInt(formData.get('experienceMinYears') as string) || 0,
      experience_max_years: parseInt(formData.get('experienceMaxYears') as string) || undefined,
      education_requirements: educationRequirements,
      ats_threshold: parseInt(formData.get('atsThreshold') as string) || 70,
      ai_interview_threshold: parseInt(formData.get('aiInterviewThreshold') as string) || 70,
      max_ai_interviews: parseInt(formData.get('maxAiInterviews') as string) || 50,
      max_candidates_visible: parseInt(formData.get('maxCandidatesVisible') as string) || 100,
    };

    try {
      console.log('Creating job with data:', jobData);
      const result = await apiClient.createJob(jobData);
      console.log('Job creation result:', result);
      
      setShowCreateJob(false);
      setError('');
      
      // Wait a moment then reload jobs
      setTimeout(async () => {
        await loadJobs();
      }, 500);
      
      (e.target as HTMLFormElement).reset();
    } catch (err: any) {
      console.error('Job creation error:', err);
      setError(err.message || 'Failed to create job');
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800';
      case 'draft': return 'bg-gray-100 text-gray-800';
      case 'paused': return 'bg-yellow-100 text-yellow-800';
      case 'closed': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      <DashboardHeader 
        userName="Recruiter" 
        userEmail={supabaseUser?.email}
        onLogout={logout}
        onForceLogout={forceLogout}
      />

      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Job Management</h1>
            <p className="text-gray-600">Create and manage your job postings</p>
          </div>
          <Button onClick={() => setShowCreateJob(true)} className="flex items-center gap-2">
            <Plus className="h-4 w-4" />
            Create Job
          </Button>
        </div>
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="jobs">My Jobs</TabsTrigger>
            <TabsTrigger value="candidates">Candidates</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
            <TabsTrigger value="settings">Settings</TabsTrigger>
          </TabsList>

          {/* Jobs Tab */}
          <TabsContent value="jobs" className="space-y-6">
            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center">
                    <div className="p-2 bg-blue-100 rounded-lg">
                      <Briefcase className="h-6 w-6 text-blue-600" />
                    </div>
                    <div className="ml-4">
                      <p className="text-sm font-medium text-gray-600">Total Jobs</p>
                      <p className="text-2xl font-bold text-gray-900">{jobs.length}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center">
                    <div className="p-2 bg-green-100 rounded-lg">
                      <TrendingUp className="h-6 w-6 text-green-600" />
                    </div>
                    <div className="ml-4">
                      <p className="text-sm font-medium text-gray-600">Active Jobs</p>
                      <p className="text-2xl font-bold text-gray-900">
                        {Array.isArray(jobs) ? jobs.filter(job => job.status === 'active').length : 0}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center">
                    <div className="p-2 bg-yellow-100 rounded-lg">
                      <Users className="h-6 w-6 text-yellow-600" />
                    </div>
                    <div className="ml-4">
                      <p className="text-sm font-medium text-gray-600">Draft Jobs</p>
                      <p className="text-2xl font-bold text-gray-900">
                        {Array.isArray(jobs) ? jobs.filter(job => job.status === 'draft').length : 0}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center">
                    <div className="p-2 bg-purple-100 rounded-lg">
                      <Target className="h-6 w-6 text-purple-600" />
                    </div>
                    <div className="ml-4">
                      <p className="text-sm font-medium text-gray-600">Avg ATS Threshold</p>
                      <p className="text-2xl font-bold text-gray-900">
                        {Array.isArray(jobs) && jobs.length > 0 ? Math.round(jobs.reduce((sum, job) => sum + job.ats_threshold, 0) / jobs.length) : 0}%
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Jobs List */}
            <Card>
              <CardHeader>
                <CardTitle>Your Job Postings</CardTitle>
                <CardDescription>
                  Manage and track your job postings
                </CardDescription>
              </CardHeader>
              <CardContent>
                {jobs.length === 0 ? (
                  <div className="text-center py-8">
                    <Briefcase className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-600">No jobs created yet.</p>
                    <p className="text-sm text-gray-500">Create your first job posting to get started.</p>
                    <Button 
                      onClick={() => setShowCreateJob(true)} 
                      className="mt-4 flex items-center gap-2"
                    >
                      <Plus className="h-4 w-4" />
                      Create Your First Job
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {jobs.map((job) => (
                      <Card key={job.id} className="border-l-4 border-l-blue-500">
                        <CardContent className="pt-6">
                          <div className="flex justify-between items-start mb-4">
                            <div>
                              <h3 className="text-lg font-semibold">{job.job_title}</h3>
                              <p className="text-gray-600 flex items-center gap-1">
                                <Building className="h-4 w-4" />
                                {job.company_name}
                              </p>
                              <div className="flex items-center gap-4 mt-2 text-sm text-gray-500">
                                <span className="flex items-center gap-1">
                                  <MapPin className="h-4 w-4" />
                                  {job.location || 'Remote'}
                                </span>
                                <span className="flex items-center gap-1">
                                  <Clock className="h-4 w-4" />
                                  {job.experience_min_years}+ years
                                </span>
                                {job.remote_ok && (
                                  <span className="flex items-center gap-1">
                                    <Globe className="h-4 w-4" />
                                    Remote OK
                                  </span>
                                )}
                              </div>
                            </div>
                            <div className="text-right">
                              <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(job.status)}`}>
                                {job.status.charAt(0).toUpperCase() + job.status.slice(1)}
                              </span>
                              <p className="text-xs text-gray-500 mt-1">
                                ATS Threshold: {job.ats_threshold}%
                              </p>
                            </div>
                          </div>
                          
                          <div className="space-y-3">
                            <div>
                              <h4 className="text-sm font-medium text-gray-700 mb-1">Must-have Skills:</h4>
                              <div className="flex flex-wrap gap-2">
                                {job.must_have_skills.map((skill, index) => (
                                  <span key={index} className="px-2 py-1 bg-red-100 text-red-800 rounded-md text-xs">
                                    {skill}
                                  </span>
                                ))}
                              </div>
                            </div>
                            
                            {job.nice_to_have_skills.length > 0 && (
                              <div>
                                <h4 className="text-sm font-medium text-gray-700 mb-1">Nice-to-have Skills:</h4>
                                <div className="flex flex-wrap gap-2">
                                  {job.nice_to_have_skills.map((skill, index) => (
                                    <span key={index} className="px-2 py-1 bg-blue-100 text-blue-800 rounded-md text-xs">
                                      {skill}
                                    </span>
                                  ))}
                                </div>
                              </div>
                            )}
                            
                            <div className="flex justify-between items-center pt-2 border-t">
                              <div className="text-sm text-gray-500">
                                Created: {new Date(job.created_at).toLocaleDateString()}
                              </div>
                              <div className="flex gap-2">
                                <Button size="sm" variant="outline">
                                  View Candidates
                                </Button>
                                <Button size="sm" variant="outline">
                                  Edit
                                </Button>
                              </div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Candidates Tab */}
          <TabsContent value="candidates" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Candidate Management</CardTitle>
                <CardDescription>
                  View and manage candidates for your job postings
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8">
                  <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600">Candidate management coming soon!</p>
                  <p className="text-sm text-gray-500">View ATS scores, interview candidates, and manage applications.</p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Analytics Tab */}
          <TabsContent value="analytics" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Analytics & Insights</CardTitle>
                <CardDescription>
                  Track performance and get insights on your job postings
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8">
                  <TrendingUp className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600">Analytics dashboard coming soon!</p>
                  <p className="text-sm text-gray-500">View application rates, ATS score distributions, and hiring metrics.</p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Settings Tab */}
          <TabsContent value="settings" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Account Settings</CardTitle>
                <CardDescription>
                  Manage your recruiter account settings
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8">
                  <Settings className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600">Settings panel coming soon!</p>
                  <p className="text-sm text-gray-500">Configure notifications, integrations, and account preferences.</p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      {/* Create Job Modal */}
      {showCreateJob && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold">Create New Job</h2>
                <Button 
                  onClick={() => setShowCreateJob(false)} 
                  variant="outline"
                  size="sm"
                >
                  ✕
                </Button>
              </div>

              <form onSubmit={handleCreateJob} className="space-y-6">
                {/* Basic Information */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold">Basic Information</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="companyName">Company Name *</Label>
                      <Input id="companyName" name="companyName" required />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="jobTitle">Job Title *</Label>
                      <Input id="jobTitle" name="jobTitle" required />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="location">Location</Label>
                    <Input id="location" name="location" placeholder="e.g., San Francisco, CA or Remote" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="jobDescription">Job Description *</Label>
                    <textarea
                      id="jobDescription"
                      name="jobDescription"
                      className="w-full h-32 p-3 border border-gray-300 rounded-md resize-none"
                      placeholder="Describe the role, responsibilities, and what you're looking for..."
                      required
                    />
                  </div>
                </div>

                {/* Requirements */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold">Requirements</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="mustHaveSkills">Must-have Skills (comma-separated)</Label>
                      <Input 
                        id="mustHaveSkills" 
                        name="mustHaveSkills" 
                        placeholder="e.g., Python, React, AWS"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="niceToHaveSkills">Nice-to-have Skills (comma-separated)</Label>
                      <Input 
                        id="niceToHaveSkills" 
                        name="niceToHaveSkills" 
                        placeholder="e.g., Docker, Kubernetes, GraphQL"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="experienceMinYears">Minimum Experience (years)</Label>
                      <Input 
                        id="experienceMinYears" 
                        name="experienceMinYears" 
                        type="number" 
                        min="0" 
                        defaultValue="0"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="experienceMaxYears">Maximum Experience (years)</Label>
                      <Input 
                        id="experienceMaxYears" 
                        name="experienceMaxYears" 
                        type="number" 
                        min="0"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="educationRequirements">Education Requirements (comma-separated)</Label>
                    <Input 
                      id="educationRequirements" 
                      name="educationRequirements" 
                      placeholder="e.g., Bachelor's in Computer Science, Master's preferred"
                    />
                  </div>
                </div>

                {/* Job Settings */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold">Job Settings</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="atsThreshold">ATS Threshold (%)</Label>
                      <Input 
                        id="atsThreshold" 
                        name="atsThreshold" 
                        type="number" 
                        min="0" 
                        max="100" 
                        defaultValue="70"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="aiInterviewThreshold">AI Interview Threshold (%)</Label>
                      <Input 
                        id="aiInterviewThreshold" 
                        name="aiInterviewThreshold" 
                        type="number" 
                        min="0" 
                        max="100" 
                        defaultValue="70"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="maxAiInterviews">Max AI Interviews</Label>
                      <Input 
                        id="maxAiInterviews" 
                        name="maxAiInterviews" 
                        type="number" 
                        min="1" 
                        defaultValue="50"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="maxCandidatesVisible">Max Candidates Visible</Label>
                      <Input 
                        id="maxCandidatesVisible" 
                        name="maxCandidatesVisible" 
                        type="number" 
                        min="1" 
                        defaultValue="100"
                      />
                    </div>
                  </div>
                </div>

                {/* Options */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold">Additional Options</h3>
                  <div className="flex flex-wrap gap-6">
                    <div className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        id="remoteOk"
                        name="remoteOk"
                        className="w-4 h-4"
                      />
                      <Label htmlFor="remoteOk">Remote work allowed</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        id="sponsorshipOffered"
                        name="sponsorshipOffered"
                        className="w-4 h-4"
                      />
                      <Label htmlFor="sponsorshipOffered">Sponsorship offered</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        id="relocationOffered"
                        name="relocationOffered"
                        className="w-4 h-4"
                      />
                      <Label htmlFor="relocationOffered">Relocation assistance offered</Label>
                    </div>
                  </div>
                </div>

                {error && (
                  <Alert variant="destructive">
                    <AlertDescription>{error}</AlertDescription>
                  </Alert>
                )}

                <div className="flex justify-end gap-4 pt-6 border-t">
                  <Button 
                    type="button" 
                    variant="outline" 
                    onClick={() => setShowCreateJob(false)}
                  >
                    Cancel
                  </Button>
                  <Button type="submit" disabled={loading}>
                    {loading ? 'Creating Job...' : 'Create Job'}
                  </Button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}