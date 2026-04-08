/**
 * CFO Scenario & Pro Forma Engine
 * 
 * Generates financial scenarios based on user inputs.
 * This is the core calculation logic that can be hardened by engineers.
 */

import { 
  CFOAgentInput, 
  CFOAgentOutput, 
  Scenario, 
  ScenarioRow, 
  ScenarioType,
  Assumption,
  CFOInsight,
  FundingLogic,
  NextAction,
  EditableAssumptions,
  ScaleAssessment,
  ScaleFit,
  GapItem,
  FinancialInterpretation,
  MetricLabels
} from './types';

// Growth rate multipliers for each scenario
const SCENARIO_CONFIG: Record<ScenarioType, { label: string; growthMultiplier: number }> = {
  conservative: { label: 'Conservative Case', growthMultiplier: 0.5 },
  base: { label: 'Base Case', growthMultiplier: 1.0 },
  growth: { label: 'Growth Case', growthMultiplier: 1.5 },
};

// Default assumptions when user doesn't provide
export const DEFAULT_ASSUMPTIONS: EditableAssumptions = {
  monthly_growth_rate: 5, // 5% monthly growth as base
  expense_growth_rate: 2, // 2% monthly expense growth
  target_reserve_months: 12, // Target 12 months of reserves
};

export function generateCFOOutput(
  input: CFOAgentInput, 
  customAssumptions?: Partial<EditableAssumptions>
): CFOAgentOutput {
  const timeHorizon = input.time_horizon || 6;
  const cashOnHand = input.cash_on_hand || 0;
  
  // Merge custom assumptions with defaults
  const assumptions: EditableAssumptions = {
    ...DEFAULT_ASSUMPTIONS,
    ...customAssumptions,
    monthly_growth_rate: input.monthly_growth_rate || customAssumptions?.monthly_growth_rate || DEFAULT_ASSUMPTIONS.monthly_growth_rate,
    expense_growth_rate: input.expense_growth_rate || customAssumptions?.expense_growth_rate || DEFAULT_ASSUMPTIONS.expense_growth_rate,
    target_reserve_months: input.target_reserve_months || customAssumptions?.target_reserve_months || DEFAULT_ASSUMPTIONS.target_reserve_months,
  };

  // Generate scenarios
  const scenarios = generateScenarios(input, timeHorizon, cashOnHand, assumptions);
  
  // Calculate funding logic (improved version)
  const fundingLogic = calculateFundingLogic(scenarios, input, assumptions);
  
  // Generate assumptions list
  const assumptionsList = generateAssumptions(input, assumptions);
  
  // Generate insights
  const insights = generateInsights(scenarios, input, fundingLogic);
  
  // Generate executive summary
  const executiveSummary = generateExecutiveSummary(scenarios, fundingLogic, input);
  
  // Generate next actions
  const nextActions = generateNextActions(fundingLogic, input);

  // Calculate confidence mix
  const confidenceMix = calculateConfidenceMix(input);

  // V1.1: Scale Assessment (Key differentiator)
  const scaleAssessment = generateScaleAssessment(input, scenarios, fundingLogic);

  // V1.1: Financial Interpretation (Translator Mode)
  const financialInterpretation = generateFinancialInterpretation(input, scenarios);

  return {
    meta: {
      artifact_type: 'financial_model',
      artifact_title: `CFO Scenario & Pro Forma — ${input.business_name}`,
      time_horizon: `${timeHorizon}`,
      scenarios_included: ['conservative', 'base', 'growth'],
      created_at: new Date().toISOString(),
      created_by_agent: 'cfo_scenario',
      confidence_mix: confidenceMix,
    },
    executive_summary: executiveSummary,
    scenarios,
    assumptions: assumptionsList,
    funding_logic: fundingLogic,
    cfo_insights: insights,
    next_actions: nextActions,
    scale_assessment: scaleAssessment,
    financial_interpretation: financialInterpretation,
  };
}

