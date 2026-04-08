-- Create table to track video transcription jobs
CREATE TABLE public.video_transcripts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  file_name TEXT NOT NULL,
  storage_path TEXT NOT NULL,
  file_size BIGINT,
  duration_seconds NUMERIC,
  status TEXT NOT NULL DEFAULT 'pending', -- pending, processing, completed, failed
  transcript TEXT,
  summary TEXT,
  key_points JSONB,
  error_message TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  processed_at TIMESTAMP WITH TIME ZONE,
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.video_transcripts ENABLE ROW LEVEL SECURITY;

-- RLS policies
CREATE POLICY "Users can view own video transcripts"
ON public.video_transcripts
FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own video transcripts"
ON public.video_transcripts
FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own video transcripts"
ON public.video_transcripts
FOR UPDATE
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own video transcripts"
ON public.video_transcripts
FOR DELETE
USING (auth.uid() = user_id);

CREATE POLICY "Hub admins can manage all video transcripts"
ON public.video_transcripts
FOR ALL
USING (has_role(auth.uid(), 'hub_admin'::app_role));

-- Create indexes
CREATE INDEX idx_video_transcripts_user_id ON public.video_transcripts(user_id);
CREATE INDEX idx_video_transcripts_status ON public.video_transcripts(status);
CREATE INDEX idx_video_transcripts_created_at ON public.video_transcripts(created_at DESC);

-- Add trigger for updated_at (using the correct function name)
CREATE TRIGGER update_video_transcripts_updated_at
BEFORE UPDATE ON public.video_transcripts
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at();