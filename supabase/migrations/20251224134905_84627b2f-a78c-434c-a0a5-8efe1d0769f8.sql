-- Add MTIP (Mentality, Tenacity, Identity, Purpose) columns to network_profiles
ALTER TABLE public.network_profiles
ADD COLUMN IF NOT EXISTS what_would_you_do text[],
ADD COLUMN IF NOT EXISTS who_would_you_become text[],
ADD COLUMN IF NOT EXISTS how_far_would_you_go text[],
ADD COLUMN IF NOT EXISTS persona_classification text;