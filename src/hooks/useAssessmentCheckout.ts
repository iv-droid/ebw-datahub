import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useDynamicPricing } from '@/hooks/useDynamicPricing';
import { usePPPPricing } from '@/hooks/usePPPPricing';
import { useMembershipTier } from '@/hooks/useMembershipTier';
import { toast } from 'sonner';

const DEFAULT_ASSESSMENT_PRICE_ID = 'price_1SwTo7LRbJoAZbgHTqOoIw88';

export function useAssessmentCheckout() {
  const [loading, setLoading] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const { getStripePriceId } = useDynamicPricing();
  const { getAdjustedPrice } = usePPPPricing();
  const { tier } = useMembershipTier();

  const isGoldPlus = tier && ['gold', 'rose', 'black'].includes(tier);
  const adjustedPrice = getAdjustedPrice(197);

  const getReferrerCode = (): string | null => {
    return sessionStorage.getItem('ebw_referral_code') || null;
  };

  const initiateCheckout = () => {
    setShowConfirm(true);
  };

  const processCheckout = async () => {
    setShowConfirm(false);

    if (isGoldPlus) {
      // Gold+ members go directly to assessment
      window.location.href = '/assessment-success';
      return;
    }

    setLoading(true);
    try {
      const referrerCode = getReferrerCode();
      const { data, error } = await supabase.functions.invoke('create-checkout', {
        body: {
          priceId: getStripePriceId('FULL_ASSESSMENT') || DEFAULT_ASSESSMENT_PRICE_ID,
          mode: 'payment',
          referrerCode,
          productType: 'assessment',
        },
      });

      if (error) throw error;
      if (data?.url) {
        window.location.href = data.url;
      }
    } catch (error: any) {
      console.error('Assessment checkout error:', error);
      toast.error('Failed to start checkout', {
        description: error.message || 'Please try again later.',
      });
    } finally {
      setLoading(false);
    }
  };

  return {
    loading,
    showConfirm,
    setShowConfirm,
    initiateCheckout,
    processCheckout,
    isGoldPlus: !!isGoldPlus,
    adjustedPrice,
  };
}
