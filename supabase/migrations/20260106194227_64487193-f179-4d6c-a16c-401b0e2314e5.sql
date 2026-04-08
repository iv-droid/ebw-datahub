-- Add columns to track credit payments for show requests
ALTER TABLE public.show_requests 
ADD COLUMN IF NOT EXISTS paid_with_credits BOOLEAN DEFAULT FALSE,
ADD COLUMN IF NOT EXISTS credits_charged INTEGER DEFAULT 0;

-- Add comment explaining the columns
COMMENT ON COLUMN public.show_requests.paid_with_credits IS 'Whether this hosting request was paid with BANXX credits instead of membership tier';
COMMENT ON COLUMN public.show_requests.credits_charged IS 'Number of BANXX credits charged for this request';