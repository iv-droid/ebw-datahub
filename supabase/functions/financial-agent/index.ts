import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// =====================================================
// TYPES
// =====================================================

interface BuildScenarioRequest {
  capability: 'build_scenario';
  business_config_id: string;
  scenario_type: 'conservative' | 'base' | 'aggressive' | 'custom';
  custom_assumptions?: Record<string, number>;
  save_to_db?: boolean;
}

interface GenerateDashboardRequest {
  capability: 'generate_dashboard';
  business_config_id: string;
  scenario_id?: string;
  include_kpis?: string[];
}

interface GenerateReportRequest {
  capability: 'generate_report';
  business_config_id: string;
  scenario_id?: string;
  report_type: 'weekly_summary' | 'monthly_summary' | 'quarterly_review' | 'investor_update' | 'board_report' | 'scenario_analysis';
  save_to_db?: boolean;
}

interface EditAssumptionsRequest {
  capability: 'edit_assumptions';
  scenario_id: string;
  updated_assumptions: Record<string, number>;
  save_as_new?: boolean;
}

interface ListArtifactsRequest {
  capability: 'list_artifacts';
  business_config_id: string;
  artifact_type: 'scenarios' | 'reports' | 'kpis';
  limit?: number;
}

type AgentRequest = 
  | BuildScenarioRequest 
  | GenerateDashboardRequest 
  | GenerateReportRequest
  | EditAssumptionsRequest
  | ListArtifactsRequest;

// =====================================================
// FINANCIAL ENGINE (Inline - Pure TypeScript)
// =====================================================

interface Assumptions {
  growth_rate_monthly: number;
  churn_rate_monthly: number;
  starting_users: number;
  arpu: number;
  fixed_costs_monthly: number;
  variable_cost_per_user: number;
  projection_months: number;
}

interface MonthlyProjection {
  month: number;
  users: number;
  new_users: number;
  churned_users: number;
  revenue: number;
  fixed_costs: number;
  variable_costs: number;
  total_costs: number;
  gross_profit: number;
  gross_margin: number;
  net_profit: number;
  cumulative_profit: number;
  cash_position: number;
  mrr: number;
}

interface ScenarioSummary {
  final_month_revenue: number;
  total_revenue: number;
  final_users: number;
  peak_users: number;
  break_even_month: number | null;
  total_profit: number;
  average_margin: number;
  runway_months: number | null;
  starting_users: number;  // Added for narrative truth controls
}

interface Scenario {
  id: string;
  name: string;
  type: 'conservative' | 'base' | 'aggressive' | 'custom';
  assumptions: Assumptions;
  projections: MonthlyProjection[];
  summary: ScenarioSummary;
  created_at: string;
}

// Scenario multipliers
const SCENARIO_MULTIPLIERS = {
  conservative: { growth: 0.7, churn: 1.3, arpu: 0.9 },
  base: { growth: 1.0, churn: 1.0, arpu: 1.0 },
  aggressive: { growth: 1.4, churn: 0.7, arpu: 1.1 },
  custom: { growth: 1.0, churn: 1.0, arpu: 1.0 },
};

// =====================================================
// B) ASSUMPTION VALIDATION (Must fix)
// =====================================================

interface ValidationError {
  field: string;
  message: string;
}

