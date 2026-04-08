-- Step 1: Add classification columns to hub_contacts
ALTER TABLE public.hub_contacts 
ADD COLUMN IF NOT EXISTS contact_category text,
ADD COLUMN IF NOT EXISTS sub_categories text[] DEFAULT '{}',
ADD COLUMN IF NOT EXISTS investment_stages text[] DEFAULT '{}',
ADD COLUMN IF NOT EXISTS industries text[] DEFAULT '{}',
ADD COLUMN IF NOT EXISTS focus_areas text[] DEFAULT '{}',
ADD COLUMN IF NOT EXISTS firm_name text,
ADD COLUMN IF NOT EXISTS check_size_min numeric,
ADD COLUMN IF NOT EXISTS check_size_max numeric,
ADD COLUMN IF NOT EXISTS source_record_id uuid,
ADD COLUMN IF NOT EXISTS source_table text;

-- Step 2: Drop and recreate source constraint to include migration sources
ALTER TABLE public.hub_contacts DROP CONSTRAINT IF EXISTS hub_contacts_source_check;
ALTER TABLE public.hub_contacts ADD CONSTRAINT hub_contacts_source_check 
  CHECK (source = ANY (ARRAY[
    'ebw.one', 'upload', 'manual', 'partner', 'iv_command_center', 'other',
    'investor_sources', 'network_profiles', 'experts'
  ]));

-- Step 3: Create indexes for efficient lookups
CREATE INDEX IF NOT EXISTS idx_hub_contacts_category ON public.hub_contacts(contact_category);
CREATE INDEX IF NOT EXISTS idx_hub_contacts_source_table ON public.hub_contacts(source_table, source_record_id);