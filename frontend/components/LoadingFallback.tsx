'use client';

import { useEffect, useState } from 'react';
import { Button } from './ui/button';
import { RefreshCw, AlertCircle } from 'lucide-react';

interface LoadingFallbackProps {
  onRetry?: () => void;
  timeout?: number;
}

export function LoadingFallback({ onRetry, timeout = 15000 }: LoadingFallbackProps) {
  const [showTimeout, setShowTimeout] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setShowTimeout(true);
    }, timeout);

    return () => clearTimeout(timer);
  }, [timeout]);

  if (!showTimeout) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="text-center max-w-md mx-auto p-6">
        <AlertCircle className="h-16 w-16 text-yellow-500 mx-auto mb-4" />
        <h2 className="text-xl font-semibold text-gray-900 mb-2">
          Taking longer than expected
        </h2>
        <p className="text-gray-600 mb-6">
          The application is taking longer to load than usual. This might be due to a slow connection or server issues.
        </p>
        <div className="space-y-3">
          {onRetry && (
            <Button onClick={onRetry} className="w-full flex items-center justify-center gap-2">
              <RefreshCw className="h-4 w-4" />
              Try Again
            </Button>
          )}
          <Button 
            variant="outline" 
            onClick={() => window.location.reload()} 
            className="w-full"
          >
            Refresh Page
          </Button>
        </div>
      </div>
    </div>
  );
}