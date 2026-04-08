
-- Create enums for the network system
CREATE TYPE public.network_user_type AS ENUM (
  'entrepreneur_first_time',
  'entrepreneur_serial',
  'entrepreneur_proven',
  'entrepreneur_executive',
  'investor',
  'government',
  'corporate_leader',
  'mentor_advisor',
  'service_provider'
);

CREATE TYPE public.visibility_level AS ENUM ('public', 'network_only', 'connections_only', 'private');
CREATE TYPE public.connection_status AS ENUM ('pending', 'accepted', 'rejected', 'expired', 'escalated');
CREATE TYPE public.belt_color AS ENUM ('white', 'yellow', 'orange', 'green', 'blue', 'purple', 'black');
CREATE TYPE public.badge_level AS ENUM ('emerging', 'rising', 'established', 'leading', 'visionary', 'pioneer', 'trailblazer');

-- Profile privacy settings table
CREATE TABLE public.profile_privacy (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  show_name BOOLEAN DEFAULT true,
  show_email BOOLEAN DEFAULT false,
  show_phone BOOLEAN DEFAULT false,
  show_business_name BOOLEAN DEFAULT true,
  show_location BOOLEAN DEFAULT true,
  show_industry BOOLEAN DEFAULT true,
  show_badge BOOLEAN DEFAULT true,
  safety_mode BOOLEAN DEFAULT false,
  visibility_level visibility_level DEFAULT 'network_only',
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(user_id)
);

-- Network profiles table (extended profiles for community)
CREATE TABLE public.network_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  user_type network_user_type NOT NULL,
  display_name TEXT,
  anonymous_alias TEXT,
  bio TEXT,
  business_name TEXT,
  industry TEXT[],
  location TEXT,
  country TEXT,
  badge_level badge_level,
  belt_color belt_color,
  prior_experience_type TEXT,
  prior_experience_level belt_color,
  assessment_score INTEGER,
  expertise TEXT[],
  interests TEXT[],
  looking_for TEXT[],
  can_offer TEXT[],
  investor_focus TEXT[],
  investment_range_min NUMERIC,
  investment_range_max NUMERIC,
  government_level TEXT,
  corporate_company TEXT,
  is_verified BOOLEAN DEFAULT false,
  is_active BOOLEAN DEFAULT true,
  last_active_at TIMESTAMPTZ DEFAULT now(),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(user_id)
);

-- Connection requests table (for brokered connections)
CREATE TABLE public.connection_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sender_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  receiver_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  status connection_status DEFAULT 'pending',
  message TEXT,
  is_encrypted BOOLEAN DEFAULT true,
  sender_revealed BOOLEAN DEFAULT false,
  receiver_revealed BOOLEAN DEFAULT false,
  ebw_escalated BOOLEAN DEFAULT false,
  escalated_at TIMESTAMPTZ,
  escalation_reason TEXT,
  responded_at TIMESTAMPTZ,
  expires_at TIMESTAMPTZ DEFAULT (now() + interval '30 days'),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- EBW facilitation queue for high-priority connections
CREATE TABLE public.ebw_facilitation_queue (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  connection_request_id UUID REFERENCES public.connection_requests(id) ON DELETE CASCADE,
  priority TEXT DEFAULT 'normal',
  trigger_reason TEXT,
  assigned_to UUID,
  notes TEXT,
  resolved BOOLEAN DEFAULT false,
  resolved_at TIMESTAMPTZ,
  resolution_notes TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Enable RLS on all tables
ALTER TABLE public.profile_privacy ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.network_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.connection_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ebw_facilitation_queue ENABLE ROW LEVEL SECURITY;

-- Profile privacy policies
CREATE POLICY "Users can view own privacy settings"
  ON public.profile_privacy FOR SELECT
  USING (user_id = auth.uid());

CREATE POLICY "Users can update own privacy settings"
  ON public.profile_privacy FOR UPDATE
  USING (user_id = auth.uid());

CREATE POLICY "Users can insert own privacy settings"
  ON public.profile_privacy FOR INSERT
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Hub admins can view all privacy settings"
  ON public.profile_privacy FOR SELECT
  USING (public.has_role(auth.uid(), 'hub_admin'));

-- Network profiles policies
CREATE POLICY "Users can view own network profile"
  ON public.network_profiles FOR SELECT
  USING (user_id = auth.uid());

CREATE POLICY "Users can view public network profiles"
  ON public.network_profiles FOR SELECT
  USING (
    is_active = true AND EXISTS (
      SELECT 1 FROM public.profile_privacy pp 
      WHERE pp.user_id = network_profiles.user_id 
      AND pp.visibility_level IN ('public', 'network_only')
    )
  );

CREATE POLICY "Users can update own network profile"
  ON public.network_profiles FOR UPDATE
  USING (user_id = auth.uid());

CREATE POLICY "Users can insert own network profile"
  ON public.network_profiles FOR INSERT
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Hub admins can view all network profiles"
  ON public.network_profiles FOR SELECT
  USING (public.has_role(auth.uid(), 'hub_admin'));

-- Connection requests policies
CREATE POLICY "Users can view own connection requests"
  ON public.connection_requests FOR SELECT
  USING (sender_id = auth.uid() OR receiver_id = auth.uid());

CREATE POLICY "Users can create connection requests"
  ON public.connection_requests FOR INSERT
  WITH CHECK (sender_id = auth.uid());

CREATE POLICY "Users can update own received requests"
  ON public.connection_requests FOR UPDATE
  USING (receiver_id = auth.uid() OR sender_id = auth.uid());

CREATE POLICY "Hub admins can view all connection requests"
  ON public.connection_requests FOR SELECT
  USING (public.has_role(auth.uid(), 'hub_admin'));

CREATE POLICY "Hub admins can update connection requests"
  ON public.connection_requests FOR UPDATE
  USING (public.has_role(auth.uid(), 'hub_admin'));

-- EBW facilitation queue policies (hub admins only)
CREATE POLICY "Hub admins can manage facilitation queue"
  ON public.ebw_facilitation_queue FOR ALL
  USING (public.has_role(auth.uid(), 'hub_admin'));

-- Create indexes for performance
CREATE INDEX idx_network_profiles_user_type ON public.network_profiles(user_type);
CREATE INDEX idx_network_profiles_badge ON public.network_profiles(badge_level, belt_color);
CREATE INDEX idx_network_profiles_industry ON public.network_profiles USING GIN(industry);
CREATE INDEX idx_network_profiles_location ON public.network_profiles(country, location);
CREATE INDEX idx_connection_requests_status ON public.connection_requests(status);
CREATE INDEX idx_connection_requests_sender ON public.connection_requests(sender_id);
CREATE INDEX idx_connection_requests_receiver ON public.connection_requests(receiver_id);

-- Add triggers for updated_at
CREATE TRIGGER update_profile_privacy_updated_at
  BEFORE UPDATE ON public.profile_privacy
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

CREATE TRIGGER update_network_profiles_updated_at
  BEFORE UPDATE ON public.network_profiles
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

CREATE TRIGGER update_connection_requests_updated_at
  BEFORE UPDATE ON public.connection_requests
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

CREATE TRIGGER update_ebw_facilitation_updated_at
  BEFORE UPDATE ON public.ebw_facilitation_queue
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();
