-- Commerce & ONE Board readiness fields for network_profiles
ALTER TABLE public.network_profiles
  ADD COLUMN IF NOT EXISTS offers JSONB DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS pricing JSONB DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS stripe_account_id TEXT DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS stripe_connected BOOLEAN DEFAULT false,
  ADD COLUMN IF NOT EXISTS payout_ready BOOLEAN DEFAULT false,
  ADD COLUMN IF NOT EXISTS earnings_total_cents INTEGER DEFAULT 0,
  ADD COLUMN IF NOT EXISTS platform_fee_cents INTEGER DEFAULT 0,
  ADD COLUMN IF NOT EXISTS one_board_visible BOOLEAN DEFAULT false,
  ADD COLUMN IF NOT EXISTS one_board_status TEXT DEFAULT 'unlisted',
  ADD COLUMN IF NOT EXISTS marketplace_ready BOOLEAN DEFAULT false,
  ADD COLUMN IF NOT EXISTS has_active_offers BOOLEAN DEFAULT false,
  ADD COLUMN IF NOT EXISTS pricing_visible BOOLEAN DEFAULT false,
  ADD COLUMN IF NOT EXISTS investor_visible BOOLEAN DEFAULT false;

-- Add comment for documentation
COMMENT ON COLUMN public.network_profiles.offers IS 'Array of offer objects: [{title, description, price_cents, currency, is_active}]';
COMMENT ON COLUMN public.network_profiles.pricing IS 'Pricing config: {hourly_rate, packages: [...], currency}';
COMMENT ON COLUMN public.network_profiles.one_board_status IS 'unlisted | pending_review | listed | featured';
COMMENT ON COLUMN public.network_profiles.stripe_account_id IS 'Stripe Connect account ID for payouts';
