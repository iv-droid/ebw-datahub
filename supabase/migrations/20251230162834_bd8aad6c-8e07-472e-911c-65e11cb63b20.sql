-- Add is_ambassador column to profiles
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS is_ambassador boolean DEFAULT false;

-- Create index for ambassador lookups
CREATE INDEX IF NOT EXISTS idx_profiles_is_ambassador ON public.profiles(is_ambassador) WHERE is_ambassador = true;

-- Auto-set all FoundHers50 members as ambassadors
UPDATE public.profiles 
SET is_ambassador = true 
WHERE foundhers50 = true;

-- Add ambassador_activated to the reference types we track for credits
-- This will be used by sync-profile to award 100 credits when someone becomes an ambassador