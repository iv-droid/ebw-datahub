-- Create enum for user roles
CREATE TYPE public.app_role AS ENUM ('hub_admin', 'org_admin', 'org_member');

-- Organizations table (teams connecting to your hub)
CREATE TABLE public.organizations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  api_key UUID DEFAULT gen_random_uuid() UNIQUE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

-- User profiles with org membership
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT,
  full_name TEXT,
  organization_id UUID REFERENCES public.organizations(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

-- User roles table (separate for security)
CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  role app_role NOT NULL,
  UNIQUE (user_id, role)
);

-- Assessments (your proprietary system)
CREATE TABLE public.assessments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT,
  questions JSONB NOT NULL DEFAULT '[]',
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

-- Assessment responses (your data moat - all ecosystem data flows here)
CREATE TABLE public.assessment_responses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  assessment_id UUID REFERENCES public.assessments(id) ON DELETE CASCADE NOT NULL,
  organization_id UUID REFERENCES public.organizations(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  responses JSONB NOT NULL DEFAULT '{}',
  score NUMERIC,
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

-- Enable RLS on all tables
ALTER TABLE public.organizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.assessments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.assessment_responses ENABLE ROW LEVEL SECURITY;

-- Security definer function to check roles
CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role app_role)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = _user_id AND role = _role
  )
$$;

-- Function to get user's organization
CREATE OR REPLACE FUNCTION public.get_user_org(_user_id UUID)
RETURNS UUID
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT organization_id FROM public.profiles WHERE id = _user_id
$$;

-- RLS Policies

-- Organizations: hub admins see all, org members see their own
CREATE POLICY "Hub admins can view all orgs" ON public.organizations
  FOR SELECT USING (public.has_role(auth.uid(), 'hub_admin'));

CREATE POLICY "Org members can view their org" ON public.organizations
  FOR SELECT USING (id = public.get_user_org(auth.uid()));

-- Profiles: users see own profile, hub admins see all
CREATE POLICY "Users can view own profile" ON public.profiles
  FOR SELECT USING (id = auth.uid());

CREATE POLICY "Users can update own profile" ON public.profiles
  FOR UPDATE USING (id = auth.uid());

CREATE POLICY "Hub admins can view all profiles" ON public.profiles
  FOR SELECT USING (public.has_role(auth.uid(), 'hub_admin'));

-- User roles: only hub admins can manage
CREATE POLICY "Hub admins can manage roles" ON public.user_roles
  FOR ALL USING (public.has_role(auth.uid(), 'hub_admin'));

CREATE POLICY "Users can view own roles" ON public.user_roles
  FOR SELECT USING (user_id = auth.uid());

-- Assessments: hub admins manage, all authenticated can view active
CREATE POLICY "Hub admins can manage assessments" ON public.assessments
  FOR ALL USING (public.has_role(auth.uid(), 'hub_admin'));

CREATE POLICY "Authenticated users can view active assessments" ON public.assessments
  FOR SELECT USING (is_active = true AND auth.uid() IS NOT NULL);

-- Assessment responses: THE DATA MOAT
-- Hub admins see ALL responses (your aggregate view)
CREATE POLICY "Hub admins see all responses" ON public.assessment_responses
  FOR SELECT USING (public.has_role(auth.uid(), 'hub_admin'));

-- Org admins see their org's responses
CREATE POLICY "Org admins see org responses" ON public.assessment_responses
  FOR SELECT USING (
    organization_id = public.get_user_org(auth.uid()) 
    AND public.has_role(auth.uid(), 'org_admin')
  );

-- Users can insert their own responses
CREATE POLICY "Users can submit responses" ON public.assessment_responses
  FOR INSERT WITH CHECK (
    user_id = auth.uid() 
    AND organization_id = public.get_user_org(auth.uid())
  );

-- Users can view their own responses
CREATE POLICY "Users can view own responses" ON public.assessment_responses
  FOR SELECT USING (user_id = auth.uid());

-- Trigger to create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name)
  VALUES (
    NEW.id,
    NEW.email,
    NEW.raw_user_meta_data ->> 'full_name'
  );
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Update timestamp trigger
CREATE OR REPLACE FUNCTION public.update_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

CREATE TRIGGER update_organizations_updated_at
  BEFORE UPDATE ON public.organizations
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

CREATE TRIGGER update_assessments_updated_at
  BEFORE UPDATE ON public.assessments
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();