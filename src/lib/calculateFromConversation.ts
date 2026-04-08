import { BadgeLevel, BeltColor, PriorExperienceType } from '@/types/assessment';

interface ConversationalData {
  journey_stage: string;
  readiness: string;
  motivations?: string[];
  focus_area: string;
  business_duration: number;
  revenue_level: number;
  prior_experience: string;
  prior_revenue_level?: number;
  funding_history?: number;
  business_goal: number;
  biggest_challenge?: string;
  superpower?: string;
  pitch_confidence?: number;
  skill_to_develop?: string;
  network_strength?: number;
  commitment_level?: number;
}

export interface BadgeResult {
  badge: BadgeLevel;
  belt: BeltColor;
  score: number;
  priorExperience: PriorExperienceType;
  priorExperienceLevel: BeltColor;
  // Badge visual fields
  badgeColor: BeltColor;        // Primary badge color (shown as background)
  beltColor: BeltColor | null;  // Belt/stripe color (null = solid badge)
  hasBelt: boolean;             // Whether to show a striped badge
}

/**
 * Revenue to Belt Color Mapping (7-level system):
 * Level 1: White - Pre-revenue / Idea Stage
 * Level 2: Yellow - Under $50K
 * Level 3: Orange - $50K - $250K  
 * Level 4: Green - $250K - $1M
 * Level 5: Blue - $1M - $5M (Deal Maker Mindset)
 * Level 6: Purple - $5M - $10M (BDFC)
 * Level 7: Black - $10M+ with exit (Invitation only)
 */
export const revenueToBelt = (level: number): BeltColor => {
  switch (level) {
    case 1: return 'white';   // Pre-revenue
    case 2: return 'yellow';  // Under $50K
    case 3: return 'orange';  // $50K - $250K
    case 4: return 'green';   // $250K - $1M
    case 5: return 'blue';    // $1M - $5M
    case 6: return 'purple';  // $5M - $10M
    case 7: return 'black';   // $10M+
    default: return 'white';
  }
};

const beltToLevel = (belt: BeltColor): number => {
  const levels: Record<BeltColor, number> = {
    white: 1, yellow: 2, orange: 3, green: 4, blue: 5, purple: 6, black: 7
  };
  return levels[belt] || 1;
};

// Map prior experience string to type
const mapPriorExperience = (exp: string): PriorExperienceType => {
  switch (exp) {
    case 'serial_with_exit':
      return 'serial_entrepreneur_exit';
    case 'executive_pnl':
      return 'executive_pnl';
    default:
      return 'none';
  }
};

// Get network user type for database
export const getNetworkUserTypeFromConversation = (priorExperience: string): string => {
  switch (priorExperience) {
    case 'serial_with_exit':
      return 'entrepreneur_proven';
    case 'executive_pnl':
      return 'entrepreneur_executive';
    case 'founded_before':
      return 'entrepreneur_serial';
    default:
      return 'entrepreneur_first_time';
  }
};

/**
 * Belt Color Hierarchy (for comparing levels)
 */
const BELT_ORDER: BeltColor[] = ['white', 'yellow', 'orange', 'green', 'blue', 'purple', 'black'];

const getBeltIndex = (color: BeltColor): number => BELT_ORDER.indexOf(color);

const getHigherBelt = (a: BeltColor, b: BeltColor): BeltColor => {
  return getBeltIndex(a) >= getBeltIndex(b) ? a : b;
};

/**
 * Determine if member qualifies for badge level ELEVATION based on Additional Considerations
 * per Badge Criteria document
 */