function validateAssumptions(assumptions: Assumptions): ValidationError | null {
  // Helper: check if value is a finite number
  const isFiniteNumber = (val: unknown): val is number => 
    typeof val === 'number' && Number.isFinite(val);

  // growth_rate_monthly: 0 <= x <= 1.0
  if (!isFiniteNumber(assumptions.growth_rate_monthly) || 
      assumptions.growth_rate_monthly < 0 || 
      assumptions.growth_rate_monthly > 1.0) {
    return { field: 'growth_rate_monthly', message: 'growth_rate_monthly must be a finite number between 0 and 1.0' };
  }

  // churn_rate_monthly: 0 <= x <= 1.0
  if (!isFiniteNumber(assumptions.churn_rate_monthly) || 
      assumptions.churn_rate_monthly < 0 || 
      assumptions.churn_rate_monthly > 1.0) {
    return { field: 'churn_rate_monthly', message: 'churn_rate_monthly must be a finite number between 0 and 1.0' };
  }

  // starting_users: integer >= 0
  if (!isFiniteNumber(assumptions.starting_users) || assumptions.starting_users < 0) {
    return { field: 'starting_users', message: 'starting_users must be a finite integer >= 0' };
  }

  // arpu: number >= 0
  if (!isFiniteNumber(assumptions.arpu) || assumptions.arpu < 0) {
    return { field: 'arpu', message: 'arpu must be a finite number >= 0' };
  }

  // fixed_costs_monthly: number >= 0
  if (!isFiniteNumber(assumptions.fixed_costs_monthly) || assumptions.fixed_costs_monthly < 0) {
    return { field: 'fixed_costs_monthly', message: 'fixed_costs_monthly must be a finite number >= 0' };
  }

  // variable_cost_per_user: number >= 0
  if (!isFiniteNumber(assumptions.variable_cost_per_user) || assumptions.variable_cost_per_user < 0) {
    return { field: 'variable_cost_per_user', message: 'variable_cost_per_user must be a finite number >= 0' };
  }

  // projection_months: integer, 1 <= x <= 60 (cap at 60)
  if (!isFiniteNumber(assumptions.projection_months) || 
      assumptions.projection_months < 1 || 
      assumptions.projection_months > 60) {
    return { field: 'projection_months', message: 'projection_months must be a finite integer between 1 and 60' };
  }

  return null;
}

function normalizeAssumptions(assumptions: Assumptions): Assumptions {
  return {
    ...assumptions,
    starting_users: Math.round(assumptions.starting_users),
    projection_months: Math.min(60, Math.max(1, Math.round(assumptions.projection_months))),
  };
}

// =====================================================
// A) RUNWAY / CASH POSITION (Must fix) - Updated calculateProjections
// =====================================================

function calculateProjections(assumptions: Assumptions, startingCash: number): MonthlyProjection[] {
  const projections: MonthlyProjection[] = [];
  let users = assumptions.starting_users;
  let cumulative_profit = 0;
  let cash_position = startingCash;  // Initialize from config.cash_on_hand

  for (let month = 1; month <= assumptions.projection_months; month++) {
    const new_users = Math.round(users * assumptions.growth_rate_monthly);
    const churned_users = Math.round(users * assumptions.churn_rate_monthly);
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
      fixed_costs,
      variable_costs,
      total_costs,
      gross_profit,
      gross_margin,
      net_profit,
      cumulative_profit,
      cash_position,
      mrr,
    });
  }

  return projections;
}

function calculateSummary(projections: MonthlyProjection[], startingUsers: number, startingCash: number): ScenarioSummary {
  if (projections.length === 0) {
    return {
      final_month_revenue: 0,
      total_revenue: 0,
      final_users: 0,
      peak_users: 0,
      break_even_month: null,
      total_profit: 0,
      average_margin: 0,
      runway_months: null,
      starting_users: startingUsers,
    };
  }

  const final = projections[projections.length - 1];
  const total_revenue = projections.reduce((sum, p) => sum + p.revenue, 0);
  const peak_users = Math.max(...projections.map(p => p.users));
  const average_margin = projections.reduce((sum, p) => sum + p.gross_margin, 0) / projections.length;
  
  const break_even_idx = projections.findIndex(p => p.cumulative_profit >= 0);
  const break_even_month = break_even_idx >= 0 ? break_even_idx + 1 : null;

  // A) Runway calculation based on starting cash
  // Find first month where cash_position < 0
  const cashNegativeIdx = projections.findIndex(p => p.cash_position < 0);
  let runway_months: number | null = null;
  
  if (startingCash > 0) {
    if (cashNegativeIdx >= 0) {
      // Runway is the month before cash goes negative
      runway_months = cashNegativeIdx; // 0-indexed, so month before negative
    } else {
      // Cash never goes negative in projection window
      // Calculate based on average burn rate
      const negative_months = projections.filter(p => p.net_profit < 0);
      if (negative_months.length > 0) {
        const avg_burn = negative_months.reduce((sum, p) => sum + Math.abs(p.net_profit), 0) / negative_months.length;
        runway_months = avg_burn > 0 ? Math.floor(startingCash / avg_burn) : null;
      }
      // If no negative months, runway is effectively unlimited (null)
    }
  }

  return {
    final_month_revenue: final.revenue,
    total_revenue,
    final_users: final.users,
    peak_users,
    break_even_month,
    total_profit: final.cumulative_profit,
    average_margin,
    runway_months,
    starting_users: startingUsers,
  };
}

