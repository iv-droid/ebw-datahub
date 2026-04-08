-- Create table for tracking email status
CREATE TABLE public.tester_email_tracking (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  tester_id UUID NOT NULL REFERENCES public.testers(id) ON DELETE CASCADE,
  email_type TEXT NOT NULL DEFAULT 'invitation',
  status TEXT NOT NULL DEFAULT 'pending',
  resend_email_id TEXT,
  sent_at TIMESTAMP WITH TIME ZONE,
  delivered_at TIMESTAMP WITH TIME ZONE,
  opened_at TIMESTAMP WITH TIME ZONE,
  failed_at TIMESTAMP WITH TIME ZONE,
  failure_reason TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(tester_id, email_type)
);

-- Enable RLS
ALTER TABLE public.tester_email_tracking ENABLE ROW LEVEL SECURITY;

-- Allow authenticated users to read (for admin dashboard)
CREATE POLICY "Allow authenticated read access"
ON public.tester_email_tracking
FOR SELECT
TO authenticated
USING (true);

-- Allow service role full access for edge functions
CREATE POLICY "Allow service role full access"
ON public.tester_email_tracking
FOR ALL
TO service_role
USING (true)
WITH CHECK (true);

-- Allow anon to read for the tester portal
CREATE POLICY "Allow anon read access"
ON public.tester_email_tracking
FOR SELECT
TO anon
USING (true);

-- Add trigger for updated_at
CREATE TRIGGER update_tester_email_tracking_updated_at
BEFORE UPDATE ON public.tester_email_tracking
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at();