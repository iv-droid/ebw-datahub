/**
 * ============================================>
 * FINANCIAL ENGINE — Core Types
 * ============================================>
 * 
 * Pure TypeScript types for the Financial Intelligence Agent.
 * No React, no Supabase, no external dependencies.
 * 
 * These types define the contracts between:
 * - Industry templates
 * - Calculators
 * - Agent capabilities
 * - Persistence layer
 */

// ============================================>
// INDUSTRY & BUSINESS CONFIGURATION
// ============================================>

export type IndustryType = 
  | 'saas'           // SaaS / AI / API platforms
  | 'real_estate'    // Real estate (rental, development)
  | 'membership'     // Membership businesses (NOT same as SaaS)
  | 'services'       // Professional services, consulting
  | 'logistics'      // Logistics & transportation
  | 'manufacturing'; // Manufacturing & production

export type RevenueModel = 
  | 'subscription'       // Monthly/annual recurring
  | 'usage_based'        // Per transaction, per call, per unit
  | 'hybrid'             // Base subscription + usage overages
  | 'project_based'      // One-time project fees
  | 'retainer'           // Ongoing retainer fees
  | 'rental'             // Rental income
  | 'unit_sales';        // Per-unit product sales

export type BusinessStage = 
  | 'pre_revenue'
  | 'early_revenue'      // < $100K ARR
  | 'growth'             // $100K - $1M ARR
  | 'scale'              // $1M - $10M ARR
  | 'mature';            // > $10M ARR

export type GoalType = 
  | 'growth'             // Maximize growth
  | 'profitability'      // Maximize margins
  | 'capital_raise'      // Prepare for fundraising
  | 'stability'          // Maintain steady state
  | 'exit';              // Prepare for sale/exit

export interface BusinessConfig {
  id: string;
  user_id: string;
  org_id?: string;
  
  // Identity
  business_name: string;
  industry: IndustryType;
  revenue_model: RevenueModel;
  stage: BusinessStage;
  
  // Goals
  primary_goal: GoalType;
  target_revenue?: number;
  target_timeline_months?: number;
  
  // Current state
  current_mrr?: number;
  current_arr?: number;
  current_users?: number;
  current_burn?: number;
  months_runway?: number;
  
  // Metadata
  created_at: string;
  updated_at: string;
}

// ============================================>
// COST STRUCTURE — Usage-Based & Fixed
// ============================================>

/**
 * Variable/Usage-Based Costs
 * These are consumption-based costs tied to activity drivers.
 * CRITICAL: Model as variable COGS, not fixed overhead.
 */
export interface UsageBasedCosts {
  // API costs (OpenAI, ElevenLabs, Lovable, Perplexity, etc.)
  api_costs: {
    provider: string;
    cost_per_unit: number;
    unit_type: 'token' | 'request' | 'minute' | 'character' | 'transaction';
    estimated_units_per_user?: number;
  }[];
  
  // Payment processing (Stripe, etc.)
  payment_processing_rate: number; // % of transaction
  payment_processing_fixed: number; // Fixed per transaction
  
  // Other variable costs
  hosting_per_user?: number;
  support_per_user?: number;
  
  // Total variable cost per user (calculated)
  total_variable_per_user?: number;
}

export interface FixedCosts {
  // People
  payroll: number;
  contractors: number;
  benefits: number;
  
  // Infrastructure
  hosting_base: number;
  tools_and_software: number;
  
  // Operations
  office: number;
  legal_and_accounting: number;
  insurance: number;
  
  // Debt
  debt_service?: number;
  
  // Total (calculated)
  total_monthly?: number;
}

export interface CostStructure {
  fixed: FixedCosts;
  variable: UsageBasedCosts;
}

// ============================================>
// REVENUE DRIVERS — By Industry
// ============================================>

export interface SaaSDrivers {
  users: number;
  arpu: number;
  churn_rate: number;          // Monthly %
  expansion_rate: number;      // Net revenue retention boost
  conversion_rate: number;     // Free to paid
  usage_volume?: number;       // For usage-based components
}

export interface RealEstateDrivers {
  units: number;
  occupancy_rate: number;
  average_rent: number;
  operating_expenses: number;
  capex: number;
  debt_service: number;
}

export interface MembershipDrivers {
  members: number;
  arpm: number;               // Average revenue per member
  retention_rate: number;     // Monthly
  conversion_rate: number;    // Trial to paid
  referral_rate: number;      // Members who refer
}

