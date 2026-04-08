
ALTER TABLE public.hub_contacts
  ADD COLUMN IF NOT EXISTS city TEXT,
  ADD COLUMN IF NOT EXISTS state TEXT,
  ADD COLUMN IF NOT EXISTS country TEXT,
  ADD COLUMN IF NOT EXISTS latitude DOUBLE PRECISION,
  ADD COLUMN IF NOT EXISTS longitude DOUBLE PRECISION;

CREATE INDEX IF NOT EXISTS idx_hub_contacts_country ON public.hub_contacts(country);
CREATE INDEX IF NOT EXISTS idx_hub_contacts_state ON public.hub_contacts(state);
CREATE INDEX IF NOT EXISTS idx_hub_contacts_city ON public.hub_contacts(city);
