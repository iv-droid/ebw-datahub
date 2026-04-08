
UPDATE network_profiles SET
  business_name = 'ATN Global',
  bio = 'CEO of ATN Global — a group of companies delivering end-to-end global shipping and logistics solutions across ground, ocean, and air freight. With 65+ employees, 7 locations worldwide (USA, Bosnia, UAE), and a network of 10,000+ approved carriers, ATN Global serves industries including retail, automotive, food & beverage, chemical, packaging, and manufacturing. Services include FTL/LTL shipping, warehousing & distribution, customs clearance, drayage, cross-border, and specialized cargo handling.',
  industry = ARRAY['Logistics', 'Shipping', 'Manufacturing'],
  location = 'Jonesboro, AR / Sarajevo, BiH / Dubai, UAE',
  looking_for = ARRAY['Growth capital', 'Strategic partnerships', 'Manufacturing deals', 'Supply chain partnerships'],
  can_offer = ARRAY['Global logistics solutions', 'Freight management', 'Customs clearance', 'Warehousing & distribution', '10,000+ carrier network'],
  expertise = ARRAY['Logistics', 'Global Shipping', 'Supply Chain', 'Customs', 'Warehousing', 'Cross-Border Trade'],
  user_type = 'entrepreneur_serial',
  effective_belt_color = 'blue',
  effective_badge_level = 'visionary',
  marketplace_ready = true,
  generated_site_content = jsonb_build_object(
    'hero', jsonb_build_object(
      'title', 'ATN Global',
      'subtitle', 'End-to-End Global Shipping & Logistics Solutions',
      'description', 'CEO of ATN Global — delivering comprehensive freight, warehousing, and customs solutions across 7 locations worldwide with 65+ employees and 10,000+ approved carriers.',
      'image_url', 'https://ggymfztavwgwitnqbkcd.supabase.co/storage/v1/object/public/profile-images/erna-telalovic.png'
    ),
    'about', jsonb_build_object(
      'title', 'About ATN Global',
      'description', 'ATN Global represents a group of companies dedicated to supporting every shipping need — ATN LLC (Jonesboro, AR), NZS Worldwide Inc (San Francisco, CA), ATN Carrier LLC (Jonesboro, AR), ATN DOO (Sarajevo, Bosnia), and ATN Global Cargo Services LLC (Dubai, UAE). Together with trusted long-term partners, ATN Global maintains a strong global presence serving retail, automotive, food & beverage, chemical, packaging, and manufacturing industries.'
    ),
    'offer', jsonb_build_object(
      'title', 'Services',
      'items', jsonb_build_array(
        'Ground Freight (FTL & LTL) — Asset & Non-Asset Based',
        'Ocean Transport — FCL, LCL, Specialized & Reefer Cargo',
        'Air Transport — IATA Member, Import/Export',
        'Warehousing & Distribution — 20,000 sq ft + Partner Network',
        'Customs Clearance — USA & Dubai',
        'Cross-Border, Multi-Drop, Expedited Shipping'
      )
    ),
    'cta', jsonb_build_object(
      'title', 'Let''s Drive Business. Together.',
      'description', 'We''ll make freight movement our job, so you can focus on what you do best.',
      'button_text', 'Get in Touch'
    )
  ),
  site_template_type = 'professional',
  page_generation_status = 'generated'
WHERE user_id = 'f769c35b-65dc-4bc6-83b1-d16d123cb547';
