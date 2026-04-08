
-- Update all existing profile_privacy records to 'public' for active profiles
UPDATE profile_privacy pp
SET visibility_level = 'public', updated_at = now()
FROM network_profiles np
WHERE pp.user_id = np.user_id
  AND np.is_active = true
  AND pp.visibility_level != 'public';

-- Insert profile_privacy records for active profiles that don't have one
INSERT INTO profile_privacy (user_id, visibility_level)
SELECT np.user_id, 'public'
FROM network_profiles np
LEFT JOIN profile_privacy pp ON np.user_id = pp.user_id
WHERE np.is_active = true
  AND pp.id IS NULL;
