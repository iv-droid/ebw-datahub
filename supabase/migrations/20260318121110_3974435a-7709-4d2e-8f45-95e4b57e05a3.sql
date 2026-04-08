
-- Merge page content, looking_for, can_offer from slug profiles to real-name profiles
-- Then deactivate slug duplicates

-- 1. Precious Williams: slug 804a3386 → real df2f4f21
UPDATE network_profiles SET
  generated_site_content = src.generated_site_content,
  site_template_type = src.site_template_type,
  site_generated_at = now(),
  site_generated_by = 'merge',
  looking_for = src.looking_for,
  can_offer = src.can_offer,
  business_name = COALESCE(network_profiles.business_name, src.business_name),
  updated_at = now()
FROM (SELECT generated_site_content, site_template_type, looking_for, can_offer, business_name 
      FROM network_profiles WHERE user_id = '804a3386-3789-4cc7-9809-48d5025228c9') src
WHERE network_profiles.user_id = 'df2f4f21-1399-4c26-93b0-b2695e653cff';

-- 2. Sheila Magoon: slug b502c275 → real 4afd6e8e
UPDATE network_profiles SET
  generated_site_content = src.generated_site_content,
  site_template_type = src.site_template_type,
  site_generated_at = now(),
  site_generated_by = 'merge',
  looking_for = src.looking_for,
  can_offer = src.can_offer,
  updated_at = now()
FROM (SELECT generated_site_content, site_template_type, looking_for, can_offer 
      FROM network_profiles WHERE user_id = 'b502c275-41fd-4eae-bff5-fbdf002e19f2') src
WHERE network_profiles.user_id = '4afd6e8e-5291-4a07-be33-7256fe2f07de';

-- 3. Mary Olsen Kelly: slug f5d87dbb → real 3591dcaf
UPDATE network_profiles SET
  generated_site_content = src.generated_site_content,
  site_template_type = src.site_template_type,
  site_generated_at = now(),
  site_generated_by = 'merge',
  looking_for = src.looking_for,
  can_offer = src.can_offer,
  updated_at = now()
FROM (SELECT generated_site_content, site_template_type, looking_for, can_offer 
      FROM network_profiles WHERE user_id = 'f5d87dbb-d97c-4110-aabe-01edc743170e') src
WHERE network_profiles.user_id = '3591dcaf-2430-4a34-93eb-0fa3949209cd';

-- 4. Eliza Wren: slug d005ee76 → real 3c621d8c
UPDATE network_profiles SET
  generated_site_content = src.generated_site_content,
  site_template_type = src.site_template_type,
  site_generated_at = now(),
  site_generated_by = 'merge',
  looking_for = src.looking_for,
  can_offer = src.can_offer,
  updated_at = now()
FROM (SELECT generated_site_content, site_template_type, looking_for, can_offer 
      FROM network_profiles WHERE user_id = 'd005ee76-90dd-4d24-a20c-2e721b91596d') src
WHERE network_profiles.user_id = '3c621d8c-a10c-43ec-8c75-91ce34326c05';

-- 5. Emra Smith: slug 4c122a17 → real 65d61f77
UPDATE network_profiles SET
  generated_site_content = src.generated_site_content,
  site_template_type = src.site_template_type,
  site_generated_at = now(),
  site_generated_by = 'merge',
  looking_for = src.looking_for,
  can_offer = src.can_offer,
  updated_at = now()
FROM (SELECT generated_site_content, site_template_type, looking_for, can_offer 
      FROM network_profiles WHERE user_id = '4c122a17-5602-4381-b2fe-f1dcc9499563') src
WHERE network_profiles.user_id = '65d61f77-bd6c-4323-941e-ef9ebce82ec5';

-- 6. Deactivate slug-based duplicates
UPDATE network_profiles SET is_active = false, updated_at = now()
WHERE user_id IN (
  '804a3386-3789-4cc7-9809-48d5025228c9',
  'b502c275-41fd-4eae-bff5-fbdf002e19f2',
  'f5d87dbb-d97c-4110-aabe-01edc743170e',
  'd005ee76-90dd-4d24-a20c-2e721b91596d',
  '4c122a17-5602-4381-b2fe-f1dcc9499563'
);

-- 7. Set up Jana Lee Gondran with proper data
UPDATE network_profiles SET
  business_name = 'Leadership & Executive Styling',
  site_template_type = 'consultant',
  looking_for = ARRAY['business model development','branding','investor readiness','marketing infrastructure','scaling strategy'],
  can_offer = ARRAY['executive coaching','leadership development','styling','executive presence','self-awareness training'],
  updated_at = now()
WHERE user_id = '96210886-4ad7-4265-8c45-2390eaa90545';
