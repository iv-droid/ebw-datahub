-- Add email tracking columns to tester_sessions
ALTER TABLE public.tester_sessions 
ADD COLUMN IF NOT EXISTS login_email_sent_at timestamp with time zone,
ADD COLUMN IF NOT EXISTS reminder_email_sent_at timestamp with time zone,
ADD COLUMN IF NOT EXISTS completion_email_sent_at timestamp with time zone;

-- Add email to testers for sending notifications
ALTER TABLE public.testers
ADD COLUMN IF NOT EXISTS last_login_at timestamp with time zone;