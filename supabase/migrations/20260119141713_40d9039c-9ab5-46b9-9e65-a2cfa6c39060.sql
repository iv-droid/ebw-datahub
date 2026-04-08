-- 1) REVOKE from public, GRANT only to authenticated
REVOKE EXECUTE ON FUNCTION public.write_artifact_test_mode FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.update_artifact_test_mode FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.write_artifact_test_mode TO authenticated;
GRANT EXECUTE ON FUNCTION public.update_artifact_test_mode TO authenticated;

-- 2) has_role is already SECURITY DEFINER reading from user_roles table (verified)
-- No changes needed - it reads from server-trusted table, not JWT claims

-- 3) Add expires_at to test_mode_config for whitelist expiration
ALTER TABLE public.test_mode_config 
ADD COLUMN IF NOT EXISTS expires_at TIMESTAMPTZ DEFAULT NULL;

-- Update is_active default to false for safer defaults
ALTER TABLE public.test_mode_config 
ALTER COLUMN is_active SET DEFAULT false;

-- 4-5) Recreate functions with stricter validation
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
  v_whitelist_record RECORD;
  v_new_id UUID;
  v_safe_agent TEXT;
BEGIN
  -- Get the actual caller - ALWAYS from auth.uid(), never from params
  v_actor_id := auth.uid();
  
  IF v_actor_id IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;
  
  -- Check if caller is hub_admin (reads from server-trusted user_roles table)
  v_is_admin := has_role(v_actor_id, 'hub_admin'::app_role);
  
  IF NOT v_is_admin THEN
    RAISE EXCEPTION 'Test mode requires hub_admin role';
  END IF;
  
  -- Check whitelist with expiration enforcement
  SELECT * INTO v_whitelist_record
  FROM public.test_mode_config
  WHERE target_user_id = p_target_user_id
    AND is_active = true
    AND (expires_at IS NULL OR expires_at > now())
    AND (
      array_length(allowed_actor_ids, 1) IS NULL  -- Empty array = all admins allowed
      OR v_actor_id = ANY(allowed_actor_ids)
    );
  
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Target user % is not whitelisted, expired, or you are not an allowed actor', p_target_user_id;
  END IF;
  
  -- Sanitize created_by_agent - only allow specific values (no privilege escalation)
  v_safe_agent := CASE 
    WHEN p_created_by_agent IN ('amber', 'command_center', 'cfo_agent') THEN p_created_by_agent
    ELSE 'command_center'
  END;
  
  -- Insert the artifact with proper attribution
  -- actor_user_id is ALWAYS set from v_actor_id (auth.uid()), never from params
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
    v_actor_id,  -- Always from auth.uid()
    p_model_name,
    p_status,
    p_scenario_type,
    v_safe_agent,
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
      'created_by_agent', v_safe_agent
    ),
    jsonb_build_object(
      'test_mode', true,
      'whitelist_id', v_whitelist_record.id,
      'timestamp', now()
    )
  );
  
  RETURN v_new_id;
END;
$$;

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
  v_whitelist_record RECORD;
  v_artifact_owner UUID;
  v_safe_updates JSONB;
BEGIN
  -- Get the actual caller - ALWAYS from auth.uid()
  v_actor_id := auth.uid();
  
  IF v_actor_id IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;
  
  -- Check if caller is hub_admin
  v_is_admin := has_role(v_actor_id, 'hub_admin'::app_role);
  
  IF NOT v_is_admin THEN
    RAISE EXCEPTION 'Test mode requires hub_admin role';
  END IF;
  
  -- Check whitelist with expiration
  SELECT * INTO v_whitelist_record
  FROM public.test_mode_config
  WHERE target_user_id = p_target_user_id
    AND is_active = true
    AND (expires_at IS NULL OR expires_at > now());
  
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Target user not whitelisted or whitelist expired';
  END IF;
  
  -- CRITICAL: Verify artifact belongs to the whitelisted target user
  SELECT user_id INTO v_artifact_owner
  FROM public.financial_models
  WHERE id = p_artifact_id;
  
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Artifact not found';
  END IF;
  
  IF v_artifact_owner != p_target_user_id THEN
    RAISE EXCEPTION 'Artifact does not belong to whitelisted target user';
  END IF;
  
  -- Sanitize updates - remove any privilege escalation fields
  v_safe_updates := p_updates - 'user_id' - 'actor_user_id' - 'id' - 'created_at';
  
  -- Sanitize created_by_agent if present
  IF v_safe_updates ? 'created_by_agent' THEN
    IF NOT (v_safe_updates->>'created_by_agent' IN ('amber', 'command_center', 'cfo_agent')) THEN
      v_safe_updates := v_safe_updates || '{"created_by_agent": "command_center"}'::jsonb;
    END IF;
  END IF;
  
  -- Update with actor tracking (actor_user_id always from auth.uid())
  UPDATE public.financial_models
  SET 
    model_name = COALESCE(v_safe_updates->>'model_name', model_name),
    status = COALESCE(v_safe_updates->>'status', status),
    scenario_type = COALESCE(v_safe_updates->>'scenario_type', scenario_type),
    created_by_agent = COALESCE(v_safe_updates->>'created_by_agent', created_by_agent),
    assumptions = COALESCE((v_safe_updates->'assumptions')::JSONB, assumptions),
    proforma_data = COALESCE((v_safe_updates->'proforma_data')::JSONB, proforma_data),
    actor_user_id = v_actor_id,  -- Always from auth.uid()
    updated_at = now()
  WHERE id = p_artifact_id;
  
  -- Audit log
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
    'UPDATE',
    'financial_models',
    p_artifact_id,
    v_safe_updates,
    jsonb_build_object(
      'test_mode', true,
      'whitelist_id', v_whitelist_record.id,
      'timestamp', now()
    )
  );
  
  RETURN true;
END;
$$;

-- Re-apply grants after function recreation
REVOKE EXECUTE ON FUNCTION public.write_artifact_test_mode FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.update_artifact_test_mode FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.write_artifact_test_mode TO authenticated;
GRANT EXECUTE ON FUNCTION public.update_artifact_test_mode TO authenticated;