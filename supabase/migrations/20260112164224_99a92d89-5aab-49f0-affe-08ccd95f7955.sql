-- Create investor sources table for pre-populated investor/CVC/corporate data
-- This is separate from network_profiles as these are EXTERNAL sources for matching

CREATE TYPE public.investor_source_type AS ENUM (
  'vc_fund',
  'angel',
  'corporate_venture',
  'family_office',
  'accelerator',
  'corporate_innovation'
);

CREATE TYPE public.investment_stage AS ENUM (
  'pre_seed',
  'seed',
  'series_a',
  'series_b',
  'series_c_plus',
  'growth',
  'any'
);

CREATE TABLE public.investor_sources (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  
  -- Basic Info
  name TEXT NOT NULL,
  firm_name TEXT,
  source_type investor_source_type NOT NULL,
  website_url TEXT,
  linkedin_url TEXT,
  
  -- Contact (enriched via Apollo/API)
  contact_email TEXT,
  contact_phone TEXT,
  contact_title TEXT,
  
  -- Investment Criteria
  investment_stages investment_stage[] DEFAULT '{}',
  industries TEXT[] DEFAULT '{}',
  check_size_min NUMERIC,
  check_size_max NUMERIC,
  
  -- Location
  firm_location TEXT,
  target_geographies TEXT[] DEFAULT '{}',
  
  -- Focus/Thesis
  investment_thesis TEXT,
  focus_areas TEXT[] DEFAULT '{}',
  
  -- Diversity Signals
  invests_in_women_founders BOOLEAN DEFAULT NULL,
  invests_in_underrepresented BOOLEAN DEFAULT NULL,
  
  -- Corporate-specific fields
  parent_company TEXT,
  innovation_program_name TEXT,
  program_type TEXT,
  
  -- Metadata
  data_source TEXT NOT NULL, -- 'firecrawl_scrape', 'apollo_enrichment', 'manual', 'crunchbase'
  source_url TEXT,
  scraped_at TIMESTAMPTZ,
  enriched_at TIMESTAMPTZ,
  verified BOOLEAN DEFAULT false,
  verified_at TIMESTAMPTZ,
  
  -- Engagement tracking
  outreach_sent BOOLEAN DEFAULT false,
  outreach_sent_at TIMESTAMPTZ,
  responded BOOLEAN DEFAULT false,
  onboarded_to_network BOOLEAN DEFAULT false,
  network_profile_id UUID REFERENCES public.network_profiles(id),
  
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Index for matching queries
CREATE INDEX idx_investor_sources_stages ON public.investor_sources USING GIN(investment_stages);
CREATE INDEX idx_investor_sources_industries ON public.investor_sources USING GIN(industries);
CREATE INDEX idx_investor_sources_geographies ON public.investor_sources USING GIN(target_geographies);
CREATE INDEX idx_investor_sources_type ON public.investor_sources(source_type);
CREATE INDEX idx_investor_sources_verified ON public.investor_sources(verified) WHERE verified = true;

-- RLS
ALTER TABLE public.investor_sources ENABLE ROW LEVEL SECURITY;

-- Hub admins can manage all
CREATE POLICY "Hub admins can manage investor sources"
ON public.investor_sources
FOR ALL
USING (has_role(auth.uid(), 'hub_admin'::app_role));

-- Authenticated users can view verified sources only
CREATE POLICY "Authenticated users can view verified investor sources"
ON public.investor_sources
FOR SELECT
USING (auth.uid() IS NOT NULL AND verified = true);

-- Create trigger function if not exists
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

-- Trigger for updated_at
CREATE TRIGGER update_investor_sources_updated_at
BEFORE UPDATE ON public.investor_sources
FOR EACH ROW
EXECUTE FUNCTION public.set_updated_at();