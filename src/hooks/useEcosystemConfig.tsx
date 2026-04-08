import { createContext, useContext, ReactNode, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Json } from "@/integrations/supabase/types";

// Types for ecosystem configuration
export interface CreditEarnConfig {
  signup: number;
  assessment_complete: number;
  profile_complete: number;
  daily_login: number;
  video_watch: number;
  referral_click: number;
  referral_signup: number;
  mentor_chat: number;
  session_attended: number;
  first_connection: number;
  testimonial: number;
  weekly_streak: number;
}

export interface CreditBurnConfig {
  mentor_chat: number;
  premium_content: number;
  profile_boost: number;
  intro_request: number;
  connection_request: number;
  full_assessment: number;
  badge_renewal: number;
}

export interface CommissionConfig {
  referral_first_year: number;
  referral_ongoing: number;
  marketplace: number;
  chapter_leader: number;
}

export interface PricingTierConfig {
  amount_cents: number;
  credits: number;
  stripe_price_id: string | null;
}

export interface CostsConfig {
  ai_per_chat: number;
  ai_per_assessment: number;
}

export interface EcosystemConfig {
  credits: {
    earn: CreditEarnConfig;
    burn: CreditBurnConfig;
  };
  commissions: CommissionConfig;
  pricing: {
    gold: PricingTierConfig;
    rose: PricingTierConfig;
    black: PricingTierConfig;
    assessment: { amount_cents: number; credits: number };
  };
  costs: CostsConfig;
  isLoading: boolean;
  error: Error | null;
  raw: Record<string, { value: Json; category: string; description: string | null }>;
  refetch: () => void;
  updateConfig: (key: string, value: Json) => Promise<void>;
}

// Default values (fallback when DB is unavailable)
const DEFAULT_CONFIG = {
  credits: {
    earn: {
      signup: 50,
      assessment_complete: 75,
      profile_complete: 25,
      daily_login: 2,
      video_watch: 5,
      referral_click: 1,
      referral_signup: 10,
      mentor_chat: 2,
      session_attended: 15,
      first_connection: 10,
      testimonial: 25,
      weekly_streak: 25,
    },
    burn: {
      mentor_chat: 5,
      premium_content: 10,
      profile_boost: 25,
      intro_request: 50,
      connection_request: 15,
      full_assessment: 1000,
      badge_renewal: 100,
    },
  },
  commissions: {
    referral_first_year: 20,
    referral_ongoing: 2,
    marketplace: 20,
    chapter_leader: 50,
  },
  pricing: {
    gold: { amount_cents: 5900, credits: 200, stripe_price_id: null },
    rose: { amount_cents: 19700, credits: 500, stripe_price_id: null },
    black: { amount_cents: 49700, credits: 2500, stripe_price_id: null },
    assessment: { amount_cents: 19700, credits: 1000 },
  },
  costs: {
    ai_per_chat: 2,
    ai_per_assessment: 10,
  },
};

const EcosystemConfigContext = createContext<EcosystemConfig | null>(null);

// Helper to parse config value from DB
const parseConfigValue = (value: Json): number => {
  if (typeof value === 'number') return value;
  if (typeof value === 'object' && value !== null) {
    const obj = value as Record<string, Json>;
    // Handle both { amount: X } and { rate: X } and { amount_cents: X } patterns
    return (obj.amount ?? obj.rate ?? obj.amount_cents ?? obj.platform_rate ?? 0) as number;
  }
  return 0;
};

// Helper to extract pricing tier
const parsePricingTier = (value: Json): PricingTierConfig => {
  if (typeof value === 'object' && value !== null) {
    const obj = value as Record<string, Json>;
    return {
      amount_cents: (obj.amount_cents ?? 0) as number,
      credits: (obj.credits ?? 0) as number,
      stripe_price_id: (obj.stripe_price_id ?? null) as string | null,
    };
  }
  return { amount_cents: 0, credits: 0, stripe_price_id: null };
};