export interface ServicesDrivers {
  billable_headcount: number;
  utilization_rate: number;   // % of time billed
  average_hourly_rate: number;
  project_backlog_months: number;
}

export interface LogisticsDrivers {
  routes_per_month: number;
  average_miles_per_route: number;
  revenue_per_mile: number;
  fuel_cost_per_mile: number;
  equipment_utilization: number;
}

export interface ManufacturingDrivers {
  production_volume: number;
  yield_rate: number;         // % good units
  price_per_unit: number;
  raw_material_cost: number;
  labor_cost_per_unit: number;
  capacity_utilization: number;
}

export type RevenueDrivers = 
  | { type: 'saas'; drivers: SaaSDrivers }
  | { type: 'real_estate'; drivers: RealEstateDrivers }
  | { type: 'membership'; drivers: MembershipDrivers }
  | { type: 'services'; drivers: ServicesDrivers }
  | { type: 'logistics'; drivers: LogisticsDrivers }
  | { type: 'manufacturing'; drivers: ManufacturingDrivers };

// ============================================>
// SCENARIO & PROJECTION TYPES
// ============================================>

export type ScenarioType = 'conservative' | 'base' | 'aggressive';

export interface Assumptions {
  // Growth
  growth_rate_monthly: number;
  churn_rate_monthly: number;
  conversion_rate: number;
  
  // Pricing
  average_price: number;
  price_increase_annual?: number;
  
  // Costs
  fixed_costs: FixedCosts;
  variable_costs: UsageBasedCosts;
  
  // External factors
  market_growth_rate?: number;
  competitive_pressure?: number;
  
  // Horizon
  projection_months: number;
  
  // Scenario-specific multipliers
  scenario_multiplier?: {
    growth: number;
    churn: number;
    costs: number;
  };
}

export interface MonthlyProjection {
  month: number;
  
  // Users/Customers
  users_start: number;
  users_new: number;
  users_churned: number;
  users_end: number;
  
  // Revenue
  gross_revenue: number;
  net_revenue: number;
  mrr: number;
  arr: number;
  
  // Costs
  fixed_costs: number;
  variable_costs: number;
  total_costs: number;
  
  // Margins
  gross_margin: number;
  gross_margin_percent: number;
  operating_margin: number;
  operating_margin_percent: number;
  
  // Cash
  net_income: number;
  cumulative_cash: number;
  runway_months?: number;
  
  // Status
  is_profitable: boolean;
  is_breakeven_month: boolean;
}

export interface Scenario {
  id: string;
  type: ScenarioType;
  name: string;
  assumptions: Assumptions;
  projections: MonthlyProjection[];
  summary: ScenarioSummary;
  created_at: string;
}

export interface ScenarioSummary {
  total_revenue: number;
  total_costs: number;
  total_profit: number;
  ending_users: number;
  ending_mrr: number;
  ending_arr: number;
  breakeven_month?: number;
  average_gross_margin: number;
  final_runway_months?: number;
  peak_burn: number;
  total_capital_needed?: number;
}

// ============================================>
// MONTE CARLO TYPES
// ============================================>

export interface MonteCarloParams {
  // Ranges for randomization
  growth_rate_min: number;
  growth_rate_max: number;
  churn_rate_min: number;
  churn_rate_max: number;
  conversion_rate_min: number;
  conversion_rate_max: number;
  price_min: number;
  price_max: number;
  
  // Costs
  fixed_costs: FixedCosts;
  variable_cost_per_user_min: number;
  variable_cost_per_user_max: number;
  
  // Starting state
  initial_users: number;
  starting_cash?: number;
  
  // Simulation config
  num_simulations: number;
  projection_months: number;
}

export interface MonteCarloResult {
  percentiles: {
    month: number;
    p5: { profit: number; users: number; cash: number };
    p25: { profit: number; users: number; cash: number };
    p50: { profit: number; users: number; cash: number };
    p75: { profit: number; users: number; cash: number };
    p95: { profit: number; users: number; cash: number };
  }[];
  
  risk_metrics: {
    prob_profitable_m12: number;
    prob_profitable_m24: number;
    prob_profitable_m36: number;
    expected_profit: number;
    worst_case_5: number;
    best_case_95: number;
    value_at_risk: number;
  };
  
  breakeven_probability: number[];
}

// ============================================>
// BREAKEVEN ANALYSIS TYPES
// ============================================>

export interface BreakevenInputs {
  fixed_costs: FixedCosts;
  variable_cost_per_user: number;
  average_revenue_per_user: number;
  payment_processing_rate: number;
  commission_rate: number;
  referral_rate: number;
}

