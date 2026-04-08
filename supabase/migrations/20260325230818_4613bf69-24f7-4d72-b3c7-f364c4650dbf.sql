
-- Feedback types: bug_report, feature_request, match_feedback, volunteer_test, volunteer_build, onetv_host
CREATE TABLE public.community_feedback (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  feedback_type text NOT NULL CHECK (feedback_type IN ('bug_report', 'feature_request', 'match_feedback', 'volunteer_test', 'volunteer_build', 'onetv_host')),
  subject text NOT NULL,
  description text NOT NULL,
  severity text CHECK (severity IN ('low', 'medium', 'high', 'critical')),
  page_url text,
  metadata jsonb DEFAULT '{}'::jsonb,
  status text NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'reviewed', 'in_progress', 'resolved', 'archived')),
  admin_notes text,
  reviewed_by text,
  reviewed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.community_feedback ENABLE ROW LEVEL SECURITY;

-- Users can insert their own feedback
CREATE POLICY "Users can insert own feedback"
  ON public.community_feedback FOR INSERT TO authenticated
  WITH CHECK (user_id = auth.uid());

-- Users can view their own feedback
CREATE POLICY "Users can view own feedback"
  ON public.community_feedback FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR public.is_hub_admin(auth.uid()));

-- Users can update only their own pending feedback (subject/description only enforced in app)
CREATE POLICY "Users can update own feedback"
  ON public.community_feedback FOR UPDATE TO authenticated
  USING (user_id = auth.uid() OR public.is_hub_admin(auth.uid()));

-- Trigger for updated_at
CREATE TRIGGER set_community_feedback_updated_at
  BEFORE UPDATE ON public.community_feedback
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();