function calculateElevatedBadgeLevel(data: ConversationalData, baseBelt: BeltColor): BeltColor {
  const baseLevel = beltToLevel(baseBelt);
  
  // Check for BLUE BADGE (Level 5) elevation criteria:
  // "Members may also be placed in Level 5 if:"
  // - They generate less than $1M but are actively raising capital
  // - They've been identified as high-growth potential
  // - They are a successful repeat founder with a previous exit
  
  const isActivelyRaisingCapital = 
    data.journey_stage === 'scaling' ||
    data.journey_stage === 'exit' ||
    data.focus_area === 'funding' ||
    (data.motivations?.includes('capital_access'));
  
  const hasHighGrowthGoal = 
    data.business_goal >= 4; // "Fund and scale it" or "Sell it one day" or "Creating legacy"
  
  const isSuccessfulRepeatFounder = 
    data.prior_experience === 'serial_with_exit' ||
    data.prior_experience === 'executive_pnl';
  
  const hasHighCommitment = 
    (data.commitment_level && data.commitment_level >= 4);
  
  const hasStrongNetwork = 
    (data.network_strength && data.network_strength >= 4);
  
  const hasHighPitchConfidence = 
    (data.pitch_confidence && data.pitch_confidence >= 4);
  
  // Calculate high-growth potential score
  let highGrowthIndicators = 0;
  if (hasHighGrowthGoal) highGrowthIndicators++;
  if (hasHighCommitment) highGrowthIndicators++;
  if (hasStrongNetwork) highGrowthIndicators++;
  if (hasHighPitchConfidence) highGrowthIndicators++;
  if (data.readiness === 'urgent' || data.readiness === 'ready') highGrowthIndicators++;
  
  const isHighGrowthPotential = highGrowthIndicators >= 3;
  
  // Apply elevation rules
  let elevatedLevel = baseLevel;
  
  // Rule 1: Successful repeat founder with exit → minimum Green (Level 4)
  if (isSuccessfulRepeatFounder && baseLevel < 4) {
    elevatedLevel = Math.max(elevatedLevel, 4); // Green
  }
  
  // Rule 2: Actively raising capital AND under $1M → elevate to Green (Level 4)
  if (isActivelyRaisingCapital && baseLevel < 4 && baseLevel >= 2) {
    elevatedLevel = Math.max(elevatedLevel, 4); // Green
  }
  
  // Rule 3: High-growth potential → elevate to Blue (Level 5) if at Yellow or Green
  if (isHighGrowthPotential && baseLevel >= 3 && baseLevel < 5) {
    elevatedLevel = Math.max(elevatedLevel, 5); // Blue
  }
  
  // Rule 4: Executive turned founder → their corporate experience counts
  if (data.prior_experience === 'executive_pnl' && baseLevel < 5) {
    elevatedLevel = Math.max(elevatedLevel, 5); // Blue minimum for execs
  }
  
  // Rule 5: Purple (Level 6) elevation - generating $5M+ OR proven founder with major past success
  if (isSuccessfulRepeatFounder && data.prior_revenue_level && data.prior_revenue_level >= 6) {
    if (baseLevel < 6) {
      elevatedLevel = Math.max(elevatedLevel, 6); // Purple (BDFC eligible)
    }
  }
  
  return revenueToBelt(elevatedLevel);
}