function buildScenario(
  baseAssumptions: Assumptions,
  scenarioType: 'conservative' | 'base' | 'aggressive' | 'custom',
  startingCash: number,
  customOverrides?: Record<string, number>
): Scenario {
  const multipliers = SCENARIO_MULTIPLIERS[scenarioType];
  
  let adjustedAssumptions: Assumptions = {
    ...baseAssumptions,
    growth_rate_monthly: baseAssumptions.growth_rate_monthly * multipliers.growth,
    churn_rate_monthly: baseAssumptions.churn_rate_monthly * multipliers.churn,
    arpu: baseAssumptions.arpu * multipliers.arpu,
  };

  if (customOverrides) {
    adjustedAssumptions = { ...adjustedAssumptions, ...customOverrides };
  }

  const projections = calculateProjections(adjustedAssumptions, startingCash);
  const summary = calculateSummary(projections, adjustedAssumptions.starting_users, startingCash);

  return {
    id: crypto.randomUUID(),
    name: `${scenarioType.charAt(0).toUpperCase() + scenarioType.slice(1)} Scenario`,
    type: scenarioType,
    assumptions: adjustedAssumptions,
    projections,
    summary,
    created_at: new Date().toISOString(),
  };
}

// =====================================================
// D) NARRATIVE TRUTH CONTROLS (Must fix) - Vanderveldt Lens™
// =====================================================

function generateInvestorNarrative(scenario: Scenario, businessName: string): string {
  const { summary, assumptions } = scenario;
  const startingUsers = summary.starting_users || assumptions.starting_users;
  const userGrowth = startingUsers > 0 ? ((summary.final_users / startingUsers - 1) * 100) : 0;
  
  let narrative = `${businessName} `;

  // D.1) Check break-even and profitability
  if (summary.break_even_month === null && summary.total_profit < 0) {
    narrative += `is in an investment phase under ${scenario.type} assumptions. `;
    narrative += `Break-even is not reached within the ${assumptions.projection_months}-month projection window; `;
    narrative += `this reflects planned growth investment rather than sustainable profitability. `;
  } else if (summary.break_even_month !== null) {
    narrative += `demonstrates a path to break-even at month ${summary.break_even_month} under ${scenario.type} assumptions. `;
  } else {
    narrative += `operates under ${scenario.type} assumptions. `;
  }

  // D.2) Check for contraction vs growth
  if (summary.final_users < startingUsers) {
    narrative += `The model projects user contraction from ${startingUsers.toLocaleString()} to ${summary.final_users.toLocaleString()} users, `;
    narrative += `a ${Math.abs(userGrowth).toFixed(1)}% decline. `;
  } else if (summary.final_users > startingUsers) {
    narrative += `The model projects ${summary.final_users.toLocaleString()} users generating $${summary.final_month_revenue.toLocaleString()}/mo MRR by month ${assumptions.projection_months}, `;
    narrative += `representing ${userGrowth.toFixed(1)}% user growth. `;
  } else {
    narrative += `User base remains stable at ${summary.final_users.toLocaleString()} users. `;
  }

  // D.3) Check for zero revenue
  if (summary.total_revenue === 0 || summary.final_month_revenue === 0) {
    narrative += `The model indicates no monetization under current assumptions. `;
  } else {
    narrative += `Total projected revenue: $${summary.total_revenue.toLocaleString()}. `;
  }

  // Add margin info if positive revenue
  if (summary.total_revenue > 0) {
    narrative += `Average gross margin: ${summary.average_margin.toFixed(1)}%. `;
  }

  // Runway info if available
  if (summary.runway_months !== null) {
    narrative += `Current runway estimate: ${summary.runway_months} months. `;
  }

  return narrative.trim();
}

