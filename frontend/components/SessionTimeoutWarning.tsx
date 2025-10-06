'use client';

import { useState, useEffect } from 'react';
import { Alert, AlertDescription } from './ui/alert';
import { Button } from './ui/button';
import { Clock, X } from 'lucide-react';

interface SessionTimeoutWarningProps {
  onExtendSession: () => void;
  onLogout: () => void;
}

export function SessionTimeoutWarning({ onExtendSession, onLogout }: SessionTimeoutWarningProps) {
  const [timeLeft, setTimeLeft] = useState(300); // 5 minutes warning
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    // Show warning 5 minutes before session expires (2 hours - 5 minutes = 115 minutes)
    const warningTimeout = setTimeout(() => {
      setIsVisible(true);
    }, 115 * 60 * 1000); // 115 minutes

    return () => clearTimeout(warningTimeout);
  }, []);

  useEffect(() => {
    if (!isVisible) return;

    const interval = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          onLogout();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [isVisible, onLogout]);

  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  const handleExtendSession = () => {
    setIsVisible(false);
    setTimeLeft(300);
    onExtendSession();
  };

  if (!isVisible) return null;

  return (
    <div className="fixed top-4 right-4 z-50 max-w-md">
      <Alert className="border-yellow-200 bg-yellow-50">
        <Clock className="h-4 w-4 text-yellow-600" />
        <div className="flex justify-between items-start">
          <div className="flex-1">
            <AlertDescription className="text-yellow-800">
              <strong>Session Expiring Soon</strong>
              <br />
              Your session will expire in {formatTime(timeLeft)}. 
              Would you like to extend it?
            </AlertDescription>
            <div className="flex gap-2 mt-3">
              <Button 
                size="sm" 
                onClick={handleExtendSession}
                className="bg-yellow-600 hover:bg-yellow-700"
              >
                Extend Session
              </Button>
              <Button 
                size="sm" 
                variant="outline" 
                onClick={onLogout}
                className="border-yellow-300 text-yellow-700 hover:bg-yellow-100"
              >
                Logout Now
              </Button>
            </div>
          </div>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => setIsVisible(false)}
            className="h-6 w-6 p-0 text-yellow-600 hover:bg-yellow-100"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      </Alert>
    </div>
  );
}