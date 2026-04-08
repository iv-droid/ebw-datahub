-- Add Apollo.io contact reveal burn costs to ecosystem_config
INSERT INTO ecosystem_config (config_key, config_value, category, description)
VALUES 
  ('credit_burn_contact_email_reveal', '{"amount": 5, "description": "Reveal investor email address (Apollo cost: ~$0.01)"}', 'burn', 'Credits to reveal investor email via Apollo'),
  ('credit_burn_contact_mobile_reveal', '{"amount": 10, "description": "Reveal investor mobile number (Apollo cost: ~$0.40)"}', 'burn', 'Credits to reveal investor mobile number via Apollo'),
  ('credit_burn_investor_search', '{"amount": 1, "description": "Search investor database (Firecrawl cost: ~$0.002)"}', 'burn', 'Credits per investor search query')
ON CONFLICT (config_key) DO UPDATE SET 
  config_value = EXCLUDED.config_value,
  description = EXCLUDED.description,
  updated_at = now();