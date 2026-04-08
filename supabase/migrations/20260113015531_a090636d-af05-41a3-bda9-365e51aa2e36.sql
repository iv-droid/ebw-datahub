-- Add tester_comments column to tester_sessions table
ALTER TABLE public.tester_sessions 
ADD COLUMN IF NOT EXISTS tester_comments TEXT;