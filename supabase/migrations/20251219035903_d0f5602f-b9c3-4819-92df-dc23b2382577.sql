-- Fix network member visibility: avoid RLS-blocked subquery on profile_privacy by using a SECURITY DEFINER helper

CREATE OR REPLACE FUNCTION public.can_view_network_profile(_target_user_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    auth.uid() IS NOT NULL
    AND (
      auth.uid() = _target_user_id
      OR EXISTS (
        SELECT 1
        FROM public.profile_privacy pp
        WHERE pp.user_id = _target_user_id
          AND pp.visibility_level IN ('public'::visibility_level, 'network_only'::visibility_level)
      )
    );
$$;

-- Replace the policy that used an EXISTS(...) subquery directly (which is blocked by RLS on profile_privacy)
DROP POLICY IF EXISTS "Users can view public network profiles" ON public.network_profiles;

CREATE POLICY "Users can view network profiles by privacy"
ON public.network_profiles
FOR SELECT
USING (
  is_active = true
  AND public.can_view_network_profile(user_id)
);
