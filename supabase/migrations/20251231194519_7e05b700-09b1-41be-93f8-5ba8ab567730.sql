-- Add missing fields to experts table for Profile Builder sync
ALTER TABLE public.experts 
ADD COLUMN IF NOT EXISTS primary_role TEXT,
ADD COLUMN IF NOT EXISTS badge_image_url TEXT,
ADD COLUMN IF NOT EXISTS linkedin_url TEXT,
ADD COLUMN IF NOT EXISTS twitter_url TEXT,
ADD COLUMN IF NOT EXISTS instagram_url TEXT,
ADD COLUMN IF NOT EXISTS facebook_url TEXT,
ADD COLUMN IF NOT EXISTS youtube_url TEXT;

-- Add comment for documentation
COMMENT ON COLUMN public.experts.hourly_rate IS '15-minute rate in USD (e.g., 500 = $500/15min). ONE Board converts to hourly/bundles at display time.';
COMMENT ON COLUMN public.experts.primary_role IS 'Role label (e.g., DealMaker, Mentor, Advisor)';