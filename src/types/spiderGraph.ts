// Spider Graph / Radar Chart Types for Assessment Results

export interface DimensionScore {
  dimension: string;
  score: number; // 0-100
  fullMark: 100;
}

// Founder Assessment Dimensions (16)
export const FOUNDER_DIMENSIONS = [
  'Participant Profile',
  'Your Vision',
  'The Deal Maker Mindset',
  'Current Business State',
  'Current Access Level',
  'Current Business Experience',
  'Experience With Stakeholders',
  'Your Ideal Candidates For Growth',
  'Personal Development',
  'Coachability',
  'Business Development',
  'Financial Goals',
  'Ownership and Financial Accountability',
  'Game Plan'
] as const;

// Business Assessment Dimensions (10)
export const BUSINESS_DIMENSIONS = [
  'Problem and Opportunity',
  'Market Size',
  'Product Offering',
  'Business Model',
  'Market Adoption',
  'Competitor Knowledge',
  'Competitive Advantage',
  'Execution Ability',
  'Capital Utilization'
] as const;

export type FounderDimension = typeof FOUNDER_DIMENSIONS[number];
export type BusinessDimension = typeof BUSINESS_DIMENSIONS[number];

export interface FounderAssessmentScores {
  participantProfile: number;
  yourVision: number;
  dealMakerMindset: number;
  currentBusinessState: number;
  currentAccessLevel: number;
  currentBusinessExperience: number;
  experienceWithStakeholders: number;
  idealCandidatesForGrowth: number;
  personalDevelopment: number;
  coachability: number;
  businessDevelopment: number;
  financialGoals: number;
  ownershipFinancialAccountability: number;
  gamePlan: number;
}

export interface BusinessAssessmentScores {
  problemAndOpportunity: number;
  marketSize: number;
  productOffering: number;
  businessModel: number;
  marketAdoption: number;
  competitorKnowledge: number;
  competitiveAdvantage: number;
  executionAbility: number;
  capitalUtilization: number;
}

// Alternative format from edge function (snake_case, scores 1-5)
export interface FounderDimensionScores {
  vision: number;
  financial_goals: number;
  game_plan: number;
  deal_maker_mindset: number;
  coachability: number;
  execution: number;
  leadership_growth: number;
  determination: number;
  networking: number;
  confidence: number;
  accountability: number;
  pitching: number;
  sales: number;
  team_building: number;
  delegating: number;
  financial_fluency: number;
}

export interface BusinessDimensionScores {
  revenue: number;
  profitability: number;
  recurring_revenue: number;
  marketing_lift: number;
  customer_satisfaction: number;
  sales_conversion: number;
  team_capacity: number;
  ops_efficiency: number;
  market_position: number;
  scalability: number;
}

// Convert edge function scores (1-5) to percentage (0-100)
export const convertToPercentage = (score: number): number => {
  return Math.round(((score - 1) / 4) * 100);
};

// Score level thresholds for color coding
export const getScoreLevel = (score: number): 'high' | 'medium' | 'low' => {
  if (score >= 70) return 'high';
  if (score >= 40) return 'medium';
  return 'low';
};

export const getScoreColor = (score: number): string => {
  if (score >= 70) return '#22c55e'; // green
  if (score >= 40) return '#f97316'; // orange
  return '#ef4444'; // red
};
