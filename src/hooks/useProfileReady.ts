/**
 * useProfileReady — polls network_profiles until the user's profile exists
 * with a valid display_name slug. Used by onboarding to gate the "See My Profile" CTA.
 */
import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';

interface ProfileReadyResult {
  isReady: boolean;
  isChecking: boolean;
  displayName: string | null;
  profileUrl: string | null;
  retry: () => void;
}

export function useProfileReady(userId: string | undefined): ProfileReadyResult {
  const [isReady, setIsReady] = useState(false);
  const [isChecking, setIsChecking] = useState(true);
  const [displayName, setDisplayName] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  const retry = useCallback(() => setAttempt(prev => prev + 1), []);

  useEffect(() => {
    if (!userId) {
      setIsChecking(false);
      return;
    }

    let cancelled = false;
    let pollCount = 0;
    const maxPolls = 10;
    const pollInterval = 2000;

    const checkProfile = async () => {
      const { data } = await supabase
        .from('network_profiles')
        .select('display_name')
        .eq('user_id', userId)
        .maybeSingle();

      if (cancelled) return;

      if (data?.display_name) {
        setDisplayName(data.display_name);
        setIsReady(true);
        setIsChecking(false);
        return;
      }

      pollCount++;
      if (pollCount < maxPolls) {
        setTimeout(checkProfile, pollInterval);
      } else {
        // Do not create fallback profiles on the client.
        // Provisioning must originate from backend truth only.
        setIsChecking(false);
      }
    };

    setIsChecking(true);
    checkProfile();

    return () => { cancelled = true; };
  }, [userId, attempt]);

  return {
    isReady,
    isChecking,
    displayName,
    profileUrl: displayName ? `/u/${displayName}` : null,
    retry,
  };
}
