
-- =============================================
-- 1. UPDATE SHIRLEY PEREZ - Full profile + Ecolution data
-- =============================================
UPDATE network_profiles SET
  bio = 'Entrepreneur and strategic connector in the clean energy and sustainability space. Connected to Ecolution Power Company — the only company in the world with a refrigerated trailer powered by motion, not diesel fuel. Focused on transformative clean energy solutions that address the $7.6B diesel inefficiency in cold-chain transport.',
  business_name = 'Ecolution Power Company',
  industry = ARRAY['Clean Energy', 'Transportation', 'Sustainability', 'Cold Chain Logistics'],
  location = 'USA',
  looking_for = ARRAY['Growth capital', 'Strategic partnerships', 'Clean energy investors', 'Supply chain partners'],
  can_offer = ARRAY['Clean energy technology access', 'Cold chain innovation', 'Sustainability consulting', 'Strategic networking'],
  expertise = ARRAY['Clean Energy', 'Sustainability', 'Transportation', 'Cold Chain', 'Strategic Partnerships'],
  user_type = 'entrepreneur_serial',
  effective_belt_color = 'yellow',
  effective_badge_level = 'rising',
  is_certified = true,
  certification_status = 'certified',
  investor_visible = true,
  marketplace_ready = true,
  onboarding_status = 'complete',
  photo_url = 'https://ggymfztavwgwitnqbkcd.supabase.co/storage/v1/object/public/profile-images/shirley-perez.jpeg',
  has_photo = true,
  site_template_type = 'professional',
  page_generation_status = 'generated',
  generated_site_content = jsonb_build_object(
    'hero', jsonb_build_object(
      'title', 'Shirley Perez',
      'subtitle', 'Clean Energy & Sustainability Strategist',
      'description', 'Entrepreneur driving transformative clean energy solutions through Ecolution Power Company — the world''s only refrigerated trailer powered by kinetic energy, eliminating diesel dependency in cold-chain transport.',
      'image_url', 'https://ggymfztavwgwitnqbkcd.supabase.co/storage/v1/object/public/profile-images/shirley-perez.jpeg'
    ),
    'about', jsonb_build_object(
      'title', 'About',
      'description', 'Shirley Perez is a strategic entrepreneur in the clean energy sector, connected to Ecolution Power Company. Ecolution has developed the MARS (Module Active Response System) — a patented kinetic energy harvesting technology that powers refrigerated trailers using vehicle motion instead of diesel fuel. With 16+ utility patents across 12 countries, commercial deliveries with Walmart and Fresh Point, and a $2.5B serviceable addressable market targeting 184,000 intermodal reefer units in the US alone, Ecolution represents a paradigm shift in cold-chain logistics.'
    ),
    'business', jsonb_build_object(
      'name', 'Ecolution Power Company',
      'industry', 'Clean Energy / Cold Chain Logistics',
      'stage', 'Series A',
      'raising', '$11M Series A',
      'tam', '$7.6B diesel spend annually',
      'sam', '$2.5B (184K intermodal reefer units)',
      'projected_arr', '$444M ARR by 2031',
      'projected_ebitda', '$176M EBITDA by 2031',
      'traction', 'Commercial deliveries with Walmart and Fresh Point (Sysco). TRL-6 achieved.',
      'ip', '16+ utility patents across 12 countries (US, Canada, Mexico, EU, Germany, Japan, China, Russia, Australia, Saudi Arabia, South Africa, UK, Brazil)',
      'team', 'Johanne G. Medina (CEO/Co-Founder), Johnny Then-Gautier (CTO/Co-Founder), Craig T. Bouchard (Executive Chairman/Co-Founder)'
    ),
    'documents', jsonb_build_array(
      jsonb_build_object('name', 'Ecolution Teaser Pitch Deck (Jan 2026)', 'type', 'pitch_deck', 'url', 'deal-room/shirley-perez/Ecolution_TeaserPitchDeck_012826.pdf')
    ),
    'cta', jsonb_build_object(
      'title', 'Interested in Ecolution Power?',
      'description', 'Submit your contact information to learn more about this transformative clean energy opportunity.',
      'button_text', 'Request More Info'
    )
  ),
  updated_at = now()
WHERE user_id = '264aa406-b0d7-4a21-81b6-1c444b913d4d';

-- =============================================
-- 2. CREATE GIOVANNI TUCK AUTH ACCOUNT
-- =============================================
-- First check if he already exists
DO $$
DECLARE
  v_exists BOOLEAN;
BEGIN
  SELECT EXISTS(SELECT 1 FROM profiles WHERE email = 'giovanni.k.tuck@gmail.com') INTO v_exists;
  IF v_exists THEN
    RAISE NOTICE 'Giovanni Tuck already exists in profiles';
  END IF;
END $$;
