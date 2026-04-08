-- Create the update_updated_at_column function if it doesn't exist
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create affiliate_api_keys table for managing API access
CREATE TABLE IF NOT EXISTS public.affiliate_api_keys (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  api_key TEXT NOT NULL UNIQUE,
  api_key_prefix TEXT NOT NULL,
  name TEXT NOT NULL DEFAULT 'Default API Key',
  is_active BOOLEAN DEFAULT true,
  permissions JSONB DEFAULT '{"track_clicks": true, "track_conversions": true, "read_stats": true}'::jsonb,
  allowed_domains TEXT[] DEFAULT '{}',
  rate_limit_per_hour INTEGER DEFAULT 1000,
  last_used_at TIMESTAMP WITH TIME ZONE,
  total_requests INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create affiliate_api_events table for logging API calls
CREATE TABLE IF NOT EXISTS public.affiliate_api_events (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  api_key_id UUID REFERENCES public.affiliate_api_keys(id) ON DELETE SET NULL,
  user_id UUID NOT NULL,
  event_type TEXT NOT NULL,
  source_domain TEXT,
  visitor_id TEXT,
  metadata JSONB DEFAULT '{}',
  ip_hash TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.affiliate_api_keys ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.affiliate_api_events ENABLE ROW LEVEL SECURITY;

-- RLS policies for affiliate_api_keys
CREATE POLICY "Users can view their own API keys" 
ON public.affiliate_api_keys 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own API keys" 
ON public.affiliate_api_keys 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own API keys" 
ON public.affiliate_api_keys 
FOR UPDATE 
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own API keys" 
ON public.affiliate_api_keys 
FOR DELETE 
USING (auth.uid() = user_id);

-- RLS policies for affiliate_api_events
CREATE POLICY "Users can view their own API events" 
ON public.affiliate_api_events 
FOR SELECT 
USING (auth.uid() = user_id);

-- Create indexes
CREATE INDEX idx_affiliate_api_keys_user_id ON public.affiliate_api_keys(user_id);
CREATE INDEX idx_affiliate_api_keys_api_key ON public.affiliate_api_keys(api_key);
CREATE INDEX idx_affiliate_api_events_user_id ON public.affiliate_api_events(user_id);
CREATE INDEX idx_affiliate_api_events_api_key_id ON public.affiliate_api_events(api_key_id);
CREATE INDEX idx_affiliate_api_events_created_at ON public.affiliate_api_events(created_at);

-- Trigger for updated_at
CREATE TRIGGER update_affiliate_api_keys_updated_at
BEFORE UPDATE ON public.affiliate_api_keys
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();