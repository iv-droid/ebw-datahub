/**
 * ============================================
 * THE VANDERVELDT LENS™
 * ============================================
 * 
 * Translation + Elevation Layer
 * Founder/Operator → Investor/Institution/Board
 * 
 * This is NOT generic copywriting. It's an interpretive module that:
 * - Translates operational metrics into institutional language
 * - Elevates raw business data into investment-grade narratives
 * - Bridges the gap between founder reality and investor expectations
 * 
 * Invoked by:
 * - Executive Reporter capability
 * - Investor Narrative formatter
 * - Data room preparation flows
 * 
 * The Vanderveldt Lens™ is a trademark of the platform.
 */

import type {
  Scenario,
  ScenarioSummary,
  BusinessConfig,
  MonthlyProjection,
  KPIDefinition,
} from '../types';

// ============================================
// NARRATIVE TEMPLATES
// ============================================

type NarrativeAudience = 'investor' | 'board' | 'institution' | 'enterprise';

interface NarrativeContext {
  business: BusinessConfig;
  scenarios?: { conservative: Scenario; base: Scenario; aggressive: Scenario };
  kpis?: Record<string, number>;
  highlights?: string[];
  risks?: string[];
}

// ============================================
// CORE TRANSLATION FUNCTIONS
// ============================================

/**
 * Translate raw metrics into investor-ready headline
 */
export function translateHeadline(
  summary: ScenarioSummary,
  businessConfig: BusinessConfig
): string {
  const { ending_arr, breakeven_month, average_gross_margin } = summary;
  const { industry, stage } = businessConfig;
  
  // Build compelling headline based on key metrics
  if (breakeven_month && breakeven_month <= 12) {
    return `Path to profitability in ${breakeven_month} months with ${formatCurrency(ending_arr)} ARR trajectory`;
  } else if (average_gross_margin > 70) {
    return `High-margin ${getIndustryLabel(industry)} model targeting ${formatCurrency(ending_arr)} ARR`;
  } else if (stage === 'early_revenue') {
    return `Early-stage ${getIndustryLabel(industry)} with clear unit economics and growth trajectory`;
  } else {
    return `${getIndustryLabel(industry)} opportunity projecting ${formatCurrency(ending_arr)} ARR`;
  }
}

/**
 * Translate scenario comparison into investment thesis
 */
export function translateInvestmentThesis(
  scenarios: { conservative: Scenario; base: Scenario; aggressive: Scenario },
  businessConfig: BusinessConfig
): string {
  const base = scenarios.base.summary;
  const conservative = scenarios.conservative.summary;
  const aggressive = scenarios.aggressive.summary;
  
  const parts: string[] = [];
  
  // Opening statement
  parts.push(
    `${businessConfig.business_name} presents a compelling ${getIndustryLabel(businessConfig.industry)} opportunity ` +
    `with defensible unit economics and clear path to scale.`
  );
  
  // Risk-adjusted returns
  parts.push(
    `Base case projections indicate ${formatCurrency(base.ending_arr)} ARR with ` +
    `${formatPercent(base.average_gross_margin)} gross margins. ` +
    `Even conservative assumptions yield ${formatCurrency(conservative.ending_arr)} ARR, ` +
    `while optimized execution could achieve ${formatCurrency(aggressive.ending_arr)} ARR.`
  );
  
  // Capital efficiency
  if (base.breakeven_month) {
    parts.push(
      `Capital efficiency is strong, with projected breakeven in month ${base.breakeven_month} ` +
      `requiring ${formatCurrency(base.total_capital_needed || 0)} in total funding.`
    );
  }
  
  return parts.join('\n\n');
}

/**
 * Translate operational metrics into board-ready summary
 */
export function translateBoardSummary(
  projections: MonthlyProjection[],
  businessConfig: BusinessConfig,
  period: 'monthly' | 'quarterly'
): string {
  const latest = projections[projections.length - 1];
  const prior = period === 'monthly' 
    ? projections[projections.length - 2]
    : projections[projections.length - 4];
  
  if (!prior) {
    return translateInitialBoardSummary(latest, businessConfig);
  }
  
  const revenueGrowth = ((latest.gross_revenue - prior.gross_revenue) / prior.gross_revenue) * 100;
  const userGrowth = ((latest.users_end - prior.users_end) / prior.users_end) * 100;
  
  const parts: string[] = [];
  
  // Performance summary
  parts.push(
    `${period === 'monthly' ? 'Monthly' : 'Quarterly'} Performance Summary:`
  );
  
  parts.push(
    `• Revenue: ${formatCurrency(latest.gross_revenue)} (${revenueGrowth >= 0 ? '+' : ''}${formatPercent(revenueGrowth)} ${period === 'monthly' ? 'MoM' : 'QoQ'})`
  );
  
  parts.push(
    `• Users: ${formatNumber(latest.users_end)} (${userGrowth >= 0 ? '+' : ''}${formatPercent(userGrowth)} ${period === 'monthly' ? 'MoM' : 'QoQ'})`
  );
  
  parts.push(
    `• Gross Margin: ${formatPercent(latest.gross_margin_percent)}`
  );
  
  // Cash position
  if (latest.cumulative_cash < 0) {
    parts.push(
      `• Cash Position: (${formatCurrency(Math.abs(latest.cumulative_cash))}) — requires funding`
    );
  } else if (latest.runway_months) {
    parts.push(
      `• Runway: ${latest.runway_months} months at current burn`
    );
  } else {
    parts.push(
      `• Cash Position: ${formatCurrency(latest.cumulative_cash)}`
    );
  }
  
  return parts.join('\n');
}

