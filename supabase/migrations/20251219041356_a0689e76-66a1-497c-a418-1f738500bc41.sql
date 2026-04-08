-- Add certification_status column to track General/Certified/Verified status
ALTER TABLE public.network_profiles
ADD COLUMN IF NOT EXISTS certification_status text DEFAULT 'general';

-- Add comment explaining the values
COMMENT ON COLUMN public.network_profiles.certification_status IS 'Status: general (lite assessment), certified (full assessment), verified (bank/stripe connected)';

-- Add index for filtering
CREATE INDEX IF NOT EXISTS idx_network_profiles_certification_status ON public.network_profiles(certification_status);