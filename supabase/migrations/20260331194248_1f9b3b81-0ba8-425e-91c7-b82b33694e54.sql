
UPDATE public.network_profiles
SET 
  generated_site_content = jsonb_set(
    generated_site_content,
    '{hero,image_url}',
    '"https://ggymfztavwgwitnqbkcd.supabase.co/storage/v1/object/public/profile-images/headshots/steve-felice.jpg"'::jsonb
  ),
  site_version_a_with_photo = jsonb_set(
    COALESCE(site_version_a_with_photo, generated_site_content),
    '{hero,image_url}',
    '"https://ggymfztavwgwitnqbkcd.supabase.co/storage/v1/object/public/profile-images/headshots/steve-felice.jpg"'::jsonb
  ),
  updated_at = now()
WHERE user_id = '5c1528dc-f42c-4c18-af2b-11c794209169';
