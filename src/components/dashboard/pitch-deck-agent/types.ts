/**
 * Pitch Deck Agent Types
 * 
 * Agent Contract V1 - Airbnb-style narrative structure
 */

// Funding goal types
export type FundingGoalType = 'raise' | 'contract' | 'partnership';

// Raise types
export type RaiseType = 'equity' | 'debt' | 'grant' | 'contract' | 'partnership';

// Business stages
export type BusinessStage = 'idea' | 'pre_revenue' | 'revenue' | 'growth' | 'expansion';

// Investor types
export type InvestorType = 
  | 'angels'
  | 'seed_funds'
  | 'series_a'
  | 'strategic'
  | 'family_office'
  | 'debt_lender'
  | 'grant_maker'
  | 'corporate';

// Session status
export type SessionStatus = 'draft' | 'in_review' | 'final';

// Artifact types
export type ArtifactType = 'slides' | 'one_pager' | 'email' | 'qa_list' | 'data_room';

// =========================================
// Input Types
// =========================================

export interface PitchDeckInputRequired {
  business_name: string;
  funding_goal_type: FundingGoalType;
  investor_type: InvestorType;
  stage: BusinessStage;
  product_service: string;
}

// Deck template types
export type DeckTemplate = 'investor' | 'vision';

export interface PitchDeckInputOptional {
  raise_amount?: number;
  raise_type?: RaiseType;
  use_of_funds?: UseOfFundsItem[];
  traction_points?: TractionPoint[];
  problem_statement?: string;
  solution_statement?: string;
  differentiation?: string; // For competition slide
  why_now?: string;
  market_size?: string;
  business_model?: string;
  team_highlights?: string[];
  // New optimized question fields
  proof_roadmap?: string; // For early-stage milestone-based proof
  outcome_12mo?: string; // The ONE outcome funding unlocks
  use_of_funds_narrative?: string; // Full narrative from ask question
  template?: DeckTemplate;
  // Auto-pulled from other agents
  cfo_output?: CFOOutputReference;
  one_blueprint_summary?: BlueprintSummary;
}

export interface PitchDeckInput extends PitchDeckInputRequired, PitchDeckInputOptional {}

export interface UseOfFundsItem {
  category: string;
  amount?: number;
  percentage?: number;
  description: string;
}

export interface TractionPoint {
  metric: string;
  value: string;
  context?: string;
  verified?: boolean;
}

export interface CFOOutputReference {
  starting_revenue: number;
  starting_expenses: number;
  runway_months: number;
  break_even_month?: number;
  funding_amount?: number;
  funding_timeline?: string;
  base_case_growth_rate: number;
  conservative_case_runway?: number;
}

export interface BlueprintSummary {
  vision?: string;
  business_type?: string;
  badge_level?: string;
  goals_12_months?: string;
  goals_5_years?: string;
  constraints?: {
    time?: string;
    money?: string;
    team?: string;
  };
}

// =========================================
// Slide Types (Airbnb-style structure)
// =========================================

export interface Slide {
  slide_number: number;
  title: string;
  goal: string;
  bullets: string[];
  speaker_notes: string[];
  visuals_needed: string[];
  data_dependencies: string[];
  layout_hint?: string; // e.g., "Title + 3 bullets", "Title + metric tiles", "Title + timeline"
}

export const SLIDE_STRUCTURE = [
  { number: 1, title: 'Title / Vision', goal: 'Instant clarity on what this is and why it matters.' },
  { number: 2, title: 'Problem', goal: 'Clear, human problem statement. Not abstract.' },
  { number: 3, title: 'Solution', goal: 'Direct mirror of the problem. One sentence.' },
  { number: 4, title: 'Why Now', goal: 'Market shift, regulation, tech, or demand change.' },
  { number: 5, title: 'Market', goal: 'Big enough market without overcomplicating TAM/SAM/SOM.' },
  { number: 6, title: 'Product', goal: 'How it works in 3-5 steps. Ground the idea in reality.' },
  { number: 7, title: 'Traction', goal: 'Proof OR validation roadmap if traction is light.' },
  { number: 8, title: 'Business Model', goal: 'How money is made. One sentence, one diagram.' },
  { number: 9, title: 'Competition', goal: 'Show you understand the landscape.' },
  { number: 10, title: 'Financials', goal: 'CFO Agent output: revenue, runway, break-even.' },
  { number: 11, title: 'The Ask', goal: 'How much, what it unlocks, milestones.' },
  { number: 12, title: 'Team & Close', goal: 'Why you, contact info, next step.' },
] as const;

// =========================================
// One-Pager Types
// =========================================

export interface OnePager {
  headline: string;
  one_liner: string;
  problem: string;
  solution: string;
  traction_proof: string[];
  market_snapshot: string;
  business_model: string;
  raise_amount: string;
  use_of_funds: string[];
  contact: {
    name?: string;
    email?: string;
    website?: string;
    linkedin?: string;
  };
}

// =========================================
// Investor Email Types
// =========================================

export interface InvestorEmail {
  subject_lines: string[];
  short_email: string;
  medium_email: string;
  cta_placeholder: string;
}

// =========================================
// Complete Output Artifact
// =========================================

export interface PitchDeckArtifactMeta {
  artifact_type: 'pitch_deck';
  artifact_title: string;
  version: string;
  created_at: string;
  created_by_agent: 'pitch_deck_agent_v1';
  confidence_mix: {
    user_provided: number;
    estimated: number;
    modeled: number;
  };
}

export interface PitchDeckOutput {
  meta: PitchDeckArtifactMeta;
  deck: {
    raise: {
      amount: string;
      type: RaiseType;
      use_of_funds: UseOfFundsItem[];
    };
    investor_type: InvestorType;
    slides: Slide[];
    has_cfo_integration: boolean;
    is_vision_roadmap_mode: boolean; // True if traction is light
  };
  one_pager: OnePager;
  investor_email: InvestorEmail;
  investor_questions?: string[];
  recommendations?: string[];
}

// =========================================
// Conversation & State
// =========================================

export interface PitchDeckMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  data_collected?: Partial<PitchDeckInput>;
}

export type PitchDeckAgentState = 
  | 'clarifying'      // Phase 1: 5 fast questions
  | 'drafting'        // Phase 2: Generating artifacts
  | 'presenting'      // Showing the output
  | 'refining'        // Iterative improvements
  | 'complete';

export interface RefinementOption {
  label: string;
  action: 'investor_like' | 'simpler' | 'bolder' | 'validate_traction' | 'validate_numbers' | 'validate_voice';
  description: string;
}

export const REFINEMENT_OPTIONS: RefinementOption[] = [
  { label: 'Make it more investor-like', action: 'investor_like', description: 'Professional language, data-focused' },
  { label: 'Make it simpler', action: 'simpler', description: 'Clear, jargon-free language' },
  { label: 'Make it bolder', action: 'bolder', description: 'More confident claims, bigger vision' },
];

export const VALIDATION_OPTIONS: RefinementOption[] = [
  { label: 'Does your traction match this?', action: 'validate_traction', description: 'Verify traction claims' },
  { label: 'Do the numbers match your CFO model?', action: 'validate_numbers', description: 'Cross-check financials' },
  { label: 'Match my ONE Blueprint voice?', action: 'validate_voice', description: 'Align with your assessment' },
];
