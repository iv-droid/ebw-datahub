-- Mark all PDF-ingested profiles as certified (they already paid)
UPDATE network_profiles np
SET membership_tier = 'certified', updated_at = now()
FROM assessment_data ad
WHERE ad.user_id = np.user_id
  AND ad.source IN ('brilliant-legacy', 'p2-blueprint')
  AND np.membership_tier = 'free';