function generateScenarios(
  input: CFOAgentInput, 
  timeHorizon: number,
  cashOnHand: number,
  assumptions: EditableAssumptions
): Scenario[] {
  const scenarios: Scenario[] = [];

  for (const [type, config] of Object.entries(SCENARIO_CONFIG) as [ScenarioType, typeof SCENARIO_CONFIG[ScenarioType]][]) {
    const adjustedGrowthRate = assumptions.monthly_growth_rate * config.growthMultiplier;
    const rows: ScenarioRow[] = [];
    
    let currentRevenue = input.current_monthly_revenue;
    let currentExpenses = input.current_monthly_expenses;
    let cumulativeCash = cashOnHand;
    let lowestCash = cashOnHand;

    for (let month = 1; month <= timeHorizon; month++) {
      // Apply growth
      if (month > 1) {
        currentRevenue *= (1 + adjustedGrowthRate / 100);
        currentExpenses *= (1 + assumptions.expense_growth_rate / 100);
      }

      const netCashFlow = currentRevenue - currentExpenses;
      cumulativeCash += netCashFlow;
      lowestCash = Math.min(lowestCash, cumulativeCash);

      rows.push({
        month,
        revenue: Math.round(currentRevenue),
        expenses: Math.round(currentExpenses),
        net_cash_flow: Math.round(netCashFlow),
        ending_cash: Math.round(cumulativeCash),
      });
    }

    // Calculate runway based on actual lowest cash point
    const avgMonthlyBurn = rows.reduce((sum, r) => sum + r.net_cash_flow, 0) / rows.length;
    let runwayMonths: number;
    
    if (avgMonthlyBurn >= 0) {
      runwayMonths = 99; // Profitable or break-even
    } else {
      // Calculate runway from starting cash
      runwayMonths = Math.max(0, Math.floor(cashOnHand / Math.abs(avgMonthlyBurn)));
    }

    scenarios.push({
      type,
      label: config.label,
      growth_rate: Math.round(adjustedGrowthRate * 10) / 10,
      rows,
      runway_months: Math.min(runwayMonths, 24),
    });
  }

  return scenarios;
}

function calculateFundingLogic(
  scenarios: Scenario[], 
  input: CFOAgentInput,
  assumptions: EditableAssumptions
): FundingLogic {
  const conservativeScenario = scenarios.find(s => s.type === 'conservative');
  
  if (!conservativeScenario) {
    return { funding_needed: false };
  }

  // Find the lowest cash point across all months
  const lowestCashPoint = Math.min(...conservativeScenario.rows.map(r => r.ending_cash));
  const finalCash = conservativeScenario.rows[conservativeScenario.rows.length - 1].ending_cash;
  
  // Calculate average monthly burn (negative cash flow means burning)
  const avgMonthlyBurn = Math.abs(
    conservativeScenario.rows.reduce((sum, r) => sum + r.net_cash_flow, 0) / 
    conservativeScenario.rows.length
  );

  // Target reserve = target months of burn
  const targetReserve = avgMonthlyBurn * assumptions.target_reserve_months;

  // Funding needed if:
  // 1. Runway is less than 6 months in conservative case, OR
  // 2. Lowest cash point goes negative, OR
  // 3. Ending cash is below target reserve
  const needsFunding = 
    conservativeScenario.runway_months < 6 || 
    lowestCashPoint < 0 || 
    finalCash < targetReserve * 0.5; // Less than half the target reserve

  if (needsFunding) {
    // Calculate funding needed to maintain target reserve
    const fundingGap = targetReserve - lowestCashPoint;
    // Round up to nearest $50k
    const fundingNeeded = Math.ceil(Math.max(50000, fundingGap) / 50000) * 50000;

    // Determine urgency
    let when: string;
    if (lowestCashPoint < 0) {
      when = 'Immediately - cash will go negative';
    } else if (conservativeScenario.runway_months < 3) {
      when = 'Within the next 30 days';
    } else if (conservativeScenario.runway_months < 6) {
      when = `Within ${conservativeScenario.runway_months} months`;
    } else {
      when = 'Within 6 months to maintain healthy reserves';
    }

    const explanation = `To keep a ${assumptions.target_reserve_months}-month cushion at your current burn rate of ${formatCurrency(avgMonthlyBurn)}/month, you'd want ~${formatCurrency(targetReserve)}. Your lowest projected cash point is ${formatCurrency(lowestCashPoint)}.`;

    return {
      funding_needed: true,
      amount: fundingNeeded,
      when,
      why: 'Based on conservative projections, additional capital would extend runway and reduce execution risk.',
      explanation,
      lowest_cash_point: lowestCashPoint,
      target_reserve: targetReserve,
      milestones: [
        'Reach cash-flow positive in base case',
        'Validate growth assumptions with 3 months of data',
        `Build ${assumptions.target_reserve_months}-month operating reserve`,
      ],
    };
  }

  return { 
    funding_needed: false,
    explanation: `Current projections show healthy cash reserves. Lowest projected cash point: ${formatCurrency(lowestCashPoint)}.`,
    lowest_cash_point: lowestCashPoint,
    target_reserve: targetReserve,
  };
}

