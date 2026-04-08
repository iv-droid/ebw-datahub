UPDATE network_profiles 
SET generated_site_content = jsonb_set(
  generated_site_content,
  '{hero,image_url}',
  '"https://ggymfztavwgwitnqbkcd.supabase.co/storage/v1/object/public/profile-images/hero-images/perfect-pitch-group.jpg"'
),
updated_at = now()
WHERE display_name = 'perfect-pitch-group';