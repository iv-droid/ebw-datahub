-- Add actor_user_id to financial_models for tracking real actor in test mode
ALTER TABLE public.financial_models 
ADD COLUMN IF NOT EXISTS actor_user_id UUID REFERENCES auth.users(id);

-- Add comment explaining the column
COMMENT ON COLUMN public.financial_models.actor_user_id IS 'The actual user who created/modified this artifact (used when writing on behalf of another user in test mode)';

-- Create test mode audit log table
CREATE TABLE IF NOT EXISTS public.test_mode_audit_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  actor_user_id UUID NOT NULL REFERENCES auth.users(id),
  target_user_id UUID NOT NULL,
  action TEXT NOT NULL,
  table_name TEXT NOT NULL,
  record_id UUID,
  payload JSONB,
  metadata JSONB
);

-- Enable RLS on audit log
ALTER TABLE public.test_mode_audit_log ENABLE ROW LEVEL SECURITY;

-- Only hub_admins can view audit logs
CREATE POLICY "Hub admins can view test mode audit logs"
ON public.test_mode_audit_log
FOR SELECT
TO authenticated
USING (has_role(auth.uid(), 'hub_admin'::app_role));

-- Create test mode config table for whitelisted users
CREATE TABLE IF NOT EXISTS public.test_mode_config (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  target_user_id UUID NOT NULL,
  target_user_name TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  allowed_actor_ids UUID[] DEFAULT '{}',
  notes TEXT
);

-- Enable RLS
ALTER TABLE public.test_mode_config ENABLE ROW LEVEL SECURITY;

-- Only hub_admins can manage test mode config
CREATE POLICY "Hub admins can manage test mode config"
ON public.test_mode_config
FOR ALL
TO authenticated
USING (has_role(auth.uid(), 'hub_admin'::app_role))
WITH CHECK (has_role(auth.uid(), 'hub_admin'::app_role));

-- Insert Cassie as whitelisted target
INSERT INTO public.test_mode_config (target_user_id, target_user_name, notes)
VALUES ('1785e940-40ac-49a3-9b21-c3ea6c68f723', 'Cassie Omohundro', 'Primary test user for artifact testing')
ON CONFLICT DO NOTHING;

-- Create the secure RPC function for test mode artifact writes
CREATE OR REPLACE FUNCTION public.write_artifact_test_mode(
  p_target_user_id UUID,
  p_model_name TEXT,
  p_status TEXT DEFAULT 'draft',
  p_scenario_type TEXT DEFAULT NULL,
  p_created_by_agent TEXT DEFAULT 'command_center',
  p_assumptions JSONB DEFAULT NULL,
  p_proforma_data JSONB DEFAULT NULL
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_actor_id UUID;
  v_is_admin BOOLEAN;
  v_is_whitelisted BOOLEAN;
  v_new_id UUID;
BEGIN
  -- Get the actual caller
  v_actor_id := auth.uid();
  
  -- Check if caller is hub_admin
  v_is_admin := has_role(v_actor_id, 'hub_admin'::app_role);
  
  -- Check if target is whitelisted and caller is allowed
  SELECT EXISTS (
    SELECT 1 FROM public.test_mode_config
    WHERE target_user_id = p_target_user_id
      AND is_active = true
      AND (
        array_length(allowed_actor_ids, 1) IS NULL  -- Empty array = all admins allowed
        OR v_actor_id = ANY(allowed_actor_ids)
      )
  ) INTO v_is_whitelisted;
  
  -- Security gate: must be admin AND target must be whitelisted
  IF NOT v_is_admin THEN
    RAISE EXCEPTION 'Test mode requires hub_admin role';
  END IF;
  
  IF NOT v_is_whitelisted THEN
    RAISE EXCEPTION 'Target user % is not whitelisted for test mode', p_target_user_id;
  END IF;
  
  -- Validate created_by_agent value
  IF p_created_by_agent NOT IN ('amber', 'command_center', 'cfo_agent') THEN
    p_created_by_agent := 'command_center';
  END IF;
  
  -- Insert the artifact with proper attribution
  INSERT INTO public.financial_models (
    user_id,
    actor_user_id,
    model_name,
    status,
    scenario_type,
    created_by_agent,
    assumptions,
    proforma_data
  ) VALUES (
    p_target_user_id,
    v_actor_id,
    p_model_name,
    p_status,
    p_scenario_type,
    p_created_by_agent,
    p_assumptions,
    p_proforma_data
  )
  RETURNING id INTO v_new_id;
  
  -- Audit log the action
  INSERT INTO public.test_mode_audit_log (
    actor_user_id,
    target_user_id,
    action,
    table_name,
    record_id,
    payload,
    metadata
  ) VALUES (
    v_actor_id,
    p_target_user_id,
    'INSERT',
    'financial_models',
    v_new_id,
    jsonb_build_object(
      'model_name', p_model_name,
      'status', p_status,
      'scenario_type', p_scenario_type,
      'created_by_agent', p_created_by_agent
    ),
    jsonb_build_object(
      'test_mode', true,
      'timestamp', now()
    )
  );
  
  RETURN v_new_id;
END;
$$;

-- Create update function for test mode
CREATE OR REPLACE FUNCTION public.update_artifact_test_mode(
  p_artifact_id UUID,
  p_target_user_id UUID,
  p_updates JSONB
)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_actor_id UUID;
  v_is_admin BOOLEAN;
  v_is_whitelisted BOOLEAN;
BEGIN
  v_actor_id := auth.uid();
  v_is_admin := has_role(v_actor_id, 'hub_admin'::app_role);
  
  SELECT EXISTS (
    SELECT 1 FROM public.test_mode_config
    WHERE target_user_id = p_target_user_id
      AND is_active = true
  ) INTO v_is_whitelisted;
  
  IF NOT v_is_admin OR NOT v_is_whitelisted THEN
    RAISE EXCEPTION 'Test mode update not authorized';
  END IF;
  
  -- Verify artifact belongs to target user
  IF NOT EXISTS (
    SELECT 1 FROM public.financial_models
    WHERE id = p_artifact_id AND user_id = p_target_user_id
  ) THEN
    RAISE EXCEPTION 'Artifact does not belong to target user';
  END IF;
  
  -- Update with actor tracking
  UPDATE public.financial_models
  SET 
    model_name = COALESCE(p_updates->>'model_name', model_name),
    status = COALESCE(p_updates->>'status', status),
    scenario_type = COALESCE(p_updates->>'scenario_type', scenario_type),
    assumptions = COALESCE((p_updates->'assumptions')::JSONB, assumptions),
    proforma_data = COALESCE((p_updates->'proforma_data')::JSONB, proforma_data),
    actor_user_id = v_actor_id,
    updated_at = now()
  WHERE id = p_artifact_id;
  
  -- Audit log
  INSERT INTO public.test_mode_audit_log (
    actor_user_id,
    target_user_id,
    action,
    table_name,
    record_id,
    payload
  ) VALUES (
    v_actor_id,
    p_target_user_id,
    'UPDATE',
    'financial_models',
    p_artifact_id,
    p_updates
  );
  
  RETURN true;
END;
$$;

-- Grant execute to authenticated users (function handles its own auth)
GRANT EXECUTE ON FUNCTION public.write_artifact_test_mode TO authenticated;
GRANT EXECUTE ON FUNCTION public.update_artifact_test_mode TO authenticated;