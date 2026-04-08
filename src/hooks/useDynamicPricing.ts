import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

interface PricingTier {
  amount_cents: number;
  credits: number;
  stripe_price_id: string | null;
}

interface DynamicPricing {
  STARTER: PricingTier;
  GOLD: PricingTier;
  ROSE: PricingTier;
  BLACK: PricingTier;
  FULL_ASSESSMENT: PricingTier;
  ENTERPRISE: PricingTier;
}

const DEFAULT_PRICING: DynamicPricing = {
  STARTER: { amount_cents: 2000, credits: 75, stripe_price_id: 'price_1Syh90LRbJoAZbgHjnCaUj2y' },
  GOLD: { amount_cents: 5900, credits: 200, stripe_price_id: 'price_1Sf5PwLRbJoAZbgHX5kh155V' },
  ROSE: { amount_cents: 19700, credits: 500, stripe_price_id: 'price_1Sf5QHLRbJoAZbgH7EUM3QKg' },
  BLACK: { amount_cents: 49700, credits: 2500, stripe_price_id: 'price_1Sf5QWLRbJoAZbgHwAOHeBJH' },
  FULL_ASSESSMENT: { amount_cents: 19700, credits: 1000, stripe_price_id: 'price_1SwTo7LRbJoAZbgHTqOoIw88' },
  ENTERPRISE: { amount_cents: 500000, credits: 10000, stripe_price_id: null },
};

export function useDynamicPricing() {
  const [pricing, setPricing] = useState<DynamicPricing>(DEFAULT_PRICING);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchPricing = async () => {
      try {
        const { data, error: fetchError } = await supabase
          .from('ecosystem_config')
          .select('config_key, config_value')
          .in('config_key', ['pricing_tier_starter', 'pricing_tier_gold', 'pricing_tier_rose', 'pricing_tier_black', 'pricing_full_assessment', 'pricing_tier_enterprise']);

        if (fetchError) throw fetchError;

        if (data && data.length > 0) {
          const newPricing = { ...DEFAULT_PRICING };
          
          data.forEach((row) => {
            const value = row.config_value as unknown as PricingTier;
            switch (row.config_key) {
              case 'pricing_tier_starter':
                newPricing.STARTER = { ...DEFAULT_PRICING.STARTER, ...value };
                break;
              case 'pricing_tier_gold':
                newPricing.GOLD = { ...DEFAULT_PRICING.GOLD, ...value };
                break;
              case 'pricing_tier_rose':
                newPricing.ROSE = { ...DEFAULT_PRICING.ROSE, ...value };
                break;
              case 'pricing_tier_black':
                newPricing.BLACK = { ...DEFAULT_PRICING.BLACK, ...value };
                break;
              case 'pricing_full_assessment':
                newPricing.FULL_ASSESSMENT = { ...DEFAULT_PRICING.FULL_ASSESSMENT, ...value };
                break;
              case 'pricing_tier_enterprise':
                newPricing.ENTERPRISE = { ...DEFAULT_PRICING.ENTERPRISE, ...value };
                break;
            }
          });

          setPricing(newPricing);
        }
      } catch (err) {
        console.error('Error fetching dynamic pricing:', err);
        setError(err instanceof Error ? err.message : 'Failed to fetch pricing');
      } finally {
        setIsLoading(false);
      }
    };

    fetchPricing();
  }, []);

  // Helper to get price in dollars
  const getPriceInDollars = (tier: keyof DynamicPricing): number => {
    return Math.round(pricing[tier].amount_cents / 100);
  };

  // Helper to get Stripe price ID
  const getStripePriceId = (tier: keyof DynamicPricing): string | null => {
    return pricing[tier].stripe_price_id;
  };

  return {
    pricing,
    isLoading,
    error,
    getPriceInDollars,
    getStripePriceId,
  };
}
