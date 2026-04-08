-- Add tester_id column to tester_access_codes to link codes to specific testers
ALTER TABLE public.tester_access_codes 
ADD COLUMN tester_id UUID REFERENCES public.testers(id) ON DELETE CASCADE;

-- Create index for faster lookups
CREATE INDEX IF NOT EXISTS idx_tester_access_codes_tester_id ON public.tester_access_codes(tester_id);

-- Update existing codes by matching on description (which contains tester name)
UPDATE public.tester_access_codes tac
SET tester_id = t.id
FROM public.testers t
WHERE tac.description = t.name;