function generateBoardNarrative(scenario: Scenario, businessName: string): string {
  const { summary, assumptions } = scenario;
  const startingUsers = summary.starting_users || assumptions.starting_users;
  
  let statusLine: string;
  
  // D.1) Reflect reality about profitability
  if (summary.break_even_month === null && summary.total_profit < 0) {
    statusLine = 'INVESTMENT PHASE - Break-even not projected within window';
  } else if (summary.break_even_month !== null) {
    statusLine = `BREAK-EVEN: Month ${summary.break_even_month}`;
  } else {
    statusLine = 'STATUS: Reviewing projections';
  }

  // D.2) User trajectory
  let userLine: string;
  if (summary.final_users < startingUsers) {
    userLine = `• Users: ${summary.final_users.toLocaleString()} (CONTRACTION from ${startingUsers.toLocaleString()})`;
  } else {
    userLine = `• Total users: ${summary.final_users.toLocaleString()} (peak: ${summary.peak_users.toLocaleString()})`;
  }

  // D.3) Revenue status
  let revenueLine: string;
  if (summary.total_revenue === 0 || summary.final_month_revenue === 0) {
    revenueLine = '• Revenue: NO MONETIZATION under current assumptions';
  } else {
    revenueLine = `• End-of-period MRR: $${summary.final_month_revenue.toLocaleString()}`;
  }

  // Runway line
  let runwayLine = '';
  if (summary.runway_months !== null) {
    runwayLine = `• Runway: ${summary.runway_months} months`;
  }

  return `Board Summary - ${businessName} (${scenario.type.toUpperCase()} CASE)\n\n` +
    `Status: ${statusLine}\n\n` +
    `Key Metrics:\n` +
    `${revenueLine}\n` +
    `${userLine}\n` +
    `• Gross margin: ${summary.average_margin.toFixed(1)}%\n` +
    (runwayLine ? `${runwayLine}\n` : '') +
    `\nAssumptions:\n` +
    `• Monthly growth rate: ${(assumptions.growth_rate_monthly * 100).toFixed(1)}%\n` +
    `• Monthly churn: ${(assumptions.churn_rate_monthly * 100).toFixed(1)}%\n` +
    `• ARPU: $${assumptions.arpu.toFixed(0)}\n` +
    `• Fixed costs: $${assumptions.fixed_costs_monthly.toLocaleString()}/mo`;
}

// =====================================================
// CAPABILITY HANDLERS
// =====================================================

// deno-lint-ignore no-explicit-any
type SupabaseClient = any;

