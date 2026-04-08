-- ============================================
-- PHASE 6A: Data & Security Migrations (Fixed)
-- ============================================

-- 1) Create model_blueprints table
CREATE TABLE public.model_blueprints (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  business_config_id UUID REFERENCES public.business_config(id) ON DELETE CASCADE,
  blueprint JSONB DEFAULT '{}'::jsonb,
  founder_summary TEXT,
  visibility_role TEXT DEFAULT 'owner',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on model_blueprints
ALTER TABLE public.model_blueprints ENABLE ROW LEVEL SECURITY;

-- RLS: Only owner can read/write their blueprints
CREATE POLICY "Users can view own model blueprints"
  ON public.model_blueprints
  FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own model blueprints"
  ON public.model_blueprints
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own model blueprints"
  ON public.model_blueprints
  FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own model blueprints"
  ON public.model_blueprints
  FOR DELETE
  USING (auth.uid() = user_id);

-- Hub admins can view all blueprints
CREATE POLICY "Hub admins can view all model blueprints"
  ON public.model_blueprints
  FOR SELECT
  USING (has_role(auth.uid(), 'hub_admin'::app_role));

-- 2) Add new columns to business_config for Drivers mode
ALTER TABLE public.business_config
  ADD COLUMN IF NOT EXISTS cost_drivers JSONB,
  ADD COLUMN IF NOT EXISTS revenue_streams JSONB,
  ADD COLUMN IF NOT EXISTS banxx_rules JSONB,
  ADD COLUMN IF NOT EXISTS virality_model JSONB,
  ADD COLUMN IF NOT EXISTS model_mode TEXT DEFAULT 'simple';

-- 3) Add EBW.ONE internal protection columns
ALTER TABLE public.business_config
  ADD COLUMN IF NOT EXISTS is_internal BOOLEAN DEFAULT false,
  ADD COLUMN IF NOT EXISTS internal_visibility JSONB DEFAULT '{"allowed_user_ids": [], "allowed_roles": ["hub_admin", "cfo"]}'::jsonb;

-- 4) Create function to check internal access
CREATE OR REPLACE FUNCTION public.can_access_internal_config(config_row public.business_config)
RETURNS BOOLEAN AS $$
DECLARE
  current_user_id UUID;
  allowed_ids UUID[];
  allowed_roles TEXT[];
BEGIN
  current_user_id := auth.uid();
  
  -- If not internal, allow access
  IF NOT COALESCE(config_row.is_internal, false) THEN
    RETURN true;
  END IF;
  
  -- Check if user is the owner
  IF config_row.user_id = current_user_id THEN
    RETURN true;
  END IF;
  
  -- Check allowed_user_ids
  IF config_row.internal_visibility IS NOT NULL THEN
    SELECT ARRAY(SELECT jsonb_array_elements_text(config_row.internal_visibility->'allowed_user_ids'))::UUID[]
    INTO allowed_ids;
    
    IF current_user_id = ANY(allowed_ids) THEN
      RETURN true;
    END IF;
    
    -- Check allowed_roles
    SELECT ARRAY(SELECT jsonb_array_elements_text(config_row.internal_visibility->'allowed_roles'))
    INTO allowed_roles;
    
    IF 'hub_admin' = ANY(allowed_roles) AND has_role(current_user_id, 'hub_admin'::app_role) THEN
      RETURN true;
    END IF;
  END IF;
  
  RETURN false;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- 5) Update RLS policy for business_config to respect internal visibility
DROP POLICY IF EXISTS "Users can view their own business configs" ON public.business_config;

CREATE POLICY "Users can view accessible business configs"
  ON public.business_config
  FOR SELECT
  USING (
    auth.uid() = user_id 
    OR (is_internal = true AND has_role(auth.uid(), 'hub_admin'::app_role))
  );

-- 6) Create trigger for updated_at on model_blueprints (using correct function name)
CREATE TRIGGER update_model_blueprints_updated_at
  BEFORE UPDATE ON public.model_blueprints
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at();