/**
 * Initial board summary (no prior period)
 */
function translateInitialBoardSummary(
  latest: MonthlyProjection,
  businessConfig: BusinessConfig
): string {
  return `Initial Financial Position for ${businessConfig.business_name}:\n` +
    `• Projected Revenue: ${formatCurrency(latest.gross_revenue)}\n` +
    `• Users: ${formatNumber(latest.users_end)}\n` +
    `• Gross Margin: ${formatPercent(latest.gross_margin_percent)}\n` +
    `• Operating Margin: ${formatPercent(latest.operating_margin_percent)}`;
}

// ============================================
// RISK TRANSLATION
// ============================================

/**
 * Translate risks into investor-appropriate language
 */
export function translateRisks(
  risks: string[],
  mitigations?: string[]
): string {
  if (risks.length === 0) return '';
  
  const parts: string[] = ['Key Risk Factors:'];
  
  risks.forEach((risk, index) => {
    const mitigation = mitigations?.[index];
    if (mitigation) {
      parts.push(`• ${risk} — Mitigation: ${mitigation}`);
    } else {
      parts.push(`• ${risk}`);
    }
  });
  
  return parts.join('\n');
}

// ============================================
// KPI TRANSLATION
// ============================================

/**
 * Translate KPIs into narrative form
 */
export function translateKPIs(
  kpis: Record<string, number>,
  definitions: KPIDefinition[],
  audience: NarrativeAudience = 'investor'
): string {
  const parts: string[] = [];
  
  // Group by importance
  const primaryKPIs = definitions.filter(d => d.is_primary);
  const secondaryKPIs = definitions.filter(d => !d.is_primary);
  
  // Primary metrics
  if (primaryKPIs.length > 0) {
    parts.push('Core Performance Metrics:');
    primaryKPIs.forEach(kpi => {
      const value = kpis[kpi.key];
      if (value !== undefined) {
        parts.push(`• ${kpi.name}: ${formatKPIValue(value, kpi.unit)}`);
      }
    });
  }
  
  // Secondary metrics (abbreviated for investors)
  if (audience !== 'investor' && secondaryKPIs.length > 0) {
    parts.push('\nSupporting Metrics:');
    secondaryKPIs.forEach(kpi => {
      const value = kpis[kpi.key];
      if (value !== undefined) {
        parts.push(`• ${kpi.name}: ${formatKPIValue(value, kpi.unit)}`);
      }
    });
  }
  
  return parts.join('\n');
}

// ============================================
// FULL NARRATIVE GENERATION
// ============================================

/**
 * Generate complete investor narrative
 */
export function generateInvestorNarrative(context: NarrativeContext): string {
  const { business, scenarios, kpis, highlights, risks } = context;
  
  const sections: string[] = [];
  
  // Executive Summary
  if (scenarios) {
    sections.push('## Executive Summary\n');
    sections.push(translateInvestmentThesis(scenarios, business));
  }
  
  // Highlights
  if (highlights && highlights.length > 0) {
    sections.push('\n## Key Highlights\n');
    highlights.forEach(h => sections.push(`• ${h}`));
  }
  
  // Financial Projections
  if (scenarios) {
    sections.push('\n## Financial Projections\n');
    sections.push(translateHeadline(scenarios.base.summary, business));
  }
  
  // Risks
  if (risks && risks.length > 0) {
    sections.push('\n## Risk Factors\n');
    sections.push(translateRisks(risks));
  }
  
  return sections.join('\n');
}

// ============================================
// HELPER FUNCTIONS
// ============================================

function getIndustryLabel(industry: string): string {
  const labels: Record<string, string> = {
    saas: 'SaaS',
    real_estate: 'real estate',
    membership: 'membership platform',
    services: 'professional services',
    logistics: 'logistics',
    manufacturing: 'manufacturing',
  };
  return labels[industry] || industry;
}

function formatCurrency(value: number): string {
  if (value >= 1_000_000) {
    return `$${(value / 1_000_000).toFixed(1)}M`;
  } else if (value >= 1_000) {
    return `$${(value / 1_000).toFixed(0)}K`;
  }
  return `$${value.toFixed(0)}`;
}

function formatPercent(value: number): string {
  return `${value.toFixed(1)}%`;
}

function formatNumber(value: number): string {
  if (value >= 1_000_000) {
    return `${(value / 1_000_000).toFixed(1)}M`;
  } else if (value >= 1_000) {
    return `${(value / 1_000).toFixed(1)}K`;
  }
  return value.toFixed(0);
}

function formatKPIValue(value: number, unit: string): string {
  switch (unit) {
    case 'currency':
      return formatCurrency(value);
    case 'percent':
      return formatPercent(value);
    case 'months':
      return `${value.toFixed(1)} months`;
    case 'ratio':
      return `${value.toFixed(2)}x`;
    default:
      return formatNumber(value);
  }
}
