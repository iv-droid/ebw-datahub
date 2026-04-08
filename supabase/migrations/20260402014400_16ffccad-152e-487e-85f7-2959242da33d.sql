
-- Add verification_status to assessment_data
ALTER TABLE public.assessment_data
ADD COLUMN IF NOT EXISTS verification_status TEXT NOT NULL DEFAULT 'pending'
CHECK (verification_status IN ('pending', 'verified', 'rejected'));

-- Add index for admin review queries
CREATE INDEX IF NOT EXISTS idx_assessment_data_verification_status
ON public.assessment_data (verification_status) WHERE verification_status = 'pending';

-- Comment for clarity
COMMENT ON COLUMN public.assessment_data.verification_status IS 'pending = uploaded but not reviewed, verified = admin approved, rejected = flagged invalid';
