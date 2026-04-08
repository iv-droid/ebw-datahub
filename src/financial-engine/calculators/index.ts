/**
 * ============================================
 * FINANCIAL ENGINE — Calculator Exports
 * ============================================
 * 
 * Central export point for all calculators.
 */

// Projection calculator
export {
  calculateProjections,
  calculateTotalFixedCosts,
  calculateVariableCostPerUser,
  buildScenario,
  calculateScenarioSummary,
  buildAllScenarios,
  compareScenarios,
} from './projections';

// Breakeven calculator
export {
  calculateBreakeven,
  calculateBreakevenWithMarginTarget,
  calculateBreakevenWithDebt,
  calculateWeightedARPU,
  calculateWeightedCOGS,
  calculateBreakevenWithTierMix,
} from './breakeven';

// Monte Carlo simulator
export {
  randomInRange,
  percentile,
  runSingleSimulation,
  runMonteCarloSimulation,
  quickRiskAssessment,
  getConfidenceInterval,
} from './monte-carlo';

// Credit economy calculator
export {
  VIRAL_SCENARIOS,
  calculateMonthlyCredits,
  projectCreditEconomy,
  calculateCreditHealth,
  assessSustainability,
} from './credit-economy';

// Re-export types
export type { TierMix } from './breakeven';
export type { ViralScenario, MonthlyCredits, CreditProjectionInputs, CreditHealthIndicators } from './credit-economy';
