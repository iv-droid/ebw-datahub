-- Add BANXX acceptance fields to experts table for hybrid payment options
ALTER TABLE public.experts 
ADD COLUMN IF NOT EXISTS accepts_banxx boolean DEFAULT false,
ADD COLUMN IF NOT EXISTS max_banxx_credits integer DEFAULT NULL,
ADD COLUMN IF NOT EXISTS banxx_only_rate integer DEFAULT NULL;

-- Add comment explaining the fields
COMMENT ON COLUMN public.experts.accepts_banxx IS 'Whether the expert accepts BANXX credits as payment';
COMMENT ON COLUMN public.experts.max_banxx_credits IS 'Maximum BANXX credits accepted per session (null = no limit, 0 = USD only)';
COMMENT ON COLUMN public.experts.banxx_only_rate IS 'Rate in BANXX credits if accepting 100% BANXX payment (null = no BANXX-only option)';