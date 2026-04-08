-- Pitch Deck Sessions - track deck building progress
CREATE TABLE public.pitch_deck_sessions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  business_id UUID REFERENCES public.business_config(id),
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'in_review', 'final')),
  investor_type TEXT,
  raise_amount NUMERIC,
  raise_type TEXT CHECK (raise_type IN ('equity', 'debt', 'grant', 'contract', 'partnership')),
  stage TEXT CHECK (stage IN ('idea', 'pre_revenue', 'revenue', 'growth', 'expansion')),
  funding_goal_type TEXT CHECK (funding_goal_type IN ('raise', 'contract', 'partnership')),
  use_of_funds JSONB DEFAULT '[]'::jsonb,
  traction_points JSONB DEFAULT '[]'::jsonb,
  cfo_output_id UUID REFERENCES public.financial_models(id),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Pitch Deck Artifacts - store generated artifacts
CREATE TABLE public.pitch_deck_artifacts (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  session_id UUID NOT NULL REFERENCES public.pitch_deck_sessions(id) ON DELETE CASCADE,
  user_id UUID NOT NULL,
  artifact_type TEXT NOT NULL CHECK (artifact_type IN ('slides', 'one_pager', 'email', 'qa_list', 'data_room')),
  artifact_payload JSONB NOT NULL DEFAULT '{}'::jsonb,
  version INTEGER NOT NULL DEFAULT 1,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.pitch_deck_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pitch_deck_artifacts ENABLE ROW LEVEL SECURITY;

-- RLS Policies for pitch_deck_sessions
CREATE POLICY "Users can view their own pitch deck sessions"
ON public.pitch_deck_sessions FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own pitch deck sessions"
ON public.pitch_deck_sessions FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own pitch deck sessions"
ON public.pitch_deck_sessions FOR UPDATE
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own pitch deck sessions"
ON public.pitch_deck_sessions FOR DELETE
USING (auth.uid() = user_id);

-- RLS Policies for pitch_deck_artifacts
CREATE POLICY "Users can view their own pitch deck artifacts"
ON public.pitch_deck_artifacts FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own pitch deck artifacts"
ON public.pitch_deck_artifacts FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own pitch deck artifacts"
ON public.pitch_deck_artifacts FOR UPDATE
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own pitch deck artifacts"
ON public.pitch_deck_artifacts FOR DELETE
USING (auth.uid() = user_id);

-- Trigger for updated_at using existing function
CREATE TRIGGER update_pitch_deck_sessions_updated_at
BEFORE UPDATE ON public.pitch_deck_sessions
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at();