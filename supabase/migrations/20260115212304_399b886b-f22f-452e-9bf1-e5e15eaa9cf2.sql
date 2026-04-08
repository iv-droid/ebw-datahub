-- Step 1: Add privacy/display columns to testers table
ALTER TABLE public.testers ADD COLUMN IF NOT EXISTS is_public boolean DEFAULT false;
ALTER TABLE public.testers ADD COLUMN IF NOT EXISTS display_name text;

-- Step 2: Create secure leaderboard view (no email, access_code exposed)
CREATE OR REPLACE VIEW public.tester_leaderboard
WITH (security_invoker = on) AS
SELECT
  t.id as tester_id,
  COALESCE(t.display_name, split_part(t.name, ' ', 1)) as display_name,
  t.avatar_url,
  t.created_at,
  -- Calculate progress from session steps (5 total steps)
  COALESCE(s.steps_completed, 0) as steps_completed,
  CASE WHEN COALESCE(s.steps_completed, 0) = 5 THEN true ELSE false END as is_complete,
  s.last_active_at
FROM public.testers t
LEFT JOIN (
  SELECT
    ts.tester_id,
    MAX(ts.updated_at) as last_active_at,
    MAX(
      (CASE WHEN ts.step_received THEN 1 ELSE 0 END) +
      (CASE WHEN ts.step_created_zoom THEN 1 ELSE 0 END) +
      (CASE WHEN ts.step_recorded THEN 1 ELSE 0 END) +
      (CASE WHEN ts.step_uploaded THEN 1 ELSE 0 END) +
      (CASE WHEN ts.step_submitted THEN 1 ELSE 0 END)
    ) as steps_completed
  FROM public.tester_sessions ts
  GROUP BY ts.tester_id
) s ON s.tester_id = t.id
WHERE t.is_active = true AND COALESCE(t.is_public, false) = true;

-- Step 3: Grant SELECT on view to authenticated users
GRANT SELECT ON public.tester_leaderboard TO authenticated;

COMMENT ON VIEW public.tester_leaderboard IS 'Public-safe leaderboard view - no emails or access codes exposed';