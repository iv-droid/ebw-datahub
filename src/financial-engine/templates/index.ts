/**
 * ============================================
 * FINANCIAL ENGINE — Industry Templates
 * ============================================
 * 
 * Each template defines:
 * - Revenue drivers specific to the industry
 * - Cost structure categories
 * - KPIs to track
 * - Default assumptions for scenarios
 * 
 * Usage-based costs (OpenAI, ElevenLabs, Lovable, Perplexity, Stripe, etc.)
 * are modeled as variable COGS, not fixed expenses.
 */

import type {
  IndustryType,
  Assumptions,
  KPIDefinition,
  FixedCosts,
  UsageBasedCosts,
} from '../types';

// ============================================
// TEMPLATE INTERFACE
// ============================================

export interface IndustryTemplate {
  id: IndustryType;
  name: string;
  description: string;
  
  // Revenue configuration
  revenue_drivers: string[];
  revenue_model_default: string;
  
  // Cost structure
  cost_categories: {
    fixed: (keyof FixedCosts)[];
    variable: string[];
  };
  
  // KPIs
  primary_kpis: string[];
  secondary_kpis: string[];
  
  // Default assumptions
  default_assumptions: Partial<Assumptions>;
  
  // Scenario multipliers (conservative / base / aggressive)
  scenario_multipliers: {
    conservative: { growth: number; churn: number; costs: number };
    base: { growth: number; churn: number; costs: number };
    aggressive: { growth: number; churn: number; costs: number };
  };
}

// ============================================
// SAAS / AI PLATFORM TEMPLATE
// ============================================

export const SAAS_TEMPLATE: IndustryTemplate = {
  id: 'saas',
  name: 'SaaS / AI Platform',
  description: 'Subscription + usage-based pricing with variable API COGS (OpenAI, Lovable, ElevenLabs, etc.)',
  
  revenue_drivers: [
    'users',
    'arpu',
    'churn_rate',
    'expansion_rate',
    'conversion_rate',
    'usage_volume',
  ],
  revenue_model_default: 'hybrid',
  
  cost_categories: {
    fixed: ['payroll', 'hosting_base', 'tools_and_software', 'legal_and_accounting'],
    variable: [
      'api_costs_openai',
      'api_costs_elevenlabs',
      'api_costs_lovable',
      'api_costs_perplexity',
      'payment_processing',
      'hosting_per_user',
      'support_per_user',
    ],
  },
  
  primary_kpis: ['mrr', 'arr', 'gross_margin', 'cac', 'ltv', 'ltv_cac_ratio'],
  secondary_kpis: ['burn_rate', 'runway_months', 'net_revenue_retention', 'quick_ratio'],
  
  default_assumptions: {
    growth_rate_monthly: 10,
    churn_rate_monthly: 5,
    conversion_rate: 15,
    projection_months: 36,
  },
  
  scenario_multipliers: {
    conservative: { growth: 0.7, churn: 1.3, costs: 1.2 },
    base: { growth: 1.0, churn: 1.0, costs: 1.0 },
    aggressive: { growth: 1.5, churn: 0.7, costs: 0.9 },
  },
};

// ============================================
// REAL ESTATE TEMPLATE
// ============================================

export const REAL_ESTATE_TEMPLATE: IndustryTemplate = {
  id: 'real_estate',
  name: 'Real Estate',
  description: 'Rental income, membership access, and asset appreciation',
  
  revenue_drivers: [
    'units',
    'occupancy_rate',
    'average_rent',
    'ancillary_services',
  ],
  revenue_model_default: 'rental',
  
  cost_categories: {
    fixed: ['payroll', 'insurance', 'legal_and_accounting', 'debt_service'],
    variable: [
      'maintenance_per_unit',
      'utilities_per_unit',
      'property_management_rate',
      'vacancy_cost',
    ],
  },
  
  primary_kpis: ['noi', 'cap_rate', 'dscr', 'cash_on_cash_return'],
  secondary_kpis: ['occupancy_rate', 'rent_per_sqft', 'expense_ratio', 'equity_multiple'],
  
  default_assumptions: {
    growth_rate_monthly: 0.5,
    churn_rate_monthly: 8,
    conversion_rate: 80,
    projection_months: 36,
  },
  
  scenario_multipliers: {
    conservative: { growth: 0.5, churn: 1.5, costs: 1.3 },
    base: { growth: 1.0, churn: 1.0, costs: 1.0 },
    aggressive: { growth: 2.0, churn: 0.6, costs: 0.85 },
  },
};

// ============================================
// MEMBERSHIP BUSINESS TEMPLATE
// ============================================

export const MEMBERSHIP_TEMPLATE: IndustryTemplate = {
  id: 'membership',
  name: 'Membership Business',
  description: 'Recurring membership fees with tiered pricing and add-ons (NOT same as SaaS)',
  
  revenue_drivers: [
    'members',
    'arpm',
    'retention_rate',
    'conversion_rate',
    'referral_rate',
    'tier_mix',
  ],
  revenue_model_default: 'subscription',
  
  cost_categories: {
    fixed: ['payroll', 'office', 'tools_and_software', 'insurance'],
    variable: [
      'platform_costs',    // Often usage-based
      'community_ops',
      'content_production',
      'support_per_member',
      'payment_processing',
    ],
  },
  
  primary_kpis: ['mrr', 'net_member_growth', 'contribution_margin', 'retention_rate'],
  secondary_kpis: ['arpm', 'member_cac', 'referral_rate', 'tier_distribution'],
  
  default_assumptions: {
    growth_rate_monthly: 8,
    churn_rate_monthly: 5,
    conversion_rate: 20,
    projection_months: 36,
  },
  
  scenario_multipliers: {
    conservative: { growth: 0.6, churn: 1.4, costs: 1.25 },
    base: { growth: 1.0, churn: 1.0, costs: 1.0 },
    aggressive: { growth: 1.8, churn: 0.6, costs: 0.85 },
  },
};

