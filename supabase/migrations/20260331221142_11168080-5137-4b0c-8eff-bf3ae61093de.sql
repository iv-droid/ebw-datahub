
-- Insert GI's contact record (simple insert, no ON CONFLICT)
INSERT INTO hub_contacts (
  name, email, title, company, contact_category, 
  source, attributed_to, tags, metadata
)
SELECT
  'Lt. General Giovanni Tuck',
  'giovanni.k.tuck@gmail.com',
  'CEO / Managing Partner',
  'Robbins-Gioia (RG)',
  'founder',
  'direct_intake',
  '679af336-2c1b-4948-8547-e2b89a18d509',
  ARRAY['founders_50', 'deal_room'],
  jsonb_build_object(
    'founders_50', true,
    'deal_room', true,
    'military_rank', 'Lt. General (Retired)',
    'business', jsonb_build_object(
      'name', 'Robbins-Gioia (RG)',
      'description', 'Management consulting and program management firm. Leading restructuring with $650K bridge financing need and $16.8M revenue projection.',
      'stage', 'Restructuring / Growth',
      'capital_ask', '$650K'
    ),
    'documents', jsonb_build_array(
      jsonb_build_object('name', 'RG Investment Deck', 'path', 'deal-room/gi-tuck/RG_Investment_Deck_Final.pdf'),
      jsonb_build_object('name', 'RG 2026 AOP', 'path', 'deal-room/gi-tuck/RG_2026_AOP_v7.pptx'),
      jsonb_build_object('name', 'Strategic Perspective', 'path', 'deal-room/gi-tuck/GI_Strategic_Perspective.pdf')
    ),
    'pending_auth_creation', true,
    'auth_email', 'giovanni.k.tuck@gmail.com'
  )
WHERE NOT EXISTS (
  SELECT 1 FROM hub_contacts WHERE email = 'giovanni.k.tuck@gmail.com'
);
