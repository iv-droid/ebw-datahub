-- Create analysis_artifacts table for storing uploaded document analyses
CREATE TABLE public.analysis_artifacts (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  actor_user_id UUID,
  title TEXT NOT NULL,
  artifact_type TEXT NOT NULL DEFAULT 'document_analysis',
  status TEXT NOT NULL DEFAULT 'draft',
  
  -- File references (stored in Supabase storage)
  uploaded_files JSONB DEFAULT '[]'::jsonb,
  
  -- Analysis output
  executive_summary JSONB,
  current_state JSONB,
  gap_analysis JSONB,
  recommendations JSONB,
  cfo_readout JSONB,
  
  -- Metadata
  created_by_agent TEXT,
  analysis_completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.analysis_artifacts ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Users can view their own analysis artifacts"
  ON public.analysis_artifacts FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own analysis artifacts"
  ON public.analysis_artifacts FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own analysis artifacts"
  ON public.analysis_artifacts FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own analysis artifacts"
  ON public.analysis_artifacts FOR DELETE
  USING (auth.uid() = user_id);

-- Updated at trigger using existing function
CREATE TRIGGER update_analysis_artifacts_updated_at
  BEFORE UPDATE ON public.analysis_artifacts
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at();

-- Index for fast lookups
CREATE INDEX idx_analysis_artifacts_user_id ON public.analysis_artifacts(user_id);
CREATE INDEX idx_analysis_artifacts_created_at ON public.analysis_artifacts(created_at DESC);

-- Comment
COMMENT ON TABLE public.analysis_artifacts IS 'Stores document upload analysis results from ONE Command Center';