import { useState, useCallback, createContext, useContext, ReactNode } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { SurpriseCreditClaimModal } from "@/components/wallet/SurpriseCreditClaimModal";

interface SurpriseCredit {
  credits: number;
  action: string;
  transactionId?: string;
}

interface SurpriseCreditContextType {
  triggerSurprise: (credits: number, action: string, probability?: number) => void;
}

const SurpriseCreditContext = createContext<SurpriseCreditContextType | null>(null);

export const SurpriseCreditProvider = ({ children }: { children: ReactNode }) => {
  const { user } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [currentSurprise, setCurrentSurprise] = useState<SurpriseCredit | null>(null);

  const triggerSurprise = useCallback((credits: number, action: string, probability = 0.3) => {
    // Random chance to show the surprise (default 30%)
    if (Math.random() > probability) return;
    
    setCurrentSurprise({ credits, action });
    setIsOpen(true);
  }, []);

  const handleClaim = async () => {
    if (!user || !currentSurprise) return;

    // Create transaction record
    const { data: transaction } = await supabase
      .from("wallet_transactions")
      .insert({
        user_id: user.id,
        type: "credit",
        amount: 0,
        credits: currentSurprise.credits,
        description: `Surprise reward: ${currentSurprise.action}`,
        claimed: false,
      })
      .select()
      .single();

    if (transaction) {
      // Claim the credits
      await supabase.rpc("claim_credits", { transaction_id: transaction.id });
    }
  };

  const handleClose = () => {
    setIsOpen(false);
    setCurrentSurprise(null);
  };

  return (
    <SurpriseCreditContext.Provider value={{ triggerSurprise }}>
      {children}
      {currentSurprise && (
        <SurpriseCreditClaimModal
          isOpen={isOpen}
          onClose={handleClose}
          credits={currentSurprise.credits}
          action={currentSurprise.action}
          onClaim={handleClaim}
        />
      )}
    </SurpriseCreditContext.Provider>
  );
};

export const useSurpriseCreditClaim = () => {
  const context = useContext(SurpriseCreditContext);
  if (!context) {
    throw new Error("useSurpriseCreditClaim must be used within a SurpriseCreditProvider");
  }
  return context;
};
