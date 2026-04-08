/**
 * CFO Scenario & Pro Forma Agent Types
 * 
 * Agent Contract V1.1 - Extended portable, dev-safe type definitions
 * 
 * Agent Name (user-facing): Money Mentor / CFO AI (IV-guided)
 * Internal Agent ID: cfo_scenario_agent_v1
 */

// Supported business types (V1.1)
export type BusinessType = 
  | 'services'
  | 'retail_dtc'
  | 'saas_subscription'
  | 'real_estate'
  | 'manufacturing'
  | 'other';

// Revenue model types
export type RevenueModel = 
  | 'subscription'
  | 'one_time'
  | 'project_based'
  | 'usage_based'
  | 'membership'
  | 'mixed';

// Time horizon options
export type TimeHorizon = 3 | 6 | 12;

// Scenario types
export type ScenarioType = 'base' | 'conservative' | 'growth';

// Business stage
export type BusinessStage = 'idea' | 'pre_revenue' | 'revenue' | 'growth';

// Scale fit assessment
export type ScaleFit = 'small' | 'transition' | 'investor_scale';

// Lifestyle vs scale preference
export type LifestyleScale = 'lifestyle' | 'scale' | 'hybrid';

// Goals structure (user aspirations)
export interface CFOGoals {
  income_target?: number;
  raise_target?: number;
  timeline_months?: number;
  lifestyle_vs_scale?: LifestyleScale;
}

// Input schema - Required fields (minimal to start)
export interface CFOAgentInputRequired {
  business_name: string;
  business_type: BusinessType;
  revenue_model: RevenueModel;
  current_monthly_revenue: number;
  current_monthly_expenses: number;
  time_horizon: TimeHorizon;
}

// Input schema - Optional/Progressive fields
export interface CFOAgentInputOptional {
  unit_price?: number;
  unit_cost?: number;
  margin_percent?: number;
  team_size?: number;
  monthly_growth_rate?: number;
  expense_growth_rate?: number;
  planned_raise_amount?: number;
  major_one_time_expenses?: number;
  existing_debt?: number;
  cash_on_hand?: number;
  target_reserve_months?: number;
  // Revenue model specific metrics
  avg_order_value?: number;          // For one-time revenue
  monthly_orders?: number;           // For one-time revenue
  monthly_churn_rate?: number;       // For subscription
  monthly_new_subscribers?: number;  // For subscription
  // V1.1 additions
  stage?: BusinessStage;
  goals?: CFOGoals;
  // Real estate specific fields
  project_value?: number;            // Total project/asset value
  stabilized_noi_target?: number;    // Target stabilized NOI
  occupancy_target?: number;         // Target occupancy percentage (0-100)
  cap_rate_assumption?: number;      // Cap rate assumption (0-100)
  dscr_target?: number;              // Debt Service Coverage Ratio target
  stabilization_timeline_months?: number; // Months to stabilization
}

/**
 * MetricLabels - Canonical type for scale metrics
 * Used consistently across: UI badges, PDF exports, Excel, Pitch Deck
 */
export interface MetricLabels {
  short: string;           // For UI badges, headers (e.g., "ARR", "NOI", "Sales")
  display: string;         // For narrative sentences (e.g., "ARR", "Annual NOI", "Annual Sales")
  milestonePrefix: string; // For milestone statements (e.g., "ARR", "NOI", "annual sales")
  basis: 'run-rate' | 'TTM' | 'stabilized' | 'projected'; // Measurement basis
}

// Editable assumptions (user can adjust these)
export interface EditableAssumptions {
  monthly_growth_rate: number;
  expense_growth_rate: number;
  target_reserve_months: number;
}

// Combined input
export interface CFOAgentInput extends CFOAgentInputRequired, CFOAgentInputOptional {}

// Scenario row for pro forma tables
export interface ScenarioRow {
  month: number;
  revenue: number;
  expenses: number;
  net_cash_flow: number;
  ending_cash: number;
}

// Single scenario output
export interface Scenario {
  type: ScenarioType;
  label: string;
  growth_rate: number;
  rows: ScenarioRow[];
  runway_months: number;
}

// Assumption item
export interface Assumption {
  category: 'revenue' | 'cost' | 'timing' | 'risk';
  description: string;
  value?: string;
  source: 'user_provided' | 'estimated' | 'modeled';
}

// Funding logic
export interface FundingLogic {
  funding_needed: boolean;
  amount?: number;
  when?: string;
  why?: string;
  explanation?: string; // Clear reasoning line
  milestones?: string[];
  lowest_cash_point?: number;
  target_reserve?: number;
}

// CFO Insight
export interface CFOInsight {
  type: 'risk' | 'opportunity' | 'action' | 'investor_question';
  insight: string;
  priority: 'high' | 'medium' | 'low';
}

// Next action routing
export interface NextAction {
  label: string;
  action: string;
  description?: string;
}

// Artifact metadata
export interface CFOArtifactMeta {
  artifact_type: 'financial_model';
  artifact_title: string;
  time_horizon: string;
  scenarios_included: ScenarioType[];
  created_at: string;
  created_by_agent: 'cfo_scenario';
  confidence_mix: {
    modeled: number;
    estimated: number;
    user_provided: number;
  };
}

// Scale Assessment (V1.1 - Key differentiator)
export interface ScaleAssessment {
  current_scale_fit: ScaleFit;
  scale_translation: string; // "Does this work at $10K/month? $1M/year?"
  primary_risks: string[];
  investor_readiness: number; // 0-100
  gap_items: GapItem[]; // What's missing to be fundable
}

// Gap Analysis Item
export interface GapItem {
  category: 'financial' | 'operational' | 'strategic' | 'documentation';
  description: string;
  priority: 'critical' | 'important' | 'nice_to_have';
  action: string;
}

// Financial Interpretation (Translator Mode output)
export interface FinancialInterpretation {
  cash_flow_health: 'healthy' | 'stressed' | 'critical';
  profitability_gap?: string;
  hidden_risks: string[];
  whats_working: string[];
  whats_leaking: string[];
}

// Complete CFO Agent Output (V1.1 Extended)
export interface CFOAgentOutput {
  meta: CFOArtifactMeta;
  executive_summary: string[];
  scenarios: Scenario[];
  assumptions: Assumption[];
  funding_logic: FundingLogic;
  cfo_insights: CFOInsight[];
  next_actions: NextAction[];
  // V1.1 additions
  scale_assessment?: ScaleAssessment;
  financial_interpretation?: FinancialInterpretation;
}

// Context loaded automatically before reasoning (V1.1)
export interface CFOAgentContext {
  blueprint_summary?: string;
  clarity_vision?: string;
  clarity_fears?: string[];
  badge_level?: string;
  prior_cfo_outputs?: CFOAgentOutput[];
  dashboard_signals?: {
    runway_months?: number;
    current_revenue?: number;
    banxx_activity?: number;
  };
}

// Conversation message
export interface CFOMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  data_collected?: Partial<CFOAgentInput>;
}

// Agent state
export type CFOAgentState = 
  | 'collecting_basics'
  | 'refining'
  | 'generating'
  | 'presenting'
  | 'complete';
