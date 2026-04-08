-- Add missing credit config values to ecosystem_config
INSERT INTO public.ecosystem_config (config_key, config_value, category, description)
VALUES 
  -- Missing earn config
  ('credit_award_mentor_chat_bonus', '{"amount": 2}', 'credits', 'Credits bonus for completing mentor chat'),
  ('credit_award_session_attended', '{"amount": 15}', 'credits', 'Credits for attending live session'),
  ('credit_award_first_connection', '{"amount": 10}', 'credits', 'Credits for making first connection'),
  ('credit_award_testimonial', '{"amount": 25}', 'credits', 'Credits for leaving testimonial'),
  ('credit_award_weekly_streak', '{"amount": 25}', 'credits', 'Credits for 7-day active streak'),
  ('credit_award_milestone_badge', '{"amount": 50}', 'credits', 'Credits for unlocking milestone badges'),
  ('credit_award_lite_assessment', '{"amount": 25}', 'credits', 'Credits for completing lite assessment'),
  ('credit_award_full_assessment', '{"amount": 50}', 'credits', 'Credits for completing full assessment'),
  
  -- Missing burn config
  ('credit_burn_connection_request', '{"amount": 5}', 'burn', 'Credits for sending connection request'),
  ('credit_burn_full_assessment', '{"amount": 1000}', 'burn', 'Credits to pay for full assessment'),
  ('credit_burn_badge_renewal', '{"amount": 100}', 'burn', 'Credits for monthly badge renewal'),
  ('credit_burn_event_access', '{"amount": 15}', 'burn', 'Credits for premium event access'),
  ('credit_burn_investor_intro', '{"amount": 50}', 'burn', 'Credits for curated investor introduction'),
  ('credit_burn_strategy_call', '{"amount": 100}', 'burn', 'Credits for strategy call'),
  
  -- Full assessment pricing
  ('pricing_full_assessment', '{"amount_cents": 19700, "credits": 1000}', 'pricing', 'Full Assessment pricing ($197 or 1000 credits)')
ON CONFLICT (config_key) DO NOTHING;