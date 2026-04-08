import { useEffect, useState, useMemo } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { WelcomeScreen } from '@/components/assessment/WelcomeScreen';
import { UserTypeScreen } from '@/components/assessment/UserTypeScreen';
import { ConversationalAssessment, AssessmentResult } from '@/components/assessment/ConversationalAssessment';
import { LiteAssessment, LiteAssessmentResult } from '@/components/assessment/LiteAssessment';
import { BadgeResultScreen } from '@/components/assessment/BadgeResultScreen';
import { LeadCaptureScreen } from '@/components/assessment/LeadCaptureScreen';
import { ActivationScreen } from '@/components/assessment/ActivationScreen';
import { calculateBadgeFromConversation, getNetworkUserTypeFromConversation } from '@/lib/calculateFromConversation';
import { UserProfile, BadgeResult } from '@/types/assessment';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { FounderDimensionScores, BusinessDimensionScores } from '@/types/spiderGraph';
import { setPageMeta } from '@/lib/seo';
import { Loader2 } from 'lucide-react';

type Screen = 'welcome' | 'userType' | 'conversation' | 'results' | 'capture' | 'activation' | 'complete';

interface ConversationalData {
  journey_stage: string;
  industry?: string;
  readiness: string;
  motivations?: string[];
  focus_area: string;
  business_duration: number;
  revenue_level: number;
  prior_experience: string;
  prior_revenue_level?: number;
  funding_history?: number;
  business_goal: number;
  biggest_challenge?: string;
  superpower?: string;
  pitch_confidence?: number;
  skill_to_develop?: string;
  network_strength?: number;
  commitment_level?: number;
  // Website / Presence
  site_headline?: string;
  ideal_customer?: string;
  differentiator?: string;
  primary_services?: string;
  primary_cta?: string;
  tone_style?: string;
  hosting_preference?: string;
  has_media?: string;
}

interface AssessmentProps {
  assessmentType?: 'lite' | 'full';
}