export const EcosystemConfigProvider = ({ children }: { children: ReactNode }) => {
  const queryClient = useQueryClient();

  const { data: rawConfig, isLoading, error, refetch } = useQuery({
    queryKey: ["ecosystem-config"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("ecosystem_config")
        .select("config_key, config_value, category, description");
      
      if (error) throw error;
      
      // Transform to key-value map
      const configMap: Record<string, { value: Json; category: string; description: string | null }> = {};
      data?.forEach((item) => {
        configMap[item.config_key] = {
          value: item.config_value,
          category: item.category,
          description: item.description,
        };
      });
      return configMap;
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  // Mutation for updating config
  const updateMutation = useMutation({
    mutationFn: async ({ key, value }: { key: string; value: Json }) => {
      const { error } = await supabase
        .from("ecosystem_config")
        .update({ config_value: value, updated_at: new Date().toISOString() })
        .eq("config_key", key);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["ecosystem-config"] });
    },
  });

  const updateConfig = async (key: string, value: Json) => {
    await updateMutation.mutateAsync({ key, value });
  };

  // Build structured config from raw data
  const config = useMemo<EcosystemConfig>(() => {
    const raw = rawConfig || {};
    const getValue = (key: string): number => {
      if (raw[key]) return parseConfigValue(raw[key].value);
      return 0;
    };
    const getPricing = (key: string): PricingTierConfig => {
      if (raw[key]) return parsePricingTier(raw[key].value);
      return DEFAULT_CONFIG.pricing.gold;
    };

    return {
      credits: {
        earn: {
          signup: getValue("credit_award_signup") || DEFAULT_CONFIG.credits.earn.signup,
          assessment_complete: getValue("credit_award_assessment_complete") || DEFAULT_CONFIG.credits.earn.assessment_complete,
          profile_complete: getValue("credit_award_profile_complete") || DEFAULT_CONFIG.credits.earn.profile_complete,
          daily_login: getValue("credit_award_daily_login") || DEFAULT_CONFIG.credits.earn.daily_login,
          video_watch: getValue("credit_award_video_watch") || DEFAULT_CONFIG.credits.earn.video_watch,
          referral_click: getValue("credit_award_referral_click") || DEFAULT_CONFIG.credits.earn.referral_click,
          referral_signup: getValue("credit_award_referral_signup") || DEFAULT_CONFIG.credits.earn.referral_signup,
          // These don't exist in DB yet, use defaults
          mentor_chat: DEFAULT_CONFIG.credits.earn.mentor_chat,
          session_attended: DEFAULT_CONFIG.credits.earn.session_attended,
          first_connection: DEFAULT_CONFIG.credits.earn.first_connection,
          testimonial: DEFAULT_CONFIG.credits.earn.testimonial,
          weekly_streak: DEFAULT_CONFIG.credits.earn.weekly_streak,
        },
        burn: {
          mentor_chat: getValue("credit_burn_mentor_chat") || DEFAULT_CONFIG.credits.burn.mentor_chat,
          premium_content: getValue("credit_burn_premium_content") || DEFAULT_CONFIG.credits.burn.premium_content,
          profile_boost: getValue("credit_burn_profile_boost") || DEFAULT_CONFIG.credits.burn.profile_boost,
          intro_request: getValue("credit_burn_intro_request") || DEFAULT_CONFIG.credits.burn.intro_request,
          connection_request: DEFAULT_CONFIG.credits.burn.connection_request,
          full_assessment: DEFAULT_CONFIG.credits.burn.full_assessment,
          badge_renewal: DEFAULT_CONFIG.credits.burn.badge_renewal,
        },
      },
      commissions: {
        referral_first_year: getValue("commission_referral_first_year") || DEFAULT_CONFIG.commissions.referral_first_year,
        referral_ongoing: getValue("commission_referral_ongoing") || DEFAULT_CONFIG.commissions.referral_ongoing,
        marketplace: getValue("commission_marketplace") || DEFAULT_CONFIG.commissions.marketplace,
        chapter_leader: getValue("commission_chapter_leader") || DEFAULT_CONFIG.commissions.chapter_leader,
      },
      pricing: {
        gold: getPricing("pricing_tier_gold"),
        rose: getPricing("pricing_tier_rose"),
        black: getPricing("pricing_tier_black"),
        assessment: {
          amount_cents: DEFAULT_CONFIG.pricing.assessment.amount_cents,
          credits: DEFAULT_CONFIG.pricing.assessment.credits,
        },
      },
      costs: {
        ai_per_chat: getValue("cost_ai_per_chat") || DEFAULT_CONFIG.costs.ai_per_chat,
        ai_per_assessment: getValue("cost_ai_per_assessment") || DEFAULT_CONFIG.costs.ai_per_assessment,
      },
      isLoading,
      error: error as Error | null,
      raw,
      refetch,
      updateConfig,
    };
  }, [rawConfig, isLoading, error, refetch, updateConfig]);

  return (
    <EcosystemConfigContext.Provider value={config}>
      {children}
    </EcosystemConfigContext.Provider>
  );
};

export const useEcosystemConfig = () => {
  const context = useContext(EcosystemConfigContext);
  if (!context) {
    throw new Error("useEcosystemConfig must be used within an EcosystemConfigProvider");
  }
  return context;
};

// Standalone hook for components that don't need the provider
export const useEcosystemConfigQuery = () => {
  return useQuery({
    queryKey: ["ecosystem-config"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("ecosystem_config")
        .select("config_key, config_value, category, description");
      if (error) throw error;
      return data;
    },
    staleTime: 5 * 60 * 1000,
  });
};

// Credit value abstraction - returns display string, not dollar value
// This is the Lovable approach: credits are abstract units
export const formatCredits = (credits: number): string => {
  if (credits >= 1000) return `${(credits / 1000).toFixed(1)}K`;
  return credits.toString();
};

// Get credit "tier" for UI styling (not dollar value)
export const getCreditTier = (credits: number): "low" | "medium" | "high" | "premium" => {
  if (credits < 25) return "low";
  if (credits < 100) return "medium";
  if (credits < 500) return "high";
  return "premium";
};