async function handleBuildScenario(
  supabase: SupabaseClient,
  userId: string,
  request: BuildScenarioRequest
): Promise<{ success: boolean; data?: Scenario; error?: string; field?: string }> {
  console.log('[BUILD_SCENARIO] Starting for user:', userId, 'config:', request.business_config_id);

  // 1. Fetch business config
  const { data: config, error: configError } = await supabase
    .from('business_config')
    .select('*')
    .eq('id', request.business_config_id)
    .eq('user_id', userId)
    .single();

  if (configError || !config) {
    console.error('[BUILD_SCENARIO] Config fetch error:', configError);
    return { success: false, error: 'Business configuration not found or access denied' };
  }

  // 2. Build base assumptions from config
  const defaultAssumptions = config.default_assumptions || {};
  let baseAssumptions: Assumptions = {
    growth_rate_monthly: defaultAssumptions.growth_rate_monthly || 0.08,
    churn_rate_monthly: defaultAssumptions.churn_rate_monthly || 0.03,
    starting_users: config.current_customers || 100,
    arpu: defaultAssumptions.arpu || (config.current_revenue && config.current_customers 
      ? config.current_revenue / config.current_customers 
      : 50),
    fixed_costs_monthly: config.current_burn_rate || 10000,
    variable_cost_per_user: defaultAssumptions.variable_cost_per_user || 5,
    projection_months: defaultAssumptions.projection_months || 12,
  };

  // Merge custom_assumptions if provided
  if (request.custom_assumptions) {
    baseAssumptions = { ...baseAssumptions, ...request.custom_assumptions };
  }

  // B) Normalize and validate
  baseAssumptions = normalizeAssumptions(baseAssumptions);
  const validationError = validateAssumptions(baseAssumptions);
  if (validationError) {
    console.error('[BUILD_SCENARIO] Validation error:', validationError);
    return { 
      success: false, 
      error: `Validation error: ${validationError.message}`,
      field: validationError.field 
    };
  }

  // A) Get starting cash from config
  const startingCash = config.cash_on_hand ?? 0;

  // 3. Build scenario
  const scenario = buildScenario(
    baseAssumptions,
    request.scenario_type,
    startingCash
  );

  console.log('[BUILD_SCENARIO] Scenario built:', scenario.id, scenario.type);

  // 4. Optionally save to DB
  if (request.save_to_db !== false) {
    const { data: insertedRow, error: insertError } = await supabase
      .from('financial_models')
      .insert({
        user_id: userId,
        business_config_id: request.business_config_id,
        model_name: scenario.name,
        scenario_type: scenario.type,
        assumptions: scenario.assumptions,
        proforma_data: scenario.projections,
        base_case: scenario.summary,
        starting_cash: startingCash,
        status: 'draft',  // Valid values: 'draft', 'confirmed', 'archived'
        created_by_agent: true,
      })
      .select('id')
      .single();

    if (insertError) {
      console.error('[BUILD_SCENARIO] Insert error:', insertError);
    } else if (insertedRow) {
      // Use the actual DB ID for the response
      scenario.id = insertedRow.id;
      console.log('[BUILD_SCENARIO] Saved to DB with ID:', insertedRow.id);
    }
  }

  return { success: true, data: scenario };
}

async function handleGenerateDashboard(
  supabase: SupabaseClient,
  userId: string,
  request: GenerateDashboardRequest
): Promise<{ success: boolean; data?: object; error?: string }> {
  console.log('[GENERATE_DASHBOARD] Starting for user:', userId);

  // 1. Fetch business config
  const { data: config, error: configError } = await supabase
    .from('business_config')
    .select('*')
    .eq('id', request.business_config_id)
    .eq('user_id', userId)
    .single();

  if (configError || !config) {
    return { success: false, error: 'Business configuration not found' };
  }

  const startingCash = config.cash_on_hand ?? 0;

  // 2. Fetch latest scenario or build one
  let scenario: Scenario;
  
  if (request.scenario_id) {
    const { data: model } = await supabase
      .from('financial_models')
      .select('*')
      .eq('id', request.scenario_id)
      .eq('user_id', userId)
      .single();

    if (model) {
      const assumptions = model.assumptions as Assumptions;
      scenario = {
        id: model.id,
        name: model.model_name,
        type: model.scenario_type as Scenario['type'],
        assumptions,
        projections: model.proforma_data as MonthlyProjection[],
        summary: {
          ...(model.base_case as ScenarioSummary),
          starting_users: assumptions.starting_users,
        },
        created_at: model.created_at,
      };
    } else {
      const result = await handleBuildScenario(supabase, userId, {
        capability: 'build_scenario',
        business_config_id: request.business_config_id,
        scenario_type: 'base',
        save_to_db: false,
      });
      if (!result.success || !result.data) {
        return { success: false, error: 'Failed to build scenario' };
      }
      scenario = result.data;
    }
  } else {
    const result = await handleBuildScenario(supabase, userId, {
      capability: 'build_scenario',
      business_config_id: request.business_config_id,
      scenario_type: 'base',
      save_to_db: false,
    });
    if (!result.success || !result.data) {
      return { success: false, error: 'Failed to build scenario' };
    }
    scenario = result.data;
  }

  // 3. Fetch recent KPI snapshots (E: limit to 30) with user_id filter for defense-in-depth
  const { data: kpis } = await supabase
    .from('kpi_snapshots')
    .select('*')
    .eq('business_config_id', request.business_config_id)
    .eq('user_id', userId)
    .order('snapshot_date', { ascending: false })
    .limit(30);

  // 4. Build dashboard payload
  const dashboardPayload = {
    business: {
      id: config.id,
      name: config.business_name,
      type: config.business_type,
      stage: config.business_stage,
    },
    current_state: {
      revenue: config.current_revenue,
      customers: config.current_customers,
      burn_rate: config.current_burn_rate,
      runway_months: scenario.summary.runway_months,  // Use calculated runway
      cash_on_hand: startingCash,
    },
    scenario: {
      id: scenario.id,
      name: scenario.name,
      type: scenario.type,
      summary: scenario.summary,
      chart_data: scenario.projections.map(p => ({
        month: p.month,
        revenue: p.revenue,
        users: p.users,
        profit: p.net_profit,
        mrr: p.mrr,
        cash_position: p.cash_position,
      })),
    },
    kpi_trends: kpis || [],
    generated_at: new Date().toISOString(),
  };

  return { success: true, data: dashboardPayload };
}

