-- Update the belt_color enum to include purple (the 7-tier badge system)
-- Note: belt_color in network_profiles is currently TEXT, not an enum
-- So we just need to ensure the edge function and documentation reflect the correct 7 colors:
-- white, orange, yellow, green, blue, purple, black

-- Add a comment to document the official badge structure
COMMENT ON COLUMN network_profiles.belt_color IS 'ONE Signal/Badge current status color. 7-tier system: white (entry), orange, yellow, green, blue, purple, black. Can be compound: ExperienceColor_CurrentStatusColor (prior experience) or ExperienceColor_Black (corporate $10M+ background)';

COMMENT ON COLUMN network_profiles.badge_level IS 'ONE Signal/Badge certification status: Official (LITE assessment), Certified (full assessment), Verified (submitted financials)';