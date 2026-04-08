
CREATE TABLE public.community_reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  company_name text NOT NULL,
  company_type text DEFAULT 'funder',
  overall_rating integer NOT NULL,
  rating_reason text,
  positive_highlight text,
  area_of_improvement text,
  experience_context text,
  additional_comments text,
  is_anonymous boolean DEFAULT false,
  display_name text,
  status text DEFAULT 'pending',
  moderated_by uuid,
  moderated_at timestamptz,
  moderation_notes text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE public.community_reviews ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read approved reviews"
  ON public.community_reviews FOR SELECT
  TO authenticated
  USING (status = 'approved' OR user_id = auth.uid());

CREATE POLICY "Users can create reviews"
  ON public.community_reviews FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can update own pending reviews"
  ON public.community_reviews FOR UPDATE
  TO authenticated
  USING (user_id = auth.uid() AND status = 'pending')
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Hub admins can manage reviews"
  ON public.community_reviews FOR ALL
  TO authenticated
  USING (public.is_hub_admin(auth.uid()));

CREATE TRIGGER set_updated_at_community_reviews
  BEFORE UPDATE ON public.community_reviews
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
