-- Update the handle_new_user_wallet function to label it as BANXX account setup (50 credits)
CREATE OR REPLACE FUNCTION public.handle_new_user_wallet()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Create wallet_balance record with 50 BANXX account credits
  INSERT INTO public.wallet_balances (user_id, credits, lifetime_credits, cash_balance, lifetime_earnings)
  VALUES (NEW.id, 50, 50, 0, 0)
  ON CONFLICT (user_id) DO NOTHING;
  
  -- Record the BANXX account setup transaction (not "welcome bonus")
  INSERT INTO public.wallet_transactions (user_id, type, amount, credits, description, reference_type, claimed, claimed_at)
  VALUES (NEW.id, 'credit', 0, 50, 'BANXX Account Created - Your journey begins! 🚀', 'banxx_account_setup', true, now());
  
  RETURN NEW;
END;
$$;