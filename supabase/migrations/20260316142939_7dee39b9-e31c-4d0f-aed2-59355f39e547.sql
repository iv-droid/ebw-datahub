-- Add reviewed override fields to assessment_data
ALTER TABLE public.assessment_data
  ADD COLUMN IF NOT EXISTS reviewed_belt_color text,
  ADD COLUMN IF NOT EXISTS reviewed_badge_level text,
  ADD COLUMN IF NOT EXISTS reviewed_prior_experience_level text,
  ADD COLUMN IF NOT EXISTS reviewed_status_source text DEFAULT 'extracted',
  ADD COLUMN IF NOT EXISTS reviewed_at timestamptz,
  ADD COLUMN IF NOT EXISTS reviewed_by text,
  ADD COLUMN IF NOT EXISTS reviewed_notes text;

-- Add same fields to network_profiles for effective display
ALTER TABLE public.network_profiles
  ADD COLUMN IF NOT EXISTS reviewed_belt_color text,
  ADD COLUMN IF NOT EXISTS reviewed_badge_level text,
  ADD COLUMN IF NOT EXISTS reviewed_at timestamptz,
  ADD COLUMN IF NOT EXISTS reviewed_by text,
  ADD COLUMN IF NOT EXISTS reviewed_notes text;

-- Helper functions for effective values (reviewed > stored > default)
CREATE OR REPLACE FUNCTION public.get_effective_belt_color(p_belt_color text, p_reviewed_belt_color text)
RETURNS text
LANGUAGE sql
IMMUTABLE
SET search_path TO 'public'
AS $$
  SELECT COALESCE(NULLIF(p_reviewed_belt_color, ''), NULLIF(p_belt_color, ''), 'white');
$$;

CREATE OR REPLACE FUNCTION public.get_effective_badge_level(p_badge_level text, p_reviewed_badge_level text)
RETURNS text
LANGUAGE sql
IMMUTABLE
SET search_path TO 'public'
AS $$
  SELECT COALESCE(NULLIF(p_reviewed_badge_level, ''), NULLIF(p_badge_level, ''), 'emerging');
$$;