function generateAssumptions(input: CFOAgentInput, assumptions: EditableAssumptions): Assumption[] {
  const assumptionsList: Assumption[] = [];

  // Revenue assumptions
  assumptionsList.push({
    category: 'revenue',
    description: 'Monthly revenue growth rate',
    value: `${assumptions.monthly_growth_rate}%`,
    source: input.monthly_growth_rate ? 'user_provided' : 'estimated',
  });

  assumptionsList.push({
    category: 'revenue',
    description: 'Starting monthly revenue',
    value: `$${input.current_monthly_revenue.toLocaleString()}`,
    source: 'user_provided',
  });

  // Add revenue model specific assumptions
  if (input.revenue_model === 'subscription' && input.monthly_churn_rate) {
    assumptionsList.push({
      category: 'revenue',
      description: 'Monthly churn rate',
      value: `${input.monthly_churn_rate}%`,
      source: 'user_provided',
    });
  }

  if ((input.revenue_model === 'one_time' || input.revenue_model === 'project_based') && input.avg_order_value) {
    assumptionsList.push({
      category: 'revenue',
      description: 'Average order value',
      value: `$${input.avg_order_value.toLocaleString()}`,
      source: 'user_provided',
    });
  }

  // Cost assumptions
  assumptionsList.push({
    category: 'cost',
    description: 'Starting monthly expenses',
    value: `$${input.current_monthly_expenses.toLocaleString()}`,
    source: 'user_provided',
  });

  assumptionsList.push({
    category: 'cost',
    description: 'Monthly expense growth',
    value: `${assumptions.expense_growth_rate}%`,
    source: input.expense_growth_rate ? 'user_provided' : 'estimated',
  });

  // Gross margin if provided
  if (input.margin_percent) {
    assumptionsList.push({
      category: 'cost',
      description: 'Gross margin',
      value: `${input.margin_percent}%`,
      source: 'user_provided',
    });
  }

  // Timing assumptions
  assumptionsList.push({
    category: 'timing',
    description: 'Projection horizon',
    value: `${input.time_horizon} months`,
    source: 'user_provided',
  });

  assumptionsList.push({
    category: 'timing',
    description: 'Target cash reserve',
    value: `${assumptions.target_reserve_months} months`,
    source: input.target_reserve_months ? 'user_provided' : 'estimated',
  });

  // Risk assumptions
  if (input.business_type) {
    assumptionsList.push({
      category: 'risk',
      description: 'Business model',
      value: input.business_type.replace('_', ' '),
      source: 'user_provided',
    });
  }

  return assumptionsList;
}

function generateInsights(
  scenarios: Scenario[], 
  input: CFOAgentInput, 
  fundingLogic: FundingLogic
): CFOInsight[] {
  const insights: CFOInsight[] = [];
  const baseScenario = scenarios.find(s => s.type === 'base');
  
  if (!baseScenario) return insights;

  // Runway risk
  if (baseScenario.runway_months < 6) {
    insights.push({
      type: 'risk',
      insight: `Your runway is ${baseScenario.runway_months} months in the base case. This leaves limited room for pivots or unexpected expenses.`,
      priority: 'high',
    });
  }

  // Break-even opportunity
  const breakEvenMonth = baseScenario.rows.findIndex(r => r.net_cash_flow > 0);
  if (breakEvenMonth > 0) {
    insights.push({
      type: 'opportunity',
      insight: `You could reach cash-flow positive by month ${breakEvenMonth + 1} if growth assumptions hold.`,
      priority: 'medium',
    });
  }

  // Biggest lever
  if (input.current_monthly_revenue < input.current_monthly_expenses) {
    insights.push({
      type: 'action',
      insight: 'Your biggest lever right now is increasing revenue. Even a 20% boost would significantly extend runway.',
      priority: 'high',
    });
  } else {
    insights.push({
      type: 'opportunity',
      insight: 'You\'re already profitable monthly. Focus on sustaining growth and building reserves.',
      priority: 'medium',
    });
  }

  // Investor question
  insights.push({
    type: 'investor_question',
    insight: 'Investors will ask: "What happens if growth is half of what you expect?" Your conservative case answers this.',
    priority: 'medium',
  });

  // Add funding-specific insight
  if (fundingLogic.funding_needed) {
    insights.push({
      type: 'action',
      insight: `Consider raising ${formatCurrency(fundingLogic.amount || 0)} to ensure ${DEFAULT_ASSUMPTIONS.target_reserve_months}+ months of runway and reduce execution pressure.`,
      priority: 'high',
    });
  }

  return insights;
}

