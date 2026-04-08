-- Create wallet_balances table for credit tracking
CREATE TABLE public.wallet_balances (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  credits INTEGER NOT NULL DEFAULT 0,
  lifetime_credits INTEGER NOT NULL DEFAULT 0,
  cash_balance NUMERIC(10,2) NOT NULL DEFAULT 0,
  lifetime_earnings NUMERIC(10,2) NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(user_id)
);

-- Create wallet_transactions table for transaction history
CREATE TABLE public.wallet_transactions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  type TEXT NOT NULL, -- 'credit_earn', 'credit_spend', 'commission', 'sale', 'referral_bonus', 'activity_reward'
  amount NUMERIC(10,2) NOT NULL,
  credits INTEGER DEFAULT 0,
  description TEXT NOT NULL,
  reference_id UUID, -- links to referral, sale, etc.
  reference_type TEXT, -- 'referral', 'marketplace_sale', 'assessment', 'activity'
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create referrals table for tracking ambassador referrals
CREATE TABLE public.referrals (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  referrer_id UUID NOT NULL, -- the ambassador who referred
  referred_user_id UUID, -- the person who signed up (nullable until they create account)
  referred_email TEXT,
  status TEXT NOT NULL DEFAULT 'pending', -- 'pending', 'signed_up', 'converted', 'paid'
  commission_rate NUMERIC(5,2) NOT NULL DEFAULT 20.00, -- 20%
  total_commission NUMERIC(10,2) NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  converted_at TIMESTAMP WITH TIME ZONE,
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.wallet_balances ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wallet_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.referrals ENABLE ROW LEVEL SECURITY;

-- RLS policies for wallet_balances
CREATE POLICY "Users can view own wallet" ON public.wallet_balances
  FOR SELECT USING (user_id = auth.uid());

CREATE POLICY "Users can update own wallet" ON public.wallet_balances
  FOR UPDATE USING (user_id = auth.uid());

CREATE POLICY "System can insert wallet" ON public.wallet_balances
  FOR INSERT WITH CHECK (user_id = auth.uid());

CREATE POLICY "Hub admins can view all wallets" ON public.wallet_balances
  FOR SELECT USING (has_role(auth.uid(), 'hub_admin'::app_role));

-- RLS policies for wallet_transactions
CREATE POLICY "Users can view own transactions" ON public.wallet_transactions
  FOR SELECT USING (user_id = auth.uid());

CREATE POLICY "System can insert transactions" ON public.wallet_transactions
  FOR INSERT WITH CHECK (user_id = auth.uid());

CREATE POLICY "Hub admins can view all transactions" ON public.wallet_transactions
  FOR SELECT USING (has_role(auth.uid(), 'hub_admin'::app_role));

-- RLS policies for referrals
CREATE POLICY "Users can view own referrals" ON public.referrals
  FOR SELECT USING (referrer_id = auth.uid());

CREATE POLICY "Users can create referrals" ON public.referrals
  FOR INSERT WITH CHECK (referrer_id = auth.uid());

CREATE POLICY "Users can update own referrals" ON public.referrals
  FOR UPDATE USING (referrer_id = auth.uid());

CREATE POLICY "Hub admins can manage all referrals" ON public.referrals
  FOR ALL USING (has_role(auth.uid(), 'hub_admin'::app_role));

-- Create trigger for updated_at
CREATE TRIGGER update_wallet_balances_updated_at
  BEFORE UPDATE ON public.wallet_balances
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

CREATE TRIGGER update_referrals_updated_at
  BEFORE UPDATE ON public.referrals
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();