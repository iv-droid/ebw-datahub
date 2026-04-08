
-- Beta cohort table for controlled OpenClaw rollout
CREATE TABLE public.openclaw_beta_cohort (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  added_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  is_active BOOLEAN NOT NULL DEFAULT true,
  notes TEXT,
  UNIQUE(user_id)
);

-- No RLS needed — only accessed by service role from edge functions
ALTER TABLE public.openclaw_beta_cohort ENABLE ROW LEVEL SECURITY;

-- Orchestrator run log for audit trail
CREATE TABLE public.openclaw_run_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  run_id TEXT NOT NULL,
  started_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  completed_at TIMESTAMPTZ,
  status TEXT NOT NULL DEFAULT 'running',
  cohort_size INTEGER DEFAULT 0,
  matches_written INTEGER DEFAULT 0,
  introductions_written INTEGER DEFAULT 0,
  opportunities_written INTEGER DEFAULT 0,
  signal_updates_written INTEGER DEFAULT 0,
  next_moves_written INTEGER DEFAULT 0,
  errors JSONB DEFAULT '[]'::jsonb,
  metadata JSONB DEFAULT '{}'::jsonb
);

ALTER TABLE public.openclaw_run_log ENABLE ROW LEVEL SECURITY;
