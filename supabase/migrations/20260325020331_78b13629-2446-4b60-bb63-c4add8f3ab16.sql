-- Guard 1: Strict dedup for match rows (where matched_user_id is set)
-- Prevents same user being matched to same person for same type on same day
CREATE UNIQUE INDEX IF NOT EXISTS idx_daily_recs_dedup_match
ON public.daily_recommendations (user_id, matched_user_id, recommendation_type, date_for)
WHERE source_agent IS NOT NULL AND matched_user_id IS NOT NULL;

-- Guard 2: Run-level idempotency (includes title to allow distinct opportunities)
-- Prevents exact same recommendation from being re-inserted by a re-posted run
CREATE UNIQUE INDEX IF NOT EXISTS idx_daily_recs_run_idempotency
ON public.daily_recommendations (source_run_id, user_id, COALESCE(matched_user_id, '00000000-0000-0000-0000-000000000000'::uuid), recommendation_type, title)
WHERE source_run_id IS NOT NULL;