function generateExecutiveSummary(
  scenarios: Scenario[], 
  fundingLogic: FundingLogic,
  input: CFOAgentInput
): string[] {
  const summary: string[] = [];
  const baseScenario = scenarios.find(s => s.type === 'base');
  const conservativeScenario = scenarios.find(s => s.type === 'conservative');

  if (!baseScenario || !conservativeScenario) return ['Unable to generate summary.'];

  // Viability
  const isViable = baseScenario.rows[baseScenario.rows.length - 1].ending_cash > 0;
  summary.push(
    isViable 
      ? `✓ Your business is viable in the base case, ending with ${formatCurrency(baseScenario.rows[baseScenario.rows.length - 1].ending_cash)} in cash.`
      : `⚠ Current trajectory shows a cash gap. Action is needed to achieve viability.`
  );

  // Runway
  summary.push(
    `Your runway is ${baseScenario.runway_months}+ months in the base case, ${conservativeScenario.runway_months} months if growth is slower.`
  );

  // Key move
  if (input.current_monthly_revenue < input.current_monthly_expenses) {
    summary.push('The most important move: increase monthly revenue or reduce expenses to reach break-even faster.');
  } else {
    summary.push('You\'re in a strong position with monthly profitability. Focus on sustainable growth.');
  }

  // Capital
  if (fundingLogic.funding_needed) {
    summary.push(`Raising ${formatCurrency(fundingLogic.amount || 0)} would extend runway to 12+ months and reduce risk.`);
  } else {
    summary.push('No immediate funding is required, but consider building a 6-month reserve.');
  }

  return summary;
}

function generateNextActions(fundingLogic: FundingLogic, input: CFOAgentInput): NextAction[] {
  const actions: NextAction[] = [];

  actions.push({
    label: 'Refine assumptions',
    action: 'MONEY_SCENARIO',
    description: 'Adjust growth rates and add more detail',
  });

  if (fundingLogic.funding_needed) {
    actions.push({
      label: 'Build investor pitch',
      action: 'PITCH_DECK',
      description: 'Create a compelling fundraising story',
    });
  }

  actions.push({
    label: 'View CEO dashboard',
    action: 'CEO_DASHBOARD',
    description: 'Track these metrics over time',
  });

  actions.push({
    label: 'Talk to IV',
    action: 'CLARITY_GUIDANCE',
    description: 'Get guidance on next steps',
  });

  return actions;
}

function calculateConfidenceMix(input: CFOAgentInput): { modeled: number; estimated: number; user_provided: number } {
  const requiredFields = ['business_name', 'business_type', 'revenue_model', 'current_monthly_revenue', 'current_monthly_expenses', 'time_horizon'];
  const optionalFields = ['unit_price', 'unit_cost', 'margin_percent', 'team_size', 'monthly_growth_rate', 'planned_raise_amount', 'cash_on_hand', 'expense_growth_rate', 'avg_order_value', 'monthly_churn_rate'];
  
  let userProvided = 0;
  let total = requiredFields.length + optionalFields.length;

  for (const field of requiredFields) {
    if ((input as any)[field] !== undefined) userProvided++;
  }
  for (const field of optionalFields) {
    if ((input as any)[field] !== undefined) userProvided++;
  }

  const userProvidedRatio = userProvided / total;
  const estimatedRatio = (total - userProvided) / total * 0.7;
  const modeledRatio = (total - userProvided) / total * 0.3;

  return {
    user_provided: Math.round(userProvidedRatio * 100) / 100,
    estimated: Math.round(estimatedRatio * 100) / 100,
    modeled: Math.round(modeledRatio * 100) / 100,
  };
}

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

/**
 * V1.1: Scale Translation (KEY DIFFERENTIATOR)
 * Answers: "Does this work at $10K/month? $1M/year? $15M total project cost?"
 */