// ============================================
// SERVICES COMPANY TEMPLATE
// ============================================

export const SERVICES_TEMPLATE: IndustryTemplate = {
  id: 'services',
  name: 'Professional Services',
  description: 'Project-based, retainer, and hourly billing models',
  
  revenue_drivers: [
    'billable_headcount',
    'utilization_rate',
    'average_hourly_rate',
    'project_backlog',
  ],
  revenue_model_default: 'project_based',
  
  cost_categories: {
    fixed: ['payroll', 'contractors', 'office', 'tools_and_software', 'insurance'],
    variable: [
      'contractor_per_project',
      'travel_per_project',
      'materials_per_project',
    ],
  },
  
  primary_kpis: ['gross_margin', 'utilization_rate', 'revenue_per_employee', 'project_margin'],
  secondary_kpis: ['backlog_months', 'win_rate', 'client_concentration', 'repeat_client_rate'],
  
  default_assumptions: {
    growth_rate_monthly: 5,
    churn_rate_monthly: 10,
    conversion_rate: 30,
    projection_months: 24,
  },
  
  scenario_multipliers: {
    conservative: { growth: 0.5, churn: 1.5, costs: 1.2 },
    base: { growth: 1.0, churn: 1.0, costs: 1.0 },
    aggressive: { growth: 2.0, churn: 0.7, costs: 0.9 },
  },
};

// ============================================
// LOGISTICS & TRANSPORTATION TEMPLATE
// ============================================

export const LOGISTICS_TEMPLATE: IndustryTemplate = {
  id: 'logistics',
  name: 'Logistics & Transportation',
  description: 'Per mile, per load, and contracted route revenue',
  
  revenue_drivers: [
    'routes_per_month',
    'average_miles_per_route',
    'revenue_per_mile',
    'equipment_utilization',
  ],
  revenue_model_default: 'usage_based',
  
  cost_categories: {
    fixed: ['payroll', 'insurance', 'office', 'debt_service'],
    variable: [
      'fuel_per_mile',
      'maintenance_per_mile',
      'driver_pay_per_mile',
      'tolls_and_fees',
    ],
  },
  
  primary_kpis: ['cost_per_mile', 'margin_per_route', 'asset_utilization', 'operating_ratio'],
  secondary_kpis: ['fuel_efficiency', 'on_time_delivery', 'deadhead_percentage', 'driver_retention'],
  
  default_assumptions: {
    growth_rate_monthly: 3,
    churn_rate_monthly: 8,
    conversion_rate: 50,
    projection_months: 24,
  },
  
  scenario_multipliers: {
    conservative: { growth: 0.6, churn: 1.4, costs: 1.3 },
    base: { growth: 1.0, churn: 1.0, costs: 1.0 },
    aggressive: { growth: 1.6, churn: 0.7, costs: 0.85 },
  },
};

// ============================================
// MANUFACTURING TEMPLATE
// ============================================

export const MANUFACTURING_TEMPLATE: IndustryTemplate = {
  id: 'manufacturing',
  name: 'Manufacturing',
  description: 'Unit sales and long-term supply contracts',
  
  revenue_drivers: [
    'production_volume',
    'yield_rate',
    'price_per_unit',
    'capacity_utilization',
  ],
  revenue_model_default: 'unit_sales',
  
  cost_categories: {
    fixed: ['payroll', 'office', 'insurance', 'debt_service'],
    variable: [
      'raw_materials',
      'labor_per_unit',
      'energy_per_unit',
      'packaging',
      'quality_control',
    ],
  },
  
  primary_kpis: ['cogs_per_unit', 'gross_margin', 'breakeven_volume', 'capacity_utilization'],
  secondary_kpis: ['yield_rate', 'scrap_rate', 'lead_time', 'inventory_turns'],
  
  default_assumptions: {
    growth_rate_monthly: 2,
    churn_rate_monthly: 3,
    conversion_rate: 60,
    projection_months: 36,
  },
  
  scenario_multipliers: {
    conservative: { growth: 0.5, churn: 1.5, costs: 1.25 },
    base: { growth: 1.0, churn: 1.0, costs: 1.0 },
    aggressive: { growth: 2.0, churn: 0.5, costs: 0.8 },
  },
};

// ============================================
// TEMPLATE REGISTRY
// ============================================

export const INDUSTRY_TEMPLATES: Record<IndustryType, IndustryTemplate> = {
  saas: SAAS_TEMPLATE,
  real_estate: REAL_ESTATE_TEMPLATE,
  membership: MEMBERSHIP_TEMPLATE,
  services: SERVICES_TEMPLATE,
  logistics: LOGISTICS_TEMPLATE,
  manufacturing: MANUFACTURING_TEMPLATE,
};

/**
 * Get template by industry type
 */
export function getTemplate(industry: IndustryType): IndustryTemplate {
  return INDUSTRY_TEMPLATES[industry];
}

/**
 * Get all available templates
 */
export function getAllTemplates(): IndustryTemplate[] {
  return Object.values(INDUSTRY_TEMPLATES);
}

/**
 * Get default assumptions for an industry
 */
export function getDefaultAssumptions(industry: IndustryType): Partial<Assumptions> {
  return INDUSTRY_TEMPLATES[industry].default_assumptions;
}

/**
 * Get scenario multipliers for an industry and scenario type
 */
export function getScenarioMultipliers(
  industry: IndustryType,
  scenarioType: 'conservative' | 'base' | 'aggressive'
): { growth: number; churn: number; costs: number } {
  return INDUSTRY_TEMPLATES[industry].scenario_multipliers[scenarioType];
}
