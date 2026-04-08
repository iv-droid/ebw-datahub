-- Add membership_tier column to network_profiles to track GOLD, ROSE, BLACK tiers
ALTER TABLE public.network_profiles 
ADD COLUMN IF NOT EXISTS membership_tier TEXT DEFAULT 'free';

-- Add a comment explaining the column
COMMENT ON COLUMN public.network_profiles.membership_tier IS 'Membership tier: free, gold, rose, or black based on Stripe subscription';