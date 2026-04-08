-- Phase 3: Financial Intelligence Agent Schema
-- Supports multi-tenant, multi-business per user architecture

-- =====================================================
-- 1. BUSINESS_CONFIG TABLE
-- Stores business identity, stage, goals, and configuration
-- One user can have MULTIPLE businesses (no strict uniqueness)
-- =====================================================

CREATE TABLE public.business_config (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  org_id UUID REFERENCES public.organizations(id) ON DELETE SET NULL,
  
  -- Business Identity
  business_name TEXT NOT NULL,
  business_type TEXT NOT NULL CHECK (business_type IN ('saas', 'real_estate', 'membership', 'services', 'logistics', 'manufacturing')),
  business_stage TEXT DEFAULT 'growth' CHECK (business_stage IN ('idea', 'startup', 'growth', 'scale', 'mature')),
  
  -- Revenue Model
  revenue_model TEXT DEFAULT 'subscription' CHECK (revenue_model IN ('subscription', 'usage_based', 'hybrid', 'project', 'retainer', 'rental', 'unit_sales')),
  
  -- Current State Metrics
  current_revenue NUMERIC,
  current_customers INTEGER,
  current_burn_rate NUMERIC,
  current_runway_months INTEGER,
  
  -- Goals
  target_revenue NUMERIC,
  target_timeline TEXT,
  growth_goals JSONB DEFAULT '[]'::jsonb,
  
  -- Configuration
  default_assumptions JSONB DEFAULT '{}'::jsonb,
  kpi_preferences TEXT[] DEFAULT ARRAY[]::TEXT[],
  
  -- Multi-business support
  is_active BOOLEAN DEFAULT true,
  is_primary BOOLEAN DEFAULT false,
  
  -- Assessment link (if derived from assessment)
  assessment_id UUID REFERENCES public.assessment_data(id) ON DELETE SET NULL,
  
  -- Timestamps
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Index for fast user lookups
CREATE INDEX idx_business_config_user_id ON public.business_config(user_id);
CREATE INDEX idx_business_config_org_id ON public.business_config(org_id);
CREATE INDEX idx_business_config_active ON public.business_config(user_id, is_active);

-- Soft uniqueness: prevent duplicate business names per user (optional constraint)
CREATE UNIQUE INDEX idx_unique_business_per_user ON public.business_config(user_id, org_id, business_name) 
  WHERE org_id IS NOT NULL;
CREATE UNIQUE INDEX idx_unique_business_per_user_no_org ON public.business_config(user_id, business_name) 
  WHERE org_id IS NULL;

-- Enable RLS
ALTER TABLE public.business_config ENABLE ROW LEVEL SECURITY;

-- RLS Policies (user_id based, org extension point ready)
CREATE POLICY "Users can view their own business configs"
  ON public.business_config FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own business configs"
  ON public.business_config FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own business configs"
  ON public.business_config FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own business configs"
  ON public.business_config FOR DELETE
  USING (auth.uid() = user_id);

-- =====================================================
-- 2. KPI_SNAPSHOTS TABLE
-- Historical KPI data for trend analysis and dashboards
-- =====================================================

CREATE TABLE public.kpi_snapshots (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  org_id UUID REFERENCES public.organizations(id) ON DELETE SET NULL,
  business_config_id UUID REFERENCES public.business_config(id) ON DELETE CASCADE,
  
  -- KPI Data
  kpi_type TEXT NOT NULL,
  kpi_value NUMERIC NOT NULL,
  kpi_unit TEXT,
  
  -- Context
  snapshot_date DATE NOT NULL DEFAULT CURRENT_DATE,
  period_type TEXT DEFAULT 'monthly' CHECK (period_type IN ('daily', 'weekly', 'monthly', 'quarterly', 'annual')),
  
  -- Source tracking
  source TEXT DEFAULT 'manual' CHECK (source IN ('manual', 'calculated', 'imported', 'agent')),
  session_id UUID REFERENCES public.agent_sessions(id) ON DELETE SET NULL,
  
  -- Metadata
  metadata JSONB DEFAULT '{}'::jsonb,
  
  -- Timestamps
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Indexes for performance
CREATE INDEX idx_kpi_snapshots_user ON public.kpi_snapshots(user_id);
CREATE INDEX idx_kpi_snapshots_business ON public.kpi_snapshots(business_config_id);
CREATE INDEX idx_kpi_snapshots_date ON public.kpi_snapshots(snapshot_date);
CREATE INDEX idx_kpi_snapshots_type ON public.kpi_snapshots(kpi_type);

-- Enable RLS
ALTER TABLE public.kpi_snapshots ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Users can view their own KPI snapshots"
  ON public.kpi_snapshots FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own KPI snapshots"
  ON public.kpi_snapshots FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own KPI snapshots"
  ON public.kpi_snapshots FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own KPI snapshots"
  ON public.kpi_snapshots FOR DELETE
  USING (auth.uid() = user_id);

-- =====================================================
-- 3. EXECUTIVE_REPORTS TABLE
-- Generated reports from Financial Intelligence Agent
-- =====================================================

CREATE TABLE public.executive_reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  org_id UUID REFERENCES public.organizations(id) ON DELETE SET NULL,
  business_config_id UUID REFERENCES public.business_config(id) ON DELETE CASCADE,
  
  -- Report Identity
  report_type TEXT NOT NULL CHECK (report_type IN ('weekly_summary', 'monthly_summary', 'quarterly_review', 'investor_update', 'board_report', 'scenario_analysis', 'custom')),
  report_period TEXT,
  
  -- Content (structured)
  headline TEXT,
  highlights JSONB DEFAULT '[]'::jsonb,
  risks JSONB DEFAULT '[]'::jsonb,
  actions JSONB DEFAULT '[]'::jsonb,
  
  -- Vanderveldt Lens™ Translation
  investor_narrative TEXT,
  board_narrative TEXT,
  
  -- Full narrative
  narrative TEXT,
  
  -- Source references
  scenario_id UUID REFERENCES public.financial_models(id) ON DELETE SET NULL,
  session_id UUID REFERENCES public.agent_sessions(id) ON DELETE SET NULL,
  
  -- Metadata
  metadata JSONB DEFAULT '{}'::jsonb,
  
  -- Timestamps
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Indexes
CREATE INDEX idx_executive_reports_user ON public.executive_reports(user_id);
CREATE INDEX idx_executive_reports_business ON public.executive_reports(business_config_id);
CREATE INDEX idx_executive_reports_type ON public.executive_reports(report_type);
CREATE INDEX idx_executive_reports_date ON public.executive_reports(created_at);

-- Enable RLS
ALTER TABLE public.executive_reports ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Users can view their own executive reports"
  ON public.executive_reports FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own executive reports"
  ON public.executive_reports FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own executive reports"
  ON public.executive_reports FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own executive reports"
  ON public.executive_reports FOR DELETE
  USING (auth.uid() = user_id);

-- =====================================================
-- 4. ENHANCE FINANCIAL_MODELS TABLE
-- Add multi-tenant and scenario linking fields
-- =====================================================

ALTER TABLE public.financial_models 
  ADD COLUMN IF NOT EXISTS business_config_id UUID REFERENCES public.business_config(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS scenario_type TEXT DEFAULT 'base' CHECK (scenario_type IN ('conservative', 'base', 'aggressive', 'custom')),
  ADD COLUMN IF NOT EXISTS created_by_agent BOOLEAN DEFAULT false,
  ADD COLUMN IF NOT EXISTS parent_scenario_id UUID REFERENCES public.financial_models(id) ON DELETE SET NULL;

-- Add index for business config lookups
CREATE INDEX IF NOT EXISTS idx_financial_models_business_config ON public.financial_models(business_config_id);
CREATE INDEX IF NOT EXISTS idx_financial_models_scenario_type ON public.financial_models(scenario_type);

-- =====================================================
-- 5. UPDATE TRIGGERS
-- =====================================================

-- Trigger for business_config updated_at
CREATE TRIGGER update_business_config_updated_at
  BEFORE UPDATE ON public.business_config
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at();

-- Trigger for executive_reports updated_at
CREATE TRIGGER update_executive_reports_updated_at
  BEFORE UPDATE ON public.executive_reports
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at();

-- =====================================================
-- 6. HELPER FUNCTION: Get Active Business Config
-- =====================================================

CREATE OR REPLACE FUNCTION public.get_active_business_config(_user_id uuid)
RETURNS uuid
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT id FROM public.business_config
  WHERE user_id = _user_id 
    AND is_active = true 
    AND is_primary = true
  LIMIT 1
$$;

-- =====================================================
-- 7. HELPER FUNCTION: Ensure Single Primary Business
-- =====================================================

CREATE OR REPLACE FUNCTION public.ensure_single_primary_business()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- If setting this business as primary, unset others
  IF NEW.is_primary = true THEN
    UPDATE public.business_config
    SET is_primary = false
    WHERE user_id = NEW.user_id
      AND id != NEW.id
      AND is_primary = true;
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER ensure_single_primary_business_trigger
  BEFORE INSERT OR UPDATE ON public.business_config
  FOR EACH ROW
  EXECUTE FUNCTION public.ensure_single_primary_business();