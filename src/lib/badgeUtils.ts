import { BeltColor } from '@/types/assessment';

/**
 * BADGE ASSET STORAGE
 * 
 * Badges are stored in the Hub's Supabase storage bucket: 'badges' (public)
 * These are the canonical source of badge assets for the entire ecosystem.
 * 
 * When syncing profiles to BANXX, badge images are referenced via storage URLs.
 * The bucket contains 35+ variations: solid and striped designs.
 * 
 * Naming convention:
 * - Solid: {color}.png (e.g., 'black.png', 'purple.png')
 * - Striped: {background}_{stripe}.png (e.g., 'black_green.png')
 * 
 * Note: DB uses 'blue' but badge images use 'teal' for asset paths.
 */

// Canonical public badge asset base (Hub)
// NOTE: These assets are served from the Hub domain so satellites don't depend on their own buckets being seeded.
const BADGE_STORAGE_BASE = 'https://hub.ebw.one/badges';

// Revenue levels in order from lowest to highest (7-level system)
// Note: Badge images use 'teal' asset for what is stored as 'blue' in the belt enum.
export const REVENUE_LEVELS = ['white', 'yellow', 'orange', 'green', 'blue', 'purple', 'black'] as const;
export type RevenueLevel = typeof REVENUE_LEVELS[number];

// Certification status tiers
export type CertificationStatus = 'official' | 'certified' | 'verified';

/**
 * Maximum public-facing belt color for non-certified (free/official) members.
 * Certified members show their full assessed belt color.
 * The internal Signal still knows the true level.
 */
const PUBLIC_BADGE_CAP: BeltColor = 'orange';

/**
 * Get the public-facing belt color, respecting certification cap.
 * Free/official members cap at orange on public profiles.
 * Certified/verified members show their true belt color.
 */
export function getPublicBeltColor(
  trueBeltColor: BeltColor | string | null,
  certificationStatus: string | null | undefined
): BeltColor {
  const belt = (trueBeltColor as BeltColor) || 'white';
  const status = (certificationStatus || 'official').toLowerCase();
  
  // Certified or verified: show true belt
  if (status === 'certified' || status === 'verified') {
    return belt;
  }
  
  // Official (free): cap at orange
  const trueIndex = REVENUE_LEVELS.indexOf(belt as RevenueLevel);
  const capIndex = REVENUE_LEVELS.indexOf(PUBLIC_BADGE_CAP as RevenueLevel);
  
  if (trueIndex <= capIndex) return belt;
  return PUBLIC_BADGE_CAP;
}

/**
 * Get the display label for certification status
 */
export function getCertificationLabel(status: string | null | undefined): string {
  switch ((status || 'official').toLowerCase()) {
    case 'certified': return 'Certified';
    case 'verified': return 'Verified ✓';
    default: return 'Official';
  }
}

/**
 * Check if the user's true belt is higher than their public cap
 * (useful for internal matching signals)
 */
export function isBeltCapped(
  trueBeltColor: BeltColor | string | null,
  certificationStatus: string | null | undefined
): boolean {
  const belt = (trueBeltColor as BeltColor) || 'white';
  const publicBelt = getPublicBeltColor(belt, certificationStatus);
  return belt !== publicBelt;
}

// Entrepreneur types
export const ENTREPRENEUR_TYPES = ['First Time', 'Serial', 'Proven', 'Executive Turned'] as const;
export type EntrepreneurType = typeof ENTREPRENEUR_TYPES[number];

/**
 * Get the Supabase storage URL for a badge image
 * This is the canonical source for badge assets in the ecosystem.
 * 
 * @param badgeKey - The badge key (e.g., 'black', 'purple_green', 'teal_orange')
 * @returns Full URL to the badge image in Supabase storage
 */
export function getBadgeStorageUrl(badgeKey: string): string {
  return `${BADGE_STORAGE_BASE}/${badgeKey}.png`;
}

/**
 * Maps BeltColor (from DB type) to badge image key
 * DB uses 'blue' but badge images use 'teal'
 */
const beltToImageKey = (belt: BeltColor | RevenueLevel | string): string => {
  if (belt === 'blue') return 'teal';
  return belt;
};

/**
 * Get the index of a revenue level (higher = better)
 */
export function getRevenueLevelIndex(level: RevenueLevel | BeltColor | string): number {
  const normalizedLevel =
    level === 'teal' ? 'blue' : level === 'blue' ? 'blue' : (level as string);
  const idx = REVENUE_LEVELS.indexOf(normalizedLevel as RevenueLevel);
  return idx >= 0 ? idx : 0;
}

/**
 * Compare two revenue levels
 * Returns: positive if a > b, negative if a < b, 0 if equal
 */
export function compareRevenueLevels(a: RevenueLevel | BeltColor | string, b: RevenueLevel | BeltColor | string): number {
  return getRevenueLevelIndex(a) - getRevenueLevelIndex(b);
}

/**
 * Determines which badge image to display based on entrepreneur profile
 * 
 * Badge Logic (per Badge Criteria doc):
 * 
 * 1. FIRST-TIME FOUNDER: Solid badge = current revenue level
 *    Example: First venture at $250K = solid Yellow badge
 * 
 * 2. SERIAL/PROVEN FOUNDER: Badge (primary) = HIGHEST past level, Belt (stripe) = current level
 *    Example: Had $10M exit (Black), now building at $500K (Green) = Black badge with Green stripe
 *    Only show stripe if current < past highest
 * 
 * 3. EXECUTIVE TURNED FOUNDER: Badge = current level, Belt = BLACK
 *    Example: Exec now at $250K = Yellow badge with Black stripe
 */
