/**
 * ============================================
 * FINANCIAL ENGINE — Monte Carlo Simulator
 * ============================================
 * 
 * Pure TypeScript Monte Carlo simulation.
 * No React, no Supabase, no external dependencies.
 * 
 * Runs probabilistic simulations to model:
 * - Profit distribution
 * - Risk metrics (VaR, probability of profitability)
 * - Confidence intervals
 */

import type { MonteCarloParams, MonteCarloResult, FixedCosts } from '../types';

// ============================================
// UTILITY FUNCTIONS
// ============================================

/**
 * Generate random number in range
 */
export function randomInRange(min: number, max: number): number {
  return Math.random() * (max - min) + min;
}

/**
 * Calculate percentile of sorted array
 */
export function percentile(sortedArray: number[], p: number): number {
  if (sortedArray.length === 0) return 0;
  
  const index = (p / 100) * (sortedArray.length - 1);
  const lower = Math.floor(index);
  const upper = Math.ceil(index);
  
  if (lower === upper) return sortedArray[lower];
  
  const weight = index - lower;
  return sortedArray[lower] * (1 - weight) + sortedArray[upper] * weight;
}

// ============================================
// SINGLE SIMULATION RUN
// ============================================

interface SimulationResult {
  month: number;
  users: number;
  revenue: number;
  costs: number;
  profit: number;
  cash: number;
  is_profitable: boolean;
}

/**
 * Run a single simulation with randomized parameters
 */
export function runSingleSimulation(
  params: MonteCarloParams,
  months: number = 36
): SimulationResult[] {
  const results: SimulationResult[] = [];
  
  // Randomize parameters for this run
  const growthRate = randomInRange(params.growth_rate_min, params.growth_rate_max) / 100;
  const churnRate = randomInRange(params.churn_rate_min, params.churn_rate_max) / 100;
  const conversionRate = randomInRange(params.conversion_rate_min, params.conversion_rate_max) / 100;
  const avgPrice = randomInRange(params.price_min, params.price_max);
  const variableCostPerUser = randomInRange(
    params.variable_cost_per_user_min,
    params.variable_cost_per_user_max
  );
  
  // Calculate fixed costs
  const fixedCosts = calculateTotalFixedCosts(params.fixed_costs);
  
  let users = params.initial_users;
  let cumulativeCash = params.starting_cash || 0;
  
  for (let m = 1; m <= months; m++) {
    // User dynamics
    const newUsers = Math.round(users * growthRate);
    const churnedUsers = Math.round(users * churnRate);
    users = Math.max(1, users + newUsers - churnedUsers);
    
    // Revenue
    const payingUsers = Math.round(users * conversionRate);
    const revenue = payingUsers * avgPrice;
    
    // Costs
    const variableCosts = users * variableCostPerUser;
    const totalCosts = fixedCosts + variableCosts;
    
    // Profit and cash
    const profit = revenue - totalCosts;
    cumulativeCash += profit;
    
    results.push({
      month: m,
      users,
      revenue,
      costs: totalCosts,
      profit,
      cash: cumulativeCash,
      is_profitable: profit >= 0,
    });
  }
  
  return results;
}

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

// ============================================
// MONTE CARLO ENGINE
// ============================================

/**
 * Run full Monte Carlo simulation
 */
export function runMonteCarloSimulation(params: MonteCarloParams): MonteCarloResult {
  const { num_simulations, projection_months } = params;
  const months = projection_months || 36;
  
  // Run all simulations
  const allSimulations: SimulationResult[][] = [];
  for (let i = 0; i < num_simulations; i++) {
    allSimulations.push(runSingleSimulation(params, months));
  }
  
  // Calculate percentiles for each month
  const percentiles: MonteCarloResult['percentiles'] = [];
  
  for (let m = 0; m < months; m++) {
    const monthProfits = allSimulations.map(s => s[m].profit).sort((a, b) => a - b);
    const monthUsers = allSimulations.map(s => s[m].users).sort((a, b) => a - b);
    const monthCash = allSimulations.map(s => s[m].cash).sort((a, b) => a - b);
    
    percentiles.push({
      month: m + 1,
      p5: {
        profit: percentile(monthProfits, 5),
        users: percentile(monthUsers, 5),
        cash: percentile(monthCash, 5),
      },
      p25: {
        profit: percentile(monthProfits, 25),
        users: percentile(monthUsers, 25),
        cash: percentile(monthCash, 25),
      },
      p50: {
        profit: percentile(monthProfits, 50),
        users: percentile(monthUsers, 50),
        cash: percentile(monthCash, 50),
      },
      p75: {
        profit: percentile(monthProfits, 75),
        users: percentile(monthUsers, 75),
        cash: percentile(monthCash, 75),
      },
      p95: {
        profit: percentile(monthProfits, 95),
        users: percentile(monthUsers, 95),
        cash: percentile(monthCash, 95),
      },
    });
  }
  
  // Calculate breakeven probability by month
  const breakevenProbability: number[] = [];
  for (let m = 0; m < months; m++) {
    const profitableCount = allSimulations.filter(s => s[m].is_profitable).length;
    breakevenProbability.push((profitableCount / num_simulations) * 100);
  }
  
  // Calculate risk metrics
  const finalProfits = allSimulations.map(s => s[months - 1].profit).sort((a, b) => a - b);
  const m12Index = Math.min(11, months - 1);
  const m24Index = Math.min(23, months - 1);
  const m36Index = months - 1;
  
  const riskMetrics = {
    prob_profitable_m12: (allSimulations.filter(s => s[m12Index].is_profitable).length / num_simulations) * 100,
    prob_profitable_m24: (allSimulations.filter(s => s[m24Index].is_profitable).length / num_simulations) * 100,
    prob_profitable_m36: (allSimulations.filter(s => s[m36Index].is_profitable).length / num_simulations) * 100,
    expected_profit: finalProfits.reduce((a, b) => a + b, 0) / num_simulations,
    worst_case_5: percentile(finalProfits, 5),
    best_case_95: percentile(finalProfits, 95),
    value_at_risk: Math.abs(percentile(finalProfits, 5)), // VaR at 5%
  };
  
  return {
    percentiles,
    risk_metrics: riskMetrics,
    breakeven_probability: breakevenProbability,
  };
}

// ============================================
// QUICK ANALYSIS FUNCTIONS
// ============================================

/**
 * Quick risk assessment without full simulation
 */
export function quickRiskAssessment(params: MonteCarloParams): {
  expected_monthly_profit: number;
  worst_case_profit: number;
  best_case_profit: number;
  breakeven_probability: number;
} {
  // Run smaller simulation for quick assessment
  const quickParams = { ...params, num_simulations: 100 };
  const result = runMonteCarloSimulation(quickParams);
  
  const month12 = result.percentiles[11] || result.percentiles[result.percentiles.length - 1];
  
  return {
    expected_monthly_profit: month12.p50.profit,
    worst_case_profit: month12.p5.profit,
    best_case_profit: month12.p95.profit,
    breakeven_probability: result.breakeven_probability[11] || 0,
  };
}

/**
 * Get confidence interval for a specific month
 */
export function getConfidenceInterval(
  result: MonteCarloResult,
  month: number,
  metric: 'profit' | 'users' | 'cash'
): { lower: number; median: number; upper: number } {
  const monthData = result.percentiles[month - 1];
  
  return {
    lower: monthData.p5[metric],
    median: monthData.p50[metric],
    upper: monthData.p95[metric],
  };
}
