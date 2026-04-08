-- Tester Portal Tables

-- Access codes for tester authentication
CREATE TABLE public.tester_access_codes (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  code text NOT NULL UNIQUE,
  description text,
  is_active boolean DEFAULT true,
  created_by uuid REFERENCES auth.users(id),
  created_at timestamp with time zone DEFAULT now(),
  expires_at timestamp with time zone
);

-- Testers (can be linked to auth users or standalone)
CREATE TABLE public.testers (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid REFERENCES auth.users(id),
  name text NOT NULL,
  email text NOT NULL,
  avatar_url text,
  is_active boolean DEFAULT true,
  total_sessions integer DEFAULT 0,
  total_credits_earned integer DEFAULT 0,
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now()
);

-- Tester progress/sessions
CREATE TABLE public.tester_sessions (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  tester_id uuid NOT NULL REFERENCES testers(id) ON DELETE CASCADE,
  project_name text,
  step_received boolean DEFAULT false,
  step_created_zoom boolean DEFAULT false,
  step_recorded boolean DEFAULT false,
  step_uploaded boolean DEFAULT false,
  step_submitted boolean DEFAULT false,
  submitted_at timestamp with time zone,
  credits_awarded integer DEFAULT 0,
  bug_reports_count integer DEFAULT 0,
  notes text,
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.tester_access_codes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.testers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tester_sessions ENABLE ROW LEVEL SECURITY;

-- RLS Policies for access_codes
CREATE POLICY "Anyone can check access codes" 
  ON public.tester_access_codes FOR SELECT 
  USING (is_active = true AND (expires_at IS NULL OR expires_at > now()));

CREATE POLICY "Hub admins can manage access codes" 
  ON public.tester_access_codes FOR ALL 
  USING (has_role(auth.uid(), 'hub_admin'::app_role));

-- RLS Policies for testers
CREATE POLICY "Anyone can view active testers" 
  ON public.testers FOR SELECT 
  USING (is_active = true);

CREATE POLICY "Hub admins can manage testers" 
  ON public.testers FOR ALL 
  USING (has_role(auth.uid(), 'hub_admin'::app_role));

-- RLS Policies for tester_sessions
CREATE POLICY "Anyone can view sessions" 
  ON public.tester_sessions FOR SELECT 
  USING (true);

CREATE POLICY "Anyone can update sessions" 
  ON public.tester_sessions FOR UPDATE 
  USING (true);

CREATE POLICY "Hub admins can manage sessions" 
  ON public.tester_sessions FOR ALL 
  USING (has_role(auth.uid(), 'hub_admin'::app_role));

-- Updated_at trigger
CREATE TRIGGER update_testers_updated_at
  BEFORE UPDATE ON public.testers
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

CREATE TRIGGER update_tester_sessions_updated_at
  BEFORE UPDATE ON public.tester_sessions
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

-- Enable realtime for progress tracking
ALTER PUBLICATION supabase_realtime ADD TABLE public.tester_sessions;