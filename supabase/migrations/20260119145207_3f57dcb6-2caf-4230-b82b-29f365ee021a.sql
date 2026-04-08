-- Migrate created_by_agent from BOOLEAN to TEXT to support agent name tracking
-- This enables the handoff UX and proper audit trails

-- Step 1: Add a new TEXT column for agent names
ALTER TABLE public.financial_models 
  ADD COLUMN IF NOT EXISTS created_by_agent_name TEXT;

-- Step 2: Migrate existing boolean data to string values
UPDATE public.financial_models 
SET created_by_agent_name = CASE 
  WHEN created_by_agent = true THEN 'cfo_agent'
  ELSE NULL 
END
WHERE created_by_agent_name IS NULL;

-- Step 3: Create a check constraint for the allowlist
ALTER TABLE public.financial_models
  ADD CONSTRAINT chk_agent_name_allowlist 
  CHECK (created_by_agent_name IS NULL OR created_by_agent_name IN ('amber', 'command_center', 'cfo_agent'));

-- Step 4: Update the write_artifact_test_mode function to use the new column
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
  v_artifact_id UUID;
  v_actor_id UUID;
  v_target_name TEXT;
  v_sanitized_agent TEXT;
BEGIN
  -- Get the actor's user ID (the hub_admin making the request)
  v_actor_id := auth.uid();
  
  -- Security check 1: Must be authenticated
  IF v_actor_id IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;
  
  -- Security check 2: Must have hub_admin role
  IF NOT has_role(v_actor_id, 'hub_admin') THEN
    RAISE EXCEPTION 'Test mode requires hub_admin role';
  END IF;
  
  -- Security check 3: Target must be in whitelist and active (with expiration check)
  SELECT target_user_name INTO v_target_name
  FROM test_mode_config
  WHERE target_user_id = p_target_user_id 
    AND is_active = true
    AND (expires_at IS NULL OR expires_at > NOW());
  
  IF v_target_name IS NULL THEN
    RAISE EXCEPTION 'Target user not whitelisted or whitelist expired';
  END IF;
  
  -- Sanitize created_by_agent to prevent privilege escalation
  -- Only allow known agent names from the allowlist
  v_sanitized_agent := CASE 
    WHEN p_created_by_agent IN ('amber', 'command_center', 'cfo_agent') THEN p_created_by_agent
    ELSE 'command_center'  -- Default fallback
  END;
  
  -- Insert the artifact with target user_id but track the actor
  INSERT INTO financial_models (
    user_id,
    actor_user_id,
    model_name,
    status,
    scenario_type,
    created_by_agent_name,
    assumptions,
    proforma_data,
    created_at,
    updated_at
  ) VALUES (
    p_target_user_id,
    v_actor_id,
    p_model_name,
    COALESCE(p_status, 'draft'),
    p_scenario_type,
    v_sanitized_agent,
    p_assumptions,
    p_proforma_data,
    NOW(),
    NOW()
  )
  RETURNING id INTO v_artifact_id;
  
  -- Audit log the action
  INSERT INTO test_mode_audit_log (
    actor_user_id,
    target_user_id,
    operation,
    artifact_id,
    artifact_type,
    payload_summary,
    created_at
  ) VALUES (
    v_actor_id,
    p_target_user_id,
    'write',
    v_artifact_id,
    'financial_model',
    jsonb_build_object(
      'model_name', p_model_name,
      'status', p_status,
      'scenario_type', p_scenario_type,
      'created_by_agent', v_sanitized_agent
    ),
    NOW()
  );
  
  RETURN v_artifact_id;
END;
$$;

-- Step 5: Update the update_artifact_test_mode function to use the new column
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
  v_target_name TEXT;
  v_artifact_owner UUID;
BEGIN
  -- Get the actor's user ID
  v_actor_id := auth.uid();
  
  -- Security check 1: Must be authenticated
  IF v_actor_id IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;
  
  -- Security check 2: Must have hub_admin role
  IF NOT has_role(v_actor_id, 'hub_admin') THEN
    RAISE EXCEPTION 'Test mode requires hub_admin role';
  END IF;
  
  -- Security check 3: Target must be in whitelist and active (with expiration check)
  SELECT target_user_name INTO v_target_name
  FROM test_mode_config
  WHERE target_user_id = p_target_user_id 
    AND is_active = true
    AND (expires_at IS NULL OR expires_at > NOW());
  
  IF v_target_name IS NULL THEN
    RAISE EXCEPTION 'Target user not whitelisted or whitelist expired';
  END IF;
  
  -- Security check 4: Verify artifact belongs to target user
  SELECT user_id INTO v_artifact_owner
  FROM financial_models
  WHERE id = p_artifact_id;
  
  IF v_artifact_owner IS NULL THEN
    RAISE EXCEPTION 'Artifact not found';
  END IF;
  
  IF v_artifact_owner != p_target_user_id THEN
    RAISE EXCEPTION 'Artifact does not belong to target user';
  END IF;
  
  -- Perform the update (only allow safe fields)
  UPDATE financial_models
  SET
    model_name = COALESCE(p_updates->>'model_name', model_name),
    status = COALESCE(p_updates->>'status', status),
    scenario_type = COALESCE(p_updates->>'scenario_type', scenario_type),
    assumptions = COALESCE((p_updates->'assumptions')::JSONB, assumptions),
    proforma_data = COALESCE((p_updates->'proforma_data')::JSONB, proforma_data),
    updated_at = NOW()
  WHERE id = p_artifact_id
    AND user_id = p_target_user_id;
  
  -- Audit log the action
  INSERT INTO test_mode_audit_log (
    actor_user_id,
    target_user_id,
    operation,
    artifact_id,
    artifact_type,
    payload_summary,
    created_at
  ) VALUES (
    v_actor_id,
    p_target_user_id,
    'update',
    p_artifact_id,
    'financial_model',
    p_updates,
    NOW()
  );
  
  RETURN TRUE;
END;
$$;

-- Ensure proper permissions
REVOKE EXECUTE ON FUNCTION public.write_artifact_test_mode FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.update_artifact_test_mode FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.write_artifact_test_mode TO authenticated;
GRANT EXECUTE ON FUNCTION public.update_artifact_test_mode TO authenticated;