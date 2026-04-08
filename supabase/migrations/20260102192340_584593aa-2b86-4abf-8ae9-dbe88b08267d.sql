-- Create ecosystem configuration table
CREATE TABLE public.ecosystem_config (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  config_key text NOT NULL UNIQUE,
  config_value jsonb NOT NULL DEFAULT '{}'::jsonb,
  category text NOT NULL DEFAULT 'general',
  description text,
  last_updated_by uuid,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.ecosystem_config ENABLE ROW LEVEL SECURITY;

-- Only hub admins can view and manage config
CREATE POLICY "Hub admins can view all config" 
ON public.ecosystem_config 
FOR SELECT 
USING (has_role(auth.uid(), 'hub_admin'::app_role));

CREATE POLICY "Hub admins can manage config" 
ON public.ecosystem_config 
FOR ALL 
USING (has_role(auth.uid(), 'hub_admin'::app_role));

-- Create trigger for updated_at
CREATE TRIGGER update_ecosystem_config_updated_at
BEFORE UPDATE ON public.ecosystem_config
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at();

-- Insert default configuration values
INSERT INTO public.ecosystem_config (config_key, config_value, category, description) VALUES
-- Credit Awards
('credit_award_signup', '{"amount": 50}', 'credits', 'Credits awarded on signup'),
('credit_award_referral_signup', '{"amount": 10}', 'credits', 'Credits awarded when referred user signs up'),
('credit_award_assessment_complete', '{"amount": 75}', 'credits', 'Credits awarded on assessment completion'),
('credit_award_daily_login', '{"amount": 2}', 'credits', 'Credits for daily login'),
('credit_award_profile_complete', '{"amount": 25}', 'credits', 'Credits for completing profile'),
('credit_award_video_watch', '{"amount": 5}', 'credits', 'Credits for watching videos'),
('credit_award_referral_click', '{"amount": 1}', 'credits', 'Credits per referral link click'),

-- Credit Burn Rates
('credit_burn_mentor_chat', '{"amount": 5}', 'burn', 'Credits per Mentor IV chat'),
('credit_burn_profile_boost', '{"amount": 25}', 'burn', 'Credits for profile boost'),
('credit_burn_intro_request', '{"amount": 50}', 'burn', 'Credits for introduction request'),
('credit_burn_premium_content', '{"amount": 10}', 'burn', 'Credits for premium content access'),

-- Commission Rates
('commission_referral_first_year', '{"rate": 20}', 'commission', 'First year referral commission %'),
('commission_referral_ongoing', '{"rate": 2}', 'commission', 'Ongoing referral commission %'),
('commission_chapter_leader', '{"rate": 50}', 'commission', 'Chapter leader base fee split %'),
('commission_marketplace', '{"platform_rate": 20}', 'commission', 'Platform marketplace commission %'),

-- Membership Pricing (amounts in cents)
('pricing_tier_gold', '{"amount_cents": 5900, "credits": 200, "stripe_price_id": null}', 'pricing', 'GOLD tier pricing'),
('pricing_tier_rose', '{"amount_cents": 19700, "credits": 500, "stripe_price_id": null}', 'pricing', 'ROSE tier pricing'),
('pricing_tier_black', '{"amount_cents": 49700, "credits": 2500, "stripe_price_id": null}', 'pricing', 'BLACK tier pricing'),

-- AI Costs (for projection calculations)
('cost_ai_per_chat', '{"amount_cents": 2}', 'costs', 'Estimated AI cost per Mentor IV chat'),
('cost_ai_per_assessment', '{"amount_cents": 10}', 'costs', 'Estimated AI cost per assessment');

-- Create config change audit log
CREATE TABLE public.config_audit_log (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  config_key text NOT NULL,
  old_value jsonb,
  new_value jsonb,
  changed_by uuid NOT NULL,
  change_reason text,
  created_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.config_audit_log ENABLE ROW LEVEL SECURITY;

-- Only hub admins can view audit log
CREATE POLICY "Hub admins can view audit log" 
ON public.config_audit_log 
FOR SELECT 
USING (has_role(auth.uid(), 'hub_admin'::app_role));

CREATE POLICY "Hub admins can insert audit log" 
ON public.config_audit_log 
FOR INSERT 
WITH CHECK (has_role(auth.uid(), 'hub_admin'::app_role));