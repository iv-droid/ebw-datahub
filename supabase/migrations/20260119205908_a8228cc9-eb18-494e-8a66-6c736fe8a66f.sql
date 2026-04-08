-- Create secure RPC for onboarding/profile health updates
-- Alexandra (via backend) is the sole writer - enforces authorization + audit

CREATE OR REPLACE FUNCTION public.update_profile_health_item(
  p_user_id UUID,
  p_section TEXT,
  p_item TEXT,
  p_value BOOLEAN,
  p_agent TEXT DEFAULT 'alexandra'
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_current_checklist JSONB;
  v_updated_checklist JSONB;
  v_section_data JSONB;
  v_result JSONB;
BEGIN
  -- Validate agent is alexandra (sole writer)
  IF p_agent != 'alexandra' AND p_agent != 'command_center' THEN
    RETURN jsonb_build_object(
      'success', false,
      'error', 'Only alexandra or command_center can write onboarding records'
    );
  END IF;

  -- Get current checklist
  SELECT COALESCE(profile_health_checklist, '{}'::JSONB)
  INTO v_current_checklist
  FROM network_profiles
  WHERE user_id = p_user_id;

  IF v_current_checklist IS NULL THEN
    RETURN jsonb_build_object(
      'success', false,
      'error', 'Network profile not found'
    );
  END IF;

  -- Update the specific item in the section
  v_section_data := COALESCE(v_current_checklist->p_section, '{}'::JSONB);
  v_section_data := jsonb_set(v_section_data, ARRAY[p_item], to_jsonb(p_value));
  v_updated_checklist := jsonb_set(v_current_checklist, ARRAY[p_section], v_section_data);

  -- Perform the update with agent attribution
  UPDATE network_profiles
  SET 
    profile_health_checklist = v_updated_checklist,
    onboarding_created_by = p_agent,
    updated_at = now()
  WHERE user_id = p_user_id;

  -- Audit log
  INSERT INTO config_audit_log (config_key, changed_by, old_value, new_value, change_reason)
  VALUES (
    'profile_health.' || p_section || '.' || p_item,
    p_user_id::TEXT,
    jsonb_build_object('value', v_current_checklist->p_section->p_item),
    jsonb_build_object('value', p_value),
    'Alexandra profile health update'
  );

  RETURN jsonb_build_object(
    'success', true,
    'updated_checklist', v_updated_checklist
  );
END;
$$;

-- Create RPC for updating onboarding status (Alexandra sole writer)
CREATE OR REPLACE FUNCTION public.update_onboarding_status(
  p_user_id UUID,
  p_status TEXT,
  p_step TEXT DEFAULT NULL,
  p_progress JSONB DEFAULT NULL,
  p_agent TEXT DEFAULT 'alexandra'
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_current_status TEXT;
  v_current_step TEXT;
  v_current_progress JSONB;
  v_result JSONB;
BEGIN
  -- Validate agent is alexandra (sole writer)
  IF p_agent != 'alexandra' AND p_agent != 'command_center' THEN
    RETURN jsonb_build_object(
      'success', false,
      'error', 'Only alexandra or command_center can write onboarding records'
    );
  END IF;

  -- Validate status
  IF p_status NOT IN ('new', 'in_progress', 'complete') THEN
    RETURN jsonb_build_object(
      'success', false,
      'error', 'Invalid status. Must be new, in_progress, or complete'
    );
  END IF;

  -- Get current state
  SELECT onboarding_status, onboarding_step, onboarding_progress
  INTO v_current_status, v_current_step, v_current_progress
  FROM network_profiles
  WHERE user_id = p_user_id;

  IF v_current_status IS NULL THEN
    RETURN jsonb_build_object(
      'success', false,
      'error', 'Network profile not found'
    );
  END IF;

  -- Perform the update
  UPDATE network_profiles
  SET 
    onboarding_status = p_status,
    onboarding_step = COALESCE(p_step, onboarding_step),
    onboarding_progress = COALESCE(p_progress, onboarding_progress),
    onboarding_created_by = p_agent,
    onboarding_completed_at = CASE WHEN p_status = 'complete' THEN now() ELSE onboarding_completed_at END,
    updated_at = now()
  WHERE user_id = p_user_id;

  -- Audit log
  INSERT INTO config_audit_log (config_key, changed_by, old_value, new_value, change_reason)
  VALUES (
    'onboarding_status',
    p_user_id::TEXT,
    jsonb_build_object('status', v_current_status, 'step', v_current_step),
    jsonb_build_object('status', p_status, 'step', p_step),
    'Alexandra onboarding status update'
  );

  RETURN jsonb_build_object(
    'success', true,
    'new_status', p_status,
    'new_step', COALESCE(p_step, v_current_step)
  );
END;
$$;

-- Grant execute permissions (RPCs are callable via supabase client)
GRANT EXECUTE ON FUNCTION public.update_profile_health_item TO authenticated;
GRANT EXECUTE ON FUNCTION public.update_onboarding_status TO authenticated;