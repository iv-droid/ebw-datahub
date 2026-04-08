
-- Member-created assessment templates
CREATE TABLE public.member_assessments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_user_id uuid NOT NULL,
  profile_id uuid REFERENCES public.network_profiles(id) ON DELETE CASCADE,
  title text NOT NULL DEFAULT 'My Assessment',
  description text,
  questions jsonb NOT NULL DEFAULT '[]'::jsonb,
  branding jsonb DEFAULT '{}'::jsonb,
  post_submit_message text DEFAULT 'Thank you for completing this assessment!',
  post_submit_cta_text text,
  post_submit_cta_url text,
  credit_cost_per_response int NOT NULL DEFAULT 2,
  is_active boolean NOT NULL DEFAULT true,
  total_responses int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Assessment responses from clients/leads
CREATE TABLE public.member_assessment_responses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  assessment_id uuid NOT NULL REFERENCES public.member_assessments(id) ON DELETE CASCADE,
  owner_user_id uuid NOT NULL,
  respondent_name text,
  respondent_email text,
  responses jsonb NOT NULL DEFAULT '{}'::jsonb,
  lead_status text NOT NULL DEFAULT 'new',
  hub_user_id uuid,
  submitted_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Indexes
CREATE INDEX idx_member_assessments_owner ON public.member_assessments(owner_user_id);
CREATE INDEX idx_member_assessment_responses_assessment ON public.member_assessment_responses(assessment_id);
CREATE INDEX idx_member_assessment_responses_owner ON public.member_assessment_responses(owner_user_id);

-- RLS
ALTER TABLE public.member_assessments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.member_assessment_responses ENABLE ROW LEVEL SECURITY;

-- Assessment owners can CRUD their own assessments
CREATE POLICY "owners_manage_assessments" ON public.member_assessments
  FOR ALL TO authenticated
  USING (owner_user_id = auth.uid())
  WITH CHECK (owner_user_id = auth.uid());

-- Public can read active assessments (for the public form)
CREATE POLICY "public_read_active_assessments" ON public.member_assessments
  FOR SELECT TO anon
  USING (is_active = true);

-- Assessment owners can read their responses
CREATE POLICY "owners_read_responses" ON public.member_assessment_responses
  FOR ALL TO authenticated
  USING (owner_user_id = auth.uid())
  WITH CHECK (owner_user_id = auth.uid());

-- Anyone can submit a response (insert only)
CREATE POLICY "anyone_can_submit_response" ON public.member_assessment_responses
  FOR INSERT TO anon
  WITH CHECK (true);

-- Hub admins can see everything
CREATE POLICY "admins_manage_assessments" ON public.member_assessments
  FOR ALL TO authenticated
  USING (public.is_hub_admin(auth.uid()));

CREATE POLICY "admins_manage_responses" ON public.member_assessment_responses
  FOR ALL TO authenticated
  USING (public.is_hub_admin(auth.uid()));

-- Updated_at trigger
CREATE TRIGGER set_member_assessments_updated_at
  BEFORE UPDATE ON public.member_assessments
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
