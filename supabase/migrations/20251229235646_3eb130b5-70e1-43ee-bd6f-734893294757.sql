-- Add new enum values for badge_level
ALTER TYPE badge_level ADD VALUE IF NOT EXISTS 'scaling';
ALTER TYPE badge_level ADD VALUE IF NOT EXISTS 'deal_making';