async function handleGenerateReport(
  supabase: SupabaseClient,
  userId: string,
  request: GenerateReportRequest
): Promise<{ success: boolean; data?: object; error?: string }> {
  console.log('[GENERATE_REPORT] Starting for user:', userId, 'type:', request.report_type);

  // 1. Fetch business config
  const { data: config, error: configError } = await supabase
    .from('business_config')
    .select('*')
    .eq('id', request.business_config_id)
    .eq('user_id', userId)
    .single();

  if (configError || !config) {
    return { success: false, error: 'Business configuration not found' };
  }

  const startingCash = config.cash_on_hand ?? 0;

  // 2. Build or fetch scenario
  let scenario: Scenario;
  if (request.scenario_id) {
    const { data: model } = await supabase
      .from('financial_models')
      .select('*')
      .eq('id', request.scenario_id)
      .eq('user_id', userId)
      .single();

    if (model) {
      const assumptions = model.assumptions as Assumptions;
      scenario = {
        id: model.id,
        name: model.model_name,
        type: model.scenario_type as Scenario['type'],
        assumptions,
        projections: model.proforma_data as MonthlyProjection[],
        summary: {
          ...(model.base_case as ScenarioSummary),
          starting_users: assumptions.starting_users,
        },
        created_at: model.created_at,
      };
    } else {
      return { success: false, error: 'Scenario not found' };
    }
  } else {
    const result = await handleBuildScenario(supabase, userId, {
      capability: 'build_scenario',
      business_config_id: request.business_config_id,
      scenario_type: 'base',
      save_to_db: false,
    });
    if (!result.success || !result.data) {
      return { success: false, error: 'Failed to build scenario' };
    }
    scenario = result.data;
  }

  // 3. Generate narratives via Vanderveldt Lens™ (D: with truth controls)
  const investor_narrative = generateInvestorNarrative(scenario, config.business_name);
  const board_narrative = generateBoardNarrative(scenario, config.business_name);

  // 4. Build report payload with context-aware highlights
  const breakEvenDisplay = scenario.summary.break_even_month 
    ? `Month ${scenario.summary.break_even_month}` 
    : (scenario.summary.total_profit < 0 ? 'Investment phase' : 'TBD');

  const runwayDisplay = scenario.summary.runway_months !== null 
    ? `${scenario.summary.runway_months} months`
    : (startingCash > 0 ? 'Stable' : 'No cash data');

  const report = {
    id: crypto.randomUUID(),
    report_type: request.report_type,
    report_period: new Date().toISOString().substring(0, 7),
    headline: `${config.business_name} ${request.report_type.replace(/_/g, ' ')} - ${scenario.type} scenario`,
    highlights: [
      { metric: 'Projected MRR', value: `$${scenario.summary.final_month_revenue.toLocaleString()}` },
      { metric: 'User Count', value: `${scenario.summary.final_users.toLocaleString()} users` },
      { metric: 'Break-even', value: breakEvenDisplay },
      { metric: 'Gross Margin', value: `${scenario.summary.average_margin.toFixed(1)}%` },
      { metric: 'Runway', value: runwayDisplay },
    ],
    risks: [
      { risk: 'Churn above model', mitigation: 'Implement retention program', severity: 'medium' },
      { risk: 'Slower growth', mitigation: 'Increase marketing spend', severity: 'low' },
    ],
    actions: [
      { action: 'Review assumptions monthly', owner: 'Finance', due: 'Monthly' },
      { action: 'Track KPIs weekly', owner: 'Ops', due: 'Weekly' },
    ],
    investor_narrative,
    board_narrative,
    scenario_id: scenario.id,
    generated_at: new Date().toISOString(),
  };

  // 5. Optionally save to DB
  if (request.save_to_db !== false) {
    const { error: insertError } = await supabase
      .from('executive_reports')
      .insert({
        user_id: userId,
        business_config_id: request.business_config_id,
        report_type: request.report_type,
        report_period: report.report_period,
        headline: report.headline,
        highlights: report.highlights,
        risks: report.risks,
        actions: report.actions,
        investor_narrative: report.investor_narrative,
        board_narrative: report.board_narrative,
        scenario_id: scenario.id,  // Always use the actual scenario.id, not request.scenario_id
      });

    if (insertError) {
      console.error('[GENERATE_REPORT] Insert error:', insertError);
    }
  }

  return { success: true, data: report };
}

