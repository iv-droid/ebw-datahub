-- Add Wistia video tracking columns to tester_sessions
ALTER TABLE public.tester_sessions
ADD COLUMN IF NOT EXISTS wistia_video_id text,
ADD COLUMN IF NOT EXISTS wistia_video_url text,
ADD COLUMN IF NOT EXISTS video_uploaded_at timestamp with time zone;