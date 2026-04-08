-- Add rate_currency field to experts table
ALTER TABLE public.experts 
ADD COLUMN IF NOT EXISTS rate_currency TEXT DEFAULT 'USD';

-- Add comment for documentation
COMMENT ON COLUMN public.experts.rate_currency IS 'Currency code for hourly_rate (e.g., USD, EUR, GBP). Defaults to USD.';