export interface BreakevenResult {
  breakeven_users: number;
  net_revenue_per_user: number;
  gross_margin_per_user: number;
  gross_margin_percent: number;
  
  // Target scenarios
  users_for_margin_target: number;
  target_margin_percent: number;
  
  // Debt payoff
  users_for_debt_payoff?: number;
  monthly_debt_payment?: number;
  
  // Revenue scenarios
  revenue_scenarios: {
    users: number;
    gross_revenue: number;
    variable_costs: number;
    fixed_costs: number;
    net_revenue: number;
    net_margin: number;
    is_profitable: boolean;
  }[];
}

// ============================================>
// CREDIT ECONOMY TYPES (Platform-Specific)
// ============================================>

export interface CreditEconomyConfig {
  // Earn rates
  earn_signup: number;
  earn_assessment: number;
  earn_profile: number;
  earn_daily_login: number;
  earn_video: number;
  earn_session: number;
  earn_mentor_chat: number;
  earn_referral_click: number;
  earn_referral_signup: number;
  
  // Burn rates
  burn_mentor_chat: number;
  burn_connection: number;
  burn_premium_content: number;
  burn_profile_boost: number;
  
  // Behavior assumptions
  logins_per_month: number;
  videos_per_month: number;
  sessions_per_month: number;
  chats_per_month: number;
  connections_per_month: number;
  
  // AI costs (usage-based)
  ai_cost_per_chat: number;
  ai_cost_per_assessment: number;
}

export interface CreditProjection {
  month: number;
  users: number;
  new_users: number;
  total_credits: number;
  credits_per_user: number;
  credits_earned: number;
  credits_burned: number;
  net_credits: number;
  ai_costs: number;
  credit_liability: number;
  health_score: number;
  is_inflationary: boolean;
}

// ============================================>
// KPI TYPES
// ============================================>

export interface KPIDefinition {
  key: string;
  name: string;
  description: string;
  formula: string;
  unit: 'currency' | 'percent' | 'number' | 'months' | 'ratio';
  industry_applicable: IndustryType[];
  is_primary: boolean;
}

export interface KPISnapshot {
  id: string;
  business_config_id: string;
  kpi_type: string;
  kpi_value: number;
  snapshot_date: string;
  source: 'calculated' | 'manual' | 'integration';
}

// ============================================>
// EXECUTIVE REPORT TYPES
// ============================================>

export interface ExecutiveReport {
  id: string;
  business_config_id: string;
  report_type: 'weekly' | 'monthly' | 'quarterly';
  report_period: string;
  
  // Content
  headline: string;
  highlights: string[];
  risks: string[];
  actions: string[];
  
  // Narrative (The Vanderveldt Lens™ output)
  narrative: string;
  investor_narrative?: string;
  
  // Supporting data
  kpi_snapshot: Record<string, number>;
  scenario_reference_id?: string;
  
  created_at: string;
}

// ============================================>
// AGENT CAPABILITY TYPES
// ============================================>

export interface ExplainFinancialsRequest {
  data: Record<string, number>;
  question: string;
  context?: BusinessConfig;
}

export interface ExplainFinancialsResponse {
  explanation: string;
  key_insights: string[];
  recommendations?: string[];
}

export interface BuildScenarioRequest {
  business_config: BusinessConfig;
  assumptions: Partial<Assumptions>;
  scenario_type: ScenarioType;
  horizon_months?: number;
}

export interface BuildScenarioResponse {
  scenario: Scenario;
  summary_text: string;
  next_actions: string[];
}

export interface GenerateDashboardRequest {
  business_config: BusinessConfig;
  scenarios?: Scenario[];
  kpi_history?: KPISnapshot[];
}

export interface GenerateDashboardResponse {
  kpis: Record<string, number>;
  charts_data: {
    revenue_trend: { month: number; value: number }[];
    cost_breakdown: { category: string; value: number }[];
    margin_trend: { month: number; gross: number; operating: number }[];
  };
  health_indicators: {
    growth: 'healthy' | 'warning' | 'critical';
    profitability: 'healthy' | 'warning' | 'critical';
    runway: 'healthy' | 'warning' | 'critical';
  };
}

export interface GenerateExecReportRequest {
  business_config: BusinessConfig;
  period: 'weekly' | 'monthly' | 'quarterly';
  kpis: Record<string, number>;
  scenarios?: Scenario[];
  highlights?: string[];
  risks?: string[];
}

export interface GenerateExecReportResponse {
  report: ExecutiveReport;
  summary_text: string;
}
