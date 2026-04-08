
-- Auth activity log to track all login/signup events
CREATE TABLE public.auth_activity_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  email TEXT,
  full_name TEXT,
  event_type TEXT NOT NULL DEFAULT 'login',
  auth_provider TEXT DEFAULT 'email',
  session_id TEXT,
  user_agent TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Index for fast lookups
CREATE INDEX idx_auth_activity_user_id ON public.auth_activity_log(user_id);
CREATE INDEX idx_auth_activity_created_at ON public.auth_activity_log(created_at DESC);

-- Enable RLS
ALTER TABLE public.auth_activity_log ENABLE ROW LEVEL SECURITY;

-- Users can insert their own login events
CREATE POLICY "Users can insert own activity"
  ON public.auth_activity_log FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- Hub admins can read all activity
CREATE POLICY "Hub admins can read all activity"
  ON public.auth_activity_log FOR SELECT
  TO authenticated
  USING (public.has_role(auth.uid(), 'hub_admin'));

-- Users can read their own activity
CREATE POLICY "Users can read own activity"
  ON public.auth_activity_log FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);
