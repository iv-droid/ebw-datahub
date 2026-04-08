-- ═══════════════════════════════════════════════════════════════════════
-- OpenClaw Nightly Orchestrator — Cron Setup
-- ═══════════════════════════════════════════════════════════════════════
--
-- DO NOT RUN until all dry runs are validated.
-- This schedules the nightly orchestrator at 2:00 AM ET (7:00 AM UTC).
--
-- Prerequisites:
--   1. pg_cron and pg_net extensions enabled
--   2. Beta cohort seeded in openclaw_beta_cohort
--   3. Dry run validated: manual single-user + full cohort
--   4. Dashboard rendering confirmed
--
-- To activate: run this SQL via the Supabase SQL editor or insert tool.
-- To deactivate: SELECT cron.unschedule('openclaw-nightly-orchestrator');
-- ═══════════════════════════════════════════════════════════════════════

-- Step 1: Enable required extensions (if not already)
-- CREATE EXTENSION IF NOT EXISTS pg_cron WITH SCHEMA pg_catalog;
-- CREATE EXTENSION IF NOT EXISTS pg_net WITH SCHEMA extensions;

-- Step 2: Schedule the nightly run
SELECT cron.schedule(
  'openclaw-nightly-orchestrator',
  '0 7 * * *',  -- 7:00 AM UTC = 2:00 AM ET
  $$
  SELECT
    net.http_post(
      url := 'https://ggymfztavwgwitnqbkcd.supabase.co/functions/v1/nightly-orchestrator',
      headers := jsonb_build_object(
        'Content-Type', 'application/json',
        'x-sync-key', current_setting('app.settings.hub_sync_api_key', true)
      ),
      body := '{"source": "pg_cron"}'::jsonb
    ) AS request_id;
  $$
);
