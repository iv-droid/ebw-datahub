-- Add Stripe Connect account ID to experts table
ALTER TABLE public.experts
ADD COLUMN stripe_connect_account_id TEXT DEFAULT NULL;

-- Add comment for documentation
COMMENT ON COLUMN public.experts.stripe_connect_account_id IS 'Stripe Connected Account ID for automated payouts (e.g., acct_xxx)';