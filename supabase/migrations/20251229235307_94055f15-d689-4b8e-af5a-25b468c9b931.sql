-- First add new enum values
ALTER TYPE badge_level ADD VALUE IF NOT EXISTS 'growing';
ALTER TYPE badge_level ADD VALUE IF NOT EXISTS 'owning';
ALTER TYPE badge_level ADD VALUE IF NOT EXISTS 'deal_maker';
ALTER TYPE badge_level ADD VALUE IF NOT EXISTS 'agency';
ALTER TYPE badge_level ADD VALUE IF NOT EXISTS 'proven';