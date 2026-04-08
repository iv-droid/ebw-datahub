-- Add explicit onboarding_status enum for clear 3-state model
-- This replaces the implicit derivation from onboarding_completed_at

-- Add onboarding_status column with explicit states
ALTER TABLE public.network_profiles
ADD COLUMN IF NOT EXISTS onboarding_status TEXT DEFAULT 'new' 
  CHECK (onboarding_status IN ('new', 'in_progress', 'complete'));

-- Add created_by_agent column to track which agent wrote onboarding data
-- Alexandra is the ONLY writer of onboarding records
ALTER TABLE public.network_profiles
ADD COLUMN IF NOT EXISTS onboarding_created_by TEXT DEFAULT 'alexandra';

-- Add index for efficient status queries
CREATE INDEX IF NOT EXISTS idx_network_profiles_onboarding_status 
ON public.network_profiles (user_id, onboarding_status);

-- Backfill existing records based on current state
UPDATE public.network_profiles
SET onboarding_status = CASE
  WHEN onboarding_completed_at IS NOT NULL THEN 'complete'
  WHEN onboarding_step IS NOT NULL AND onboarding_step != 'welcome' THEN 'in_progress'
  ELSE 'new'
END
WHERE onboarding_status IS NULL OR onboarding_status = 'new';

-- Add profile_health_checklist JSONB to track detailed progress
-- This stores completion status for each checklist item
ALTER TABLE public.network_profiles
ADD COLUMN IF NOT EXISTS profile_health_checklist JSONB DEFAULT '{
  "basic_profile": {
    "name": false,
    "lite_assessment": false,
    "photo_bio": false,
    "business_category": false
  },
  "assessments": {
    "lite_assessment_badge": false,
    "full_assessment_badge": false,
    "results_reviewed": false
  },
  "earnings_system": {
    "stripe_setup": false,
    "wise_connected": false,
    "payout_preferences": false,
    "fee_structure_reviewed": false
  },
  "opportunities": {
    "oneboard_requested": false,
    "onetv_requested": false,
    "events_rsvp": false
  },
  "invitations": {
    "list_uploaded": false,
    "letter_confirmed": false,
    "emails_sent": false
  },
  "maximize_profile": {
    "landing_pages": false,
    "campaigns": false,
    "website_integration": false,
    "affiliate_api": false,
    "audience_connected": false
  },
  "abridge_system": {
    "overview_read": false,
    "understanding_confirmed": false
  },
  "growth_exploration": {
    "discover_explored": false,
    "dashboard_explored": false,
    "agents_reviewed": false,
    "growth_goal_set": false
  },
  "leadership": {
    "ambassador_interest": false,
    "chapter_interest": false,
    "foundation_volunteer": false
  }
}'::jsonb;

-- Comment for documentation
COMMENT ON COLUMN public.network_profiles.onboarding_status IS 'Explicit 3-state: new (no progress), in_progress (started wizard), complete (finished)';
COMMENT ON COLUMN public.network_profiles.onboarding_created_by IS 'Agent that manages onboarding writes - should always be alexandra';
COMMENT ON COLUMN public.network_profiles.profile_health_checklist IS 'JSONB tracking completion of each Profile Health checklist item';