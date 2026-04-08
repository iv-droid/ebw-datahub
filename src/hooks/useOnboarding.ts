/**
 * useOnboarding Hook
 * 
 * Manages onboarding flow state for first-time users with explicit 3-state model:
 * - NEW: No progress started
 * - IN_PROGRESS: Started wizard but not complete
 * - COMPLETE: Finished onboarding
 * 
 * Alexandra is the ONLY writer of onboarding records.
 */

import { useState, useEffect, useCallback } from "react";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import type { 
  OnboardingStatus, 
  OnboardingStep, 
  OnboardingProgress, 
  OnboardingState,
  ProfileHealthChecklist,
  OnboardingAgent
} from "@/types/onboarding";
import { DEFAULT_PROFILE_HEALTH_CHECKLIST } from "@/types/onboarding";

export function useOnboarding() {
  const { user } = useAuth();
  const [state, setState] = useState<OnboardingState>({
    status: 'new',
    isCompleted: false,
    completedAt: null,
    currentStep: 'welcome',
    progress: {},
    profileHealth: DEFAULT_PROFILE_HEALTH_CHECKLIST,
    isLoading: true,
    hasNetworkProfile: false,
    createdByAgent: 'alexandra',
  });
  const [showOnboarding, setShowOnboarding] = useState(false);

  // Fetch onboarding status
  const fetchOnboardingStatus = useCallback(async () => {
    if (!user) {
      setShowOnboarding(false);
      setState(prev => ({ ...prev, isLoading: false }));
      return;
    }

    try {
      // Fetch both profile data and wallet balance to determine if user is "existing"
      const [profileResult, walletResult] = await Promise.all([
        supabase
          .from('network_profiles')
          .select(`
            onboarding_status,
            onboarding_completed_at, 
            onboarding_step, 
            onboarding_progress,
            onboarding_created_by,
            profile_health_checklist,
            display_name, 
            user_type,
            certification_status
          `)
          .eq('user_id', user.id)
          .maybeSingle(),
        supabase
          .from('wallet_balances')
          .select('credits')
          .eq('user_id', user.id)
          .maybeSingle()
      ]);

      const { data, error } = profileResult;
      const walletData = walletResult.data;

      if (error && error.code !== 'PGRST116') {
        console.error('Error fetching onboarding status:', error);
        setShowOnboarding(false);
        setState(prev => ({ ...prev, isLoading: false }));
        return;
      }

      // If no network profile exists, user is NEW and needs onboarding
      if (!data) {
        setState({
          status: 'new',
          isCompleted: false,
          completedAt: null,
          currentStep: 'welcome',
          progress: {},
          profileHealth: DEFAULT_PROFILE_HEALTH_CHECKLIST,
          isLoading: false,
          hasNetworkProfile: false,
          createdByAgent: 'alexandra',
        });
        setShowOnboarding(true);
        return;
      }

      // Check if user is an existing BANXX user (has profile with display name OR has wallet balance)
      // These users should NOT see the onboarding wizard
      const hasExistingWallet = walletData?.credits !== undefined && walletData.credits > 0;
      const hasCompleteProfile = data.display_name && data.user_type;
      const isExistingBanxxUser = hasExistingWallet || hasCompleteProfile;

      // Derive status from explicit field or fallback to legacy logic
      const explicitStatus = data.onboarding_status as OnboardingStatus | null;
      const legacyIsCompleted = !!data.onboarding_completed_at;
      const legacyStep = data.onboarding_step as OnboardingStep | null;
      
      // Determine final status
      let status: OnboardingStatus;
      if (explicitStatus === 'complete' || legacyIsCompleted || isExistingBanxxUser) {
        // Treat existing BANXX users as "complete" even if they never went through this wizard
        status = 'complete';
      } else if (explicitStatus) {
        status = explicitStatus;
      } else if (legacyStep && legacyStep !== 'welcome') {
        status = 'in_progress';
      } else {
        status = 'new';
      }

      const isCompleted = status === 'complete';
      const progress = (data.onboarding_progress as OnboardingProgress) || {};
      const profileHealth = (data.profile_health_checklist as unknown as ProfileHealthChecklist) || DEFAULT_PROFILE_HEALTH_CHECKLIST;

      setState({
        status,
        isCompleted,
        completedAt: data.onboarding_completed_at ? new Date(data.onboarding_completed_at) : null,
        currentStep: (legacyStep as OnboardingStep) || 'welcome',
        progress,
        profileHealth,
        isLoading: false,
        hasNetworkProfile: true,
        createdByAgent: (data.onboarding_created_by as OnboardingAgent) || 'alexandra',
      });

      // Only show onboarding if NOT complete (and not an existing user)
      setShowOnboarding(!isCompleted);

    } catch (err) {
      console.error('Failed to fetch onboarding status:', err);
      setState(prev => ({ ...prev, isLoading: false }));
    }
  }, [user]);

  useEffect(() => {
    fetchOnboardingStatus();
  }, [fetchOnboardingStatus]);

  /**
   * Update onboarding step (Alexandra writes only)
   * Updates status to 'in_progress' if not already complete
   */
  const updateStep = useCallback(async (step: OnboardingStep, progressUpdate?: Partial<OnboardingProgress>) => {
    if (!user) return false;

    try {
      const newProgress = { ...state.progress, ...progressUpdate };
      const newStatus: OnboardingStatus = step === 'complete' ? 'complete' : 'in_progress';
      
      const { error } = await supabase
        .from('network_profiles')
        .update({
          onboarding_step: step,
          onboarding_progress: newProgress,
          onboarding_status: newStatus,
          onboarding_created_by: 'alexandra', // Alexandra is the only writer
        })
        .eq('user_id', user.id);

      if (error) {
        console.error('Failed to update onboarding step:', error);
        return false;
      }

      setState(prev => ({
        ...prev,
        currentStep: step,
        progress: newProgress,
        status: newStatus,
      }));

      return true;
    } catch (err) {
      console.error('Error updating onboarding step:', err);
      return false;
    }
  }, [user, state.progress]);

  /**
   * Complete onboarding (Alexandra writes only)
   * Sets status to 'complete' and records completion timestamp
   */
  const completeOnboarding = useCallback(async () => {
    if (!user) return false;

    try {
      const { error } = await supabase
        .from('network_profiles')
        .update({
          onboarding_status: 'complete',
          onboarding_completed_at: new Date().toISOString(),
          onboarding_step: 'complete',
          onboarding_progress: {
            ...state.progress,
            welcome_seen: true,
            profile_completed: true,
            persona_selected: true,
            ecosystem_provisioned: true,
          },
          onboarding_created_by: 'alexandra',
        })
        .eq('user_id', user.id);

      if (error) {
        console.error('Failed to complete onboarding:', error);
        return false;
      }

      setState(prev => ({
        ...prev,
        status: 'complete',
        isCompleted: true,
        completedAt: new Date(),
        currentStep: 'complete',
        progress: {
          welcome_seen: true,
          profile_completed: true,
          persona_selected: true,
          ecosystem_provisioned: true,
        },
      }));
      setShowOnboarding(false);

      return true;
    } catch (err) {
      console.error('Error completing onboarding:', err);
      return false;
    }
  }, [user, state.progress]);

  /**
   * Create network profile if it doesn't exist (Alexandra writes only)
   * Sets status to 'in_progress' after profile creation
   */
  const createNetworkProfile = useCallback(async (profileData: {
    displayName: string;
    userType: string;
    businessName?: string;
    location?: string;
  }) => {
    if (!user) return false;

    try {
      const { error } = await supabase
        .from('network_profiles')
        .insert({
          user_id: user.id,
          display_name: profileData.displayName,
          user_type: profileData.userType as any,
          business_name: profileData.businessName || null,
          location: profileData.location || null,
          onboarding_status: 'in_progress',
          onboarding_step: 'persona',
          onboarding_progress: { welcome_seen: true, profile_completed: true },
          onboarding_created_by: 'alexandra',
          profile_health_checklist: {
            ...DEFAULT_PROFILE_HEALTH_CHECKLIST,
            basic_profile: {
              ...DEFAULT_PROFILE_HEALTH_CHECKLIST.basic_profile,
              name: true,
            },
          },
        });

      if (error) {
        console.error('Failed to create network profile:', error);
        return false;
      }

      setState(prev => ({
        ...prev,
        status: 'in_progress',
        hasNetworkProfile: true,
        currentStep: 'persona',
        progress: { welcome_seen: true, profile_completed: true },
      }));

      return true;
    } catch (err) {
      console.error('Error creating network profile:', err);
      return false;
    }
  }, [user]);

  /**
   * Update existing network profile (Alexandra writes only)
   */
  const updateNetworkProfile = useCallback(async (profileData: {
    displayName?: string;
    userType?: string;
    businessName?: string;
    location?: string;
  }) => {
    if (!user) return false;

    try {
      const updateData: Record<string, any> = {};
      if (profileData.displayName) updateData.display_name = profileData.displayName;
      if (profileData.userType) updateData.user_type = profileData.userType;
      if (profileData.businessName !== undefined) updateData.business_name = profileData.businessName || null;
      if (profileData.location !== undefined) updateData.location = profileData.location || null;

      const { error } = await supabase
        .from('network_profiles')
        .update(updateData)
        .eq('user_id', user.id);

      if (error) {
        console.error('Failed to update network profile:', error);
        return false;
      }

      return true;
    } catch (err) {
      console.error('Error updating network profile:', err);
      return false;
    }
  }, [user]);

  /**
   * Update Profile Health checklist item (Alexandra writes only)
   * Uses secure RPC path with authorization + audit
   */
  const updateProfileHealthItem = useCallback(async (
    section: keyof ProfileHealthChecklist,
    item: string,
    value: boolean
  ) => {
    if (!user) return false;

    try {
      // Use secure RPC instead of direct client write
      const { data, error } = await supabase.rpc('update_profile_health_item', {
        p_user_id: user.id,
        p_section: section,
        p_item: item,
        p_value: value,
        p_agent: 'alexandra' as const,
      });

      if (error) {
        console.error('Failed to update profile health via RPC:', error);
        return false;
      }

      const result = data as unknown as { success: boolean; updated_checklist?: ProfileHealthChecklist; error?: string };
      
      if (!result.success) {
        console.error('Profile health update failed:', result.error);
        return false;
      }

      // Update local state with the new checklist from server
      if (result.updated_checklist) {
        setState(prev => ({
          ...prev,
          profileHealth: result.updated_checklist as unknown as ProfileHealthChecklist,
        }));
      } else {
        // Fallback: update local state optimistically
        setState(prev => ({
          ...prev,
          profileHealth: {
            ...prev.profileHealth,
            [section]: {
              ...prev.profileHealth[section],
              [item]: value,
            },
          },
        }));
      }

      return true;
    } catch (err) {
      console.error('Error updating profile health:', err);
      return false;
    }
  }, [user]);

  /**
   * Skip onboarding (temporary hide, sets status to in_progress, can resume)
   * Updates status to 'in_progress' so user can resume later
   */
  const skipOnboarding = useCallback(async () => {
    setShowOnboarding(false);
    
    // If user has a network profile and isn't complete, persist in_progress status
    if (user && state.hasNetworkProfile && state.status !== 'complete') {
      try {
        await supabase
          .from('network_profiles')
          .update({
            onboarding_status: 'in_progress',
            onboarding_created_by: 'alexandra',
          })
          .eq('user_id', user.id);
        
        setState(prev => ({
          ...prev,
          status: 'in_progress',
        }));
      } catch (err) {
        console.error('Failed to update skip status:', err);
      }
    }
  }, [user, state.hasNetworkProfile, state.status]);

  /**
   * Resume onboarding (for users who skipped but want to complete)
   */
  const resumeOnboarding = useCallback(() => {
    if (state.status !== 'complete') {
      setShowOnboarding(true);
    }
  }, [state.status]);

  return {
    state,
    showOnboarding,
    updateStep,
    completeOnboarding,
    createNetworkProfile,
    updateNetworkProfile,
    updateProfileHealthItem,
    skipOnboarding,
    resumeOnboarding,
    refetch: fetchOnboardingStatus,
  };
}

// Re-export types for convenience
export type { OnboardingStatus, OnboardingStep, OnboardingProgress, OnboardingState };
