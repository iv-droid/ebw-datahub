/**
 * Post-Assessment Onboarding Flow
 * 
 * 3-step experience after Lite Assessment redirect:
 * 1. "Your Site is Live!" — preview of /u/:username
 * 2. BANXX Wallet Activation — show earned credits
 * 3. Profile Polish — headline/bio edit
 * 
 * Then → Dashboard
 */

import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { useProfileReady } from '@/hooks/useProfileReady';
import { useToast } from '@/hooks/use-toast';
import { SiteLiveScreen } from '@/components/onboarding/SiteLiveScreen';
import { BanxxActivationScreen } from '@/components/onboarding/BanxxActivationScreen';
import { ProfilePolishScreen } from '@/components/onboarding/ProfilePolishScreen';
import { ActivationScreen } from '@/components/onboarding/ActivationScreen';
import { Loader2 } from 'lucide-react';
import { setPageMeta } from '@/lib/seo';

type OnboardingStep = 'site-live' | 'banxx' | 'profile-polish' | 'activation';

interface ProfileData {
  display_name: string | null;
  bio: string | null;
  business_name: string | null;
  industry: string[] | null;
  location: string | null;
  display_belt_color: string | null;
  display_badge_level: string | null;
  user_type: string | null;
}

export default function Onboarding() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { user, loading: authLoading } = useAuth();
  const { toast } = useToast();

  const [step, setStep] = useState<OnboardingStep>('site-live');
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [credits, setCredits] = useState(0);
  const [loadingProfile, setLoadingProfile] = useState(true);

  useEffect(() => {
    setPageMeta({
      title: 'ONE Signal • Activate Your Profile',
      description: 'Your site is live. Activate your BANXX wallet and polish your profile.',
      canonicalPath: '/onboarding',
    });
  }, []);

  // Redirect to auth if not logged in
  useEffect(() => {
    if (!authLoading && !user) {
      const token = searchParams.get('token');
      navigate(`/auth${token ? `?token=${token}` : ''}`, { replace: true });
    }
  }, [authLoading, user, navigate, searchParams]);

  // Fetch profile + wallet data — skip onboarding for existing users
  useEffect(() => {
    if (!user) return;

    const fetchData = async () => {
      setLoadingProfile(true);
      console.log('[Onboarding] Fetching data for user:', user.id, user.email);

      const [profileRes, walletRes] = await Promise.all([
        supabase
          .from('network_profiles')
          .select('display_name, bio, business_name, industry, location, display_belt_color, display_badge_level, user_type, onboarding_status, generated_site_content')
          .eq('user_id', user.id)
          .maybeSingle(),
        supabase
          .from('wallet_balances')
          .select('credits, lifetime_credits')
          .eq('user_id', user.id)
          .maybeSingle(),
      ]);

      const np = profileRes.data;
      if (np) {
        setProfile(np);
        console.log('[Onboarding] Profile found:', np.display_name, 'status:', np.onboarding_status);

        // CRITICAL FIX: If user already has a complete profile, skip to dashboard
        const hasProfile = !!np.display_name;
        const hasAssessmentData = !!np.display_badge_level && np.display_badge_level !== 'emerging';
        const hasCompletedOnboarding = np.onboarding_status === 'complete' || np.onboarding_status === 'in_progress';
        const hasSiteContent = !!np.generated_site_content;

        if (hasProfile && (hasAssessmentData || hasCompletedOnboarding || hasSiteContent)) {
          console.log('[Onboarding] Existing user detected — redirecting to dashboard');
          navigate('/dashboard', { replace: true });
          return;
        }
      }
      if (walletRes.data) {
        setCredits(walletRes.data.credits ?? 0);
      }
      setLoadingProfile(false);
    };

    fetchData();
  }, [user, navigate]);

  const handleProfileUpdate = async (updates: Record<string, unknown>) => {
    if (!user) return;

    try {
      // Use edge function with service role for reliable writes
      const { data, error } = await supabase.functions.invoke('update-user-profile', {
        body: { updates },
      });

      if (error || !data?.success) {
        console.error('Profile update failed:', error || data?.error);
        // Fallback: try direct client update
        const { error: directError } = await supabase
          .from('network_profiles')
          .update({ ...(updates as any), updated_at: new Date().toISOString() })
          .eq('user_id', user.id);

        if (directError) {
          toast({ title: 'Error', description: 'Failed to update profile.', variant: 'destructive' });
          return;
        }
      }

      setProfile(prev => prev ? { ...prev, ...updates } as ProfileData : null);
      toast({ title: 'Updated!', description: 'Your profile has been saved.' });
    } catch (err) {
      console.error('Profile update error:', err);
      toast({ title: 'Error', description: 'Failed to update profile.', variant: 'destructive' });
    }
  };

  const handleFinish = () => {
    setStep('activation');
  };

  // Wrapper that adds profile readiness polling
  function SiteLiveScreenWithReadiness({ user: u, profile: p, onContinue }: { user: any; profile: ProfileData | null; onContinue: () => void }) {
    const { isReady, isChecking, displayName, profileUrl } = useProfileReady(u?.id);
    return (
      <SiteLiveScreen
        displayName={displayName || p?.display_name || 'your-profile'}
        beltColor={p?.display_belt_color || 'white'}
        badgeLevel={p?.display_badge_level || 'emerging'}
        profileReady={isReady}
        profileChecking={isChecking}
        profileUrl={profileUrl}
        onContinue={onContinue}
      />
    );
  }

  if (authLoading || loadingProfile) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <>
      {step === 'site-live' && (
        <SiteLiveScreenWithReadiness
          user={user}
          profile={profile}
          onContinue={() => setStep('banxx')}
        />
      )}
      {step === 'banxx' && (
        <BanxxActivationScreen
          credits={credits}
          onContinue={() => setStep('profile-polish')}
        />
      )}
      {step === 'profile-polish' && (
        <ProfilePolishScreen
          profile={profile}
          userId={user?.id || ''}
          onUpdate={handleProfileUpdate}
          onFinish={handleFinish}
        />
      )}
      {step === 'activation' && (
        <ActivationScreen
          displayName={profile?.display_name || null}
          businessName={profile?.business_name || null}
          beltColor={profile?.display_belt_color || 'white'}
          badgeLevel={profile?.display_badge_level || 'emerging'}
          credits={credits}
          profileUrl={profile?.display_name ? `/u/${profile.display_name}` : null}
        />
      )}
    </>
  );
}
