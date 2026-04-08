-- ═══════════════════════════════════════════════════════════════════════
-- OpenClaw Scheduled Matching — Every 6 Hours
-- ═══════════════════════════════════════════════════════════════════════
--
-- Runs the nightly-orchestrator in full_network mode every 6 hours.
-- Processes ALL active network_profiles (lite + full assessment users).
-- Writes via overnight-finds-writer; dedup handled by DB indexes.
--
-- Schedule: 1:00 AM, 7:00 AM, 1:00 PM, 7:00 PM UTC
--           (7PM ET, 1AM ET, 7AM ET, 1PM ET)
--
-- To activate: run via Supabase SQL editor or insert tool.
-- To deactivate: SELECT cron.unschedule('openclaw-scheduled-matching');
-- ═══════════════════════════════════════════════════════════════════════

SELECT cron.schedule(
  'openclaw-scheduled-matching',
  '0 1,7,13,19 * * *',  -- Every 6 hours
  $$
  SELECT
    net.http_post(
      url := 'https://ggymfztavwgwitnqbkcd.supabase.co/functions/v1/nightly-orchestrator',
      headers := jsonb_build_object(
        'Content-Type', 'application/json',
        'x-sync-key', current_setting('app.settings.hub_sync_api_key', true)
      ),
      body := jsonb_build_object(
        'source', 'pg_cron',
        'full_network', true
      )
    ) AS request_id;
  $$
);
