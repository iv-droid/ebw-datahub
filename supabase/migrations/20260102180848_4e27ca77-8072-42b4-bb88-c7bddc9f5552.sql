-- Add certification_status column to experts table
ALTER TABLE public.experts 
ADD COLUMN IF NOT EXISTS certification_status text DEFAULT 'general';

-- Add comment for documentation
COMMENT ON COLUMN public.experts.certification_status IS 'Certification level: general (joined network), certified (completed full assessment), verified (submitted financials)';

-- Add show_on_one_board column for visibility toggle (using is_available as default)
-- Note: is_available already serves this purpose, just documenting it