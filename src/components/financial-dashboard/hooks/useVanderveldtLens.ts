/**
 * useVanderveldtLens Hook
 * Client-side interpretation of financial data using The Vanderveldt Lens™
 */

import { useMemo } from 'react';
import type { DashboardAssumptions, ProjectionData, InsightItem, MilestoneAnalysis } from '../types';

interface LensOutput {
  headline: string;
  insights: InsightItem[];
  investorThinking: string[];
  recommendations: string[];
}

function formatCurrency(value: number): string {
  if (value >= 1_000_000) return `$${(value / 1_000_000).toFixed(1)}M`;
  if (value >= 1_000) return `$${(value / 1_000).toFixed(0)}K`;
  return `$${value.toFixed(0)}`;
}

function formatPercent(value: number): string {
  return `${value.toFixed(1)}%`;
}

export function useVanderveldtLens(
  assumptions: DashboardAssumptions,
  projections: ProjectionData[],
  milestoneAnalysis: MilestoneAnalysis[],
  summary: {
    finalARR: number;
    finalUsers: number;
    finalMargin: number;
    breakevenMonth: number | null;
    peakBurn: number;
    runwayMonths: number | null;
    totalRevenue: number;
    totalProfit: number;
  }
): LensOutput {
  return useMemo(() => {
    const insights: InsightItem[] = [];
    const investorThinking: string[] = [];
    const recommendations: string[] = [];

    const final = projections[projections.length - 1];
    if (!final) {
      return {
        headline: 'Configure your assumptions to see projections',
        insights: [],
        investorThinking: [],
        recommendations: [],
      };
    }

    // === HEADLINE ===
    let headline: string;
    if (summary.breakevenMonth && summary.breakevenMonth <= 12) {
      headline = `Path to profitability in ${summary.breakevenMonth} months with ${formatCurrency(summary.finalARR)} ARR trajectory`;
    } else if (summary.finalMargin >= 70) {
      headline = `High-margin model (${formatPercent(summary.finalMargin)}) targeting ${formatCurrency(summary.finalARR)} ARR`;
    } else if (summary.totalProfit > 0) {
      headline = `Profitable trajectory with ${formatCurrency(summary.finalARR)} ARR and ${formatCurrency(summary.totalProfit)} cumulative profit`;
    } else {
      headline = `Investment phase: ${formatCurrency(summary.finalARR)} ARR trajectory requiring ${formatCurrency(summary.peakBurn)} capital`;
    }

    // === MARGIN ANALYSIS ===
    const marginTarget = 75; // 70-80% target
    const marginDelta = summary.finalMargin - marginTarget;

    if (summary.finalMargin >= 70 && summary.finalMargin <= 80) {
      insights.push({
        type: 'strength',
        title: 'Margins in target range',
        description: `Your ${formatPercent(summary.finalMargin)} gross margin is within the ideal 70-80% range for sustainable growth.`,
        metric: formatPercent(summary.finalMargin),
        impact: 'high',
      });
      investorThinking.push('Unit economics are sound — this is fundable.');
    } else if (summary.finalMargin > 80) {
      insights.push({
        type: 'opportunity',
        title: 'Margins above target',
        description: `At ${formatPercent(summary.finalMargin)}, you have room to invest in growth acceleration.`,
        metric: formatPercent(summary.finalMargin),
        impact: 'medium',
      });
      recommendations.push('Consider reinvesting excess margin into customer acquisition.');
      investorThinking.push('High margins indicate pricing power — watch for market validation.');
    } else if (summary.finalMargin < 70) {
      insights.push({
        type: 'risk',
        title: 'Margins below target',
        description: `At ${formatPercent(summary.finalMargin)}, margins are below the 70% threshold. Variable costs may be too high.`,
        metric: formatPercent(summary.finalMargin),
        impact: 'high',
      });
      recommendations.push(`Reduce variable cost per user from ${formatCurrency(assumptions.variable_cost_per_user)} or increase ARPU from ${formatCurrency(assumptions.arpu)}.`);
      investorThinking.push('Margin compression is a red flag — needs explanation or fix.');
    }

    // === GROWTH VS CHURN ===
    const netGrowth = assumptions.growth_rate_monthly - assumptions.churn_rate_monthly;
    if (netGrowth > 0) {
      insights.push({
        type: 'strength',
        title: 'Net positive growth',
        description: `Net growth of ${formatPercent(netGrowth)}/month means sustainable expansion.`,
        metric: `+${formatPercent(netGrowth)}/mo`,
        impact: netGrowth > 5 ? 'high' : 'medium',
      });
      investorThinking.push(netGrowth > 10 ? 'Exceptional growth trajectory.' : 'Healthy growth fundamentals.');
    } else {
      insights.push({
        type: 'risk',
        title: 'Churn exceeds growth',
        description: `Churn (${formatPercent(assumptions.churn_rate_monthly)}) exceeds growth (${formatPercent(assumptions.growth_rate_monthly)}). User base will shrink.`,
        metric: formatPercent(netGrowth),
        impact: 'high',
      });
      recommendations.push('Focus on retention before acquisition. Reduce churn by improving product value.');
      investorThinking.push('Leaky bucket — must fix before scaling.');
    }

    // === BREAKEVEN ANALYSIS ===
    if (summary.breakevenMonth) {
      if (summary.breakevenMonth <= 12) {
        insights.push({
          type: 'strength',
          title: 'Near-term profitability',
          description: `Projected breakeven in month ${summary.breakevenMonth} shows capital efficiency.`,
          metric: `Month ${summary.breakevenMonth}`,
          impact: 'high',
        });
        investorThinking.push('Low burn, quick path to self-sustainability — attractive for any round.');
      } else if (summary.breakevenMonth <= 24) {
        insights.push({
          type: 'opportunity',
          title: 'Medium-term breakeven',
          description: `Breakeven in month ${summary.breakevenMonth} is reasonable with current trajectory.`,
          metric: `Month ${summary.breakevenMonth}`,
          impact: 'medium',
        });
      } else {
        insights.push({
          type: 'risk',
          title: 'Extended investment phase',
          description: `Breakeven in month ${summary.breakevenMonth} requires sustained capital.`,
          metric: `Month ${summary.breakevenMonth}`,
          impact: 'medium',
        });
        recommendations.push('Explore paths to accelerate breakeven: higher ARPU or lower fixed costs.');
      }
    } else {
      insights.push({
        type: 'risk',
        title: 'No breakeven in projection',
        description: `Model does not reach profitability within ${assumptions.projection_months} months.`,
        impact: 'high',
      });
      recommendations.push('Adjust assumptions to find path to profitability or plan for extended funding.');
      investorThinking.push('Requires clear bridge to profitability or next funding round.');
    }

    // === MILESTONE ANALYSIS ===
    const achievableMilestones = milestoneAnalysis.filter(m => m.isAchievable);
    const nextMilestone = milestoneAnalysis.find(m => !m.isAchievable);

    if (achievableMilestones.length > 0) {
      const highest = achievableMilestones[achievableMilestones.length - 1];
      insights.push({
        type: 'strength',
        title: `${highest.target.label} achievable`,
        description: `Current trajectory reaches ${highest.target.label} in ${highest.monthsToReach} months.`,
        metric: highest.target.label,
        impact: 'high',
      });
      investorThinking.push(`Clear path to ${highest.target.label} — compelling growth story.`);
    }

    if (nextMilestone) {
      const gapAnalysis = nextMilestone.requiredGrowth - assumptions.growth_rate_monthly;
      if (gapAnalysis <= 5) {
        insights.push({
          type: 'opportunity',
          title: `${nextMilestone.target.label} within reach`,
          description: `Need ${formatPercent(gapAnalysis)} more monthly growth to hit ${nextMilestone.target.label}.`,
          metric: `+${formatPercent(gapAnalysis)}/mo needed`,
          impact: 'medium',
        });
        recommendations.push(`Increase growth rate by ${formatPercent(gapAnalysis)} to unlock ${nextMilestone.target.label}.`);
      }
    }

    // === RUNWAY CHECK ===
    if (summary.runwayMonths !== null) {
      if (summary.runwayMonths < 6) {
        insights.push({
          type: 'risk',
          title: 'Limited runway',
          description: `Only ${summary.runwayMonths} months of runway at current burn.`,
          metric: `${summary.runwayMonths} months`,
          impact: 'high',
        });
        recommendations.push('Urgent: Reduce burn or raise capital before runway depletes.');
        investorThinking.push('Funding urgency — may accept less favorable terms.');
      } else if (summary.runwayMonths < 12) {
        insights.push({
          type: 'opportunity',
          title: 'Moderate runway',
          description: `${summary.runwayMonths} months runway — start fundraising conversations.`,
          metric: `${summary.runwayMonths} months`,
          impact: 'medium',
        });
      }
    }

    return {
      headline,
      insights,
      investorThinking,
      recommendations,
    };
  }, [assumptions, projections, milestoneAnalysis, summary]);
}
