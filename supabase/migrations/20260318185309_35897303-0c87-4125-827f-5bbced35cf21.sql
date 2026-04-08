-- Sync network_profiles display belt/badge to reviewed values for legacy paid imports
UPDATE network_profiles np
SET belt_color = ad.reviewed_belt_color::belt_color,
    badge_level = ad.reviewed_badge_level::badge_level,
    updated_at = now()
FROM assessment_data ad
WHERE ad.user_id = np.user_id
  AND ad.source IN ('brilliant-legacy', 'p2-blueprint')
  AND ad.reviewed_belt_color IS NOT NULL
  AND ad.reviewed_badge_level IS NOT NULL
  AND (
    np.belt_color::text IS DISTINCT FROM ad.reviewed_belt_color
    OR np.badge_level::text IS DISTINCT FROM ad.reviewed_badge_level
  );