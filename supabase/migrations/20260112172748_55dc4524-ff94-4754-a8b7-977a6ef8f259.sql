-- Add investor discovery credit burn costs to ecosystem_config
INSERT INTO ecosystem_config (config_key, config_value, category, description)
VALUES 
  ('credit_burn_investor_search', '{"amount": 1, "description": "Search investor database"}', 'credit_burn', 'Credits burned per investor search query'),
  ('credit_burn_investor_scrape', '{"amount": 2, "description": "Scrape investor profile details"}', 'credit_burn', 'Credits burned per investor profile scrape/enrichment'),
  ('credit_burn_investor_intro', '{"amount": 5, "description": "Request warm intro to investor"}', 'credit_burn', 'Credits burned per investor introduction request')
ON CONFLICT (config_key) DO UPDATE SET 
  config_value = EXCLUDED.config_value,
  updated_at = now();