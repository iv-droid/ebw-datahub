-- Add claimed status to wallet_transactions for gamification
-- Auto-claimed types: lite_assessment, banxx_account_setup, signup_bonus
-- Manual claim required for: referral_signup, referral_conversion, etc.

ALTER TABLE public.wallet_transactions 
ADD COLUMN IF NOT EXISTS claimed boolean NOT NULL DEFAULT true;

ALTER TABLE public.wallet_transactions 
ADD COLUMN IF NOT EXISTS claimed_at timestamp with time zone;

-- Update existing transactions: mark referral-related ones as unclaimed for demo
-- (In production, you'd want to reset these properly)
UPDATE public.wallet_transactions 
SET claimed = true, claimed_at = created_at
WHERE reference_type IN ('signup_bonus', 'lite_assessment', 'banxx_account_setup', 'full_assessment');

-- Create function to claim credits
CREATE OR REPLACE FUNCTION public.claim_credits(transaction_id uuid)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  tx_record RECORD;
BEGIN
  -- Get the transaction
  SELECT * INTO tx_record 
  FROM wallet_transactions 
  WHERE id = transaction_id AND user_id = auth.uid() AND claimed = false;
  
  IF NOT FOUND THEN
    RETURN false;
  END IF;
  
  -- Mark as claimed
  UPDATE wallet_transactions 
  SET claimed = true, claimed_at = now()
  WHERE id = transaction_id;
  
  -- Add credits to wallet balance
  UPDATE wallet_balances 
  SET 
    credits = credits + tx_record.credits,
    lifetime_credits = lifetime_credits + tx_record.credits
  WHERE user_id = auth.uid();
  
  RETURN true;
END;
$$;