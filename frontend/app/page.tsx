'use client';

import { useAuth } from '../lib/auth';
import GoogleAuthForm from '../components/GoogleAuthForm';
import ModernCandidateDashboard from '../components/ModernCandidateDashboard';
import RecruiterDashboard from '../components/RecruiterDashboard';
import { LoadingFallback } from '../components/LoadingFallback';

export default function HomePage() {
  const { user, loading, isRecruiter, isCandidate } = useAuth();

  if (loading) {
    return <LoadingFallback onRetry={() => window.location.reload()} />;
  }

  // Not authenticated - show login
  if (!user) {
    return <GoogleAuthForm />;
  }

  // Authenticated but no role selected - show role selection
  if (!user.user_type) {
    return <GoogleAuthForm />;
  }

  // Role-based dashboard access
  if (user.user_type === 'recruiter') {
    return <RecruiterDashboard />;
  }

  if (user.user_type === 'candidate') {
    return <ModernCandidateDashboard />;
  }

  // Fallback
  return <GoogleAuthForm />;
}