const Assessment = ({ assessmentType: initialAssessmentType = 'full' }: AssessmentProps) => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { toast } = useToast();

  const externalSource = useMemo(() => searchParams.get('source') || searchParams.get('utm_source') || null, [searchParams]);
  const referrerCode = useMemo(() => searchParams.get('ref') || searchParams.get('referrer') || null, [searchParams]);

  const initialScreen = initialAssessmentType === 'lite' ? 'conversation' : 'welcome';

  const [currentScreen, setCurrentScreen] = useState<Screen>(initialScreen);
  const [userType, setUserType] = useState<'entrepreneur' | 'capitalPartner' | null>(
    initialAssessmentType === 'lite' ? 'entrepreneur' : null
  );
  const [conversationData, setConversationData] = useState<ConversationalData | null>(null);
  const [liteResult, setLiteResult] = useState<LiteAssessmentResult | null>(null);
  const [badgeResult, setBadgeResult] = useState<BadgeResult | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [founderScores, setFounderScores] = useState<FounderDimensionScores | null>(null);
  const [businessScores, setBusinessScores] = useState<BusinessDimensionScores | null>(null);
  const [assessmentType, setAssessmentType] = useState<'lite' | 'full'>(initialAssessmentType);
  const [currentUserId, setCurrentUserId] = useState<string | undefined>();
  const [isCreatingAccount, setIsCreatingAccount] = useState(false);

  // Get current user
  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      setCurrentUserId(data.user?.id);
    });
  }, []);

  useEffect(() => {
    const isLite = assessmentType === 'lite';
    const base = isLite ? 'Lite Assessment' : 'Full Assessment';
    const screenLabel: Record<Screen, string> = {
      welcome: 'Welcome',
      userType: 'Choose Path',
      conversation: isLite ? 'Lite Assessment Questions' : 'Conversational Assessment',
      results: 'Assessment Results',
      capture: 'Activate ONE Signal',
      activation: 'Ecosystem Activation',
      complete: 'Complete',
    };

    setPageMeta({
      title: `ONE Signal • ${base} • ${screenLabel[currentScreen]}`.slice(0, 60),
      description: 'Take the ONE Signal assessment and activate your profile inside the ONE Ecosystem.'.slice(0, 160),
      canonicalPath: isLite ? '/assessment/lite' : '/assessment/full',
    });
  }, [assessmentType, currentScreen]);

  const handleUserTypeSelect = (type: 'entrepreneur' | 'capitalPartner') => {
    setUserType(type);
    if (type === 'entrepreneur') {
      setCurrentScreen('conversation');
    } else {
      toast({
        title: "Capital Partner Flow",
        description: "Capital partner assessment coming soon. Please contact us directly.",
      });
    }
  };

  const handleConversationComplete = (result: AssessmentResult) => {
    setConversationData(result.data);
    setAssessmentType(result.assessmentType);
    const badgeCalc = calculateBadgeFromConversation(result.data);
    setBadgeResult(badgeCalc);
    if (result.founderScores) setFounderScores(result.founderScores as FounderDimensionScores);
    if (result.businessScores) setBusinessScores(result.businessScores as BusinessDimensionScores);
    setCurrentScreen('results');
  };

  const handleLiteComplete = (result: LiteAssessmentResult) => {
    const data: ConversationalData = { ...result };
    setConversationData(data);
    setLiteResult(result);
    const badgeCalc = calculateBadgeFromConversation(data);
    setBadgeResult(badgeCalc);

    if (currentUserId) {
      // Logged-in user: save data and go to activation
      saveAssessmentData(currentUserId, result, badgeCalc).then(() => {
        setCurrentScreen('activation');
      });
    } else {
      // Not logged in: show results, then require account creation
      setCurrentScreen('results');
    }
  };

  /**
   * Persist assessment data, badge, and credits for an authenticated user.
   * This is called AFTER account creation (or for already-logged-in users).
   */
  const saveAssessmentData = async (
    userId: string,
    result: LiteAssessmentResult,
    badgeCalc: BadgeResult,
  ) => {
    try {
      const networkUserType = getNetworkUserTypeFromConversation(result.prior_experience);

      const { data: existingNp } = await supabase
        .from('network_profiles')
        .select('user_id')
        .eq('user_id', userId)
        .maybeSingle();

      const badgePayload: Record<string, any> = {
        user_id: userId,
        user_type: networkUserType,
        badge_level: badgeCalc.badge,
        belt_color: badgeCalc.belt,
        prior_experience_type: badgeCalc.priorExperience,
        prior_experience_level: badgeCalc.priorExperienceLevel,
        assessment_score: badgeCalc.score,
      };

      if (existingNp) {
        await supabase.from('network_profiles')
          .update(badgePayload as any)
          .eq('user_id', userId);
      } else {
        const { data: { user } } = await supabase.auth.getUser();
        const slug = (user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'member')
          .toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '').replace(/-+/g, '-').replace(/^-|-$/g, '');
        badgePayload.display_name = slug;
        badgePayload.is_active = true;
        badgePayload.onboarding_status = 'in_progress';
        badgePayload.onboarding_step = 'assessment_complete';
        await supabase.from('network_profiles')
          .insert(badgePayload as any);
      }

      // Store assessment data
      await supabase.from('assessment_data').upsert({
        user_id: userId,
        source: externalSource ? `external:${externalSource}` : (assessmentType === 'lite' ? 'lite' : 'full'),
        industry: undefined,
        overall_score: badgeCalc.score,
        raw_data: {
          ...result,
          referrer_code: referrerCode,
          external_source: externalSource,
          assessment_type: assessmentType,
        } as any,
        completed_at: new Date().toISOString(),
        status: 'completed',
      });

      // Award credits (idempotent — won't double-award)
      const { data: existingTx } = await supabase
        .from('wallet_transactions')
        .select('id')
        .eq('user_id', userId)
        .eq('reference_type', 'lite_assessment')
        .maybeSingle();

      if (!existingTx) {
        const { data: wallet } = await supabase
          .from('wallet_balances')
          .select('credits, lifetime_credits')
          .eq('user_id', userId)
          .maybeSingle();

        if (wallet) {
          await supabase.from('wallet_balances').update({
            credits: wallet.credits + 25,
            lifetime_credits: wallet.lifetime_credits + 25,
          }).eq('user_id', userId);
        }

        await supabase.from('wallet_transactions').insert({
          user_id: userId,
          type: 'credit',
          amount: 0,
          credits: 25,
          description: externalSource
            ? `Lite Assessment Completed via ${externalSource} ⚡`
            : 'Lite Assessment Completed - Signal activated! ⚡',
          reference_type: 'lite_assessment',
          claimed: true,
          claimed_at: new Date().toISOString(),
        });
      }
    } catch (error) {
      console.error('[Assessment] Error saving assessment data:', error);
      throw error; // Re-throw so caller can handle
    }
  };

  /**
   * HARDENED: Create a real auth account, persist ALL data, handle referrals.
   * This is the critical "spine" function — if anything fails, the user sees an error.
   */
  const handleLeadCaptureComplete = async (profile: UserProfile) => {
    if (!badgeResult || !conversationData) {
      toast({ title: 'Error', description: 'Assessment data missing. Please try again.', variant: 'destructive' });
      return;
    }

    setIsCreatingAccount(true);
    setUserProfile(profile);

    try {
      // ── Step 0: Check if already logged in ──
      const { data: { user: existingUser } } = await supabase.auth.getUser();

      let userId: string;

      if (existingUser) {
        // Already authenticated — use existing session
        userId = existingUser.id;
        console.log('[Assessment] Using existing session:', userId);
      } else {
        // ── Step 1: Create auth account ──
        const tempPassword = 'ONE-' + crypto.randomUUID().slice(0, 12) + '!';
        const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
          email: profile.email,
          password: tempPassword,
          options: {
            data: {
              full_name: profile.name,
              referral_code: profile.inviterCode || null,
            },
          },
        });

        if (signUpError) {
          // Handle "user already exists" — sign them in automatically
          if (signUpError.message?.includes('already registered') || signUpError.message?.includes('already been registered')) {
            console.log('[Assessment] User already exists, attempting sign-in...');
            // Try signing in with the temp password we just generated (won't work for old accounts)
            // Fall back to OTP-based sign-in
            const { data: otpData, error: otpError } = await supabase.auth.signInWithOtp({
              email: profile.email,
              options: { shouldCreateUser: false },
            });

            if (otpError) {
              console.warn('[Assessment] OTP sign-in failed, looking up user directly:', otpError);
            }

            // Even without OTP success, look up the profile to link assessment data
            // The user account exists — fetch their ID from profiles
            const { data: existingProfile } = await supabase
              .from('profiles')
              .select('id')
              .eq('email', profile.email)
              .maybeSingle();

            if (existingProfile?.id) {
              userId = existingProfile.id;
              console.log('[Assessment] Found existing user:', userId);

              // Try to sign in — if OTP was sent, user will need to verify later
              // For now, proceed with saving assessment data using the edge function
              setCurrentUserId(userId);

              // Save assessment response linked to this user via edge function
              const slug = profile.name
                .toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '').replace(/-+/g, '-').replace(/^-|-$/g, '');

              await supabase.functions.invoke('update-user-profile', {
                body: {
                  userId: userId,
                  updates: {
                    display_name: slug,
                    business_name: profile.company || null,
                    industry: profile.industry ? [profile.industry] : [],
                    location: profile.location,
                    invited_by_name: profile.invitedByName || null,
                    referral_source: profile.referralSource || externalSource || null,
                  },
                },
              });

              toast({
                title: 'Welcome back! 🎉',
                description: 'Your profile has been updated with your latest assessment.',
              });

              setCurrentScreen('activation');
              setIsCreatingAccount(false);
              return;
            }

            // If we truly can't find them, show a helpful message
            toast({
              title: 'Account found',
              description: 'An account with this email exists. Check your email for a sign-in link, then return to see your profile.',
            });
            setIsCreatingAccount(false);
            return;
          }
          throw new Error(`Account creation failed: ${signUpError.message}`);
        }

        if (!signUpData?.user?.id) {
          throw new Error('Account created but no user ID returned');
        }

        userId = signUpData.user.id;
        console.log('[Assessment] Account created:', userId);
      }

      setCurrentUserId(userId);

      // ── Step 2: Update profile with captured fields ──
      // The trigger handle_new_user_profile creates a base network_profiles row.
      // We update it with the fields captured on this screen.
      const slug = profile.name
        .toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '').replace(/-+/g, '-').replace(/^-|-$/g, '');

      const profileUpdate: Record<string, any> = {
        display_name: slug,
        business_name: profile.company || null,
        industry: profile.industry ? [profile.industry] : [],
        location: profile.location,
        invited_by_name: profile.invitedByName || null,
        referral_source: profile.referralSource || externalSource || null,
      };

      // Use edge function for reliable writes (bypasses RLS timing issues with new accounts)
      const { data: updateResult, error: updateError } = await supabase.functions.invoke('update-user-profile', {
        body: { updates: profileUpdate },
      });

      if (updateError || (updateResult && !updateResult.success)) {
        console.warn('[Assessment] Edge function profile update failed, trying direct:', updateError || updateResult?.error);
        // Fallback: direct update (may work if RLS has propagated)
        const { error: directError } = await supabase
          .from('network_profiles')
          .update(profileUpdate as any)
          .eq('user_id', userId);
        if (directError) {
          console.error('[Assessment] Direct profile update also failed:', directError);
          // Non-fatal: profile will be updated on next login via claim_unclaimed_assessments trigger
        }
      }

      // Set privacy defaults
      await supabase.from('profile_privacy').upsert({
        user_id: userId,
        show_name: true, show_email: false, show_phone: false,
        show_business_name: true, show_location: true,
        show_industry: true, show_badge: true,
        safety_mode: false, visibility_level: 'network_only' as any,
      });

      // ── Step 3: Save assessment data + credits ──
      await saveAssessmentData(userId, liteResult || conversationData as any, badgeResult);

      // ── Step 4: Persist referral attribution ──
      if (profile.inviterCode) {
        await persistReferralAttribution(userId, profile);
      }

      // ── Step 5: Store assessment response for claim_unclaimed_assessments trigger ──
      // (This ensures the data is also linked via the existing trigger infrastructure)
      try {
        const { data: liteAssessment } = await supabase
          .from('assessments')
          .select('id')
          .eq('title', 'Lite Assessment')
          .maybeSingle();

        if (liteAssessment) {
          await supabase.from('assessment_responses').insert({
            assessment_id: liteAssessment.id,
            organization_id: liteAssessment.id, // Required field
            user_id: userId,
            responses: {
              email: profile.email,
              name: profile.name,
              location: profile.location,
              industry: profile.industry,
              company: profile.company,
              invited_by: profile.invitedByName,
              invite_code: profile.inviterCode,
              referral_source: profile.referralSource,
              answers: liteResult || conversationData,
            } as any,
            completed_at: new Date().toISOString(),
          });
        }
      } catch (respErr) {
        // Non-fatal: assessment_data is the primary record
        console.warn('[Assessment] assessment_responses insert failed (non-fatal):', respErr);
      }

      console.log('[Assessment] ✅ Full identity spine complete for user:', userId);
      toast({ title: 'Profile Created!', description: 'Your assessment results have been saved.' });

      // ── Navigate to activation ──
      setCurrentScreen('activation');

    } catch (error: any) {
      console.error('[Assessment] ❌ Critical error in account creation flow:', error);
      toast({
        title: 'Something went wrong',
        description: error.message || 'Failed to create your account. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsCreatingAccount(false);
    }
  };

  /**
   * Write referral attribution to profiles.referred_by AND referrals table.
   * Uses the invite code to find the referrer, then creates durable records.
   */
  const persistReferralAttribution = async (userId: string, profile: UserProfile) => {
    if (!profile.inviterCode) return;

    try {
      // Find referrer by invite code (first 8 chars of their user ID)
      const { data: referrer } = await supabase.rpc('find_profile_by_invite_code', {
        p_code: profile.inviterCode,
      });

      if (!referrer || referrer.length === 0) {
        console.warn('[Assessment] No referrer found for code:', profile.inviterCode);
        return;
      }

      const referrerId = referrer[0].id;
      console.log('[Assessment] Found referrer:', referrerId, referrer[0].full_name);

      // Write to profiles.referred_by
      await supabase.from('profiles')
        .update({ referred_by: referrerId } as any)
        .eq('id', userId);

      // Check if referral already exists (idempotent)
      const { data: existingReferral } = await supabase
        .from('referrals')
        .select('id')
        .eq('referred_user_id', userId)
        .maybeSingle();

      if (!existingReferral) {
        // Create referral record with 20% commission
        await supabase.from('referrals').insert({
          referrer_id: referrerId,
          referred_user_id: userId,
          referred_email: profile.email,
          status: 'signed_up',
          commission_rate: 20.00,
          commission_tier: 'initial', // 20% year 1, changes to 2% via future cron
          referral_started_at: new Date().toISOString(),
        });

        // Award 10 BANXX to referrer
        await supabase.from('wallet_transactions').insert({
          user_id: referrerId,
          type: 'credit',
          amount: 0,
          credits: 10,
          description: `Referral bonus: ${profile.name} joined via your invite code`,
          reference_type: 'referral_signup',
          reference_id: userId,
          claimed: true,
          claimed_at: new Date().toISOString(),
        });

        console.log('[Assessment] ✅ Referral attribution persisted. Referrer:', referrerId);
      }
    } catch (err) {
      console.error('[Assessment] Referral attribution error (non-fatal):', err);
      // Non-fatal: the referral can be reconciled manually
    }
  };

  const getAssessmentAnswers = () => {
    if (!conversationData) return [];
    return [
      { questionId: 'journey_stage', value: 0, optionLabel: conversationData.journey_stage },
      { questionId: 'focus_area', value: 0, optionLabel: conversationData.focus_area },
    ];
  };

  // Loading overlay during account creation
  if (isCreatingAccount) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center gap-4">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
        <p className="text-lg text-muted-foreground font-medium">Creating your account...</p>
        <p className="text-sm text-muted-foreground">Setting up your profile, wallet, and credentials</p>
      </div>
    );
  }

  return (
    <>
      {currentScreen === 'welcome' && (
        <WelcomeScreen onStart={() => setCurrentScreen('userType')} />
      )}
      {currentScreen === 'userType' && (
        <UserTypeScreen
          onSelect={handleUserTypeSelect}
          onBack={() => setCurrentScreen('welcome')}
        />
      )}
      {currentScreen === 'conversation' && assessmentType === 'lite' && (
        <LiteAssessment
          onComplete={handleLiteComplete}
          onBack={() => navigate('/')}
        />
      )}
      {currentScreen === 'conversation' && assessmentType === 'full' && (
        <ConversationalAssessment
          assessmentType={assessmentType}
          onComplete={handleConversationComplete}
          onBack={() => setCurrentScreen('userType')}
        />
      )}
      {currentScreen === 'results' && badgeResult && (
        <BadgeResultScreen
          badge={badgeResult.badge}
          belt={badgeResult.belt}
          score={badgeResult.score}
          priorExperience={badgeResult.priorExperience}
          priorExperienceLevel={badgeResult.priorExperienceLevel}
          badgeColor={badgeResult.badgeColor}
          beltColor={badgeResult.beltColor}
          hasBelt={badgeResult.hasBelt}
          founderScores={founderScores}
          businessScores={businessScores}
          showSpiderGraphs={assessmentType === 'full'}
          onContinue={() => {
            // If logged in, save and go to activation; otherwise MUST capture identity
            if (currentUserId) {
              if (badgeResult && conversationData) {
                saveAssessmentData(currentUserId, liteResult || conversationData as any, badgeResult);
              }
              setCurrentScreen('activation');
            } else {
              setCurrentScreen('capture');
            }
          }}
          onBack={() => {/* Results screen: do not allow going back to questionnaire */}}
        />
      )}
      {currentScreen === 'capture' && badgeResult && (
        <LeadCaptureScreen
          badge={badgeResult.badge}
          belt={badgeResult.belt}
          priorExperience={badgeResult.priorExperience}
          priorExperienceLevel={badgeResult.priorExperienceLevel}
          assessmentAnswers={getAssessmentAnswers()}
          pathSelection={conversationData ? {
            journey: conversationData.journey_stage,
            mindset: conversationData.readiness,
            focus: conversationData.focus_area
          } : null}
          referrerCode={referrerCode}
          referralSource={externalSource}
          industry={conversationData?.industry || liteResult?.industry || null}
          onComplete={handleLeadCaptureComplete}
          onBack={() => setCurrentScreen('results')}
        />
      )}
      {currentScreen === 'activation' && badgeResult && (
        <ActivationScreen
          badge={badgeResult.badge}
          belt={badgeResult.belt}
          score={badgeResult.score}
          priorExperience={badgeResult.priorExperience}
          priorExperienceLevel={badgeResult.priorExperienceLevel}
          badgeColor={badgeResult.badgeColor}
          beltColor={badgeResult.beltColor}
          hasBelt={badgeResult.hasBelt}
          userId={currentUserId}
          conversationData={liteResult}
          onDashboard={() => navigate('/dashboard', { replace: true })}
        />
      )}
      {currentScreen === 'complete' && (
        <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5 flex flex-col items-center justify-center p-6">
          <div className="text-center space-y-4">
            <div className="text-6xl">🎉</div>
            <h1 className="font-display text-3xl font-bold text-foreground">
              Welcome to the Community!
            </h1>
            <p className="text-muted-foreground">
              Redirecting you to your dashboard...
            </p>
          </div>
        </div>
      )}
    </>
  );
};

export default Assessment;
