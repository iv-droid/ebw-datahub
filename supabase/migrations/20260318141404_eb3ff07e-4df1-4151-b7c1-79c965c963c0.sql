-- Fix Ingrid's wallet balance to match transaction sum (607)
UPDATE public.wallet_balances 
SET credits = 607, lifetime_credits = 620
WHERE user_id = '679af336-2c1b-4948-8547-e2b89a18d509';

-- Fix Ingrid's network_profiles - revert Dear Sarah overwrite
UPDATE public.network_profiles 
SET 
  badge_level = 'established',
  belt_color = 'blue',
  user_type = 'entrepreneur_serial',
  assessment_score = 95,
  prior_experience_type = 'serial_entrepreneur_exit',
  prior_experience_level = 'blue',
  generated_site_content = NULL,
  site_template_type = NULL,
  site_generated_at = NULL,
  site_generated_by = NULL
WHERE user_id = '679af336-2c1b-4948-8547-e2b89a18d509';