function generateScaleAssessment(
  input: CFOAgentInput,
  scenarios: Scenario[],
  fundingLogic: FundingLogic
): ScaleAssessment {
  const annualRevenue = input.current_monthly_revenue * 12;
  const baseScenario = scenarios.find(s => s.type === 'base');
  const projectedAnnualRevenue = baseScenario 
    ? baseScenario.rows[baseScenario.rows.length - 1].revenue * 12 
    : annualRevenue;

  // Determine current scale fit
  let currentScaleFit: ScaleFit;
  if (annualRevenue < 100000) {
    currentScaleFit = 'small';
  } else if (annualRevenue < 1000000) {
    currentScaleFit = 'transition';
  } else {
    currentScaleFit = 'investor_scale';
  }

  // Scale translation message based on business type
  const scaleTranslation = generateScaleTranslationMessage(input, annualRevenue, projectedAnnualRevenue);

  // Primary risks based on scale
  const primaryRisks: string[] = [];
  if (currentScaleFit === 'small') {
    primaryRisks.push('Revenue may not justify institutional investor attention');
    primaryRisks.push('Unit economics may not scale linearly');
  }
  if (input.business_type === 'services' && annualRevenue > 500000) {
    primaryRisks.push('Services businesses often face scaling constraints without productization');
  }
  if (input.revenue_model === 'project_based') {
    primaryRisks.push('Project-based revenue creates cash flow variability');
  }
  if (!input.margin_percent || input.margin_percent < 30) {
    primaryRisks.push('Margins may be too thin for aggressive growth investment');
  }

  // Calculate investor readiness (0-100)
  let investorReadiness = 0;
  if (annualRevenue >= 100000) investorReadiness += 20;
  if (annualRevenue >= 500000) investorReadiness += 15;
  if (annualRevenue >= 1000000) investorReadiness += 15;
  if (input.margin_percent && input.margin_percent >= 50) investorReadiness += 15;
  if (input.monthly_growth_rate && input.monthly_growth_rate >= 10) investorReadiness += 15;
  if (fundingLogic.funding_needed === false) investorReadiness += 10;
  if (input.revenue_model === 'subscription' || input.revenue_model === 'membership') investorReadiness += 10;

  // Gap analysis - what's missing to be fundable
  const gapItems = generateGapAnalysis(input, investorReadiness);

  return {
    current_scale_fit: currentScaleFit,
    scale_translation: scaleTranslation,
    primary_risks: primaryRisks,
    investor_readiness: Math.min(100, investorReadiness),
    gap_items: gapItems,
  };
}

/**
 * Scale metric configuration - returns canonical MetricLabels
 * Used consistently across: UI badges, PDF exports, Excel, Pitch Deck
 * 
 * CANONICAL LABELS:
 * - SaaS: short="ARR", display="ARR", basis="run-rate"
 * - Membership/subscription: short="ARR", display="Annual Recurring Revenue", basis="run-rate"
 * - Real estate (stabilized): short="NOI", display="Annual NOI", basis="stabilized"
 * - Real estate (development): short="Project Value", display="Target Project Value", basis="projected"
 * - Retail/DTC: short="Sales", display="Annual Sales", basis="TTM"
 * - Services: short="Revenue", display="Annual Revenue", basis="run-rate"
 * - Manufacturing: short="Revenue", display="Annual Revenue", basis="TTM"
 */


function getScaleMetricLabels(
  businessType: CFOAgentInput['business_type'], 
  revenueModel?: CFOAgentInput['revenue_model'],
  isPreRevenue?: boolean
): MetricLabels {
  // Check revenue model first for recurring models
  if (revenueModel === 'subscription' || revenueModel === 'membership') {
    if (businessType === 'saas_subscription') {
      return { short: 'ARR', display: 'ARR', milestonePrefix: 'ARR', basis: 'run-rate' };
    }
    return { short: 'ARR', display: 'Annual Recurring Revenue', milestonePrefix: 'ARR', basis: 'run-rate' };
  }
  
  switch (businessType) {
    case 'saas_subscription':
      return { short: 'ARR', display: 'ARR', milestonePrefix: 'ARR', basis: 'run-rate' };
    case 'retail_dtc':
      return { short: 'Sales', display: 'Annual Sales', milestonePrefix: 'annual sales', basis: 'TTM' };
    case 'services':
      return { short: 'Revenue', display: 'Annual Revenue', milestonePrefix: 'annual revenue', basis: 'run-rate' };
    case 'real_estate':
      // Development vs stabilized asset distinction
      if (isPreRevenue) {
        return { short: 'Project Value', display: 'Target Project Value', milestonePrefix: 'project value', basis: 'projected' };
      }
      return { short: 'NOI', display: 'Annual NOI', milestonePrefix: 'NOI', basis: 'stabilized' };
    case 'manufacturing':
      return { short: 'Revenue', display: 'Annual Revenue', milestonePrefix: 'annual revenue', basis: 'TTM' };
    default:
      return { short: 'Revenue', display: 'Annual Revenue', milestonePrefix: 'annual revenue', basis: 'run-rate' };
  }
}

// Keep legacy function for backwards compatibility
function getScaleMetricLabel(businessType: CFOAgentInput['business_type'], revenueModel?: CFOAgentInput['revenue_model']): string {
  return getScaleMetricLabels(businessType, revenueModel).display;
}

