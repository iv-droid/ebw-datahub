-- Add Starter tier ($20/month) with margin-protected allocations
INSERT INTO ecosystem_config (config_key, config_value, category, description)
VALUES (
  'pricing_tier_starter',
  '{"amount_cents": 1900, "credits": 75, "stripe_price_id": null}'::jsonb,
  'pricing',
  'Starter tier: $19/mo, 75 credits. Margin-optimized entry tier with capped AI usage.'
)
ON CONFLICT (config_key) DO UPDATE SET
  config_value = EXCLUDED.config_value,
  description = EXCLUDED.description,
  updated_at = now();

-- Add tier-specific usage limits for Starter tier
INSERT INTO ecosystem_config (config_key, config_value, category, description)
VALUES (
  'tier_limits_starter',
  '{
    "ai_chat_sessions": 75,
    "voice_minutes": 20,
    "connection_requests": 10,
    "storage_mb": 250,
    "university_access": "L1-2",
    "onetv_access": "watch_only",
    "investor_searches": 0,
    "contact_reveals": 0,
    "investor_intros": 0
  }'::jsonb,
  'tier_limits',
  'Usage limits for Starter tier - optimized for 70-80% margin'
)
ON CONFLICT (config_key) DO UPDATE SET
  config_value = EXCLUDED.config_value,
  description = EXCLUDED.description,
  updated_at = now();