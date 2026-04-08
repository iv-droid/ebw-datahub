-- Investor Readiness Checklist table
-- Tracks progress across 9 sections (A-I) for investment diligence

CREATE TABLE public.investor_readiness_checklists (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  
  -- Section A: Executive & Investor Overview
  section_a JSONB NOT NULL DEFAULT '{
    "pitch_deck": false,
    "executive_summary": false,
    "investment_ask": false,
    "ownership_summary": false,
    "prior_raises": false
  }'::jsonb,
  
  -- Section B: Corporate & Capitalization  
  section_b JSONB NOT NULL DEFAULT '{
    "articles_of_incorporation": false,
    "operating_agreement": false,
    "jurisdictions": false,
    "cap_table": false,
    "vesting_schedules": false,
    "stock_safes_notes": false,
    "investor_rights": false,
    "board_structure": false
  }'::jsonb,
  
  -- Section C: Team & Employment
  section_c JSONB NOT NULL DEFAULT '{
    "org_chart": false,
    "team_bios": false,
    "employment_agreements": false,
    "advisory_agreements": false,
    "ndas": false,
    "compensation_summary": false,
    "debt_obligations": false,
    "ip_assignments": false
  }'::jsonb,
  
  -- Section D: Product, Technology & IP
  section_d JSONB NOT NULL DEFAULT '{
    "product_overview": false,
    "tech_architecture": false,
    "ip_strategy": false,
    "patents": false,
    "trademarks": false,
    "domains": false,
    "licenses": false,
    "open_source": false
  }'::jsonb,
  
  -- Section E: Market, Sales & GTM
  section_e JSONB NOT NULL DEFAULT '{
    "market_opportunity": false,
    "customer_segments": false,
    "sales_strategy": false,
    "key_customers": false,
    "revenue_model": false,
    "marketing_strategy": false,
    "competitive_landscape": false
  }'::jsonb,
  
  -- Section F: Financials & Projections
  section_f JSONB NOT NULL DEFAULT '{
    "historical_financials": false,
    "projections_36_48": false,
    "unit_economics": false,
    "pro_forma": false,
    "assumptions_scenarios": false,
    "tax_returns": false,
    "audited_financials": false,
    "debt_schedules": false,
    "grants_credits": false
  }'::jsonb,
  
  -- Section G: Legal & Risk
  section_g JSONB NOT NULL DEFAULT '{
    "litigation_summary": false,
    "regulatory": false,
    "compliance": false,
    "material_contracts": false,
    "leases": false,
    "supplier_contracts": false
  }'::jsonb,
  
  -- Section H: Data, Security & Privacy
  section_h JSONB NOT NULL DEFAULT '{
    "data_security": false,
    "privacy_policy": false,
    "security_controls": false,
    "incident_response": false
  }'::jsonb,
  
  -- Section I: Investment Readiness Status
  section_i JSONB NOT NULL DEFAULT '{
    "documents_uploaded": false,
    "gaps_identified": false,
    "priorities_flagged": false,
    "timeline_confirmed": false
  }'::jsonb,
  
  -- Metadata
  overall_progress INTEGER NOT NULL DEFAULT 0,
  readiness_level TEXT DEFAULT 'not_started',
  last_section_viewed TEXT,
  last_item_completed TEXT,
  notes JSONB DEFAULT '{}'::jsonb,
  
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  
  CONSTRAINT investor_readiness_checklists_user_id_unique UNIQUE (user_id)
);

-- Enable RLS
ALTER TABLE public.investor_readiness_checklists ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Users can view their own checklist" 
  ON public.investor_readiness_checklists 
  FOR SELECT 
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own checklist" 
  ON public.investor_readiness_checklists 
  FOR INSERT 
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own checklist" 
  ON public.investor_readiness_checklists 
  FOR UPDATE 
  USING (auth.uid() = user_id);

-- Trigger for updated_at
CREATE TRIGGER update_investor_readiness_updated_at
  BEFORE UPDATE ON public.investor_readiness_checklists
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Index for user lookups
CREATE INDEX idx_investor_readiness_user_id ON public.investor_readiness_checklists(user_id);