/**
 * Generate board-ready metric summary line
 * Format: {display} • Current {basis}: {current} • Projected (12 mo): {projected} • Tier: {tier}
 */
function generateMetricSummaryLine(
  labels: MetricLabels,
  currentFormatted: string,
  projectedFormatted: string,
  tier: string,
  horizonMonths: number = 12
): string {
  const basisLabel = labels.basis === 'run-rate' ? 'run-rate' 
    : labels.basis === 'TTM' ? 'TTM' 
    : labels.basis === 'stabilized' ? 'stabilized'
    : 'projected';
  
  return `${labels.display} • Current ${basisLabel}: ${currentFormatted} • Projected (${horizonMonths} mo): ${projectedFormatted} • Tier: ${tier}`;
}

/**
 * Get next milestone message - varies by metric type for investor credibility
 * Uses softened language ("typically", "often") to avoid sounding like universal truth
 */
function getNextMilestone(revenue: number, labels: MetricLabels, businessType: CFOAgentInput['business_type']): string {
  const { milestonePrefix } = labels;
  
  // Real estate has different thresholds
  if (businessType === 'real_estate') {
    if (revenue >= 5000000) return 'Focus typically shifts to portfolio expansion and institutional LP relationships';
    if (revenue >= 1000000) return `Next bar: $5M ${milestonePrefix} often attracts institutional capital`;
    if (revenue >= 500000) return `Next bar: $1M ${milestonePrefix} typically opens family office conversations`;
    if (revenue >= 100000) return `Next bar: $500K ${milestonePrefix} to demonstrate asset performance`;
    return 'First bar: stabilize first asset or secure development financing';
  }
  
  // SaaS/subscription milestones
  if (businessType === 'saas_subscription' || milestonePrefix === 'ARR') {
    if (revenue >= 5000000) return 'Focus typically shifts to expansion revenue and path to profitability';
    if (revenue >= 1000000) return `Next bar: $5M ${milestonePrefix} (typical Series A threshold)`;
    if (revenue >= 500000) return `Next bar: $1M ${milestonePrefix} (often institutional seed threshold)`;
    if (revenue >= 100000) return `Next bar: $500K ${milestonePrefix} to demonstrate repeatability`;
    return `First bar: $100K ${milestonePrefix} for product-market fit signals`;
  }
  
  // Default revenue milestones
  if (revenue >= 5000000) return 'Focus typically shifts to profitability and market expansion';
  if (revenue >= 1000000) return `Next bar: $5M ${milestonePrefix} often attracts growth capital`;
  if (revenue >= 500000) return `Next bar: $1M ${milestonePrefix} (typical institutional interest threshold)`;
  if (revenue >= 100000) return `Next bar: $500K ${milestonePrefix} to demonstrate repeatability`;
  return `First bar: $100K ${milestonePrefix} to prove concept`;
}

/**
 * Generate real estate development checklist for pre-revenue projects
 */
function generateRealEstateDevChecklist(input: CFOAgentInput): string {
  const needs: string[] = [];
  
  if (!input.project_value) needs.push('project value');
  if (!input.stabilized_noi_target) needs.push('stabilized NOI target');
  if (!input.cap_rate_assumption) needs.push('cap rate assumption');
  if (!input.dscr_target) needs.push('DSCR target');
  if (!input.stabilization_timeline_months) needs.push('stabilization timeline');
  if (!input.cash_on_hand) needs.push('sources & uses');
  
  if (needs.length === 0) {
    // All fields present - return summary
    const projectValue = formatCurrency(input.project_value || 0);
    const targetNOI = formatCurrency(input.stabilized_noi_target || 0);
    const capRate = input.cap_rate_assumption ? `${input.cap_rate_assumption}%` : 'TBD';
    const timeline = input.stabilization_timeline_months ? `${input.stabilization_timeline_months} months` : 'TBD';
    
    return `Project Value: ${projectValue} • Target NOI: ${targetNOI} • Cap Rate: ${capRate} • Stabilization: ${timeline}`;
  }
  
  return `Need: ${needs.join(', ')}`;
}

/**
 * Generate scale translation message based on business type
 * Uses thresholds/ranges - never computes negative gaps
 * Investor-clean: no "/year Annual Revenue" redundancy
 * Softened language for milestone thresholds
 */
