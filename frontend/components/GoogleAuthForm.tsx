'use client';

import React, { useState } from 'react';
import { useAuth } from '../lib/auth';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Alert, AlertDescription } from './ui/alert';
import { User, Briefcase, Loader2 } from 'lucide-react';

export default function GoogleAuthForm() {
  const { signInWithGoogle, updateUserType, user, supabaseUser, loading } = useAuth();
  const [authLoading, setAuthLoading] = useState(false);
  const [error, setError] = useState('');

  const handleGoogleSignIn = async () => {
    setAuthLoading(true);
    setError('');
    
    try {
      await signInWithGoogle();
    } catch (err: any) {
      setError(err.message || 'Failed to sign in with Google');
      setAuthLoading(false);
    }
  };

  const handleUserTypeSelection = async (userType: 'recruiter' | 'candidate') => {
    setAuthLoading(true);
    setError('');
    
    try {
      await updateUserType(userType);
    } catch (err: any) {
      setError(err.message || 'Failed to update user type');
    } finally {
      setAuthLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  // If user is authenticated but hasn't selected user type OR user is null
  if (supabaseUser && (!user || user.user_type === null || user.user_type === undefined)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-md w-full space-y-8">
          <div className="text-center">
            <h2 className="mt-6 text-3xl font-extrabold text-gray-900">
              Welcome to AI Recruitment Platform
            </h2>
            <p className="mt-2 text-sm text-gray-600">
              Hi {supabaseUser.email}! Please select your account type to continue.
            </p>
          </div>

          <Card className="w-full">
            <CardHeader>
              <CardTitle>Choose Your Role</CardTitle>
              <CardDescription>
                Select how you'll be using the platform
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 gap-4">
                <Button
                  onClick={() => handleUserTypeSelection('candidate')}
                  disabled={authLoading}
                  className="flex items-center justify-center gap-3 h-16 text-left"
                  variant="outline"
                >
                  <User className="h-6 w-6 text-blue-600" />
                  <div>
                    <div className="font-medium">I'm a Candidate</div>
                    <div className="text-sm text-gray-500">Looking for job opportunities</div>
                  </div>
                </Button>
                
                <Button
                  onClick={() => handleUserTypeSelection('recruiter')}
                  disabled={authLoading}
                  className="flex items-center justify-center gap-3 h-16 text-left"
                  variant="outline"
                >
                  <Briefcase className="h-6 w-6 text-green-600" />
                  <div>
                    <div className="font-medium">I'm a Recruiter</div>
                    <div className="text-sm text-gray-500">Hiring talented candidates</div>
                  </div>
                </Button>
              </div>

              {error && (
                <Alert variant="destructive">
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              {authLoading && (
                <div className="flex items-center justify-center py-4">
                  <Loader2 className="h-5 w-5 animate-spin mr-2" />
                  <span className="text-sm text-gray-600">Setting up your account...</span>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  // Login screen
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div className="text-center">
          <h2 className="mt-6 text-3xl font-extrabold text-gray-900">
            AI Recruitment Platform
          </h2>
          <p className="mt-2 text-sm text-gray-600">
            Intelligent matching for recruiters and candidates
          </p>
        </div>

        <Card className="w-full">
          <CardHeader>
            <CardTitle>Sign In</CardTitle>
            <CardDescription>
              Use your Google account to get started
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <Button
                onClick={handleGoogleSignIn}
                disabled={authLoading}
                className="w-full flex items-center justify-center gap-3"
                variant="outline"
              >
                {authLoading ? (
                  <Loader2 className="h-5 w-5 animate-spin" />
                ) : (
                  <svg className="h-5 w-5" viewBox="0 0 24 24">
                    <path
                      fill="currentColor"
                      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    />
                    <path
                      fill="currentColor"
                      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    />
                    <path
                      fill="currentColor"
                      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                    />
                    <path
                      fill="currentColor"
                      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                    />
                  </svg>
                )}
                {authLoading ? 'Signing in...' : 'Continue with Google'}
              </Button>

              {error && (
                <Alert variant="destructive">
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              <div className="text-center text-sm text-gray-500">
                <p>By signing in, you agree to our Terms of Service and Privacy Policy</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}