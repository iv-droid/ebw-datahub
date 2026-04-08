/**
 * ============================================
 * FINANCIAL ENGINE — Projection Calculator
 * ============================================
 * 
 * Pure TypeScript projection logic.
 * No React, no Supabase, no external dependencies.
 * 
 * Calculates monthly projections based on:
 * - Business configuration
 * - Revenue drivers
 * - Cost structure
 * - Scenario assumptions
 */

import type {
  Assumptions,
  MonthlyProjection,
  Scenario,
  ScenarioSummary,
  ScenarioType,
  BusinessConfig,
  FixedCosts,
  UsageBasedCosts,
} from '../types';
import { getScenarioMultipliers } from '../templates';

// ============================================
// CORE PROJECTION CALCULATOR
// ============================================

export interface ProjectionInputs {
  initial_users: number;
  starting_mrr?: number;
  starting_cash?: number;
  assumptions: Assumptions;
}

/**
 * Calculate monthly projections for a given set of inputs
 */
export function calculateProjections(inputs: ProjectionInputs): MonthlyProjection[] {
  const { initial_users, starting_mrr, starting_cash = 0, assumptions } = inputs;
  const projections: MonthlyProjection[] = [];
  
  let currentUsers = initial_users;
  let cumulativeCash = starting_cash;
  let hasReachedBreakeven = false;
  
  // Calculate total fixed costs
  const monthlyFixedCosts = calculateTotalFixedCosts(assumptions.fixed_costs);
  
  // Calculate average variable cost per user
  const variableCostPerUser = calculateVariableCostPerUser(assumptions.variable_costs);
  
  for (let month = 1; month <= assumptions.projection_months; month++) {
    const usersStart = currentUsers;
    
    // Apply growth and churn
    const growthRate = assumptions.growth_rate_monthly / 100;
    const churnRate = assumptions.churn_rate_monthly / 100;
    
    const newUsers = Math.round(usersStart * growthRate);
    const churnedUsers = Math.round(usersStart * churnRate);
    const usersEnd = Math.max(1, usersStart + newUsers - churnedUsers);
    
    // Calculate revenue
    const payingUsers = Math.round(usersEnd * (assumptions.conversion_rate / 100));
    const grossRevenue = payingUsers * assumptions.average_price;
    
    // Apply price increase annually
    const annualPriceIncrease = assumptions.price_increase_annual || 0;
    const priceMultiplier = 1 + (annualPriceIncrease / 100) * Math.floor((month - 1) / 12);
    const adjustedRevenue = grossRevenue * priceMultiplier;
    
    // Calculate net revenue (after payment processing)
    const paymentProcessingRate = assumptions.variable_costs.payment_processing_rate || 2.9;
    const paymentFees = adjustedRevenue * (paymentProcessingRate / 100);
    const netRevenue = adjustedRevenue - paymentFees;
    
    // Calculate costs
    const variableCosts = usersEnd * variableCostPerUser;
    const totalCosts = monthlyFixedCosts + variableCosts;
    
    // Calculate margins
    const grossMargin = adjustedRevenue - variableCosts;
    const grossMarginPercent = adjustedRevenue > 0 ? (grossMargin / adjustedRevenue) * 100 : 0;
    const operatingMargin = netRevenue - totalCosts;
    const operatingMarginPercent = netRevenue > 0 ? (operatingMargin / netRevenue) * 100 : 0;
    
    // Cash flow
    const netIncome = netRevenue - totalCosts;
    cumulativeCash += netIncome;
    
    // Calculate runway if burning cash
    const runwayMonths = netIncome < 0 && cumulativeCash > 0
      ? Math.floor(cumulativeCash / Math.abs(netIncome))
      : undefined;
    
    // Check breakeven
    const isProfitable = netIncome >= 0;
    const isBreakevenMonth = !hasReachedBreakeven && isProfitable;
    if (isBreakevenMonth) hasReachedBreakeven = true;
    
    projections.push({
      month,
      users_start: usersStart,
      users_new: newUsers,
      users_churned: churnedUsers,
      users_end: usersEnd,
      gross_revenue: adjustedRevenue,
      net_revenue: netRevenue,
      mrr: netRevenue,
      arr: netRevenue * 12,
      fixed_costs: monthlyFixedCosts,
      variable_costs: variableCosts,
      total_costs: totalCosts,
      gross_margin: grossMargin,
      gross_margin_percent: grossMarginPercent,
      operating_margin: operatingMargin,
      operating_margin_percent: operatingMarginPercent,
      net_income: netIncome,
      cumulative_cash: cumulativeCash,
      runway_months: runwayMonths,
      is_profitable: isProfitable,
      is_breakeven_month: isBreakevenMonth,
    });
    
    currentUsers = usersEnd;
  }
  
  return projections;
}

/**
 * Calculate total fixed costs from FixedCosts structure
 */
export function calculateTotalFixedCosts(costs: FixedCosts): number {
  return (
    (costs.payroll || 0) +
    (costs.contractors || 0) +
    (costs.benefits || 0) +
    (costs.hosting_base || 0) +
    (costs.tools_and_software || 0) +
    (costs.office || 0) +
    (costs.legal_and_accounting || 0) +
    (costs.insurance || 0) +
    (costs.debt_service || 0)
  );
}

/**
 * Calculate variable cost per user from UsageBasedCosts structure
 */