export function getBadgeImage(
  entrepreneurType: EntrepreneurType | string,
  currentLevel: RevenueLevel | BeltColor | string,
  pastHighestLevel: RevenueLevel | BeltColor | string | null = null
): string {
  const currentKey = beltToImageKey(currentLevel as string);
  const pastKey = pastHighestLevel ? beltToImageKey(pastHighestLevel as string) : null;
  
  // Normalize entrepreneur type string
  const normalizedType = entrepreneurType.toLowerCase().replace(/[\s-]/g, '_');
  const isFirstTime = normalizedType === 'first_time' || normalizedType === 'first';
  const isExecutive = normalizedType === 'executive_turned' || normalizedType === 'executive';
  const isProven = normalizedType === 'proven' || normalizedType === 'serial';
  
  // First-time entrepreneur - always solid badge of current level
  if (isFirstTime || (!isExecutive && !isProven)) {
    return getBadgeStorageUrl(currentKey);
  }

  // Executive-turned entrepreneur - current level badge with BLACK stripe
  if (isExecutive) {
    const key = `${currentKey}_black`;
    return getBadgeStorageUrl(key);
  }

  // Serial/Proven founder - need to compare current vs past
  if (!pastKey) {
    // No past level data - solid badge of current level
    return getBadgeStorageUrl(currentKey);
  }

  // Compare current vs past achievement
  const comparison = compareRevenueLevels(currentLevel, pastHighestLevel!);

  // Current level is equal to or higher than past - solid badge of current
  if (comparison >= 0) {
    return getBadgeStorageUrl(currentKey);
  }

  // Current level is LOWER than past - striped badge
  // Primary (background) = past highest, Stripe = current level
  const key = `${pastKey}_${currentKey}`;
  return getBadgeStorageUrl(key);
}

/**
 * Revenue level descriptions (7-level system)
 */
const levelLabels: Record<string, string> = {
  white: 'Level 1 (Pre-revenue)',
  yellow: 'Level 2 (Under $50K)',
  orange: 'Level 3 ($50K-$250K)',
  green: 'Level 4 ($250K-$1M)',
  blue: 'Level 5 ($1M-$5M)',
  teal: 'Level 5 ($1M-$5M)',
  purple: 'Level 6 ($5M-$10M)',
  black: 'Level 7 ($10M+)',
};

const typeLabels: Record<string, string> = {
  'first time': 'First-Time Entrepreneur',
  'first_time': 'First-Time Entrepreneur',
  'serial': 'Serial Entrepreneur',
  'proven': 'Proven Entrepreneur',
  'executive turned': 'Executive-Turned Entrepreneur',
  'executive_turned': 'Executive-Turned Entrepreneur',
};

// Simple color labels for badge display
const colorLabels: Record<string, string> = {
  white: 'White',
  yellow: 'Yellow',
  orange: 'Orange',
  green: 'Green',
  blue: 'Blue',
  teal: 'Teal',
  purple: 'Purple',
  black: 'Black',
};

/**
 * Map badge_level to a human-readable ONE Signal stage label
 */
const signalStageLabels: Record<string, string> = {
  emerging: 'Emerging',
  rising: 'Rising',
  established: 'Established',
  growing: 'Growing',
  leading: 'Leading',
  visionary: 'Visionary',
  pioneer: 'Pioneer',
  trailblazer: 'Trailblazer',
  owning: 'Owning',
  deal_maker: 'Deal Maker',
  deal_making: 'Deal Making',
  agency: 'Agency',
  proven: 'Proven',
  scaling: 'Scaling',
};

export function getSignalStageLabel(badgeLevel: string | null | undefined): string {
  if (!badgeLevel) return 'Emerging';
  return signalStageLabels[badgeLevel.toLowerCase()] || badgeLevel.charAt(0).toUpperCase() + badgeLevel.slice(1);
}

/**
 * Get a simple badge label like "Black with Blue belt" for striped badges
 * or just "Blue" for solid badges
 */
export function getBadgeLabel(
  beltColor: string | null,
  priorExperienceLevel: string | null
): string {
  const current = colorLabels[beltColor || 'white'] || 'White';
  
  if (priorExperienceLevel && priorExperienceLevel !== beltColor) {
    const prior = colorLabels[priorExperienceLevel] || priorExperienceLevel;
    return `${prior} with ${current} belt`;
  }
  
  return current;
}

/**
 * Get badge description for display
 */
export function getBadgeDescription(
  entrepreneurType: EntrepreneurType | string,
  currentLevel: RevenueLevel | BeltColor | string,
  pastHighestLevel: RevenueLevel | BeltColor | string | null = null
): string {
  const normalizedType = entrepreneurType.toLowerCase().replace(/[\s-]/g, '_');
  const currentLabel = levelLabels[currentLevel as string] || levelLabels.white;
  const typeLabel = typeLabels[normalizedType] || typeLabels['first_time'];

  const isFirstTime = normalizedType === 'first_time' || normalizedType === 'first';
  const isExecutive = normalizedType === 'executive_turned' || normalizedType === 'executive';

  if (isFirstTime || !pastHighestLevel) {
    return `${typeLabel} at ${currentLabel}`;
  }

  if (isExecutive) {
    return `${typeLabel} - Corporate background with $10M+ P&L responsibility, currently at ${currentLabel}`;
  }

  const pastLabel = levelLabels[pastHighestLevel as string] || levelLabels.white;
  const comparison = compareRevenueLevels(currentLevel, pastHighestLevel);

  if (comparison >= 0) {
    return `${typeLabel} at ${currentLabel} (new personal best!)`;
  }

  return `${typeLabel} - Previously ${pastLabel}, currently building at ${currentLabel}`;
}
