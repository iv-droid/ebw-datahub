/**
 * ============================================
 * FINANCIAL ENGINE — Test Fixtures
 * ============================================
 * 
 * Standard test fixtures for engine calculators.
 * Used for unit testing and validation.
 */

import type {
  BusinessConfig,
  Assumptions,
  FixedCosts,
  UsageBasedCosts,
  CreditEconomyConfig,
  MonteCarloParams,
} from '../types';
import { VIRAL_SCENARIOS } from '../calculators/credit-economy';

// ============================================
// BUSINESS CONFIG FIXTURES
// ============================================

export const MOCK_SAAS_BUSINESS: BusinessConfig = {
  id: 'test-saas-001',
  user_id: 'user-001',
  business_name: 'TestSaaS Inc',
  industry: 'saas',
  revenue_model: 'hybrid',
  stage: 'early_revenue',
  primary_goal: 'growth',
  target_revenue: 1000000,
  target_timeline_months: 24,
  current_mrr: 5000,
  current_arr: 60000,
  current_users: 100,
  current_burn: 15000,
  months_runway: 12,
  created_at: '2024-01-01T00:00:00Z',
  updated_at: '2024-01-01T00:00:00Z',
};

export const MOCK_MEMBERSHIP_BUSINESS: BusinessConfig = {
  id: 'test-membership-001',
  user_id: 'user-002',
  business_name: 'EBW.ONE',
  industry: 'membership',
  revenue_model: 'subscription',
  stage: 'early_revenue',
  primary_goal: 'growth',
  target_revenue: 2000000,
  target_timeline_months: 36,
  current_mrr: 12000,
  current_arr: 144000,
  current_users: 111,
  current_burn: 175000,
  months_runway: 6,
  created_at: '2024-01-01T00:00:00Z',
  updated_at: '2024-01-01T00:00:00Z',
};

export const MOCK_SERVICES_BUSINESS: BusinessConfig = {
  id: 'test-services-001',
  user_id: 'user-003',
  business_name: 'Consulting Co',
  industry: 'services',
  revenue_model: 'project_based',
  stage: 'growth',
  primary_goal: 'profitability',
  target_revenue: 500000,
  target_timeline_months: 12,
  current_mrr: 25000,
  current_arr: 300000,
  current_users: 15,
  current_burn: 20000,
  months_runway: 18,
  created_at: '2024-01-01T00:00:00Z',
  updated_at: '2024-01-01T00:00:00Z',
};

// ============================================
// COST STRUCTURE FIXTURES
// ============================================

export const MOCK_FIXED_COSTS: FixedCosts = {
  payroll: 80000,
  contractors: 15000,
  benefits: 10000,
  hosting_base: 2000,
  tools_and_software: 3000,
  office: 5000,
  legal_and_accounting: 3000,
  insurance: 2000,
  debt_service: 55000,
};

export const MOCK_VARIABLE_COSTS: UsageBasedCosts = {
  api_costs: [
    { provider: 'OpenAI', cost_per_unit: 0.002, unit_type: 'token', estimated_units_per_user: 10000 },
    { provider: 'ElevenLabs', cost_per_unit: 0.30, unit_type: 'minute', estimated_units_per_user: 5 },
    { provider: 'Lovable', cost_per_unit: 0.01, unit_type: 'request', estimated_units_per_user: 100 },
    { provider: 'Perplexity', cost_per_unit: 0.005, unit_type: 'request', estimated_units_per_user: 50 },
  ],
  payment_processing_rate: 2.9,
  payment_processing_fixed: 0.30,
  hosting_per_user: 0.50,
  support_per_user: 2.00,
};

// ============================================
// ASSUMPTIONS FIXTURES
// ============================================

export const MOCK_BASE_ASSUMPTIONS: Assumptions = {
  growth_rate_monthly: 10,
  churn_rate_monthly: 5,
  conversion_rate: 15,
  average_price: 99,
  price_increase_annual: 3,
  fixed_costs: MOCK_FIXED_COSTS,
  variable_costs: MOCK_VARIABLE_COSTS,
  projection_months: 36,
};

export const MOCK_CONSERVATIVE_ASSUMPTIONS: Assumptions = {
  ...MOCK_BASE_ASSUMPTIONS,
  growth_rate_monthly: 7,
  churn_rate_monthly: 7,
  conversion_rate: 12,
};

export const MOCK_AGGRESSIVE_ASSUMPTIONS: Assumptions = {
  ...MOCK_BASE_ASSUMPTIONS,
  growth_rate_monthly: 15,
  churn_rate_monthly: 3,
  conversion_rate: 20,
};

// ============================================
// CREDIT ECONOMY FIXTURES
// ============================================

export const MOCK_CREDIT_ECONOMY_CONFIG: CreditEconomyConfig = {
  // Earn rates
  earn_signup: 50,
  earn_assessment: 75,
  earn_profile: 25,
  earn_daily_login: 2,
  earn_video: 5,
  earn_session: 15,
  earn_mentor_chat: 2,
  earn_referral_click: 1,
  earn_referral_signup: 10,
  
  // Burn rates
  burn_mentor_chat: 5,
  burn_connection: 15,
  burn_premium_content: 10,
  burn_profile_boost: 25,
  
  // Behavior assumptions
  logins_per_month: 15,
  videos_per_month: 4,
  sessions_per_month: 2,
  chats_per_month: 8,
  connections_per_month: 2,
  
  // AI costs
  ai_cost_per_chat: 0.05,
  ai_cost_per_assessment: 2.00,
};

// ============================================
// MONTE CARLO FIXTURES
// ============================================

export const MOCK_MONTE_CARLO_PARAMS: MonteCarloParams = {
  growth_rate_min: 5,
  growth_rate_max: 15,
  churn_rate_min: 3,
  churn_rate_max: 8,
  conversion_rate_min: 10,
  conversion_rate_max: 25,
  price_min: 59,
  price_max: 197,
  fixed_costs: MOCK_FIXED_COSTS,
  variable_cost_per_user_min: 5,
  variable_cost_per_user_max: 25,
  initial_users: 111,
  starting_cash: 100000,
  num_simulations: 100, // Smaller for tests
  projection_months: 36,
};

// ============================================
// TIER MIX FIXTURES
// ============================================

export const MOCK_MEMBERSHIP_TIERS = [
  { tier_name: 'Gold', percentage: 60, arpu: 59, cogs: 10 },
  { tier_name: 'Rose', percentage: 30, arpu: 197, cogs: 25 },
  { tier_name: 'Black', percentage: 10, arpu: 497, cogs: 50 },
];

// ============================================
// EXPECTED RESULTS (for validation)
// ============================================

export const EXPECTED_RESULTS = {
  saas_base_scenario: {
    // After 36 months with base assumptions
    min_users: 500,
    max_users: 5000,
    should_reach_breakeven: true,
    max_breakeven_month: 24,
  },
  
  membership_viral: {
    // With viral scenario
    k_factor_threshold: 1.0,
    should_have_positive_nrr: true,
  },
  
  breakeven: {
    // With mock tier mix
    min_breakeven_users: 100,
    max_breakeven_users: 10000,
    expected_gross_margin_min: 40,
    expected_gross_margin_max: 80,
  },
};

// ============================================
// VIRAL SCENARIO EXPORTS
// ============================================

export { VIRAL_SCENARIOS };
