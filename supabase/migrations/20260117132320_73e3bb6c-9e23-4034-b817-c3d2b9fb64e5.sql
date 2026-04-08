-- Add is_seeded flag to overnight_finds
ALTER TABLE public.overnight_finds 
ADD COLUMN IF NOT EXISTS is_seeded boolean NOT NULL DEFAULT false;

-- Add is_seeded flag to daily_recommendations
ALTER TABLE public.daily_recommendations 
ADD COLUMN IF NOT EXISTS is_seeded boolean NOT NULL DEFAULT false;

-- Create index for efficient filtering
CREATE INDEX IF NOT EXISTS idx_overnight_finds_is_seeded ON public.overnight_finds(user_id, is_seeded);
CREATE INDEX IF NOT EXISTS idx_daily_recommendations_is_seeded ON public.daily_recommendations(user_id, is_seeded);

-- Update existing seeded rows (if any) to mark them
UPDATE public.overnight_finds SET is_seeded = true WHERE source LIKE '%template%' OR source IS NULL;
UPDATE public.daily_recommendations SET is_seeded = true WHERE why LIKE '%template%' OR why IS NULL;