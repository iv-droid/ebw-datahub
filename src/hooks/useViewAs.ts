/**
 * useViewAs — Admin impersonation hook
 * 
 * When a hub_admin navigates to /dashboard?view_as=<user_id> or /wallet?view_as=<user_id>,
 * this hook returns the target user's ID instead of the admin's own.
 * Non-admins or missing param returns the logged-in user's ID.
 */

import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';

interface ViewAsState {
  /** The effective user ID to use for all queries */
  effectiveUserId: string | undefined;
  /** The target user's profile info (when viewing as someone else) */
  viewAsProfile: { full_name: string; email: string } | null;
  /** Whether we're currently in view-as mode */
  isViewingAs: boolean;
  /** Loading state */
  loading: boolean;
}

export function useViewAs(): ViewAsState {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const viewAsId = searchParams.get('view_as');
  const [isAdmin, setIsAdmin] = useState(false);
  const [viewAsProfile, setViewAsProfile] = useState<{ full_name: string; email: string } | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!user?.id || !viewAsId) {
      setLoading(false);
      return;
    }

    const checkAdminAndFetchTarget = async () => {
      setLoading(true);
      try {
        // Check if current user is hub_admin
        const { data: role } = await supabase
          .from('user_roles')
          .select('role')
          .eq('user_id', user.id)
          .eq('role', 'hub_admin')
          .maybeSingle();

        if (!role) {
          console.warn('View-as attempted by non-admin');
          setIsAdmin(false);
          setLoading(false);
          return;
        }

        setIsAdmin(true);

        // Fetch the target user's profile
        const { data: profile } = await supabase
          .from('profiles')
          .select('full_name, email')
          .eq('id', viewAsId)
          .maybeSingle();

        if (profile) {
          setViewAsProfile(profile);
        }
      } catch (err) {
        console.error('View-as check failed:', err);
      } finally {
        setLoading(false);
      }
    };

    checkAdminAndFetchTarget();
  }, [user?.id, viewAsId]);

  const isViewingAs = !!viewAsId && isAdmin;

  return {
    effectiveUserId: isViewingAs ? viewAsId : user?.id,
    viewAsProfile: isViewingAs ? viewAsProfile : null,
    isViewingAs,
    loading,
  };
}
