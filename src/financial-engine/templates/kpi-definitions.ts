/**
 * ============================================
 * FINANCIAL ENGINE — KPI Definitions
 * ============================================
 * 
 * Comprehensive KPI definitions by industry.
 * Each KPI includes its formula, unit, and industry applicability.
 */

import type { KPIDefinition, IndustryType } from '../types';

// ============================================
// UNIVERSAL KPIs (All Industries)
// ============================================

const UNIVERSAL_KPIS: KPIDefinition[] = [
  {
    key: 'gross_revenue',
    name: 'Gross Revenue',
    description: 'Total revenue before any deductions',
    formula: 'SUM(all revenue streams)',
    unit: 'currency',
    industry_applicable: ['saas', 'real_estate', 'membership', 'services', 'logistics', 'manufacturing'],
    is_primary: true,
  },
  {
    key: 'gross_margin',
    name: 'Gross Margin',
    description: 'Revenue minus cost of goods sold (COGS)',
    formula: '(Revenue - COGS) / Revenue * 100',
    unit: 'percent',
    industry_applicable: ['saas', 'real_estate', 'membership', 'services', 'logistics', 'manufacturing'],
    is_primary: true,
  },
  {
    key: 'operating_margin',
    name: 'Operating Margin',
    description: 'Profit after operating expenses',
    formula: '(Revenue - COGS - OpEx) / Revenue * 100',
    unit: 'percent',
    industry_applicable: ['saas', 'real_estate', 'membership', 'services', 'logistics', 'manufacturing'],
    is_primary: true,
  },
  {
    key: 'burn_rate',
    name: 'Monthly Burn Rate',
    description: 'Net cash consumed per month',
    formula: 'Monthly Expenses - Monthly Revenue',
    unit: 'currency',
    industry_applicable: ['saas', 'membership', 'services'],
    is_primary: true,
  },
  {
    key: 'runway_months',
    name: 'Runway',
    description: 'Months of operation remaining at current burn',
    formula: 'Cash Balance / Monthly Burn Rate',
    unit: 'months',
    industry_applicable: ['saas', 'membership', 'services'],
    is_primary: true,
  },
];

// ============================================
// SAAS / AI PLATFORM KPIs
// ============================================

const SAAS_KPIS: KPIDefinition[] = [
  {
    key: 'mrr',
    name: 'Monthly Recurring Revenue',
    description: 'Predictable monthly subscription revenue',
    formula: 'SUM(active subscriptions * monthly price)',
    unit: 'currency',
    industry_applicable: ['saas', 'membership'],
    is_primary: true,
  },
  {
    key: 'arr',
    name: 'Annual Recurring Revenue',
    description: 'Annualized MRR',
    formula: 'MRR * 12',
    unit: 'currency',
    industry_applicable: ['saas', 'membership'],
    is_primary: true,
  },
  {
    key: 'arpu',
    name: 'Average Revenue Per User',
    description: 'Average monthly revenue per active user',
    formula: 'MRR / Active Users',
    unit: 'currency',
    industry_applicable: ['saas', 'membership'],
    is_primary: true,
  },
  {
    key: 'cac',
    name: 'Customer Acquisition Cost',
    description: 'Cost to acquire a new customer',
    formula: 'Sales & Marketing Spend / New Customers',
    unit: 'currency',
    industry_applicable: ['saas', 'membership'],
    is_primary: true,
  },
  {
    key: 'ltv',
    name: 'Customer Lifetime Value',
    description: 'Total revenue expected from a customer',
    formula: 'ARPU * Gross Margin % / Monthly Churn Rate',
    unit: 'currency',
    industry_applicable: ['saas', 'membership'],
    is_primary: true,
  },
  {
    key: 'ltv_cac_ratio',
    name: 'LTV:CAC Ratio',
    description: 'Return on customer acquisition investment',
    formula: 'LTV / CAC',
    unit: 'ratio',
    industry_applicable: ['saas', 'membership'],
    is_primary: true,
  },
  {
    key: 'net_revenue_retention',
    name: 'Net Revenue Retention',
    description: 'Revenue retained from existing customers including expansion',
    formula: '(Starting MRR + Expansion - Churn) / Starting MRR * 100',
    unit: 'percent',
    industry_applicable: ['saas'],
    is_primary: false,
  },
  {
    key: 'quick_ratio',
    name: 'SaaS Quick Ratio',
    description: 'Growth efficiency metric',
    formula: '(New MRR + Expansion MRR) / (Churn MRR + Contraction MRR)',
    unit: 'ratio',
    industry_applicable: ['saas'],
    is_primary: false,
  },
  {
    key: 'payback_period',
    name: 'CAC Payback Period',
    description: 'Months to recover customer acquisition cost',
    formula: 'CAC / (ARPU * Gross Margin %)',
    unit: 'months',
    industry_applicable: ['saas', 'membership'],
    is_primary: false,
  },
];

