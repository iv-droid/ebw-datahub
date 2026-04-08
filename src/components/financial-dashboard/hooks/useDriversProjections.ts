/**
 * useDriversProjections Hook
 * Advanced financial projection calculations using cost drivers and revenue streams
 */

import { useMemo } from 'react';
import type { DashboardAssumptions, ProjectionData } from '../types';
import type {
  CostDrivers,
  RevenueStreams,
  BanxxRules,
  ViralityModel,
} from '@/financial-engine/types/drivers';
import {
  calculateVariableCostsFromDrivers,
  calculateRevenueFromStreams,
  calculateViralUsers,
  DEFAULT_COST_DRIVERS,
  DEFAULT_REVENUE_STREAMS,
  DEFAULT_BANXX_RULES,
  DEFAULT_VIRALITY_MODEL,
} from '@/financial-engine/types/drivers';

export interface DriversConfig {
  cost_drivers: CostDrivers;
  revenue_streams: RevenueStreams;
  banxx_rules: BanxxRules;
  virality_model: ViralityModel;
}

export function calculateDriversProjections(
  assumptions: DashboardAssumptions,
  drivers: DriversConfig
): ProjectionData[] {
  const projections: ProjectionData[] = [];
  let users = assumptions.starting_users;
  let cumulative_profit = 0;
  let cash_position = assumptions.starting_cash;

  for (let month = 1; month <= assumptions.projection_months; month++) {
    // Base growth
    const organic_new_users = Math.round(users * (assumptions.growth_rate_monthly / 100));
    
    // Viral growth
    const viral_new_users = calculateViralUsers(drivers.virality_model, users, month - 1);
    
    const new_users = organic_new_users + viral_new_users;
    const churned_users = Math.round(users * (assumptions.churn_rate_monthly / 100));
    users = Math.max(0, users + new_users - churned_users);

    // Revenue from streams
    const { total: streamRevenue } = calculateRevenueFromStreams(drivers.revenue_streams, users);
    const revenue = streamRevenue > 0 ? streamRevenue : users * assumptions.arpu;
    const mrr = revenue;
    
    // Fixed costs
    const fixed_costs = assumptions.fixed_costs_monthly;
    
    // Variable costs from drivers
    const variable_costs = calculateVariableCostsFromDrivers({
      month,
      users,
      revenue,
      cost_drivers: drivers.cost_drivers,
      banxx_rules: drivers.banxx_rules,
      virality_model: drivers.virality_model,
      new_users_base: new_users,
    });
    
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

export function useDriversProjections(
  assumptions: DashboardAssumptions,
  driversConfig?: Partial<DriversConfig>
) {
  const drivers: DriversConfig = useMemo(() => ({
    cost_drivers: driversConfig?.cost_drivers || DEFAULT_COST_DRIVERS,
    revenue_streams: driversConfig?.revenue_streams || DEFAULT_REVENUE_STREAMS,
    banxx_rules: driversConfig?.banxx_rules || DEFAULT_BANXX_RULES,
    virality_model: driversConfig?.virality_model || DEFAULT_VIRALITY_MODEL,
  }), [driversConfig]);

  const projections = useMemo(
    () => calculateDriversProjections(assumptions, drivers),
    [assumptions, drivers]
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

  return { projections, summary, drivers };
}
