
UPDATE public.network_profiles
SET 
  generated_site_content = jsonb_build_object(
    'hero', jsonb_build_object(
      'headline', 'Jim Fitzpatrick',
      'subheadline', 'Serial Entrepreneur & Business Builder',
      'image_url', 'https://ggymfztavwgwitnqbkcd.supabase.co/storage/v1/object/public/profile-images/jim-fitzpatrick/headshot.jpg',
      'cta_text', 'Connect with Jim',
      'cta_url', '#connect'
    ),
    'tone', 'Professional and Bold',
    'about', jsonb_build_object(
      'title', 'Meet *Jim Fitzpatrick*',
      'body', 'Jim Fitzpatrick is a serial entrepreneur and business leader with deep expertise in building and scaling ventures. With a track record of driving growth across multiple industries, Jim brings strategic vision, operational excellence, and a relentless focus on execution to every endeavor.',
      'highlights', jsonb_build_array(
        'Serial entrepreneur with multi-venture experience',
        'Strategic business builder and growth driver',
        'Passionate about innovation and entrepreneurial ecosystems'
      )
    ),
    'offer', jsonb_build_object(
      'title', 'What *Jim Fitzpatrick* Offers',
      'description', 'Strategic expertise across business building, growth, and leadership.',
      'items', jsonb_build_array(
        jsonb_build_object('name', 'Strategic Advisory', 'description', 'Hands-on strategic guidance for entrepreneurs looking to scale their businesses, navigate challenges, and accelerate growth.'),
        jsonb_build_object('name', 'Business Development', 'description', 'Expert business development strategy and execution — from market entry to partnership building and revenue acceleration.'),
        jsonb_build_object('name', 'Leadership & Mentorship', 'description', 'Seasoned mentorship for founders and executive teams navigating the complexities of building and scaling ventures.')
      )
    ),
    'differentiators', jsonb_build_object(
      'title', 'Why *Jim Fitzpatrick* is Different',
      'items', jsonb_build_array(
        jsonb_build_object('title', 'Builder Mentality', 'description', 'Hands-on approach to creating real value and driving measurable results'),
        jsonb_build_object('title', 'Multi-Industry Experience', 'description', 'Deep expertise across multiple sectors and business models'),
        jsonb_build_object('title', 'Proven Track Record', 'description', 'Serial entrepreneur with demonstrated success in building and scaling ventures')
      )
    )
  ),
  display_name = 'jim-fitzpatrick',
  business_name = 'Fitzpatrick Ventures',
  user_type = 'entrepreneur_serial',
  site_version_a_with_photo = NULL,
  site_version_b_no_photo = NULL,
  photo_url = 'https://ggymfztavwgwitnqbkcd.supabase.co/storage/v1/object/public/profile-images/jim-fitzpatrick/headshot.jpg',
  has_photo = true,
  preferred_site_version = 'A',
  page_generation_status = 'generated',
  updated_at = now()
WHERE user_id = 'e035cd1e-9adf-4cd6-970d-48f86c59a77d';
