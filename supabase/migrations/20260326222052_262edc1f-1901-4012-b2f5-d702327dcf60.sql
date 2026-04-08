-- Allow multiple network_profiles per user for brand pages
-- First, drop the unique constraint on user_id so one user can have personal + brand profiles
ALTER TABLE public.network_profiles DROP CONSTRAINT IF EXISTS network_profiles_user_id_key;

-- Add a profile_type column to distinguish personal vs brand
ALTER TABLE public.network_profiles ADD COLUMN IF NOT EXISTS profile_type text NOT NULL DEFAULT 'personal';

-- Add a unique constraint on (user_id, display_name) instead
ALTER TABLE public.network_profiles ADD CONSTRAINT network_profiles_user_display_unique UNIQUE (user_id, display_name);

-- Create the executivestylelab brand profile for Jana Lee
INSERT INTO public.network_profiles (
  user_id, display_name, profile_type, user_type, belt_color, badge_level,
  is_active, site_template_type, membership_tier
) VALUES (
  '96210886-4ad7-4265-8c45-2390eaa90545',
  'executivestylelab',
  'brand',
  'entrepreneur_serial',
  'blue', 'visionary',
  true, 'creative', 'certified'
) ON CONFLICT (user_id, display_name) DO NOTHING;