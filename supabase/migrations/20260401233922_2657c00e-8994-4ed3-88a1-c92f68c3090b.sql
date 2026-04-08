
-- 1. Create platform_transactions table for revenue tracking
CREATE TABLE public.platform_transactions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  transaction_type TEXT NOT NULL, -- 'subscription', 'one_time_payment', 'marketplace', 'assessment', 'banxx_pack'
  gross_amount_cents INTEGER NOT NULL DEFAULT 0,
  platform_fee_cents INTEGER NOT NULL DEFAULT 0,
  partner_amount_cents INTEGER NOT NULL DEFAULT 0,
  stripe_fee_cents INTEGER NOT NULL DEFAULT 0,
  net_revenue_cents INTEGER NOT NULL DEFAULT 0,
  stripe_payment_intent_id TEXT,
  stripe_customer_id TEXT,
  status TEXT NOT NULL DEFAULT 'completed', -- 'pending', 'completed', 'refunded', 'failed'
  metadata JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.platform_transactions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own transactions"
ON public.platform_transactions FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

CREATE POLICY "Hub admins can view all transactions"
ON public.platform_transactions FOR SELECT
TO authenticated
USING (public.is_hub_admin(auth.uid()));

CREATE POLICY "Service role can insert transactions"
ON public.platform_transactions FOR INSERT
TO authenticated
WITH CHECK (public.is_hub_admin(auth.uid()));

CREATE INDEX idx_platform_tx_user ON public.platform_transactions(user_id);
CREATE INDEX idx_platform_tx_created ON public.platform_transactions(created_at);
CREATE INDEX idx_platform_tx_type ON public.platform_transactions(transaction_type);

-- 2. Add financial columns to daily_metrics
ALTER TABLE public.daily_metrics
  ADD COLUMN IF NOT EXISTS mrr_cents INTEGER DEFAULT 0,
  ADD COLUMN IF NOT EXISTS new_subscriptions INTEGER DEFAULT 0,
  ADD COLUMN IF NOT EXISTS churn_count INTEGER DEFAULT 0,
  ADD COLUMN IF NOT EXISTS total_credit_liability INTEGER DEFAULT 0,
  ADD COLUMN IF NOT EXISTS gross_margin_pct NUMERIC(5,2) DEFAULT 0,
  ADD COLUMN IF NOT EXISTS arpu_cents INTEGER DEFAULT 0;

-- 3. Add expires_at to wallet_transactions for credit expiration
ALTER TABLE public.wallet_transactions
  ADD COLUMN IF NOT EXISTS expires_at TIMESTAMPTZ;

-- 4. Create trigger to auto-set expires_at on credit transactions
CREATE OR REPLACE FUNCTION public.set_credit_expiration()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  -- Only set expiration on credit (earn) transactions, not debits
  IF NEW.type = 'credit' AND NEW.expires_at IS NULL THEN
    NEW.expires_at := now() + interval '30 days';
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_set_credit_expiration
BEFORE INSERT ON public.wallet_transactions
FOR EACH ROW
EXECUTE FUNCTION public.set_credit_expiration();

-- 5. Trigger for updated_at on platform_transactions
CREATE TRIGGER update_platform_transactions_updated_at
BEFORE UPDATE ON public.platform_transactions
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();
