-- Add credentials to profiles table (for professional credentials like "M.Arch, MBA")
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS credentials TEXT;

-- Add badge_image_url to network_profiles table (for official badge design URL)
ALTER TABLE public.network_profiles ADD COLUMN IF NOT EXISTS badge_image_url TEXT;