-- Add assessment tracking columns to profiles table
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS assessment_completed_at timestamp with time zone,
ADD COLUMN IF NOT EXISTS renewal_date timestamp with time zone;