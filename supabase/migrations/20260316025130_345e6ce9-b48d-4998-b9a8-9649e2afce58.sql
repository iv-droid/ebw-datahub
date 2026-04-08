
-- 1. Add recommendation_type enum
CREATE TYPE public.recommendation_type AS ENUM ('match', 'opportunity', 'next_move', 'signal_update');

-- 2. Add type column to daily_recommendations with default 'match'
ALTER TABLE public.daily_recommendations 
ADD COLUMN recommendation_type public.recommendation_type NOT NULL DEFAULT 'match';

-- 3. Add source tracking for OpenClaw
ALTER TABLE public.daily_recommendations 
ADD COLUMN source_agent TEXT DEFAULT NULL,
ADD COLUMN source_run_id TEXT DEFAULT NULL,
ADD COLUMN match_score NUMERIC DEFAULT NULL,
ADD COLUMN matched_user_id UUID DEFAULT NULL;

-- 4. Create introductions table
CREATE TABLE public.introductions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  matched_user_id UUID NOT NULL,
  introduced_by TEXT DEFAULT 'openclaw',
  intro_reason TEXT,
  match_score NUMERIC,
  status TEXT NOT NULL DEFAULT 'pending',
  user_responded_at TIMESTAMPTZ,
  matched_user_responded_at TIMESTAMPTZ,
  connected_at TIMESTAMPTZ,
  source_agent TEXT,
  source_run_id TEXT,
  metadata JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 5. Enable RLS on introductions
ALTER TABLE public.introductions ENABLE ROW LEVEL SECURITY;

-- 6. RLS: Users can see intros where they are either party
CREATE POLICY "Users can view their own introductions"
ON public.introductions FOR SELECT TO authenticated
USING (auth.uid() = user_id OR auth.uid() = matched_user_id);

-- 7. RLS: Users can update their own response
CREATE POLICY "Users can respond to their introductions"
ON public.introductions FOR UPDATE TO authenticated
USING (auth.uid() = user_id OR auth.uid() = matched_user_id)
WITH CHECK (auth.uid() = user_id OR auth.uid() = matched_user_id);

-- 8. Index for fast dashboard queries
CREATE INDEX idx_daily_recommendations_type ON public.daily_recommendations (user_id, recommendation_type, status);
CREATE INDEX idx_introductions_user ON public.introductions (user_id, status);
CREATE INDEX idx_introductions_matched ON public.introductions (matched_user_id, status);
