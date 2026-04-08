-- Add referral earnings goals to accountability preferences
ALTER TABLE public.accountability_preferences 
ADD COLUMN IF NOT EXISTS referral_goals_monthly integer DEFAULT NULL,
ADD COLUMN IF NOT EXISTS referral_goals_membership_price integer DEFAULT NULL,
ADD COLUMN IF NOT EXISTS referral_goals_updated_at timestamp with time zone DEFAULT NULL;

-- Add comment for clarity
COMMENT ON COLUMN public.accountability_preferences.referral_goals_monthly IS 'Monthly referral target from Mailbox Money Calculator';
COMMENT ON COLUMN public.accountability_preferences.referral_goals_membership_price IS 'Average membership price assumption from calculator';
COMMENT ON COLUMN public.accountability_preferences.referral_goals_updated_at IS 'When the referral goals were last updated';