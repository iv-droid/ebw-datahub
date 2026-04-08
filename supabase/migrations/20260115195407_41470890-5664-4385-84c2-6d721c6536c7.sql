-- Add policy for testers to view their own record
-- This is required for the EXISTS checks in tester_sessions policies to work
CREATE POLICY "Testers can view own tester record"
ON public.testers
FOR SELECT
TO authenticated
USING (user_id = auth.uid());

-- Drop and recreate the UPDATE policy with proper WITH CHECK
DROP POLICY IF EXISTS "Testers can update own sessions" ON public.tester_sessions;

CREATE POLICY "Testers can update own sessions"
ON public.tester_sessions
FOR UPDATE
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.testers t
    WHERE t.id = tester_sessions.tester_id
      AND t.user_id = auth.uid()
  )
  OR has_role(auth.uid(), 'hub_admin')
)
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.testers t
    WHERE t.id = tester_sessions.tester_id
      AND t.user_id = auth.uid()
  )
  OR has_role(auth.uid(), 'hub_admin')
);