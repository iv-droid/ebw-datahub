/**
 * CFO Adapter
 * 
 * Maps CFO Agent output to a normalized structure for the Pitch Deck Agent.
 * Handles the REAL CFO Scenario agent output shape (scenarios/rows/funding_logic/assumptions).
 * Prevents "undefined" in Financial slide bullets.
 */

import { CFOOutputReference } from './types';

/**
 * Raw CFO Agent output structure (from PLAN_FINANCES context)
 * This matches the actual cfoEngine.ts output shape
 */
export interface CFOAgentOutput {
  scenarios?: CFOScenario[];
  executive_summary?: {
    headline?: string;
    starting_revenue?: number;
    starting_expenses?: number;
    runway_months?: number;
    break_even_month?: number;
  };
  funding_logic?: {
    funding_needed?: boolean;
    amount?: number;
    funding_amount?: number; // Alternative field name
    when?: string;
    funding_timeline?: string; // Alternative field name
    explanation?: string;
    rationale?: string;
  };
  assumptions?: CFOAssumption[] | {
    monthly_growth_rate?: number;
    expense_growth_rate?: number;
    target_reserve_months?: number;
  };
  proforma_data?: ProformaMonth[];
  meta?: {
    model_name?: string;
    created_at?: string;
  };
}

interface CFOScenario {
  scenario_type?: string; // 'base' | 'conservative' | 'aggressive'
  name?: string;
  rows?: ProformaRow[];
  runway_months?: number;
  break_even_month?: number;
}

interface ProformaRow {
  month: number;
  revenue: number;
  expenses: number;
  net_cash_flow?: number;
  net?: number;
  ending_cash?: number;
  cash?: number;
}

interface ProformaMonth {
  month: number;
  revenue: number;
  expenses: number;
  net: number;
  cash: number;
}

interface CFOAssumption {
  key?: string;
  name?: string;
  value?: number;
  type?: string;
}

/**
 * Map CFO Agent output to the normalized structure for Pitch Deck
 * Returns undefined if CFO output is missing or malformed
 */
export function mapCFOToPitchDeck(cfoOutput: CFOAgentOutput | null | undefined): CFOOutputReference | undefined {
  if (!cfoOutput) return undefined;

  try {
    const { scenarios, executive_summary, funding_logic, assumptions, proforma_data } = cfoOutput;

    // Find base and conservative scenarios
    const baseScenario = findScenario(scenarios, 'base');
    const conservativeScenario = findScenario(scenarios, 'conservative');

    // Extract starting revenue from multiple possible sources
    const startingRevenue = 
      executive_summary?.starting_revenue ??
      getMonthValue(baseScenario?.rows, 0, 'revenue') ??
      getMonthValue(proforma_data, 0, 'revenue') ??
      0;

    // Extract starting expenses
    const startingExpenses = 
      executive_summary?.starting_expenses ??
      getMonthValue(baseScenario?.rows, 0, 'expenses') ??
      getMonthValue(proforma_data, 0, 'expenses') ??
      0;

    // Extract runway months (base scenario)
    const runwayMonths = 
      executive_summary?.runway_months ??
      baseScenario?.runway_months ??
      calculateRunwayFromRows(baseScenario?.rows) ??
      calculateRunwayFromRows(proforma_data) ??
      0;

    // Extract break-even month (first month where net > 0)
    const breakEvenMonth = 
      executive_summary?.break_even_month ??
      baseScenario?.break_even_month ??
      findBreakEvenMonth(baseScenario?.rows) ??
      findBreakEvenMonth(proforma_data);

    // Extract conservative runway
    const conservativeRunway = conservativeScenario?.runway_months;

    // Extract funding info from funding_logic
    const fundingNeeded = funding_logic?.funding_needed;
    const fundingAmount = funding_logic?.amount ?? funding_logic?.funding_amount;
    const fundingTimeline = funding_logic?.when ?? funding_logic?.funding_timeline;

    // Extract base case growth rate from assumptions
    const baseGrowthRate = extractGrowthRate(assumptions) ?? 5;

    return {
      starting_revenue: startingRevenue,
      starting_expenses: startingExpenses,
      runway_months: runwayMonths,
      break_even_month: breakEvenMonth,
      funding_amount: fundingAmount,
      funding_timeline: fundingTimeline,
      base_case_growth_rate: baseGrowthRate,
      conservative_case_runway: conservativeRunway,
    };
  } catch (error) {
    console.warn('[CFO Adapter] Failed to parse CFO output:', error);
    return undefined;
  }
}

