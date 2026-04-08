-- Create revenue_events table to track all payments across ecosystem
CREATE TABLE public.revenue_events (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  stripe_event_id TEXT UNIQUE,
  stripe_payment_intent_id TEXT,
  stripe_subscription_id TEXT,
  stripe_customer_id TEXT,
  customer_email TEXT,
  event_type TEXT NOT NULL, -- 'subscription_created', 'payment_succeeded', 'invoice_paid', etc.
  source_project TEXT, -- 'community', 'marketplace', 'hub', etc.
  amount INTEGER NOT NULL DEFAULT 0, -- in cents
  currency TEXT DEFAULT 'usd',
  product_name TEXT,
  product_id TEXT,
  description TEXT,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  synced_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Create daily_metrics table for trend tracking
CREATE TABLE public.daily_metrics (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  date DATE NOT NULL UNIQUE,
  total_users INTEGER DEFAULT 0,
  new_users INTEGER DEFAULT 0,
  total_credits_circulating INTEGER DEFAULT 0,
  credits_awarded INTEGER DEFAULT 0,
  credits_spent INTEGER DEFAULT 0,
  total_referrals INTEGER DEFAULT 0,
  new_referrals INTEGER DEFAULT 0,
  referral_clicks INTEGER DEFAULT 0,
  assessments_completed INTEGER DEFAULT 0,
  revenue_cents INTEGER DEFAULT 0,
  active_subscribers INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.revenue_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.daily_metrics ENABLE ROW LEVEL SECURITY;

-- Only hub admins can view revenue data
CREATE POLICY "Hub admins can view revenue events"
  ON public.revenue_events FOR SELECT
  USING (has_role(auth.uid(), 'hub_admin'::app_role));

CREATE POLICY "Hub admins can insert revenue events"
  ON public.revenue_events FOR INSERT
  WITH CHECK (has_role(auth.uid(), 'hub_admin'::app_role));

CREATE POLICY "Hub admins can view daily metrics"
  ON public.daily_metrics FOR SELECT
  USING (has_role(auth.uid(), 'hub_admin'::app_role));

CREATE POLICY "Hub admins can manage daily metrics"
  ON public.daily_metrics FOR ALL
  USING (has_role(auth.uid(), 'hub_admin'::app_role));

-- Create indexes for performance
CREATE INDEX idx_revenue_events_created_at ON public.revenue_events(created_at DESC);
CREATE INDEX idx_revenue_events_source ON public.revenue_events(source_project);
CREATE INDEX idx_revenue_events_type ON public.revenue_events(event_type);
CREATE INDEX idx_daily_metrics_date ON public.daily_metrics(date DESC);