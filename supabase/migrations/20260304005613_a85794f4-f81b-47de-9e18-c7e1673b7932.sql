
CREATE TABLE public.worldwide_stage_leads (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  stage TEXT NOT NULL,
  source TEXT,
  submitted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.worldwide_stage_leads ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Hub admins can view all leads"
ON public.worldwide_stage_leads
FOR SELECT
TO authenticated
USING (public.has_role(auth.uid(), 'hub_admin'));

CREATE POLICY "Hub admins can manage leads"
ON public.worldwide_stage_leads
FOR ALL
TO authenticated
USING (public.has_role(auth.uid(), 'hub_admin'));
