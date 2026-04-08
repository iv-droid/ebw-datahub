UPDATE network_profiles 
SET generated_site_content = jsonb_set(
  generated_site_content, 
  '{hero,image_url}', 
  '"https://ggymfztavwgwitnqbkcd.supabase.co/storage/v1/object/public/profile-images/hero/south-texas-physician-alliance-hero.jpg"'
),
updated_at = now()
WHERE display_name = 'south-texas-physician-alliance';

-- Also update Sheila Magoon's profile with the same hero image
UPDATE network_profiles 
SET generated_site_content = jsonb_set(
  generated_site_content, 
  '{hero,image_url}', 
  '"https://ggymfztavwgwitnqbkcd.supabase.co/storage/v1/object/public/profile-images/hero/south-texas-physician-alliance-hero.jpg"'
),
updated_at = now()
WHERE display_name = 'Sheila Magoon' AND generated_site_content IS NOT NULL;