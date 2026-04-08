-- Add is_ambassador flag to experts table for filtering
ALTER TABLE public.experts 
ADD COLUMN IF NOT EXISTS is_ambassador boolean DEFAULT false;

-- Create index for efficient ambassador filtering
CREATE INDEX IF NOT EXISTS idx_experts_is_ambassador ON public.experts(is_ambassador) WHERE is_ambassador = true;