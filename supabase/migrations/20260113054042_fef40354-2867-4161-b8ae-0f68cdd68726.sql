-- Allow creating a tester session when one doesn't exist yet (needed for first-time testers)
-- RLS is enabled on public.tester_sessions, but there was no INSERT policy.

CREATE POLICY "Anyone can create sessions for active testers"
ON public.tester_sessions
FOR INSERT
TO public
WITH CHECK (
  EXISTS (
    SELECT 1
    FROM public.testers t
    WHERE t.id = tester_id
      AND t.is_active = true
  )
);
