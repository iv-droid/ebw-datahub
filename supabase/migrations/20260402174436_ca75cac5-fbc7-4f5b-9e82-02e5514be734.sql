
-- Add referral attribution columns to network_profiles
ALTER TABLE public.network_profiles
  ADD COLUMN IF NOT EXISTS invited_by_name TEXT,
  ADD COLUMN IF NOT EXISTS referral_source TEXT;

-- Add index for referral source queries
CREATE INDEX IF NOT EXISTS idx_network_profiles_referral_source
  ON public.network_profiles (referral_source)
  WHERE referral_source IS NOT NULL;
