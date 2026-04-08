-- Add is_guaranteed and membership_tier columns to show_rsvps
ALTER TABLE public.show_rsvps 
ADD COLUMN IF NOT EXISTS is_guaranteed boolean DEFAULT false,
ADD COLUMN IF NOT EXISTS membership_tier text DEFAULT 'free';

-- Add index for priority queries (guaranteed spots by tier)
CREATE INDEX IF NOT EXISTS idx_show_rsvps_priority 
ON public.show_rsvps(show_id, is_guaranteed, membership_tier, created_at);