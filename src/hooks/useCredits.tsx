import { createContext, useContext, useState, useCallback, ReactNode, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "./useAuth";

// Pricing tiers with credit allocations
export const PRICING_TIERS = {
  free: { name: "FREE", price: 0, credits: 50, badge: "White/Orange" },
  gold: { name: "GOLD Card", price: 59, credits: 200, badge: "Yellow (Level 3+)" },
  rose: { name: "ROSE Card", price: 197, credits: 500, badge: "Green/Blue" },
  black: { name: "BLACK Card", price: 497, credits: 2500, badge: "Indigo/Black" },
} as const;

// Default credit costs - will be overridden by ecosystem_config
const DEFAULT_CREDIT_COSTS: Record<string, number> = {
  ai_chat: 1,
  voice_input: 2,
  voice_output: 1,
  connection_request: 5,
  profile_boost: 25,
  premium_feature: 10,
  event_access: 15,
  investor_intro: 5,
  strategy_call: 100,
  investor_search: 1,
  investor_scrape: 2,
  show_rsvp: 10,
  show_noshow_penalty: 50,
};

export type CreditAction = "ai_chat" | "voice_input" | "voice_output" | "connection_request" | "profile_boost" | "premium_feature" | "event_access" | "investor_intro" | "strategy_call" | "investor_search" | "investor_scrape" | "show_rsvp" | "show_noshow_penalty";
export type TierKey = keyof typeof PRICING_TIERS;

// Export a mutable CREDIT_COSTS that gets updated from ecosystem_config
export let CREDIT_COSTS: Record<CreditAction, number> = { ...DEFAULT_CREDIT_COSTS } as Record<CreditAction, number>;

interface CreditContextType {
  credits: number;
  tier: TierKey;
  isLoading: boolean;
  canAfford: (action: CreditAction) => boolean;
  getCost: (action: CreditAction) => number;
  checkAndPrompt: (action: CreditAction, actionLabel: string) => boolean;
  showUpgradePrompt: boolean;
  setShowUpgradePrompt: (show: boolean) => void;
  promptData: { action: string; cost: number; shortfall: number } | null;
  refetchCredits: () => void;
}

const CreditContext = createContext<CreditContextType | null>(null);

export const CreditProvider = ({ children }: { children: ReactNode }) => {
  const { user } = useAuth();
  const [showUpgradePrompt, setShowUpgradePrompt] = useState(false);
  const [promptData, setPromptData] = useState<{ action: string; cost: number; shortfall: number } | null>(null);

  // Fetch burn config from ecosystem_config
  const { data: burnConfig } = useQuery({
    queryKey: ["credit-burn-config"],
    queryFn: async () => {
      const { data } = await supabase
        .from("ecosystem_config")
        .select("config_key, config_value")
        .like("config_key", "credit_burn_%");
      
      if (data) {
        const costs: Record<CreditAction, number> = { ...DEFAULT_CREDIT_COSTS } as Record<CreditAction, number>;
        data.forEach(item => {
          const val = item.config_value as { amount?: number };
          const amount = val?.amount ?? 0;
          
          if (item.config_key === "credit_burn_mentor_chat") costs.ai_chat = amount;
          if (item.config_key === "credit_burn_connection_request") costs.connection_request = amount;
          if (item.config_key === "credit_burn_profile_boost") costs.profile_boost = amount;
          if (item.config_key === "credit_burn_premium_content") costs.premium_feature = amount;
          if (item.config_key === "credit_burn_event_access") costs.event_access = amount;
          if (item.config_key === "credit_burn_investor_intro") costs.investor_intro = amount;
          if (item.config_key === "credit_burn_strategy_call") costs.strategy_call = amount;
          if (item.config_key === "credit_burn_investor_search") costs.investor_search = amount;
          if (item.config_key === "credit_burn_investor_scrape") costs.investor_scrape = amount;
        });
        // Update the exported CREDIT_COSTS
        CREDIT_COSTS = costs;
        return costs;
      }
      return DEFAULT_CREDIT_COSTS as Record<CreditAction, number>;
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  // Use dynamic costs from DB or defaults
  const creditCosts = burnConfig || DEFAULT_CREDIT_COSTS;

  const { data: walletData, isLoading, refetch: refetchCredits } = useQuery({
    queryKey: ["wallet-credits", user?.id],
    queryFn: async () => {
      if (!user?.id) throw new Error('No user — will retry');
      
      const { data: session } = await supabase.auth.getSession();
      if (!session?.session) {
        console.warn('[useCredits] No auth session — throwing to retry');
        throw new Error('No auth session — will retry');
      }

      const { data: wallet, error } = await supabase
        .from("wallet_balances")
        .select("credits")
        .eq("user_id", user.id)
        .maybeSingle();

      if (error) {
        console.error('[useCredits] wallet fetch error:', error);
        throw error;
      }

      if (!wallet) {
        console.warn('[useCredits] wallet returned null for userId:', user.id, 'session present:', !!session?.session);
      }

      // Return actual DB value — never fabricate a number
      const credits = wallet?.credits;
      
      return { credits, tier: "free" as TierKey };
    },
    enabled: !!user?.id,
    staleTime: 0,
    gcTime: 0,
    refetchOnMount: 'always',
    refetchOnWindowFocus: true,
    retry: 3,
    retryDelay: (attempt) => Math.min(500 * 2 ** attempt, 3000),
  });

  // Credits: undefined means not yet loaded, null means DB returned null, number means real value
  const credits = walletData?.credits ?? undefined;
  const tier = walletData?.tier ?? "free";

  const getCost = useCallback((action: CreditAction): number => {
    return creditCosts[action] ?? DEFAULT_CREDIT_COSTS[action];
  }, [creditCosts]);

  const canAfford = useCallback((action: CreditAction): boolean => {
    if (credits === undefined || credits === null) return false; // Not loaded yet — don't allow
    return credits >= (creditCosts[action] ?? DEFAULT_CREDIT_COSTS[action]);
  }, [credits, creditCosts]);

  const checkAndPrompt = useCallback((action: CreditAction, actionLabel: string): boolean => {
    const cost = creditCosts[action] ?? DEFAULT_CREDIT_COSTS[action];
    const currentCredits = credits ?? 0;
    if (currentCredits >= cost) {
      return true; // Can proceed
    }
    
    // Not enough credits - show upgrade prompt
    setPromptData({
      action: actionLabel,
      cost,
      shortfall: cost - currentCredits,
    });
    setShowUpgradePrompt(true);
    return false;
  }, [credits, creditCosts]);

  return (
    <CreditContext.Provider
      value={{
        credits: credits ?? 0, // For context consumers that need a number; UI components should check isLoading
        tier,
        isLoading,
        canAfford,
        getCost,
        checkAndPrompt,
        showUpgradePrompt,
        setShowUpgradePrompt,
        promptData,
        refetchCredits,
      }}
    >
      {children}
    </CreditContext.Provider>
  );
};

export const useCredits = () => {
  const context = useContext(CreditContext);
  if (!context) {
    throw new Error("useCredits must be used within a CreditProvider");
  }
  return context;
};
