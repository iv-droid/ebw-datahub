/**
 * ============================================
 * FINANCIAL ENGINE — Breakeven Calculator
 * ============================================
 * 
 * Pure TypeScript breakeven analysis.
 * No React, no Supabase, no external dependencies.
 * 
 * Calculates:
 * - Breakeven users/units
 * - Net revenue per user
 * - Gross margin analysis
 * - Revenue scenarios at different user levels
 */

import type { BreakevenInputs, BreakevenResult, FixedCosts } from '../types';

// ============================================
// CORE BREAKEVEN CALCULATOR
// ============================================

/**
 * Calculate comprehensive breakeven analysis
 */
export function calculateBreakeven(inputs: BreakevenInputs): BreakevenResult {
  const {
    fixed_costs,
    variable_cost_per_user,
    average_revenue_per_user,
    payment_processing_rate,
    commission_rate,
    referral_rate,
  } = inputs;
  
  // Total fixed costs
  const totalFixedMonthly = calculateTotalFixedCosts(fixed_costs);
  
  // Payment processing cost per user
  const paymentCostPerUser = (payment_processing_rate / 100) * average_revenue_per_user;
  
  // Commission cost per user (assuming referral_rate of users are referred)
  const commissionCostPerUser = referral_rate * commission_rate * average_revenue_per_user;
  
  // Total variable cost per user
  const totalVariableCostPerUser = variable_cost_per_user + paymentCostPerUser + commissionCostPerUser;
  
  // Net revenue per user
  const netRevenuePerUser = average_revenue_per_user - totalVariableCostPerUser;
  
  // Gross margin per user (before commissions)
  const grossMarginPerUser = average_revenue_per_user - variable_cost_per_user - paymentCostPerUser;
  const grossMarginPercent = (grossMarginPerUser / average_revenue_per_user) * 100;
  
  // Breakeven users (to cover fixed costs)
  const breakevenUsers = netRevenuePerUser > 0
    ? Math.ceil(totalFixedMonthly / netRevenuePerUser)
    : Infinity;
  
  // Calculate revenue scenarios at different user levels
  const revenueScenarios = calculateRevenueScenarios(
    totalFixedMonthly,
    average_revenue_per_user,
    totalVariableCostPerUser
  );
  
  return {
    breakeven_users: breakevenUsers,
    net_revenue_per_user: netRevenuePerUser,
    gross_margin_per_user: grossMarginPerUser,
    gross_margin_percent: grossMarginPercent,
    users_for_margin_target: 0, // Will be set by caller
    target_margin_percent: 0,   // Will be set by caller
    revenue_scenarios: revenueScenarios,
  };
}

/**
 * Calculate breakeven with margin target
 */
export function calculateBreakevenWithMarginTarget(
  inputs: BreakevenInputs,
  targetMarginPercent: number
): BreakevenResult {
  const baseResult = calculateBreakeven(inputs);
  
  const totalFixedMonthly = calculateTotalFixedCosts(inputs.fixed_costs);
  
  // Users needed to achieve target net margin
  // Net margin = (Revenue - All Costs) / Revenue
  // Solving for users when target margin is set
  const targetRevenueMultiplier = 1 / (1 - targetMarginPercent / 100);
  const usersForMargin = baseResult.net_revenue_per_user > 0
    ? Math.ceil((totalFixedMonthly * targetRevenueMultiplier) / baseResult.net_revenue_per_user)
    : Infinity;
  
  return {
    ...baseResult,
    users_for_margin_target: usersForMargin,
    target_margin_percent: targetMarginPercent,
  };
}

/**
 * Calculate breakeven with debt payoff
 */
export function calculateBreakevenWithDebt(
  inputs: BreakevenInputs,
  totalDebt: number,
  payoffMonths: number
): BreakevenResult {
  const baseResult = calculateBreakeven(inputs);
  
  const totalFixedMonthly = calculateTotalFixedCosts(inputs.fixed_costs);
  const monthlyDebtPayment = totalDebt / payoffMonths;
  const totalMonthlyWithDebt = totalFixedMonthly + monthlyDebtPayment;
  
  const usersForDebtPayoff = baseResult.net_revenue_per_user > 0
    ? Math.ceil(totalMonthlyWithDebt / baseResult.net_revenue_per_user)
    : Infinity;
  
  return {
    ...baseResult,
    users_for_debt_payoff: usersForDebtPayoff,
    monthly_debt_payment: monthlyDebtPayment,
  };
}

// ============================================
// HELPER FUNCTIONS
// ============================================

/**
 * Calculate total fixed costs
 */
function calculateTotalFixedCosts(costs: FixedCosts): number {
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
 * Calculate revenue scenarios at different user levels
 */
function calculateRevenueScenarios(
  fixedCosts: number,
  revenuePerUser: number,
  variableCostPerUser: number
): BreakevenResult['revenue_scenarios'] {
  const userLevels = [100, 500, 1000, 2500, 5000, 10000, 25000, 50000, 100000];
  
  return userLevels.map(users => {
    const grossRevenue = users * revenuePerUser;
    const variableCosts = users * variableCostPerUser;
    const netRevenue = grossRevenue - variableCosts - fixedCosts;
    const netMargin = grossRevenue > 0 ? (netRevenue / grossRevenue) * 100 : 0;
    
    return {
      users,
      gross_revenue: grossRevenue,
      variable_costs: variableCosts,
      fixed_costs: fixedCosts,
      net_revenue: netRevenue,
      net_margin: netMargin,
      is_profitable: netRevenue > 0,
    };
  });
}

// ============================================
// WEIGHTED ARPU CALCULATIONS
// ============================================

export interface TierMix {
  tier_name: string;
  percentage: number;  // 0-100
  arpu: number;
  cogs: number;
}

/**
 * Calculate weighted ARPU from tier mix
 */
export function calculateWeightedARPU(tierMix: TierMix[]): number {
  return tierMix.reduce((sum, tier) => {
    return sum + (tier.percentage / 100) * tier.arpu;
  }, 0);
}

/**
 * Calculate weighted COGS from tier mix
 */
export function calculateWeightedCOGS(tierMix: TierMix[]): number {
  return tierMix.reduce((sum, tier) => {
    return sum + (tier.percentage / 100) * tier.cogs;
  }, 0);
}

/**
 * Calculate breakeven with tier mix
 */
export function calculateBreakevenWithTierMix(
  tierMix: TierMix[],
  fixedCosts: FixedCosts,
  paymentProcessingRate: number,
  commissionRate: number,
  referralRate: number,
  additionalVariableCostPerUser: number = 0
): BreakevenResult {
  const weightedARPU = calculateWeightedARPU(tierMix);
  const weightedCOGS = calculateWeightedCOGS(tierMix);
  
  return calculateBreakeven({
    fixed_costs: fixedCosts,
    variable_cost_per_user: weightedCOGS + additionalVariableCostPerUser,
    average_revenue_per_user: weightedARPU,
    payment_processing_rate: paymentProcessingRate,
    commission_rate: commissionRate,
    referral_rate: referralRate,
  });
}
