import React, { useState, useEffect, createContext, useContext, ReactNode } from 'react';
import { User, Session } from '@supabase/supabase-js';
import { supabase } from '@/integrations/supabase/client';
import { queryClient } from '@/lib/queryClient';

interface AuthContextType {
  user: User | null;
  session: Session | null;
  loading: boolean;
  signUp: (email: string, password: string, fullName: string, referralCode?: string) => Promise<{ error: Error | null }>;
  signIn: (email: string, password: string) => Promise<{ error: Error | null }>;
  signOut: () => Promise<void>;
  isHubAdmin: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [isHubAdmin, setIsHubAdmin] = useState(false);

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, session) => {
        setSession(session);
        setUser(session?.user ?? null);
        setLoading(false);

        // Invalidate wallet queries on any auth transition to prevent stale cached nulls
        if (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED' || event === 'SIGNED_OUT') {
          console.log('[useAuth] Auth transition:', event, '— invalidating wallet queries');
          queryClient.invalidateQueries({ queryKey: ['wallet-balance'] });
          queryClient.invalidateQueries({ queryKey: ['wallet-credits'] });
        }

        // Log login activity on SIGNED_IN, TOKEN_REFRESHED, and INITIAL_SESSION
        if ((event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED' || event === 'INITIAL_SESSION') && session?.user) {
          const eventType = event === 'SIGNED_IN' ? 'login' : event === 'TOKEN_REFRESHED' ? 'session_refresh' : 'initial_session';
          const u = session.user;
          supabase.from('auth_activity_log').insert({
            user_id: u.id,
            email: u.email || null,
            full_name: u.user_metadata?.full_name || null,
            event_type: eventType,
            auth_provider: u.app_metadata?.provider || 'email',
            session_id: session.access_token?.substring(0, 20) || null,
            user_agent: navigator.userAgent || null,
          }).then(({ error }) => {
            if (error) console.warn('[useAuth] Failed to log activity:', error.message);
          });
        }

        if (session?.user) {
          setTimeout(() => {
            checkHubAdmin(session.user.id);
          }, 0);
        } else {
          setIsHubAdmin(false);
        }
      }
    );

    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      setLoading(false);

      if (session?.user) {
        checkHubAdmin(session.user.id);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const checkHubAdmin = async (userId: string) => {
    const { data } = await supabase
      .from('user_roles')
      .select('role')
      .eq('user_id', userId)
      .eq('role', 'hub_admin')
      .maybeSingle();

    setIsHubAdmin(!!data);
  };

  const signUp = async (email: string, password: string, fullName: string, referralCode?: string) => {
    const redirectUrl = `${window.location.origin}/`;
    
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: redirectUrl,
        data: { 
          full_name: fullName,
          referral_code: referralCode || null
        }
      }
    });

    return { error };
  };

  const signIn = async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    return { error };
  };

  const signOut = async () => {
    await supabase.auth.signOut();
  };

  const value = {
    user,
    session,
    loading,
    signUp,
    signIn,
    signOut,
    isHubAdmin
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