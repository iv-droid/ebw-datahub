-- Add additional fee configurations for ONE TV, badges, investor intros, and tester rewards
INSERT INTO public.ecosystem_config (config_key, config_value, category, description) VALUES
-- ONE TV fees
('fee_one_tv_appearance', '{"value": 500, "unit": "dollars"}'::jsonb, 'fees', 'Fee for ONE TV guest appearance slot'),
('fee_one_tv_series_sponsorship', '{"value": 2500, "unit": "dollars"}'::jsonb, 'fees', 'Fee for ONE TV series sponsorship'),
-- Badge/renewal fees  
('fee_badge_renewal_monthly', '{"value": 25, "unit": "dollars"}'::jsonb, 'fees', 'Monthly badge renewal fee (cash)'),
('fee_badge_upgrade', '{"value": 50, "unit": "dollars"}'::jsonb, 'fees', 'Fee to upgrade badge level'),
-- Investor/intro fees
('fee_investor_intro_premium', '{"value": 100, "unit": "dollars"}'::jsonb, 'fees', 'Premium curated investor introduction fee'),
('fee_warm_intro_request', '{"value": 25, "unit": "dollars"}'::jsonb, 'fees', 'Fee for warm introduction request'),
-- Tester credits
('credit_award_testing_session', '{"amount": 25}'::jsonb, 'credits', 'Credits for completing a testing session'),
('credit_award_bug_report_confirmed', '{"amount": 15}'::jsonb, 'credits', 'Bonus credits for confirmed bug report')
ON CONFLICT (config_key) DO NOTHING;