-- Create trigger to auto-create wallet with starter credits on new user signup
CREATE OR REPLACE FUNCTION public.handle_new_user_wallet()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Create wallet_balance record with 50 starter credits
  INSERT INTO public.wallet_balances (user_id, credits, lifetime_credits, cash_balance, lifetime_earnings)
  VALUES (NEW.id, 50, 50, 0, 0)
  ON CONFLICT (user_id) DO NOTHING;
  
  -- Record the welcome bonus transaction
  INSERT INTO public.wallet_transactions (user_id, type, amount, credits, description, reference_type)
  VALUES (NEW.id, 'credit', 0, 50, 'Welcome bonus - Thank you for joining The ONE Network! 🎉', 'signup_bonus');
  
  RETURN NEW;
END;
$$;

-- Create trigger on auth.users (fires after profile is created)
DROP TRIGGER IF EXISTS on_new_user_wallet ON public.profiles;
CREATE TRIGGER on_new_user_wallet
  AFTER INSERT ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user_wallet();