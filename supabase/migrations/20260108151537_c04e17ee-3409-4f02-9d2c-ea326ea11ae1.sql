-- Add portal-specific sharing columns to profile_privacy for openfundhers.ai & openfoundhers.ai
ALTER TABLE public.profile_privacy
ADD COLUMN IF NOT EXISTS portal_show_name boolean DEFAULT false,
ADD COLUMN IF NOT EXISTS portal_show_business_name boolean DEFAULT false,
ADD COLUMN IF NOT EXISTS portal_show_industry boolean DEFAULT false,
ADD COLUMN IF NOT EXISTS portal_show_location boolean DEFAULT false,
ADD COLUMN IF NOT EXISTS portal_show_badge boolean DEFAULT false,
ADD COLUMN IF NOT EXISTS portal_show_bio boolean DEFAULT false,
ADD COLUMN IF NOT EXISTS portal_show_expertise boolean DEFAULT false,
ADD COLUMN IF NOT EXISTS portal_show_assessment_summary boolean DEFAULT false,
ADD COLUMN IF NOT EXISTS portal_anonymous_contribution boolean DEFAULT true;

-- Add network-specific columns if missing (for completeness)
ALTER TABLE public.profile_privacy
ADD COLUMN IF NOT EXISTS network_show_photo boolean DEFAULT true,
ADD COLUMN IF NOT EXISTS network_show_social_links boolean DEFAULT false,
ADD COLUMN IF NOT EXISTS network_show_expertise boolean DEFAULT true,
ADD COLUMN IF NOT EXISTS network_show_bio boolean DEFAULT true;