// ============================================
// REAL ESTATE KPIs
// ============================================

const REAL_ESTATE_KPIS: KPIDefinition[] = [
  {
    key: 'noi',
    name: 'Net Operating Income',
    description: 'Income after operating expenses, before debt',
    formula: 'Rental Income - Operating Expenses',
    unit: 'currency',
    industry_applicable: ['real_estate'],
    is_primary: true,
  },
  {
    key: 'cap_rate',
    name: 'Capitalization Rate',
    description: 'Rate of return based on NOI',
    formula: 'NOI / Property Value * 100',
    unit: 'percent',
    industry_applicable: ['real_estate'],
    is_primary: true,
  },
  {
    key: 'dscr',
    name: 'Debt Service Coverage Ratio',
    description: 'Ability to cover debt payments',
    formula: 'NOI / Annual Debt Service',
    unit: 'ratio',
    industry_applicable: ['real_estate'],
    is_primary: true,
  },
  {
    key: 'cash_on_cash_return',
    name: 'Cash-on-Cash Return',
    description: 'Annual pre-tax cash flow on invested capital',
    formula: 'Annual Pre-Tax Cash Flow / Total Cash Invested * 100',
    unit: 'percent',
    industry_applicable: ['real_estate'],
    is_primary: true,
  },
  {
    key: 'occupancy_rate',
    name: 'Occupancy Rate',
    description: 'Percentage of occupied units',
    formula: 'Occupied Units / Total Units * 100',
    unit: 'percent',
    industry_applicable: ['real_estate'],
    is_primary: false,
  },
  {
    key: 'expense_ratio',
    name: 'Expense Ratio',
    description: 'Operating expenses as percentage of income',
    formula: 'Operating Expenses / Gross Income * 100',
    unit: 'percent',
    industry_applicable: ['real_estate'],
    is_primary: false,
  },
];

// ============================================
// MEMBERSHIP BUSINESS KPIs
// ============================================

const MEMBERSHIP_KPIS: KPIDefinition[] = [
  {
    key: 'net_member_growth',
    name: 'Net Member Growth',
    description: 'New members minus churned members',
    formula: 'New Members - Churned Members',
    unit: 'number',
    industry_applicable: ['membership'],
    is_primary: true,
  },
  {
    key: 'arpm',
    name: 'Average Revenue Per Member',
    description: 'Monthly revenue per active member',
    formula: 'MRR / Active Members',
    unit: 'currency',
    industry_applicable: ['membership'],
    is_primary: true,
  },
  {
    key: 'contribution_margin',
    name: 'Contribution Margin',
    description: 'Revenue minus variable costs per member',
    formula: '(Revenue - Variable Costs) / Revenue * 100',
    unit: 'percent',
    industry_applicable: ['membership'],
    is_primary: true,
  },
  {
    key: 'retention_rate',
    name: 'Monthly Retention Rate',
    description: 'Percentage of members retained month over month',
    formula: '(1 - Monthly Churn Rate) * 100',
    unit: 'percent',
    industry_applicable: ['membership'],
    is_primary: true,
  },
  {
    key: 'referral_rate',
    name: 'Referral Rate',
    description: 'Percentage of new members from referrals',
    formula: 'Referred Members / Total New Members * 100',
    unit: 'percent',
    industry_applicable: ['membership'],
    is_primary: false,
  },
];

// ============================================
// SERVICES COMPANY KPIs
// ============================================

const SERVICES_KPIS: KPIDefinition[] = [
  {
    key: 'utilization_rate',
    name: 'Utilization Rate',
    description: 'Percentage of billable time utilized',
    formula: 'Billable Hours / Available Hours * 100',
    unit: 'percent',
    industry_applicable: ['services'],
    is_primary: true,
  },
  {
    key: 'revenue_per_employee',
    name: 'Revenue Per Employee',
    description: 'Average revenue generated per team member',
    formula: 'Total Revenue / Full-Time Employees',
    unit: 'currency',
    industry_applicable: ['services'],
    is_primary: true,
  },
  {
    key: 'project_margin',
    name: 'Project Margin',
    description: 'Profit margin per project',
    formula: '(Project Revenue - Project Costs) / Project Revenue * 100',
    unit: 'percent',
    industry_applicable: ['services'],
    is_primary: true,
  },
  {
    key: 'backlog_months',
    name: 'Project Backlog',
    description: 'Months of work in pipeline',
    formula: 'Contracted Revenue / Monthly Capacity',
    unit: 'months',
    industry_applicable: ['services'],
    is_primary: false,
  },
];