export function calculateVariableCostPerUser(costs: UsageBasedCosts): number {
  // Calculate API costs per user
  let apiCostsPerUser = 0;
  for (const apiCost of costs.api_costs || []) {
    const unitsPerUser = apiCost.estimated_units_per_user || 0;
    apiCostsPerUser += apiCost.cost_per_unit * unitsPerUser;
  }
  
  return (
    apiCostsPerUser +
    (costs.hosting_per_user || 0) +
    (costs.support_per_user || 0)
  );
}

// ============================================
// SCENARIO BUILDER
// ============================================

/**
 * Build a complete scenario with projections and summary
 */
export function buildScenario(
  businessConfig: BusinessConfig,
  assumptions: Assumptions,
  scenarioType: ScenarioType
): Scenario {
  // Get scenario multipliers
  const multipliers = getScenarioMultipliers(businessConfig.industry, scenarioType);
  
  // Apply multipliers to assumptions
  const adjustedAssumptions: Assumptions = {
    ...assumptions,
    growth_rate_monthly: assumptions.growth_rate_monthly * multipliers.growth,
    churn_rate_monthly: assumptions.churn_rate_monthly * multipliers.churn,
    fixed_costs: {
      ...assumptions.fixed_costs,
      payroll: (assumptions.fixed_costs.payroll || 0) * multipliers.costs,
      contractors: (assumptions.fixed_costs.contractors || 0) * multipliers.costs,
    },
    scenario_multiplier: multipliers,
  };
  
  // Calculate projections
  const projections = calculateProjections({
    initial_users: businessConfig.current_users || 100,
    starting_mrr: businessConfig.current_mrr,
    starting_cash: 0,
    assumptions: adjustedAssumptions,
  });
  
  // Calculate summary
  const summary = calculateScenarioSummary(projections);
  
  return {
    id: `${scenarioType}_${Date.now()}`,
    type: scenarioType,
    name: getScenarioName(scenarioType),
    assumptions: adjustedAssumptions,
    projections,
    summary,
    created_at: new Date().toISOString(),
  };
}

/**
 * Calculate summary statistics from projections
 */
export function calculateScenarioSummary(projections: MonthlyProjection[]): ScenarioSummary {
  const last = projections[projections.length - 1];
  
  const totalRevenue = projections.reduce((sum, p) => sum + p.gross_revenue, 0);
  const totalCosts = projections.reduce((sum, p) => sum + p.total_costs, 0);
  const totalProfit = projections.reduce((sum, p) => sum + p.net_income, 0);
  
  const breakevenMonth = projections.find(p => p.is_breakeven_month)?.month;
  
  const avgGrossMargin = projections.reduce((sum, p) => sum + p.gross_margin_percent, 0) / projections.length;
  
  // Peak burn (most negative cash flow month)
  const peakBurn = Math.abs(Math.min(...projections.map(p => p.net_income)));
  
  // Total capital needed (if never profitable)
  const lowestCash = Math.min(...projections.map(p => p.cumulative_cash));
  const totalCapitalNeeded = lowestCash < 0 ? Math.abs(lowestCash) : 0;
  
  return {
    total_revenue: totalRevenue,
    total_costs: totalCosts,
    total_profit: totalProfit,
    ending_users: last.users_end,
    ending_mrr: last.mrr,
    ending_arr: last.arr,
    breakeven_month: breakevenMonth,
    average_gross_margin: avgGrossMargin,
    final_runway_months: last.runway_months,
    peak_burn: peakBurn,
    total_capital_needed: totalCapitalNeeded,
  };
}

/**
 * Get human-readable scenario name
 */
function getScenarioName(type: ScenarioType): string {
  switch (type) {
    case 'conservative':
      return 'Conservative Case';
    case 'base':
      return 'Base Case';
    case 'aggressive':
      return 'Aggressive Case';
  }
}

// ============================================
// SCENARIO COMPARISON
// ============================================

/**
 * Build all three scenarios for comparison
 */
export function buildAllScenarios(
  businessConfig: BusinessConfig,
  assumptions: Assumptions
): { conservative: Scenario; base: Scenario; aggressive: Scenario } {
  return {
    conservative: buildScenario(businessConfig, assumptions, 'conservative'),
    base: buildScenario(businessConfig, assumptions, 'base'),
    aggressive: buildScenario(businessConfig, assumptions, 'aggressive'),
  };
}

/**
 * Compare key metrics across scenarios
 */
export function compareScenarios(scenarios: { conservative: Scenario; base: Scenario; aggressive: Scenario }) {
  return {
    ending_users: {
      conservative: scenarios.conservative.summary.ending_users,
      base: scenarios.base.summary.ending_users,
      aggressive: scenarios.aggressive.summary.ending_users,
    },
    ending_arr: {
      conservative: scenarios.conservative.summary.ending_arr,
      base: scenarios.base.summary.ending_arr,
      aggressive: scenarios.aggressive.summary.ending_arr,
    },
    total_profit: {
      conservative: scenarios.conservative.summary.total_profit,
      base: scenarios.base.summary.total_profit,
      aggressive: scenarios.aggressive.summary.total_profit,
    },
    breakeven_month: {
      conservative: scenarios.conservative.summary.breakeven_month,
      base: scenarios.base.summary.breakeven_month,
      aggressive: scenarios.aggressive.summary.breakeven_month,
    },
    capital_needed: {
      conservative: scenarios.conservative.summary.total_capital_needed,
      base: scenarios.base.summary.total_capital_needed,
      aggressive: scenarios.aggressive.summary.total_capital_needed,
    },
  };
}
