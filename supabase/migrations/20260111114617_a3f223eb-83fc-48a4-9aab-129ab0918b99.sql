-- Create expert_packages table for custom session packages
CREATE TABLE public.expert_packages (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  expert_id UUID NOT NULL REFERENCES public.experts(id) ON DELETE CASCADE,
  user_id UUID NOT NULL,
  package_name TEXT NOT NULL,
  package_description TEXT,
  package_price NUMERIC NOT NULL,
  session_count INTEGER NOT NULL DEFAULT 1,
  session_duration_minutes INTEGER NOT NULL DEFAULT 60,
  is_active BOOLEAN DEFAULT true,
  stripe_price_id TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create expert_reminder_configs table for payment reminder settings
CREATE TABLE public.expert_reminder_configs (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  expert_id UUID NOT NULL REFERENCES public.experts(id) ON DELETE CASCADE,
  user_id UUID NOT NULL,
  reminder_frequency TEXT NOT NULL DEFAULT 'weekly', -- 'daily', 'weekly', 'monthly', 'custom'
  days_before_due INTEGER DEFAULT 7,
  custom_message TEXT,
  is_active BOOLEAN DEFAULT true,
  auto_send BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(expert_id)
);

-- Create expert_clients table to track expert-client relationships
CREATE TABLE public.expert_clients (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  expert_id UUID NOT NULL REFERENCES public.experts(id) ON DELETE CASCADE,
  expert_user_id UUID NOT NULL,
  client_user_id UUID,
  client_email TEXT NOT NULL,
  client_name TEXT,
  payment_status TEXT DEFAULT 'pending', -- 'pending', 'paid', 'overdue'
  next_payment_due DATE,
  last_reminder_sent_at TIMESTAMP WITH TIME ZONE,
  total_reminders_sent INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(expert_id, client_email)
);

-- Add session_durations and default_session_duration to experts table
ALTER TABLE public.experts
ADD COLUMN IF NOT EXISTS session_durations INTEGER[] DEFAULT '{15, 30, 60}',
ADD COLUMN IF NOT EXISTS default_session_duration INTEGER DEFAULT 60,
ADD COLUMN IF NOT EXISTS has_existing_website BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS wants_new_website BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS calendar_enabled BOOLEAN DEFAULT false;

-- Enable RLS
ALTER TABLE public.expert_packages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.expert_reminder_configs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.expert_clients ENABLE ROW LEVEL SECURITY;

-- RLS policies for expert_packages
CREATE POLICY "Experts can view their own packages" 
ON public.expert_packages FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Experts can create their own packages" 
ON public.expert_packages FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Experts can update their own packages" 
ON public.expert_packages FOR UPDATE 
USING (auth.uid() = user_id);

CREATE POLICY "Experts can delete their own packages" 
ON public.expert_packages FOR DELETE 
USING (auth.uid() = user_id);

-- RLS policies for expert_reminder_configs
CREATE POLICY "Experts can view their own reminder config" 
ON public.expert_reminder_configs FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Experts can create their own reminder config" 
ON public.expert_reminder_configs FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Experts can update their own reminder config" 
ON public.expert_reminder_configs FOR UPDATE 
USING (auth.uid() = user_id);

-- RLS policies for expert_clients
CREATE POLICY "Experts can view their own clients" 
ON public.expert_clients FOR SELECT 
USING (auth.uid() = expert_user_id);

CREATE POLICY "Experts can manage their own clients" 
ON public.expert_clients FOR INSERT 
WITH CHECK (auth.uid() = expert_user_id);

CREATE POLICY "Experts can update their own clients" 
ON public.expert_clients FOR UPDATE 
USING (auth.uid() = expert_user_id);

CREATE POLICY "Experts can delete their own clients" 
ON public.expert_clients FOR DELETE 
USING (auth.uid() = expert_user_id);

-- Service role policy for edge functions
CREATE POLICY "Service role full access packages" 
ON public.expert_packages FOR ALL 
USING (true) 
WITH CHECK (true);

CREATE POLICY "Service role full access reminder configs" 
ON public.expert_reminder_configs FOR ALL 
USING (true) 
WITH CHECK (true);

CREATE POLICY "Service role full access clients" 
ON public.expert_clients FOR ALL 
USING (true) 
WITH CHECK (true);