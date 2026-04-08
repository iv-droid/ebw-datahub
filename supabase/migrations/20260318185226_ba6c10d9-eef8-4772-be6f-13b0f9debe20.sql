-- Ensure legacy PDF-ingested members are treated as certified for public badge display
UPDATE network_profiles np
SET certification_status = 'certified',
    membership_tier = 'certified',
    updated_at = now()
FROM assessment_data ad
WHERE ad.user_id = np.user_id
  AND ad.source IN ('brilliant-legacy', 'p2-blueprint')
  AND (
    COALESCE(np.certification_status, '') <> 'certified'
    OR COALESCE(np.membership_tier, '') <> 'certified'
  );