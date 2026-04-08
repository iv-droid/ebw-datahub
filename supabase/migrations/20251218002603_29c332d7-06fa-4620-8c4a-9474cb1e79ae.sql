-- Create table to track referral link clicks
CREATE TABLE public.referral_clicks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  referrer_id uuid NOT NULL,
  referral_code text NOT NULL,
  visitor_ip_hash text, -- Hashed for privacy, used for unique click detection
  source text, -- Optional: linkedin, facebook, email, etc.
  created_at timestamp with time zone DEFAULT now() NOT NULL
);

-- Enable RLS
ALTER TABLE public.referral_clicks ENABLE ROW LEVEL SECURITY;

-- Users can view their own click stats
CREATE POLICY "Users can view own referral clicks"
  ON public.referral_clicks
  FOR SELECT
  USING (referrer_id = auth.uid());

-- Hub admins can view all clicks
CREATE POLICY "Hub admins can view all referral clicks"
  ON public.referral_clicks
  FOR SELECT
  USING (has_role(auth.uid(), 'hub_admin'::app_role));

-- Create index for faster lookups
CREATE INDEX idx_referral_clicks_referrer ON public.referral_clicks(referrer_id);
CREATE INDEX idx_referral_clicks_code ON public.referral_clicks(referral_code);