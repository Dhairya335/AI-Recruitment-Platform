'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

const supabase = createClient(supabaseUrl, supabaseAnonKey);

interface User {
  id: string;
  email: string;
  user_type: 'recruiter' | 'candidate' | null;
  created_at: string;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  signInWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  forceLogout: () => Promise<void>;
  updateUserType: (userType: 'recruiter' | 'candidate') => Promise<void>;
  extendSession: () => void;
  isAuthenticated: boolean;
  isRecruiter: boolean;
  isCandidate: boolean;
  supabaseUser: any;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [supabaseUser, setSupabaseUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [sessionTimeout, setSessionTimeout] = useState<NodeJS.Timeout | null>(null);

  useEffect(() => {
    console.log('Auth useEffect running');
    
    // Set loading timeout to prevent infinite loading
    const loadingTimeout = setTimeout(() => {
      console.log('Loading timeout reached, setting loading to false');
      setLoading(false);
    }, 10000); // 10 second timeout
    
    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      console.log('Initial session:', session?.user?.email || 'No session');
      clearTimeout(loadingTimeout);
      
      if (session?.user) {
        setSupabaseUser(session.user);
        fetchUserProfile(session.user.id);
        setupSessionTimeout();
      } else {
        console.log('No initial session, setting loading to false');
        setLoading(false);
      }
    }).catch((error) => {
      console.error('Error getting initial session:', error);
      clearTimeout(loadingTimeout);
      setLoading(false);
    });

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      console.log('Auth state change:', event, session?.user?.email || 'No user');
      clearTimeout(loadingTimeout);
      
      if (event === 'SIGNED_OUT') {
        console.log('User signed out, clearing state');
        clearSessionTimeout();
        setSupabaseUser(null);
        setUser(null);
        setLoading(false);
        return;
      }
      
      if (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED') {
        if (session?.user) {
          console.log('User signed in, setting up session');
          setSupabaseUser(session.user);
          setupSessionTimeout();
          await fetchUserProfile(session.user.id);
        }
        return;
      }
      
      if (session?.user) {
        setSupabaseUser(session.user);
        setupSessionTimeout();
        await fetchUserProfile(session.user.id);
      } else {
        clearSessionTimeout();
        setSupabaseUser(null);
        setUser(null);
        setLoading(false);
      }
    });

    return () => {
      subscription.unsubscribe();
      clearTimeout(loadingTimeout);
      clearSessionTimeout();
    };
  }, []);

  const setupSessionTimeout = () => {
    clearSessionTimeout();
    // Set session timeout for 2 hours (7200000 ms)
    const timeout = setTimeout(() => {
      console.log('Session timeout reached, logging out');
      logout();
    }, 7200000);
    setSessionTimeout(timeout);
  };

  const clearSessionTimeout = () => {
    if (sessionTimeout) {
      clearTimeout(sessionTimeout);
      setSessionTimeout(null);
    }
  };

  const extendSession = () => {
    console.log('Extending session');
    setupSessionTimeout();
  };

  const forceLogout = async () => {
    try {
      console.log('Force logout initiated - clearing all auth data');
      
      // Clear session timeout
      clearSessionTimeout();
      
      // Clear local state immediately
      setUser(null);
      setSupabaseUser(null);
      
      // Sign out from Supabase
      await supabase.auth.signOut({ scope: 'global' });
      
      // Clear all storage
      localStorage.clear();
      sessionStorage.clear();
      
      // Clear all cookies including Google OAuth
      document.cookie.split(";").forEach(function(c) { 
        document.cookie = c.replace(/^ +/, "").replace(/=.*/, "=;expires=" + new Date().toUTCString() + ";path=/"); 
      });
      
      // Clear Google OAuth specific cookies
      const googleDomains = ['.google.com', '.accounts.google.com', '.googleapis.com'];
      googleDomains.forEach(domain => {
        document.cookie = `session_state=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/; domain=${domain};`;
        document.cookie = `oauth_token=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/; domain=${domain};`;
      });
      
      // Clear Supabase specific storage
      Object.keys(localStorage).forEach(key => {
        if (key.startsWith('sb-')) {
          localStorage.removeItem(key);
        }
      });
      
      // Force complete reload to clear any cached auth state
      window.location.replace('/');
      
    } catch (error) {
      console.error('Error during force logout:', error);
      // Force clear everything anyway
      clearSessionTimeout();
      localStorage.clear();
      sessionStorage.clear();
      window.location.replace('/');
    }
  };





  const signInWithGoogle = async () => {
    try {
      console.log('Initiating Google sign in...');
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${window.location.origin}/auth/callback`,
          queryParams: {
            prompt: 'select_account'
          }
        }
      });
      
      if (error) {
        console.error('OAuth error:', error);
        throw error;
      }
      
      console.log('OAuth initiated successfully:', data);
    } catch (error) {
      console.error('Error signing in with Google:', error);
      throw error;
    }
  };

  const fetchUserProfile = async (userId: string) => {
    try {
      console.log('Fetching user profile for:', userId);
      
      // Add timeout to prevent hanging
      const timeoutPromise = new Promise((_, reject) => 
        setTimeout(() => reject(new Error('Profile fetch timeout')), 5000)
      );
      
      const fetchPromise = supabase
        .from('users')
        .select('*')
        .eq('id', userId)
        .single();
      
      const { data, error } = await Promise.race([fetchPromise, timeoutPromise]) as any;

      console.log('User profile response:', { data, error });

      if (error && error.code === 'PGRST116') {
        console.log('User not found, setting to null for role selection');
        setUser(null);
      } else if (error) {
        console.error('Error fetching user profile:', error);
        setUser(null);
      } else {
        console.log('User found:', data);
        setUser(data);
      }
    } catch (error) {
      console.error('Error in fetchUserProfile:', error);
      setUser(null);
    } finally {
      console.log('Setting loading to false');
      setLoading(false);
    }
  };

  const updateUserType = async (userType: 'recruiter' | 'candidate') => {
    if (!supabaseUser) return;

    try {
      let { data, error } = await supabase
        .from('users')
        .update({ user_type: userType })
        .eq('id', supabaseUser.id)
        .select()
        .single();

      if (error && error.code === 'PGRST116') {
        console.log('Creating user record during type selection');
        const { data: newUser, error: insertError } = await supabase
          .from('users')
          .insert({
            id: supabaseUser.id,
            email: supabaseUser.email,
            user_type: userType
          })
          .select()
          .single();
          
        if (insertError) {
          console.error('Error creating user during type selection:', insertError);
          throw insertError;
        }
        data = newUser;
      } else if (error) {
        throw error;
      }

      setUser(data);
    } catch (error) {
      console.error('Error updating user type:', error);
      throw error;
    }
  };



  const logout = async () => {
    try {
      console.log('Logout initiated');
      
      // Clear session timeout
      clearSessionTimeout();
      
      // Clear local state immediately
      setUser(null);
      setSupabaseUser(null);
      
      // Sign out from Supabase with global scope
      await supabase.auth.signOut({ scope: 'global' });
      
      // Clear all storage
      localStorage.clear();
      sessionStorage.clear();
      
      // Clear all cookies
      document.cookie.split(";").forEach(function(c) { 
        document.cookie = c.replace(/^ +/, "").replace(/=.*/, "=;expires=" + new Date().toUTCString() + ";path=/"); 
      });
      
      // Clear Supabase specific storage
      Object.keys(localStorage).forEach(key => {
        if (key.startsWith('sb-')) {
          localStorage.removeItem(key);
        }
      });
      
      // Force complete reload
      window.location.replace('/');
      
    } catch (error) {
      console.error('Error during logout:', error);
      // Force clear everything anyway
      clearSessionTimeout();
      localStorage.clear();
      sessionStorage.clear();
      window.location.replace('/');
    }
  };

  const value: AuthContextType = {
    user,
    loading,
    signInWithGoogle,
    logout,
    forceLogout,
    updateUserType,
    extendSession,
    isAuthenticated: !!supabaseUser && !!user?.user_type,
    isRecruiter: user?.user_type === 'recruiter',
    isCandidate: user?.user_type === 'candidate',
    supabaseUser,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

export { supabase };