async function handleEditAssumptions(
  supabase: SupabaseClient,
  userId: string,
  request: EditAssumptionsRequest
): Promise<{ success: boolean; data?: Scenario; error?: string; field?: string }> {
  console.log('[EDIT_ASSUMPTIONS] Starting for scenario:', request.scenario_id);

  // 1. Fetch original scenario
  const { data: model, error } = await supabase
    .from('financial_models')
    .select('*')
    .eq('id', request.scenario_id)
    .eq('user_id', userId)
    .single();

  if (error || !model) {
    return { success: false, error: 'Scenario not found or access denied' };
  }

  // 2. Merge assumptions
  const originalAssumptions = model.assumptions as Assumptions;
  let mergedAssumptions: Assumptions = {
    ...originalAssumptions,
    ...request.updated_assumptions,
  };

  // B) Normalize and validate
  mergedAssumptions = normalizeAssumptions(mergedAssumptions);
  const validationError = validateAssumptions(mergedAssumptions);
  if (validationError) {
    console.error('[EDIT_ASSUMPTIONS] Validation error:', validationError);
    return { 
      success: false, 
      error: `Validation error: ${validationError.message}`,
      field: validationError.field 
    };
  }

  // Get starting cash from the model or default to 0
  const startingCash = model.starting_cash ?? 0;

  // 3. Recalculate projections
  const projections = calculateProjections(mergedAssumptions, startingCash);
  const summary = calculateSummary(projections, mergedAssumptions.starting_users, startingCash);

  const updatedScenario: Scenario = {
    id: request.save_as_new ? crypto.randomUUID() : model.id,
    name: request.save_as_new ? `${model.model_name} (Modified)` : model.model_name,
    type: 'custom',
    assumptions: mergedAssumptions,
    projections,
    summary,
    created_at: new Date().toISOString(),
  };

  // 4. Save
  if (request.save_as_new) {
    await supabase.from('financial_models').insert({
      user_id: userId,
      business_config_id: model.business_config_id,
      model_name: updatedScenario.name,
      scenario_type: 'custom',
      assumptions: mergedAssumptions,
      proforma_data: projections,
      base_case: summary,
      parent_scenario_id: model.id,
      starting_cash: startingCash,
      status: 'active',
      created_by_agent: true,
    });
  } else {
    await supabase
      .from('financial_models')
      .update({
        assumptions: mergedAssumptions,
        proforma_data: projections,
        base_case: summary,
        scenario_type: 'custom',
      })
      .eq('id', model.id);
  }

  return { success: true, data: updatedScenario };
}

