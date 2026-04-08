/**
 * Document Panel Types
 * 
 * Types for the right-hand document viewer panel
 */

export type DocumentType = 
  | 'executive_summary'
  | 'pro_forma'
  | 'use_of_funds'
  | 'scale_assessment'
  | 'assumptions_ledger'
  | 'phased_projection';

export type ScenarioVariant = 'conservative' | 'base' | 'growth';

export interface DocumentMeta {
  id: string;
  type: DocumentType;
  title: string;
  description: string;
  createdAt: string;
  icon: string;
}

export interface PhasedProjectionData {
  phase_0_immediate?: {
    name: string;
    timeline: string;
    capital_required: number;
    burn_rate: number;
    cash_gap: number;
    time_covered: string;
    revenue_expected: number;
    unlocks: string[];
  };
  phase_1_build?: {
    name: string;
    timeline: string;
    capital_required: number;
    revenue_expected: number;
    key_milestones: string[];
    use_of_funds: Record<string, number>;
    assumptions?: string[];
  };
  phase_2_scale?: {
    name: string;
    timeline: string;
    capital_required: number;
    revenue_expected: number;
    margin_evolution: string;
    unit_economics?: {
      retreats_per_month?: number;
      avg_attendees?: number;
      ticket_price?: number;
      retreat_margin?: number;
      membership_revenue?: number;
    };
    use_of_funds?: Record<string, number>;
  };
  phase_3_stabilize?: {
    name: string;
    timeline: string;
    capital_efficiency: string;
    steady_state_revenue: {
      annual_retreat_revenue?: number;
      annual_membership_revenue?: number;
      total_annual_revenue: number;
    };
    cash_flow_profile: {
      monthly_revenue: number;
      monthly_costs: number;
      monthly_profit: number;
      annual_profit: number;
    };
  };
}

export interface ScenarioVariants {
  conservative: {
    phase_1_revenue: number;
    phase_2_revenue: number;
    phase_3_revenue: number;
    additional_capital_needed?: number;
  };
  base: {
    phase_1_revenue: number;
    phase_2_revenue: number;
    phase_3_revenue: number;
    additional_capital_needed?: number;
  };
  growth: {
    phase_1_revenue: number;
    phase_2_revenue: number;
    phase_3_revenue: number;
    accelerated_timeline?: string;
  };
}

export interface FinancialModelDocument {
  id: string;
  model_name: string;
  status: string;
  scenario_type: string;
  created_at: string;
  proforma_data: {
    phased_projection?: PhasedProjectionData;
    scenario_variants?: ScenarioVariants;
  };
  base_case: {
    monthly_projections?: Array<{
      month: number;
      revenue: number;
      expenses: number;
      net: number;
      cash: number;
    }>;
    summary?: string;
  };
  assumptions: {
    inputs_collected?: Record<string, any>;
    derived_assumptions?: Record<string, any>;
    snapshot_timestamp?: string;
    snapshot_version?: string;
    source?: string;
  };
}