function generateScaleTranslationMessage(
  input: CFOAgentInput,
  currentAnnualRevenue: number,
  projectedAnnualRevenue: number
): string {
  const currentFormatted = formatCurrency(currentAnnualRevenue);
  const projectedFormatted = formatCurrency(projectedAnnualRevenue);
  const isPreRevenue = currentAnnualRevenue === 0;
  const labels = getScaleMetricLabels(input.business_type, input.revenue_model, isPreRevenue);

  // Determine scale tier (no negative gap math)
  const getScaleTier = (revenue: number): string => {
    if (revenue >= 5000000) return 'Institutional Scale';
    if (revenue >= 1000000) return 'Investor Scale';
    if (revenue >= 500000) return 'Growth Stage';
    if (revenue >= 100000) return 'Early Traction';
    return 'Pre-Scale';
  };

  const tier = getScaleTier(currentAnnualRevenue);
  const nextMilestone = getNextMilestone(currentAnnualRevenue, labels, input.business_type);
  
  // Check if this is a membership/subscription revenue model
  const isRecurring = input.revenue_model === 'subscription' || input.revenue_model === 'membership';
  
  // Board-ready summary line with basis + horizon + tier
  const summaryLine = generateMetricSummaryLine(labels, currentFormatted, projectedFormatted, tier, input.time_horizon);

  // Business type specific translations - investor-clean phrasing
  switch (input.business_type) {
    case 'real_estate':
      // Pre-revenue / development phase with project-value hooks
      if (isPreRevenue) {
        const devChecklist = generateRealEstateDevChecklist(input);
        return `${summaryLine}\n\nIn development phase. ${devChecklist}\n\nCapital partners typically evaluate: project value, stabilized NOI targets, cap rate, DSCR, and sponsor track record. ${nextMilestone}.`;
      }
      if (currentAnnualRevenue >= 1000000) {
        return `${summaryLine}\n\nAt ${currentFormatted} ${labels.display}, you're at investor scale. Institutional LPs typically look for $1M+ NOI or $15M+ project values. ${nextMilestone}.`;
      }
      return `${summaryLine}\n\nAt ${currentFormatted} ${labels.display}, you're in ${tier}. Capital partners typically seek $1M+ NOI or $15M+ project values. ${nextMilestone}.`;
    
    case 'services':
      if (isRecurring) {
        const stage = currentAnnualRevenue < 100000 ? 'early stage' : currentAnnualRevenue < 500000 ? 'scaling' : 'growth-ready';
        return `${summaryLine}\n\nAt ${currentFormatted} ${labels.display}, you're ${stage}. ${nextMilestone}.`;
      }
      if (currentAnnualRevenue >= 500000) {
        return `${summaryLine}\n\nAt ${currentFormatted} ${labels.display}, you've reached growth stage. ${nextMilestone}. Investors often ask about productization potential.`;
      }
      return `${summaryLine}\n\nAt ${currentFormatted} ${labels.display} (${tier}). Services businesses typically need $500K+ with a path to productization. ${nextMilestone}.`;
    
    case 'saas_subscription':
      const stage = currentAnnualRevenue < 100000 ? 'pre-seed' : currentAnnualRevenue < 1000000 ? 'seed stage' : 'Series A ready';
      return `${summaryLine}\n\nAt ${currentFormatted} ${labels.display}, you're ${stage}. ${nextMilestone}.`;
    
    case 'retail_dtc':
      if (currentAnnualRevenue >= 1000000) {
        return `${summaryLine}\n\nAt ${currentFormatted} ${labels.display}, you're at scale for DTC. ${nextMilestone}. Focus typically shifts to unit economics (40%+ margins, 3:1+ LTV:CAC).`;
      }
      return `${summaryLine}\n\nAt ${currentFormatted} ${labels.display} (${tier}). DTC brands typically need $500K-$1M with strong margins (40%+) and repeat rates. ${nextMilestone}.`;
    
    case 'manufacturing':
      return `${summaryLine}\n\nAt ${currentFormatted} ${labels.display} (${tier}). Manufacturing investors typically seek $1M+ with clear capacity expansion plans. ${nextMilestone}.`;
    
    default:
      return `${summaryLine}\n\nAt ${currentFormatted} ${labels.display} (${tier}). ${nextMilestone}.`;
  }
}

/**
 * V1.1: Gap Analysis - What's missing to be fundable
 */
