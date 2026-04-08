-- Auto-apply credits when a wallet_transaction is inserted
-- This eliminates the need for manual claim_credits calls
CREATE OR REPLACE FUNCTION public.auto_apply_wallet_credits()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Only process credit transactions that aren't already claimed
  IF NEW.type = 'credit' AND NEW.credits > 0 AND (NEW.claimed IS NULL OR NEW.claimed = false) THEN
    -- Mark as claimed immediately
    NEW.claimed := true;
    NEW.claimed_at := now();
    
    -- Update wallet balance atomically
    UPDATE public.wallet_balances
    SET 
      credits = credits + NEW.credits,
      lifetime_credits = lifetime_credits + NEW.credits
    WHERE user_id = NEW.user_id;
    
    -- If no wallet exists (edge case), create one
    IF NOT FOUND THEN
      INSERT INTO public.wallet_balances (user_id, credits, lifetime_credits, cash_balance, lifetime_earnings)
      VALUES (NEW.user_id, NEW.credits, NEW.credits, 0, 0)
      ON CONFLICT (user_id) DO UPDATE
      SET credits = wallet_balances.credits + NEW.credits,
          lifetime_credits = wallet_balances.lifetime_credits + NEW.credits;
    END IF;
  END IF;
  
  RETURN NEW;
END;
$$;

-- Attach as BEFORE INSERT trigger so NEW.claimed is set before row is written
CREATE TRIGGER trg_auto_apply_wallet_credits
  BEFORE INSERT ON public.wallet_transactions
  FOR EACH ROW
  EXECUTE FUNCTION public.auto_apply_wallet_credits();