/**
 * Find a scenario by type from the scenarios array
 */
function findScenario(scenarios: CFOScenario[] | undefined, type: string): CFOScenario | undefined {
  if (!scenarios || !Array.isArray(scenarios)) return undefined;
  return scenarios.find(s => 
    s.scenario_type?.toLowerCase() === type || 
    s.name?.toLowerCase().includes(type)
  );
}

/**
 * Get a value from a specific month in rows
 */
function getMonthValue(
  rows: (ProformaRow | ProformaMonth)[] | undefined, 
  monthIndex: number, 
  field: 'revenue' | 'expenses'
): number | undefined {
  if (!rows || !Array.isArray(rows) || rows.length <= monthIndex) return undefined;
  const row = rows[monthIndex];
  return row?.[field];
}

/**
 * Calculate runway from rows (month where cash goes negative)
 */
function calculateRunwayFromRows(rows: (ProformaRow | ProformaMonth)[] | undefined): number | undefined {
  if (!rows || !Array.isArray(rows) || rows.length === 0) return undefined;

  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    const cash = (row as ProformaRow).ending_cash ?? (row as ProformaMonth).cash;
    if (cash !== undefined && cash <= 0) {
      return i; // Month where cash goes negative (0-indexed = runway)
    }
  }

  // If cash never goes negative, runway is at least the length of projection
  return rows.length;
}

/**
 * Find break-even month (first month where net > 0)
 */
function findBreakEvenMonth(rows: (ProformaRow | ProformaMonth)[] | undefined): number | undefined {
  if (!rows || !Array.isArray(rows) || rows.length === 0) return undefined;

  for (const row of rows) {
    const net = (row as ProformaRow).net_cash_flow ?? (row as ProformaMonth).net;
    if (net !== undefined && net > 0) {
      return row.month;
    }
  }

  return undefined;
}

/**
 * Extract growth rate from assumptions (handles both array and object format)
 */
function extractGrowthRate(assumptions: CFOAgentOutput['assumptions']): number | undefined {
  if (!assumptions) return undefined;

  // Object format
  if (!Array.isArray(assumptions)) {
    return assumptions.monthly_growth_rate;
  }

  // Array format
  const growthAssumption = assumptions.find(a => 
    a.key === 'monthly_growth_rate' || 
    a.name?.toLowerCase().includes('growth') ||
    a.type === 'growth'
  );
  return growthAssumption?.value;
}

/**
 * Format CFO data for display in slides (prevents undefined)
 */
export function formatCFOForSlide(cfo: CFOOutputReference | undefined): {
  revenueDisplay: string;
  runwayDisplay: string;
  breakEvenDisplay: string;
  growthDisplay: string;
  conservativeDisplay: string | null;
} {
  if (!cfo) {
    return {
      revenueDisplay: 'Revenue projections pending',
      runwayDisplay: 'Runway: Complete CFO model',
      breakEvenDisplay: 'Break-even: TBD',
      growthDisplay: 'Growth assumptions: TBD',
      conservativeDisplay: null,
    };
  }

  const formatCurrency = (amount: number): string => {
    if (amount >= 1_000_000) {
      return `$${(amount / 1_000_000).toFixed(1)}M`;
    }
    if (amount >= 1_000) {
      return `$${(amount / 1_000).toFixed(0)}K`;
    }
    return `$${amount.toLocaleString()}`;
  };

  return {
    revenueDisplay: cfo.starting_revenue > 0 
      ? `Current: ${formatCurrency(cfo.starting_revenue)}/mo revenue`
      : 'Pre-revenue',
    runwayDisplay: cfo.runway_months > 0 
      ? `Runway: ${cfo.runway_months} months`
      : 'Runway: Pending model',
    breakEvenDisplay: cfo.break_even_month 
      ? `Break-even: Month ${cfo.break_even_month}`
      : 'Path to profitability in progress',
    growthDisplay: `Growth assumption: ${cfo.base_case_growth_rate}% monthly`,
    conservativeDisplay: cfo.conservative_case_runway 
      ? `Conservative runway: ${cfo.conservative_case_runway} months`
      : null,
  };
}
