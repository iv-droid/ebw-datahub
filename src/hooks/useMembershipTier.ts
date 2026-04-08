import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';

export type MembershipTier = 'free' | 'gold' | 'rose' | 'black';

// Hosting frequency limits by tier
export const HOSTING_LIMITS: Record<MembershipTier, { maxPerYear: number; description: string }> = {
  free: { maxPerYear: 0, description: 'Upgrade to host on ONETV' },
  gold: { maxPerYear: 4, description: 'Up to 4 shows per year (quarterly)' },
  rose: { maxPerYear: 12, description: 'Up to 1 show per month' },
  black: { maxPerYear: Infinity, description: 'Unlimited hosting' },
};

// Maps hosting frequency to minimum required tier
export const FREQUENCY_TIER_REQUIREMENTS: Record<string, MembershipTier> = {
  'weekly': 'black',
  'bi-weekly': 'black',
  'monthly': 'rose',
  'quarterly': 'gold',
  'yearly': 'gold',
  'one-time': 'gold',
};

// Credit costs for hosting if paying with BANXX instead of upgrading
export const FREQUENCY_CREDIT_COSTS: Record<string, number> = {
  'weekly': 500,
  'bi-weekly': 300,
  'monthly': 150,
  'quarterly': 75,
  'yearly': 50,
  'one-time': 25,
};

// Tier hierarchy for comparison
export const TIER_HIERARCHY: Record<MembershipTier, number> = {
  free: 0,
  gold: 1,
  rose: 2,
  black: 3,
};

interface UseMembershipTierReturn {
  tier: MembershipTier;
  loading: boolean;
  canHostFrequency: (frequency: string) => boolean;
  getRequiredTierForFrequency: (frequency: string) => MembershipTier;
  getCreditCostForFrequency: (frequency: string) => number;
  refetch: () => Promise<void>;
}

export function useMembershipTier(): UseMembershipTierReturn {
  const { user } = useAuth();
  const [tier, setTier] = useState<MembershipTier>('free');
  const [loading, setLoading] = useState(true);

  const fetchTier = async () => {
    if (!user?.id) {
      setTier('free');
      setLoading(false);
      return;
    }

    try {
      const { data, error } = await supabase
        .from('network_profiles')
        .select('membership_tier, subscription_status')
        .eq('user_id', user.id)
        .maybeSingle();

      if (error) {
        console.error('Error fetching membership tier:', error);
        setTier('free');
      } else if (data) {
        // Use membership_tier if available, otherwise check subscription_status for backwards compatibility
        if (data.membership_tier && ['gold', 'rose', 'black'].includes(data.membership_tier)) {
          setTier(data.membership_tier as MembershipTier);
        } else if (data.subscription_status === 'active' || data.subscription_status === 'trialing') {
          // Fallback for users who subscribed before tier tracking was added
          // Default to 'gold' for active subscriptions without explicit tier
          setTier('gold');
        } else {
          setTier('free');
        }
      } else {
        setTier('free');
      }
    } catch (err) {
      console.error('Error in useMembershipTier:', err);
      setTier('free');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTier();
  }, [user?.id]);

  const canHostFrequency = (frequency: string): boolean => {
    const requiredTier = FREQUENCY_TIER_REQUIREMENTS[frequency] || 'gold';
    return TIER_HIERARCHY[tier] >= TIER_HIERARCHY[requiredTier];
  };

  const getRequiredTierForFrequency = (frequency: string): MembershipTier => {
    return FREQUENCY_TIER_REQUIREMENTS[frequency] || 'gold';
  };

  const getCreditCostForFrequency = (frequency: string): number => {
    return FREQUENCY_CREDIT_COSTS[frequency] || 50;
  };

  return {
    tier,
    loading,
    canHostFrequency,
    getRequiredTierForFrequency,
    getCreditCostForFrequency,
    refetch: fetchTier,
  };
}
