-- Add new reminder preference columns
ALTER TABLE public.accountability_preferences 
ADD COLUMN IF NOT EXISTS reminder_projects BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN IF NOT EXISTS reminder_events BOOLEAN NOT NULL DEFAULT true;