/**
 * ============================================
 * FINANCIAL ENGINE
 * ============================================
 * 
 * Pure TypeScript financial modeling engine.
 * No React, no Supabase, no external dependencies.
 * 
 * This engine powers the Financial Intelligence Agent
 * and can be reused across:
 * - Multiple companies (multi-tenant)
 * - Different membership tiers
 * - Various agent flows (MentorIV, Alexandra, Claire)
 * 
 * Architecture:
 * ├── types/           — Core type definitions
 * ├── templates/       — Industry-specific templates
 * ├── calculators/     — Pure calculation functions
 * └── formatters/      — Output formatters (The Vanderveldt Lens™)
 * 
 * Usage-based costs (OpenAI, ElevenLabs, Lovable, Perplexity, Stripe, etc.)
 * are modeled as variable COGS, not fixed expenses.
 */

// ============================================
// TYPE EXPORTS
// ============================================

export type {
  // Industry & Business
  IndustryType,
  RevenueModel,
  BusinessStage,
  GoalType,
  BusinessConfig,
  
  // Cost Structure
  UsageBasedCosts,
  FixedCosts,
  CostStructure,
  
  // Revenue Drivers
  SaaSDrivers,
  RealEstateDrivers,
  MembershipDrivers,
  ServicesDrivers,
  LogisticsDrivers,
  ManufacturingDrivers,
  RevenueDrivers,
  
  // Scenarios & Projections
  ScenarioType,
  Assumptions,
  MonthlyProjection,
  Scenario,
  ScenarioSummary,
  
  // Monte Carlo
  MonteCarloParams,
  MonteCarloResult,
  
  // Breakeven
  BreakevenInputs,
  BreakevenResult,
  
  // Credit Economy
  CreditEconomyConfig,
  CreditProjection,
  
  // KPIs
  KPIDefinition,
  KPISnapshot,
  
  // Executive Reports
  ExecutiveReport,
  
  // Agent Capabilities
  ExplainFinancialsRequest,
  ExplainFinancialsResponse,
  BuildScenarioRequest,
  BuildScenarioResponse,
  GenerateDashboardRequest,
  GenerateDashboardResponse,
  GenerateExecReportRequest,
  GenerateExecReportResponse,
} from './types';

// ============================================
// TEMPLATE EXPORTS
// ============================================

export {
  // Templates
  SAAS_TEMPLATE,
  REAL_ESTATE_TEMPLATE,
  MEMBERSHIP_TEMPLATE,
  SERVICES_TEMPLATE,
  LOGISTICS_TEMPLATE,
  MANUFACTURING_TEMPLATE,
  INDUSTRY_TEMPLATES,
  
  // Template functions
  getTemplate,
  getAllTemplates,
  getDefaultAssumptions,
  getScenarioMultipliers,
} from './templates';

export type { IndustryTemplate } from './templates';

// KPI Definitions
export {
  ALL_KPIS,
  getKPIsForIndustry,
  getPrimaryKPIs,
  getKPIDefinition,
  getKPIKeys,
} from './templates/kpi-definitions';

// ============================================
// CALCULATOR EXPORTS
// ============================================

export {
  // Projections
  calculateProjections,
  calculateTotalFixedCosts,
  calculateVariableCostPerUser,
  buildScenario,
  calculateScenarioSummary,
  buildAllScenarios,
  compareScenarios,
  
  // Breakeven
  calculateBreakeven,
  calculateBreakevenWithMarginTarget,
  calculateBreakevenWithDebt,
  calculateWeightedARPU,
  calculateWeightedCOGS,
  calculateBreakevenWithTierMix,
  
  // Monte Carlo
  randomInRange,
  percentile,
  runSingleSimulation,
  runMonteCarloSimulation,
  quickRiskAssessment,
  getConfidenceInterval,
  
  // Credit Economy
  VIRAL_SCENARIOS,
  calculateMonthlyCredits,
  projectCreditEconomy,
  calculateCreditHealth,
  assessSustainability,
} from './calculators';

export type {
  TierMix,
  ViralScenario,
  MonthlyCredits,
  CreditProjectionInputs,
  CreditHealthIndicators,
} from './calculators';

// ============================================
// FORMATTER EXPORTS (The Vanderveldt Lens™)
// ============================================

export {
  translateHeadline,
  translateInvestmentThesis,
  translateBoardSummary,
  translateRisks,
  translateKPIs,
  generateInvestorNarrative,
} from './formatters';
