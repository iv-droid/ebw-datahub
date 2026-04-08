-- Create hub_contacts table for bidirectional contact sync
CREATE TABLE public.hub_contacts (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  org_id UUID REFERENCES public.organizations(id) ON DELETE SET NULL,
  user_id UUID,
  external_contact_id TEXT,
  type TEXT NOT NULL DEFAULT 'person' CHECK (type IN ('person', 'company')),
  name TEXT NOT NULL,
  email TEXT,
  email_normalized TEXT GENERATED ALWAYS AS (LOWER(TRIM(email))) STORED,
  phone TEXT,
  phone_normalized TEXT,
  company TEXT,
  title TEXT,
  tags TEXT[] DEFAULT '{}',
  source TEXT NOT NULL DEFAULT 'manual' CHECK (source IN ('ebw.one', 'upload', 'manual', 'partner', 'iv_command_center', 'other')),
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'archived', 'deleted')),
  notes TEXT,
  metadata JSONB DEFAULT '{}',
  dedupe_hash TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create indexes for efficient querying and dedupe
CREATE INDEX idx_hub_contacts_email_normalized ON public.hub_contacts(email_normalized) WHERE email_normalized IS NOT NULL;
CREATE INDEX idx_hub_contacts_phone_normalized ON public.hub_contacts(phone_normalized) WHERE phone_normalized IS NOT NULL;
CREATE INDEX idx_hub_contacts_name_company ON public.hub_contacts(LOWER(name), LOWER(company)) WHERE company IS NOT NULL;
CREATE INDEX idx_hub_contacts_org_id ON public.hub_contacts(org_id) WHERE org_id IS NOT NULL;
CREATE INDEX idx_hub_contacts_user_id ON public.hub_contacts(user_id) WHERE user_id IS NOT NULL;
CREATE INDEX idx_hub_contacts_updated_at ON public.hub_contacts(updated_at);
CREATE INDEX idx_hub_contacts_external_id ON public.hub_contacts(external_contact_id) WHERE external_contact_id IS NOT NULL;
CREATE UNIQUE INDEX idx_hub_contacts_dedupe ON public.hub_contacts(dedupe_hash) WHERE dedupe_hash IS NOT NULL AND status = 'active';

-- Create hub_contact_sync_log for audit trail
CREATE TABLE public.hub_contact_sync_log (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  operation TEXT NOT NULL CHECK (operation IN ('pull', 'push', 'dedupe', 'webhook')),
  source_system TEXT NOT NULL,
  contact_count INTEGER DEFAULT 0,
  success_count INTEGER DEFAULT 0,
  dedupe_count INTEGER DEFAULT 0,
  error_count INTEGER DEFAULT 0,
  request_payload JSONB,
  response_summary JSONB,
  api_key_hash TEXT,
  ip_address TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

CREATE INDEX idx_hub_contact_sync_log_created ON public.hub_contact_sync_log(created_at DESC);
CREATE INDEX idx_hub_contact_sync_log_source ON public.hub_contact_sync_log(source_system);

-- Enable RLS
ALTER TABLE public.hub_contacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.hub_contact_sync_log ENABLE ROW LEVEL SECURITY;

-- RLS Policies for hub_contacts
-- Users can view contacts they own or in their org
CREATE POLICY "Users can view own contacts"
  ON public.hub_contacts FOR SELECT
  USING (
    auth.uid() = user_id 
    OR org_id IN (SELECT organization_id FROM public.profiles WHERE id = auth.uid())
    OR public.has_role(auth.uid(), 'hub_admin')
  );

-- Users can insert contacts for themselves
CREATE POLICY "Users can create own contacts"
  ON public.hub_contacts FOR INSERT
  WITH CHECK (
    auth.uid() = user_id 
    OR public.has_role(auth.uid(), 'hub_admin')
  );

-- Users can update their own contacts
CREATE POLICY "Users can update own contacts"
  ON public.hub_contacts FOR UPDATE
  USING (
    auth.uid() = user_id 
    OR public.has_role(auth.uid(), 'hub_admin')
  );

-- Sync log is hub_admin only
CREATE POLICY "Hub admins can view sync logs"
  ON public.hub_contact_sync_log FOR SELECT
  USING (public.has_role(auth.uid(), 'hub_admin'));

-- Trigger for updated_at
CREATE TRIGGER update_hub_contacts_updated_at
  BEFORE UPDATE ON public.hub_contacts
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- Function to normalize phone to E.164
CREATE OR REPLACE FUNCTION public.normalize_phone_e164(phone TEXT)
RETURNS TEXT
LANGUAGE plpgsql
IMMUTABLE
SET search_path TO 'public'
AS $$
BEGIN
  IF phone IS NULL OR phone = '' THEN
    RETURN NULL;
  END IF;
  -- Strip all non-numeric except leading +
  RETURN regexp_replace(
    CASE WHEN phone LIKE '+%' THEN phone ELSE '+1' || phone END,
    '[^0-9+]', '', 'g'
  );
END;
$$;

-- Function to generate dedupe hash
CREATE OR REPLACE FUNCTION public.generate_contact_dedupe_hash(
  p_email TEXT,
  p_phone TEXT,
  p_name TEXT,
  p_company TEXT
)
RETURNS TEXT
LANGUAGE plpgsql
IMMUTABLE
SET search_path TO 'public'
AS $$
DECLARE
  email_norm TEXT;
  phone_norm TEXT;
BEGIN
  email_norm := LOWER(TRIM(COALESCE(p_email, '')));
  phone_norm := public.normalize_phone_e164(p_phone);
  
  -- Priority: email > phone > name+company
  IF email_norm != '' THEN
    RETURN 'email:' || email_norm;
  ELSIF phone_norm IS NOT NULL AND phone_norm != '' THEN
    RETURN 'phone:' || phone_norm;
  ELSIF p_name IS NOT NULL AND p_name != '' THEN
    RETURN 'name_company:' || LOWER(TRIM(p_name)) || ':' || LOWER(TRIM(COALESCE(p_company, '')));
  ELSE
    RETURN NULL;
  END IF;
END;
$$;

-- Trigger to auto-set phone_normalized and dedupe_hash
CREATE OR REPLACE FUNCTION public.hub_contacts_before_upsert()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path TO 'public'
AS $$
BEGIN
  NEW.phone_normalized := public.normalize_phone_e164(NEW.phone);
  NEW.dedupe_hash := public.generate_contact_dedupe_hash(NEW.email, NEW.phone, NEW.name, NEW.company);
  RETURN NEW;
END;
$$;

CREATE TRIGGER hub_contacts_before_upsert_trigger
  BEFORE INSERT OR UPDATE ON public.hub_contacts
  FOR EACH ROW
  EXECUTE FUNCTION public.hub_contacts_before_upsert();