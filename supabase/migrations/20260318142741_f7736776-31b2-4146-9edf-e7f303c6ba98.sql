-- Auto-create a network_profile (public page) for every new user
CREATE OR REPLACE FUNCTION public.handle_new_user_profile()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_display_name TEXT;
  v_full_name TEXT;
BEGIN
  v_full_name := COALESCE(NEW.raw_user_meta_data ->> 'full_name', split_part(NEW.email, '@', 1));
  
  v_display_name := LOWER(REPLACE(TRIM(v_full_name), ' ', '-'));
  v_display_name := regexp_replace(v_display_name, '[^a-z0-9-]', '', 'g');
  v_display_name := regexp_replace(v_display_name, '-+', '-', 'g');
  v_display_name := TRIM(BOTH '-' FROM v_display_name);
  
  IF v_display_name = '' THEN
    v_display_name := LOWER(split_part(NEW.email, '@', 1));
    v_display_name := regexp_replace(v_display_name, '[^a-z0-9-]', '', 'g');
  END IF;

  INSERT INTO public.network_profiles (
    user_id,
    display_name,
    user_type,
    belt_color,
    badge_level,
    is_active,
    onboarding_status,
    onboarding_step,
    membership_tier
  ) VALUES (
    NEW.id,
    v_display_name,
    'entrepreneur_first_time',
    'white',
    'emerging',
    true,
    'new',
    'signup_complete',
    'free'
  )
  ON CONFLICT (user_id) DO NOTHING;

  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created_profile
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user_profile();