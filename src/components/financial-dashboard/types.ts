/**
 * Financial Dashboard Types
 * Client-side types for the Phase 4 dashboard
 */

export interface DashboardAssumptions {
  growth_rate_monthly: number;
  churn_rate_monthly: number;
  arpu: number;
  fixed_costs_monthly: number;
  variable_cost_per_user: number;
  starting_users: number;
  starting_cash: number;
  projection_months: number;
}

export interface ProjectionData {
  month: number;
  users: number;
  new_users: number;
  churned_users: number;
  revenue: number;
  mrr: number;
  fixed_costs: number;
  variable_costs: number;
  total_costs: number;
  gross_profit: number;
  gross_margin: number;
  net_profit: number;
  cumulative_profit: number;
  cash_position: number;
}

export interface MilestoneTarget {
  label: string;
  arrTarget: number;
  color: string;
  icon: string;
}

export const MILESTONES: MilestoneTarget[] = [
  { label: '$1M ARR', arrTarget: 1_000_000, color: 'hsl(var(--primary))', icon: '🎯' },
  { label: '$10M ARR', arrTarget: 10_000_000, color: 'hsl(var(--accent))', icon: '🚀' },
  { label: '$100M ARR', arrTarget: 100_000_000, color: 'hsl(142 76% 36%)', icon: '💎' },
  { label: '$500M ARR', arrTarget: 500_000_000, color: 'hsl(280 100% 50%)', icon: '👑' },
];

export interface InsightItem {
  type: 'strength' | 'risk' | 'opportunity';
  title: string;
  description: string;
  metric?: string;
  impact?: 'high' | 'medium' | 'low';
}

export interface MilestoneAnalysis {
  target: MilestoneTarget;
  monthsToReach: number | null;
  requiredGrowth: number;
  requiredUsers: number;
  isAchievable: boolean;
  marginAtTarget: number;
}
