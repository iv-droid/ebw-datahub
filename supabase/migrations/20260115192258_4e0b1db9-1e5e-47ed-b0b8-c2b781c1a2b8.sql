
-- STEP 2: Lock down tester tables to hub_admin only
-- Remove all public/anon access policies and restrict to hub_admin

-- First, create a helper function if it doesn't exist
CREATE OR REPLACE FUNCTION public.is_hub_admin(_user_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = _user_id AND role = 'hub_admin'::app_role
  )
$$;

-- ==========================================
-- TESTERS TABLE
-- ==========================================

-- Drop the overly permissive policy
DROP POLICY IF EXISTS "Anyone can view active testers" ON public.testers;

-- Keep the existing hub_admin policy (it's already correct)
-- "Hub admins can manage testers" with has_role(auth.uid(), 'hub_admin'::app_role)

-- ==========================================
-- TESTER_SESSIONS TABLE
-- ==========================================

-- Drop all overly permissive policies
DROP POLICY IF EXISTS "Anyone can view sessions" ON public.tester_sessions;
DROP POLICY IF EXISTS "Anyone can update sessions" ON public.tester_sessions;
DROP POLICY IF EXISTS "Anyone can create sessions for active testers" ON public.tester_sessions;

-- Create tester-owned access (testers can manage their own sessions via their tester record)
CREATE POLICY "Testers can view own sessions"
ON public.tester_sessions
FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.testers t
    WHERE t.id = tester_sessions.tester_id
    AND t.user_id = auth.uid()
  )
  OR is_hub_admin(auth.uid())
);

CREATE POLICY "Testers can insert own sessions"
ON public.tester_sessions
FOR INSERT
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.testers t
    WHERE t.id = tester_sessions.tester_id
    AND t.user_id = auth.uid()
    AND t.is_active = true
  )
  OR is_hub_admin(auth.uid())
);

CREATE POLICY "Testers can update own sessions"
ON public.tester_sessions
FOR UPDATE
USING (
  EXISTS (
    SELECT 1 FROM public.testers t
    WHERE t.id = tester_sessions.tester_id
    AND t.user_id = auth.uid()
  )
  OR is_hub_admin(auth.uid())
);

-- Keep the existing hub_admin ALL policy

-- ==========================================
-- TESTER_EMAIL_TRACKING TABLE
-- ==========================================

-- Drop all overly permissive policies
DROP POLICY IF EXISTS "Allow anon read access" ON public.tester_email_tracking;
DROP POLICY IF EXISTS "Allow authenticated read access" ON public.tester_email_tracking;

-- Keep service_role access for edge functions
-- Add hub_admin access for the admin panel
CREATE POLICY "Hub admins can view email tracking"
ON public.tester_email_tracking
FOR SELECT
USING (is_hub_admin(auth.uid()));

CREATE POLICY "Hub admins can manage email tracking"
ON public.tester_email_tracking
FOR ALL
USING (is_hub_admin(auth.uid()))
WITH CHECK (is_hub_admin(auth.uid()));

-- ==========================================
-- TESTER_ACCESS_CODES TABLE
-- ==========================================

-- The current policies look okay:
-- - "Anyone can check access codes" (needed for portal login) - limited to active/non-expired
-- - "Hub admins can manage access codes" - correct

-- No changes needed for tester_access_codes
