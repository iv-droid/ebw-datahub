-- ============================================
-- Add Onboarding Progress Tracking to network_profiles
-- ============================================

-- Add onboarding tracking columns
ALTER TABLE public.network_profiles
ADD COLUMN IF NOT EXISTS onboarding_completed_at TIMESTAMP WITH TIME ZONE,
ADD COLUMN IF NOT EXISTS onboarding_step TEXT DEFAULT 'welcome',
ADD COLUMN IF NOT EXISTS onboarding_progress JSONB DEFAULT '{}'::jsonb;

-- Add index for efficient onboarding queries
CREATE INDEX IF NOT EXISTS idx_network_profiles_onboarding 
ON public.network_profiles (user_id, onboarding_completed_at);

-- Comment for documentation
COMMENT ON COLUMN public.network_profiles.onboarding_completed_at IS 'When user completed full onboarding flow';
COMMENT ON COLUMN public.network_profiles.onboarding_step IS 'Current step in onboarding: welcome, profile, persona, complete';
COMMENT ON COLUMN public.network_profiles.onboarding_progress IS 'JSON tracking which steps are complete';