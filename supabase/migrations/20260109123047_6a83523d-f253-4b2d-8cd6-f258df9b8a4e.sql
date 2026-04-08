-- Add attendance tracking columns to show_rsvps
ALTER TABLE public.show_rsvps 
ADD COLUMN IF NOT EXISTS attended boolean DEFAULT false,
ADD COLUMN IF NOT EXISTS no_show_processed boolean DEFAULT false,
ADD COLUMN IF NOT EXISTS no_show_processed_at timestamp with time zone;

-- Add index for efficient no-show processing queries
CREATE INDEX IF NOT EXISTS idx_show_rsvps_no_show_processing 
ON public.show_rsvps (show_day, attended, no_show_processed, cancelled_at) 
WHERE cancelled_at IS NULL;