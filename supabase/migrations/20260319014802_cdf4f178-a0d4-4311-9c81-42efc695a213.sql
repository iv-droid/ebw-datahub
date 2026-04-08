-- Add enrichment tracking columns to hub_contacts
ALTER TABLE public.hub_contacts 
  ADD COLUMN IF NOT EXISTS profile_status text DEFAULT 'pending',
  ADD COLUMN IF NOT EXISTS profile_enriched_at timestamptz,
  ADD COLUMN IF NOT EXISTS enrichment_error text,
  ADD COLUMN IF NOT EXISTS perplexity_summary text,
  ADD COLUMN IF NOT EXISTS enrichment_attempts integer DEFAULT 0,
  ADD COLUMN IF NOT EXISTS linkedin_url text;

-- Index for cron job to find un-enriched contacts efficiently
CREATE INDEX IF NOT EXISTS idx_hub_contacts_profile_status 
  ON public.hub_contacts (profile_status) 
  WHERE profile_status = 'pending';