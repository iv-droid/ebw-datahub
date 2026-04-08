-- Mark the 5 repaired assessments as 'complete'
UPDATE assessment_data
SET status = 'complete', completed_at = COALESCE(completed_at, now())
WHERE id IN (
  'df153b0d-7eb2-43e4-ad63-3f9338c534d5',
  '56f7afbb-510a-4de3-9230-9aa137829627',
  '438ac8d6-4cc0-4c0e-a817-1c9a86d8df63',
  '32119e79-8de5-48b3-89ba-e29b3dacaee5',
  '7cb7261d-9967-4181-bbce-3297bc926908'
);

-- Seed openclaw_beta_cohort with the 5 repaired user_ids
INSERT INTO openclaw_beta_cohort (user_id, is_active, notes)
VALUES
  ('804a3386-3789-4cc7-9809-48d5025228c9', true, 'Precious Williams - Perfect Pitch Group (score 66)'),
  ('f5d87dbb-d97c-4110-aabe-01edc743170e', true, 'Mary Kelley - The Black Pearl Gallery (score 65)'),
  ('b502c275-41fd-4eae-bff5-fbdf002e19f2', true, 'Shiela Magoon - South Texas Physician Alliance (score 65)'),
  ('d005ee76-90dd-4d24-a20c-2e721b91596d', true, 'Eliza Wren - Cinema Toast House (score 64)'),
  ('4c122a17-5602-4381-b2fe-f1dcc9499563', true, 'Emra Smith - Creating with Words (score 61)')
ON CONFLICT DO NOTHING;