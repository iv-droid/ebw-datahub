-- Insert commission configuration for enterprise tiers and event fees
INSERT INTO public.ecosystem_config (config_key, config_value, category, description) VALUES
-- Enterprise tier commissions
('commission_membership_referral', '{"value": 20, "unit": "percent"}'::jsonb, 'commissions', 'Commission rate for membership referrals'),
('commission_month_13_plus', '{"value": 2, "unit": "percent"}'::jsonb, 'commissions', 'Recurring commission rate after month 12'),
('commission_chapter_attendance', '{"value": 50, "unit": "percent"}'::jsonb, 'commissions', 'Chapter leader split on attendance fees'),
('commission_elevated_experiences', '{"value": 100, "unit": "percent"}'::jsonb, 'commissions', 'Commission on elevated experiences'),
('commission_one_board_marketplace', '{"value": 20, "unit": "percent"}'::jsonb, 'commissions', 'Platform fee on ONE Board marketplace transactions'),
('commission_one_tv_hosts', '{"value": 20, "unit": "percent"}'::jsonb, 'commissions', 'Commission on ONE TV host sales'),
-- Enterprise/sponsorship rates
('commission_corporate_sponsorship', '{"value": 20, "unit": "percent"}'::jsonb, 'commissions', 'Commission on corporate sponsorship deals'),
('commission_enterprise_white_label', '{"value": 15, "unit": "percent"}'::jsonb, 'commissions', 'Referral commission for enterprise white-label deals'),
-- Event fees and splits
('fee_chapter_event_base', '{"value": 25, "unit": "dollars"}'::jsonb, 'fees', 'Base fee for chapter events'),
('fee_chapter_leader_split', '{"value": 50, "unit": "percent"}'::jsonb, 'fees', 'Chapter leader share of event fees'),
('fee_curated_intro', '{"value": 50, "unit": "dollars"}'::jsonb, 'fees', 'Fee for curated introductions'),
('fee_strategy_call', '{"value": 150, "unit": "dollars"}'::jsonb, 'fees', 'Fee for strategy calls')
ON CONFLICT (config_key) DO NOTHING;