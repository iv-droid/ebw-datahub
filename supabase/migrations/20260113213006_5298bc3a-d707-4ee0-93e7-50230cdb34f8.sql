
-- Phase 2.5: Schema Tightening Migration
-- Fixes: missing indexes, trigger org_id handling, missing DELETE policy

-- =====================================================
-- 1. ADD MISSING COMPOSITE INDEXES
-- =====================================================

-- business_config: index for primary lookup per user
CREATE INDEX IF NOT EXISTS idx_business_config_primary 
  ON public.business_config(user_id, is_primary);

-- kpi_snapshots: composite for time-series queries
CREATE INDEX IF NOT EXISTS idx_kpi_snapshots_business_date 
  ON public.kpi_snapshots(business_config_id, snapshot_date);

-- executive_reports: composite for period-based queries
CREATE INDEX IF NOT EXISTS idx_executive_reports_business_period 
  ON public.executive_reports(business_config_id, report_period);

-- financial_models: composite for scenario filtering
CREATE INDEX IF NOT EXISTS idx_financial_models_business_scenario 
  ON public.financial_models(business_config_id, scenario_type);

-- financial_models: parent scenario lookups
CREATE INDEX IF NOT EXISTS idx_financial_models_parent 
  ON public.financial_models(parent_scenario_id);

-- =====================================================
-- 2. ADD MISSING DELETE POLICY FOR FINANCIAL_MODELS
-- =====================================================

CREATE POLICY "Users can delete own financial models"
  ON public.financial_models FOR DELETE
  USING (auth.uid() = user_id);

-- =====================================================
-- 3. FIX ENSURE_SINGLE_PRIMARY_BUSINESS TRIGGER
-- Now scopes primary per (user_id, org_id) pair
-- =====================================================

CREATE OR REPLACE FUNCTION public.ensure_single_primary_business()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- If setting this business as primary, unset others within same org scope
  IF NEW.is_primary = true THEN
    UPDATE public.business_config
    SET is_primary = false
    WHERE user_id = NEW.user_id
      AND id != NEW.id
      AND is_primary = true
      -- Scope primary per org (NULL org = personal businesses)
      AND (
        (org_id IS NULL AND NEW.org_id IS NULL)
        OR (org_id = NEW.org_id)
      );
  END IF;
  RETURN NEW;
END;
$$;

-- =====================================================
-- 4. ADD HELPER FUNCTION FOR ORG-SCOPED PRIMARY LOOKUP
-- =====================================================

CREATE OR REPLACE FUNCTION public.get_primary_business_for_org(_user_id uuid, _org_id uuid DEFAULT NULL)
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
    AND (
      (_org_id IS NULL AND org_id IS NULL)
      OR (org_id = _org_id)
    )
  LIMIT 1
$$;
