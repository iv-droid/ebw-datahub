/**
 * useProjections Hook
 * Pure client-side financial projection calculations
 */

import { useMemo } from 'react';
import type { DashboardAssumptions, ProjectionData, MilestoneAnalysis, MilestoneTarget } from '../types';
import { MILESTONES } from '../types';

export function calculateProjections(assumptions: DashboardAssumptions): ProjectionData[] {
  const projections: ProjectionData[] = [];
  let users = assumptions.starting_users;
  let cumulative_profit = 0;
  let cash_position = assumptions.starting_cash;

  for (let month = 1; month <= assumptions.projection_months; month++) {
    const new_users = Math.round(users * (assumptions.growth_rate_monthly / 100));
    const churned_users = Math.round(users * (assumptions.churn_rate_monthly / 100));
    users = Math.max(0, users + new_users - churned_users);

    const revenue = users * assumptions.arpu;
    const mrr = revenue;
    const fixed_costs = assumptions.fixed_costs_monthly;
    const variable_costs = users * assumptions.variable_cost_per_user;
    const total_costs = fixed_costs + variable_costs;
    const gross_profit = revenue - variable_costs;
    const gross_margin = revenue > 0 ? (gross_profit / revenue) * 100 : 0;
    const net_profit = revenue - total_costs;
    cumulative_profit += net_profit;
    cash_position += net_profit;

    projections.push({
      month,
      users,
      new_users,
      churned_users,
      revenue,
      mrr,
      fixed_costs,
      variable_costs,
      total_costs,
      gross_profit,
      gross_margin,
      net_profit,
      cumulative_profit,
      cash_position,
    });
  }

  return projections;
}

export function analyzeMilestone(
  target: MilestoneTarget,
  projections: ProjectionData[],
  assumptions: DashboardAssumptions
): MilestoneAnalysis {
  const arr = projections.map(p => p.mrr * 12);
  
  // Find when we reach the target
  const reachMonth = projections.findIndex(p => p.mrr * 12 >= target.arrTarget);
  const monthsToReach = reachMonth >= 0 ? reachMonth + 1 : null;
  
  // Calculate required growth to reach target in projection period
  const currentARR = assumptions.starting_users * assumptions.arpu * 12;
  const targetARR = target.arrTarget;
  const months = assumptions.projection_months;
  
  // Compound growth formula: FV = PV * (1 + r)^n
  // Solve for r: r = (FV/PV)^(1/n) - 1
  const requiredGrowth = currentARR > 0 
    ? (Math.pow(targetARR / currentARR, 1 / months) - 1) * 100
    : 999;
  
  // Calculate required users at current ARPU
  const requiredUsers = Math.ceil(targetARR / (assumptions.arpu * 12));
  
  // Check if achievable
  const finalARR = arr[arr.length - 1] || 0;
  const isAchievable = finalARR >= target.arrTarget;
  
  // Margin at target
  const targetRevenue = target.arrTarget / 12;
  const usersNeeded = targetRevenue / assumptions.arpu;
  const variableCosts = usersNeeded * assumptions.variable_cost_per_user;
  const marginAtTarget = ((targetRevenue - variableCosts) / targetRevenue) * 100;
  
  return {
    target,
    monthsToReach,
    requiredGrowth,
    requiredUsers,
    isAchievable,
    marginAtTarget,
  };
}

export function useProjections(assumptions: DashboardAssumptions) {
  const projections = useMemo(() => calculateProjections(assumptions), [
    assumptions.growth_rate_monthly,
    assumptions.churn_rate_monthly,
    assumptions.arpu,
    assumptions.fixed_costs_monthly,
    assumptions.variable_cost_per_user,
    assumptions.starting_users,
    assumptions.starting_cash,
    assumptions.projection_months,
  ]);

  const milestoneAnalysis = useMemo(() => 
    MILESTONES.map(m => analyzeMilestone(m, projections, assumptions)),
    [projections, assumptions]
  );

  const summary = useMemo(() => {
    const final = projections[projections.length - 1];
    const breakeven = projections.findIndex(p => p.cumulative_profit >= 0);
    const peakBurn = Math.min(...projections.map(p => p.cash_position));
    
    return {
      finalARR: final ? final.mrr * 12 : 0,
      finalUsers: final?.users || 0,
      finalMargin: final?.gross_margin || 0,
      breakevenMonth: breakeven >= 0 ? breakeven + 1 : null,
      peakBurn: Math.abs(peakBurn),
      runwayMonths: final?.cash_position > 0 && final?.net_profit < 0
        ? Math.floor(final.cash_position / Math.abs(final.net_profit))
        : null,
      totalRevenue: projections.reduce((sum, p) => sum + p.revenue, 0),
      totalProfit: final?.cumulative_profit || 0,
    };
  }, [projections]);

  return { projections, milestoneAnalysis, summary };
}
