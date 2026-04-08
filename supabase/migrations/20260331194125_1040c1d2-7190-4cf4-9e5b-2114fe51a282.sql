
-- Update Steve Felice's network_profiles with assessment data and new headshot
UPDATE public.network_profiles
SET 
  looking_for = ARRAY['Manufacturing deals', 'Logistics investments', 'Growth-stage companies', 'Co-investment opportunities'],
  can_offer = ARRAY['Capital ($100K-$500K)', 'Manufacturing expertise', 'Logistics network', 'Deal structuring', 'Board advisory'],
  industry = ARRAY['Manufacturing', 'Logistics'],
  expertise = ARRAY['Manufacturing', 'Logistics', 'Capital Partnerships', 'Investment', 'Deal Making'],
  location = 'Global',
  business_name = 'Felice Partners LLC',
  bio = 'Capital Partner and investor focused on manufacturing and logistics opportunities. Decision-maker with check sizes of $100K–$500K, targeting growth-stage businesses across the Americas.',
  photo_url = 'https://ggymfztavwgwitnqbkcd.supabase.co/storage/v1/object/public/profile-images/headshots/steve-felice.jpg',
  has_photo = true,
  updated_at = now()
WHERE user_id = '5c1528dc-f42c-4c18-af2b-11c794209169';

-- Also update experts table with his photo and details
INSERT INTO public.experts (user_id, name, title, image_url, location, industry, expertise, bio, belt_color, badge_level, is_available, updated_at)
VALUES (
  '5c1528dc-f42c-4c18-af2b-11c794209169',
  'Steve Felice',
  'Capital Partner & Investor',
  'https://ggymfztavwgwitnqbkcd.supabase.co/storage/v1/object/public/profile-images/headshots/steve-felice.jpg',
  'Global',
  'Manufacturing',
  ARRAY['Manufacturing', 'Logistics', 'Capital Partnerships', 'Investment', 'Deal Making'],
  'Capital Partner and investor focused on manufacturing and logistics opportunities. Decision-maker with check sizes of $100K–$500K, targeting growth-stage businesses across the Americas.',
  'black',
  'trailblazer',
  true,
  now()
)
ON CONFLICT (user_id) DO UPDATE SET
  name = EXCLUDED.name,
  title = EXCLUDED.title,
  image_url = EXCLUDED.image_url,
  location = EXCLUDED.location,
  industry = EXCLUDED.industry,
  expertise = EXCLUDED.expertise,
  bio = EXCLUDED.bio,
  belt_color = EXCLUDED.belt_color,
  badge_level = EXCLUDED.badge_level,
  updated_at = now();