// ============================================
// LOGISTICS KPIs
// ============================================

const LOGISTICS_KPIS: KPIDefinition[] = [
  {
    key: 'cost_per_mile',
    name: 'Cost Per Mile',
    description: 'Total operating cost per mile driven',
    formula: 'Total Costs / Total Miles',
    unit: 'currency',
    industry_applicable: ['logistics'],
    is_primary: true,
  },
  {
    key: 'revenue_per_mile',
    name: 'Revenue Per Mile',
    description: 'Average revenue earned per mile',
    formula: 'Total Revenue / Total Miles',
    unit: 'currency',
    industry_applicable: ['logistics'],
    is_primary: true,
  },
  {
    key: 'margin_per_route',
    name: 'Margin Per Route',
    description: 'Profit margin per completed route',
    formula: '(Route Revenue - Route Costs) / Route Revenue * 100',
    unit: 'percent',
    industry_applicable: ['logistics'],
    is_primary: true,
  },
  {
    key: 'asset_utilization',
    name: 'Asset Utilization',
    description: 'Percentage of fleet capacity in use',
    formula: 'Active Equipment / Total Equipment * 100',
    unit: 'percent',
    industry_applicable: ['logistics'],
    is_primary: true,
  },
  {
    key: 'operating_ratio',
    name: 'Operating Ratio',
    description: 'Operating expenses as percentage of revenue',
    formula: 'Operating Expenses / Revenue * 100',
    unit: 'percent',
    industry_applicable: ['logistics'],
    is_primary: false,
  },
];

// ============================================
// MANUFACTURING KPIs
// ============================================

const MANUFACTURING_KPIS: KPIDefinition[] = [
  {
    key: 'cogs_per_unit',
    name: 'COGS Per Unit',
    description: 'Total cost to produce one unit',
    formula: '(Materials + Labor + Overhead) / Units Produced',
    unit: 'currency',
    industry_applicable: ['manufacturing'],
    is_primary: true,
  },
  {
    key: 'breakeven_volume',
    name: 'Breakeven Volume',
    description: 'Units needed to cover all costs',
    formula: 'Fixed Costs / (Price Per Unit - Variable Cost Per Unit)',
    unit: 'number',
    industry_applicable: ['manufacturing'],
    is_primary: true,
  },
  {
    key: 'capacity_utilization',
    name: 'Capacity Utilization',
    description: 'Percentage of production capacity in use',
    formula: 'Actual Output / Maximum Output * 100',
    unit: 'percent',
    industry_applicable: ['manufacturing'],
    is_primary: true,
  },
  {
    key: 'yield_rate',
    name: 'Yield Rate',
    description: 'Percentage of good units produced',
    formula: 'Good Units / Total Units Produced * 100',
    unit: 'percent',
    industry_applicable: ['manufacturing'],
    is_primary: false,
  },
  {
    key: 'inventory_turns',
    name: 'Inventory Turns',
    description: 'How many times inventory is sold per year',
    formula: 'COGS / Average Inventory',
    unit: 'ratio',
    industry_applicable: ['manufacturing'],
    is_primary: false,
  },
];

// ============================================
// KPI REGISTRY
// ============================================

export const ALL_KPIS: KPIDefinition[] = [
  ...UNIVERSAL_KPIS,
  ...SAAS_KPIS,
  ...REAL_ESTATE_KPIS,
  ...MEMBERSHIP_KPIS,
  ...SERVICES_KPIS,
  ...LOGISTICS_KPIS,
  ...MANUFACTURING_KPIS,
];

/**
 * Get KPIs applicable to a specific industry
 */
export function getKPIsForIndustry(industry: IndustryType): KPIDefinition[] {
  return ALL_KPIS.filter(kpi => kpi.industry_applicable.includes(industry));
}

/**
 * Get primary KPIs for an industry
 */
export function getPrimaryKPIs(industry: IndustryType): KPIDefinition[] {
  return getKPIsForIndustry(industry).filter(kpi => kpi.is_primary);
}

/**
 * Get KPI by key
 */
export function getKPIDefinition(key: string): KPIDefinition | undefined {
  return ALL_KPIS.find(kpi => kpi.key === key);
}

/**
 * Get all KPI keys for an industry
 */
export function getKPIKeys(industry: IndustryType): string[] {
  return getKPIsForIndustry(industry).map(kpi => kpi.key);
}
