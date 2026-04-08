-- Add Stripe-related columns to network_profiles
ALTER TABLE public.network_profiles 
ADD COLUMN IF NOT EXISTS stripe_customer_id text,
ADD COLUMN IF NOT EXISTS subscription_id text,
ADD COLUMN IF NOT EXISTS subscription_status text;

-- Create index for faster lookups by stripe customer ID
CREATE INDEX IF NOT EXISTS idx_network_profiles_stripe_customer_id 
ON public.network_profiles(stripe_customer_id);