async function handleListArtifacts(
  supabase: SupabaseClient,
  userId: string,
  request: ListArtifactsRequest
): Promise<{ success: boolean; data?: object[]; error?: string }> {
  // E) Cap limit at 50
  const limit = Math.min(request.limit || 20, 50);

  if (request.artifact_type === 'scenarios') {
    const { data, error } = await supabase
      .from('financial_models')
      .select('id, model_name, scenario_type, status, created_at, base_case')
      .eq('business_config_id', request.business_config_id)
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(limit);

    if (error) return { success: false, error: error.message };
    return { success: true, data: data || [] };
  }

  if (request.artifact_type === 'reports') {
    const { data, error } = await supabase
      .from('executive_reports')
      .select('id, report_type, report_period, headline, created_at')
      .eq('business_config_id', request.business_config_id)
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(limit);

    if (error) return { success: false, error: error.message };
    return { success: true, data: data || [] };
  }

  if (request.artifact_type === 'kpis') {
    const { data, error } = await supabase
      .from('kpi_snapshots')
      .select('id, kpi_type, kpi_value, kpi_unit, snapshot_date')
      .eq('business_config_id', request.business_config_id)
      .eq('user_id', userId)
      .order('snapshot_date', { ascending: false })
      .limit(limit);

    if (error) return { success: false, error: error.message };
    return { success: true, data: data || [] };
  }

  return { success: false, error: 'Invalid artifact type' };
}

// =====================================================
// MAIN HANDLER
// =====================================================

serve(async (req) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  // DEPRECATION WARNING - Log on every request
  console.warn("[DEPRECATED] financial-agent is deprecated. Use agent-gateway with agent='finance' instead.");

  try {
    // 1. Validate authorization
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      console.error('[FINANCIAL_AGENT] No authorization header');
      return new Response(
        JSON.stringify({ error: 'Authorization required' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // 2. Initialize Supabase client with user's token
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY')!;
    
    const supabase = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: authHeader } },
    });

    // 3. Verify user
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    if (userError || !user) {
      console.error('[FINANCIAL_AGENT] Auth error:', userError);
      return new Response(
        JSON.stringify({ error: 'Invalid or expired token' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }
    
    const userId = user.id;
    console.log('[FINANCIAL_AGENT] Authenticated user:', userId);

    // 4. Parse request
    const request: AgentRequest = await req.json();
    console.log('[FINANCIAL_AGENT] Capability:', request.capability);

    // 5. Route to capability handler
    let result;
    switch (request.capability) {
      case 'build_scenario':
        result = await handleBuildScenario(supabase, userId, request);
        break;
      case 'generate_dashboard':
        result = await handleGenerateDashboard(supabase, userId, request);
        break;
      case 'generate_report':
        result = await handleGenerateReport(supabase, userId, request);
        break;
      case 'edit_assumptions':
        result = await handleEditAssumptions(supabase, userId, request);
        break;
      case 'list_artifacts':
        result = await handleListArtifacts(supabase, userId, request);
        break;
      default:
        result = { success: false, error: 'Unknown capability' };
    }

    // 6. Return response - use 400 for validation errors with field
    const statusCode = result.success ? 200 : ('field' in result ? 400 : 400);
    return new Response(
      JSON.stringify(result),
      { 
        status: statusCode, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    );

  } catch (error: unknown) {
    console.error('[FINANCIAL_AGENT] Unexpected error:', error);
    const errorMessage = error instanceof Error ? error.message : 'Internal server error';
    return new Response(
      JSON.stringify({ error: errorMessage }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