function generateGapAnalysis(input: CFOAgentInput, investorReadiness: number): GapItem[] {
  const gaps: GapItem[] = [];

  // Financial gaps
  if (!input.margin_percent) {
    gaps.push({
      category: 'financial',
      description: 'Gross margin not defined',
      priority: 'critical',
      action: 'Calculate and document your gross margin percentage',
    });
  }

  if (!input.cash_on_hand) {
    gaps.push({
      category: 'financial',
      description: 'Cash position unclear',
      priority: 'important',
      action: 'Document current cash on hand and burn rate',
    });
  }

  if (input.current_monthly_revenue === 0) {
    gaps.push({
      category: 'financial',
      description: 'No revenue traction',
      priority: 'critical',
      action: 'Focus on first paying customers before seeking investment',
    });
  }

  // Operational gaps
  if (!input.team_size) {
    gaps.push({
      category: 'operational',
      description: 'Team structure undefined',
      priority: 'important',
      action: 'Document key team members and roles',
    });
  }

  // Strategic gaps based on revenue model
  if (input.revenue_model === 'subscription' && !input.monthly_churn_rate) {
    gaps.push({
      category: 'strategic',
      description: 'Churn rate not tracked',
      priority: 'critical',
      action: 'Measure and document monthly customer churn',
    });
  }

  if (input.revenue_model === 'one_time' && !input.avg_order_value) {
    gaps.push({
      category: 'strategic',
      description: 'Average order value unknown',
      priority: 'important',
      action: 'Calculate average order value and customer acquisition cost',
    });
  }

  // Documentation gaps
  if (investorReadiness < 50) {
    gaps.push({
      category: 'documentation',
      description: 'Financial model incomplete',
      priority: 'important',
      action: 'Complete all scenario modeling with realistic assumptions',
    });
  }

  return gaps;
}

/**
 * V1.1: Financial Interpretation (Translator Mode)
 * Explains what the numbers mean in plain English
 */
function generateFinancialInterpretation(
  input: CFOAgentInput,
  scenarios: Scenario[]
): FinancialInterpretation {
  const baseScenario = scenarios.find(s => s.type === 'base');
  
  // Determine cash flow health
  let cashFlowHealth: 'healthy' | 'stressed' | 'critical';
  const netCashFlow = input.current_monthly_revenue - input.current_monthly_expenses;
  
  if (netCashFlow >= 0) {
    cashFlowHealth = 'healthy';
  } else if (netCashFlow > -input.current_monthly_expenses * 0.5) {
    cashFlowHealth = 'stressed';
  } else {
    cashFlowHealth = 'critical';
  }

  // Profitability gap
  let profitabilityGap: string | undefined;
  if (netCashFlow < 0) {
    profitabilityGap = `You need ${formatCurrency(Math.abs(netCashFlow))} more monthly revenue (or ${formatCurrency(Math.abs(netCashFlow))} less in expenses) to break even.`;
  }

  // Identify hidden risks
  const hiddenRisks: string[] = [];
  if (input.revenue_model === 'project_based') {
    hiddenRisks.push('Project-based revenue creates income gaps between engagements');
  }
  if (input.business_type === 'services' && !input.team_size) {
    hiddenRisks.push('Services without documented team may face capacity constraints');
  }
  if (input.existing_debt && input.existing_debt > input.current_monthly_revenue * 6) {
    hiddenRisks.push('Debt load may limit operational flexibility');
  }
  if (input.monthly_churn_rate && input.monthly_churn_rate > 5) {
    hiddenRisks.push('High churn rate (>5%) erodes growth gains');
  }

  // What's working
  const whatsWorking: string[] = [];
  if (netCashFlow > 0) {
    whatsWorking.push('You\'re cash-flow positive monthly');
  }
  if (input.margin_percent && input.margin_percent >= 50) {
    whatsWorking.push(`Strong ${input.margin_percent}% gross margin`);
  }
  if (input.revenue_model === 'subscription' || input.revenue_model === 'membership') {
    whatsWorking.push('Recurring revenue model provides predictability');
  }
  if (input.current_monthly_revenue > 0) {
    whatsWorking.push('You have paying customers (traction)');
  }

  // What's leaking
  const whatsLeaking: string[] = [];
  if (netCashFlow < 0) {
    whatsLeaking.push(`${formatCurrency(Math.abs(netCashFlow))}/month cash burn`);
  }
  if (input.margin_percent && input.margin_percent < 30) {
    whatsLeaking.push('Thin margins limit reinvestment capacity');
  }
  if (input.monthly_churn_rate && input.monthly_churn_rate > 3) {
    whatsLeaking.push(`${input.monthly_churn_rate}% monthly churn costs you customers`);
  }

  return {
    cash_flow_health: cashFlowHealth,
    profitability_gap: profitabilityGap,
    hidden_risks: hiddenRisks,
    whats_working: whatsWorking,
    whats_leaking: whatsLeaking,
  };
}
