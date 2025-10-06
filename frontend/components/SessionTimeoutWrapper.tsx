'use client';

import { useAuth } from '../lib/auth';
import { SessionTimeoutWarning } from './SessionTimeoutWarning';

interface SessionTimeoutWrapperProps {
  children: React.ReactNode;
}

export function SessionTimeoutWrapper({ children }: SessionTimeoutWrapperProps) {
  const { isAuthenticated, extendSession, logout } = useAuth();

  return (
    <>
      {children}
      {isAuthenticated && (
        <SessionTimeoutWarning 
          onExtendSession={extendSession}
          onLogout={logout}
        />
      )}
    </>
  );
}