export const calculateBadgeFromConversation = (data: ConversationalData): BadgeResult => {
  // Calculate overall score from various factors
  const scores: number[] = [];
  
  // Business duration score (1-5)
  scores.push(data.business_duration);
  
  // Revenue level score (1-5)
  scores.push(data.revenue_level);
  
  // Prior experience score
  const expScores: Record<string, number> = {
    'first_time': 1,
    'founded_before': 3,
    'serial_with_exit': 5,
    'executive_pnl': 5
  };
  scores.push(expScores[data.prior_experience] || 2);
  
  // Business goal score
  scores.push(data.business_goal);
  
  // Funding history score
  if (data.funding_history) scores.push(data.funding_history);
  
  // Pitch confidence score
  if (data.pitch_confidence) scores.push(data.pitch_confidence);
  
  // Network strength score
  if (data.network_strength) scores.push(data.network_strength);
  
  // Commitment level score
  if (data.commitment_level) scores.push(data.commitment_level);
  
  // Journey stage score
  const journeyScores: Record<string, number> = {
    'unclear': 1,
    'starting': 2,
    'growing': 3,
    'scaling': 5,  // Scaling + raising
    'exit': 5,     // Exit focused
    'pivoting': 3
  };
  scores.push(journeyScores[data.journey_stage] || 2);
  
  // Readiness score
  const readinessScores: Record<string, number> = {
    'exploring': 2,
    'ready_unclear': 3,
    'ready': 4,
    'urgent': 5
  };
  scores.push(readinessScores[data.readiness] || 2);
  
  // Calculate percentage for badge level label
  const totalScore = scores.reduce((sum, s) => sum + s, 0);
  const maxScore = scores.length * 5;
  const percentage = (totalScore / maxScore) * 100;
  
  // Determine badge level label (using new naming)
  let badge: BadgeLevel;
  if (percentage >= 90) badge = 'proven';
  else if (percentage >= 80) badge = 'scaling';
  else if (percentage >= 70) badge = 'deal_making';
  else if (percentage >= 60) badge = 'owning';
  else if (percentage >= 50) badge = 'growing';
  else if (percentage >= 35) badge = 'rising';
  else badge = 'emerging';
  
  // Base belt from pure revenue
  const baseBelt = revenueToBelt(data.revenue_level);
  
  // Apply elevation rules based on Additional Considerations
  const elevatedBelt = calculateElevatedBadgeLevel(data, baseBelt);
  
  // Prior experience type
  const priorExperience = mapPriorExperience(data.prior_experience);
  
  // Prior experience level
  let priorExperienceLevel: BeltColor = 'white';
  if (data.prior_revenue_level) {
    priorExperienceLevel = revenueToBelt(data.prior_revenue_level);
  } else if (priorExperience === 'executive_pnl') {
    priorExperienceLevel = 'black'; // Execs had $10M+ P&L
  }
  
  /**
   * Badge Visual Logic (per Badge Criteria doc):
   * 
   * 1. FIRST-TIME FOUNDER: Solid badge = current/elevated level
   * 
   * 2. SERIAL FOUNDER WITH EXIT: 
   *    - Badge (primary) = HIGHEST of (past level, current elevated level)
   *    - Belt (stripe) = current level (only if lower than badge)
   * 
   * 3. EXECUTIVE TURNED FOUNDER: 
   *    - Badge = current/elevated level
   *    - Belt = BLACK (to show exec background)
   */
  
  let badgeColor: BeltColor;
  let beltColor: BeltColor | null = null;
  let hasBelt = false;
  
  if (priorExperience === 'serial_entrepreneur_exit' && data.prior_revenue_level) {
    // Serial founder with exit: 
    // - Badge (primary) = highest past achievement
    // - Belt (stripe) = current ELEVATED level (minimum Blue per Additional Considerations)
    const pastLevel = revenueToBelt(data.prior_revenue_level);
    const highestLevel = getHigherBelt(pastLevel, elevatedBelt);
    
    badgeColor = highestLevel;
    
    // Show belt with ELEVATED current level (not raw revenue)
    // Per Additional Considerations: proven founders with exit = minimum Green (Level 4)
    if (getBeltIndex(elevatedBelt) < getBeltIndex(highestLevel)) {
      beltColor = elevatedBelt; // Belt shows elevated level (Green for proven founders)
      hasBelt = true;
    }
  } else if (priorExperience === 'executive_pnl') {
    // Executive turned founder: badge = elevated level, belt = black
    badgeColor = elevatedBelt;
    beltColor = 'black';
    hasBelt = true;
  } else {
    // First-time or serial without exit data: solid badge = elevated level
    badgeColor = elevatedBelt;
    beltColor = null;
    hasBelt = false;
  }
  
  return {
    badge,
    belt: elevatedBelt, // The effective badge level after elevation
    score: Math.round(percentage),
    priorExperience,
    priorExperienceLevel,
    badgeColor,
    beltColor,
    hasBelt
  };
};
