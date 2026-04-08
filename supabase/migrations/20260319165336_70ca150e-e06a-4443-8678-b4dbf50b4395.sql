-- Allow anonymous visitors to view profiles explicitly marked public.
CREATE OR REPLACE FUNCTION public.can_view_network_profile(_target_user_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
  SELECT (
    (auth.uid() IS NOT NULL AND auth.uid() = _target_user_id)
    OR EXISTS (
      SELECT 1
      FROM public.profile_privacy pp
      WHERE pp.user_id = _target_user_id
        AND (
          pp.visibility_level = 'public'::visibility_level
          OR (pp.visibility_level = 'network_only'::visibility_level AND auth.uid() IS NOT NULL)
        )
    )
  );
$function$;

-- Ensure Sarah + Jim are public for demo routes
INSERT INTO public.profile_privacy (
  user_id,
  visibility_level,
  show_name,
  show_email,
  show_business_name,
  show_location,
  show_industry,
  show_badge,
  network_show_photo,
  network_show_bio,
  network_show_expertise
)
VALUES
  ('e035cd1e-9adf-4cd6-970d-48f86c59a77d', 'public', true, true, true, true, true, true, true, true, true),
  ('e89b2ec1-61dc-4fa1-99b2-649ebc7e9c90', 'public', true, true, true, true, true, true, true, true, true)
ON CONFLICT (user_id)
DO UPDATE SET
  visibility_level = EXCLUDED.visibility_level,
  show_name = EXCLUDED.show_name,
  show_email = EXCLUDED.show_email,
  show_business_name = EXCLUDED.show_business_name,
  show_location = EXCLUDED.show_location,
  show_industry = EXCLUDED.show_industry,
  show_badge = EXCLUDED.show_badge,
  network_show_photo = EXCLUDED.network_show_photo,
  network_show_bio = EXCLUDED.network_show_bio,
  network_show_expertise = EXCLUDED.network_show_expertise,
  updated_at = now();