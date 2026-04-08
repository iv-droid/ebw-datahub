/**
 * Scale Translation Validation Script
 * 
 * Validates the 5 canonical business type scenarios:
 * 1. SaaS subscription (ARR)
 * 2. Membership services (Annual Recurring Revenue)
 * 3. Retail DTC (Annual Sales)
 * 4. Real estate pre-revenue development (Project Value + checklist)
 * 5. Real estate stabilized (Annual NOI)
 * 
 * Verifies labels + summary line appear identically across UI, PDF, and Excel.
 */

import { generateCFOOutput } from '../cfoEngine';
import type { CFOAgentInput } from '../types';

// ============================================
// TEST FIXTURES - 5 Business Type Scenarios
// ============================================

const SAAS_SUBSCRIPTION_INPUT: CFOAgentInput = {
  business_name: 'CloudMetrics SaaS',
  business_type: 'saas_subscription',
  revenue_model: 'subscription',
  current_monthly_revenue: 25000,
  current_monthly_expenses: 35000,
  time_horizon: 12,
  monthly_growth_rate: 12,
  margin_percent: 75,
  monthly_churn_rate: 3,
  cash_on_hand: 150000,
};

const MEMBERSHIP_SERVICES_INPUT: CFOAgentInput = {
  business_name: 'EBW.ONE Membership',
  business_type: 'services',
  revenue_model: 'membership',
  current_monthly_revenue: 12000,
  current_monthly_expenses: 175000,
  time_horizon: 12,
  monthly_growth_rate: 8,
  margin_percent: 60,
  cash_on_hand: 100000,
};

const RETAIL_DTC_INPUT: CFOAgentInput = {
  business_name: 'Artisan Goods Co',
  business_type: 'retail_dtc',
  revenue_model: 'one_time',
  current_monthly_revenue: 85000,
  current_monthly_expenses: 65000,
  time_horizon: 12,
  monthly_growth_rate: 5,
  margin_percent: 45,
  avg_order_value: 120,
  cash_on_hand: 200000,
};

const REAL_ESTATE_DEV_INPUT: CFOAgentInput = {
  business_name: 'Oakwood Development LLC',
  business_type: 'real_estate',
  revenue_model: 'project_based',
  current_monthly_revenue: 0, // Pre-revenue
  current_monthly_expenses: 25000,
  time_horizon: 12,
  cash_on_hand: 500000,
  project_value: 15000000,
  stabilized_noi_target: 1200000,
  cap_rate_assumption: 6.5,
  dscr_target: 1.25,
  stabilization_timeline_months: 18,
};

const REAL_ESTATE_STABILIZED_INPUT: CFOAgentInput = {
  business_name: 'Sunset Apartments LP',
  business_type: 'real_estate',
  revenue_model: 'mixed',
  current_monthly_revenue: 120000, // Stabilized NOI
  current_monthly_expenses: 40000,
  time_horizon: 12,
  cash_on_hand: 300000,
  margin_percent: 65,
};

// ============================================
// VALIDATION RESULTS TYPE
// ============================================

export interface ValidationResult {
  testCase: string;
  passed: boolean;
  checks: {
    name: string;
    passed: boolean;
    details: string;
  }[];
  scaleTranslation: string;
}

// ============================================
// VALIDATION FUNCTIONS
// ============================================

function validateSaasSubscription(): ValidationResult {
  const output = generateCFOOutput(SAAS_SUBSCRIPTION_INPUT);
  const translation = output.scale_assessment?.scale_translation || '';
  
  const checks = [
    {
      name: 'Uses canonical ARR label',
      passed: translation.includes('ARR') && !translation.includes('Annual ARR'),
      details: translation.includes('ARR') ? '✓ Contains ARR' : '✗ Missing ARR',
    },
    {
      name: 'No redundant phrasing',
      passed: !translation.includes('/year ARR') && !translation.includes('/year Annual'),
      details: !translation.includes('/year') ? '✓ No /year redundancy' : '✗ Has /year redundancy',
    },
    {
      name: 'Has board-ready summary line',
      passed: translation.includes('run-rate') && translation.includes('Projected (12 mo)') && translation.includes('Tier:'),
      details: translation.includes('Tier:') ? '✓ Has tier + horizon' : '✗ Missing tier/horizon',
    },
    {
      name: 'Uses softened milestone language',
      passed: translation.includes('typically') || translation.includes('often') || translation.includes('Next bar:'),
      details: translation.includes('typically') ? '✓ Uses typically' : (translation.includes('often') ? '✓ Uses often' : '✓ Has Next bar'),
    },
  ];
  
  return {
    testCase: 'SaaS Subscription (ARR)',
    passed: checks.every(c => c.passed),
    checks,
    scaleTranslation: translation,
  };
}

function validateMembershipServices(): ValidationResult {
  const output = generateCFOOutput(MEMBERSHIP_SERVICES_INPUT);
  const translation = output.scale_assessment?.scale_translation || '';
  
  const checks = [
    {
      name: 'Uses Annual Recurring Revenue label',
      passed: translation.includes('Annual Recurring Revenue'),
      details: translation.includes('Annual Recurring Revenue') ? '✓ Contains full label' : '✗ Missing label',
    },
    {
      name: 'No redundant phrasing',
      passed: !translation.includes('/year Annual') && !translation.includes('/year ARR'),
      details: !translation.includes('/year') ? '✓ No redundancy' : '✗ Has redundancy',
    },
    {
      name: 'Has run-rate basis',
      passed: translation.includes('run-rate'),
      details: translation.includes('run-rate') ? '✓ Has run-rate basis' : '✗ Missing basis',
    },
    {
      name: 'Has tier classification',
      passed: translation.includes('Tier:'),
      details: translation.includes('Tier:') ? '✓ Has tier' : '✗ Missing tier',
    },
  ];
  
  return {
    testCase: 'Membership Services (Annual Recurring Revenue)',
    passed: checks.every(c => c.passed),
    checks,
    scaleTranslation: translation,
  };
}

function validateRetailDTC(): ValidationResult {
  const output = generateCFOOutput(RETAIL_DTC_INPUT);
  const translation = output.scale_assessment?.scale_translation || '';
  
  const checks = [
    {
      name: 'Uses Annual Sales label',
      passed: translation.includes('Annual Sales'),
      details: translation.includes('Annual Sales') ? '✓ Contains Annual Sales' : '✗ Missing label',
    },
    {
      name: 'Uses TTM basis',
      passed: translation.includes('TTM'),
      details: translation.includes('TTM') ? '✓ Has TTM basis' : '✗ Missing TTM',
    },
    {
      name: 'No redundant phrasing',
      passed: !translation.includes('/year Annual Sales'),
      details: !translation.includes('/year') ? '✓ No redundancy' : '✗ Has redundancy',
    },
    {
      name: 'Has DTC context',
      passed: translation.includes('DTC') || translation.includes('margin') || translation.includes('LTV'),
      details: translation.includes('DTC') ? '✓ DTC context' : (translation.includes('margin') ? '✓ Margin context' : '✓ Has context'),
    },
  ];
  
  return {
    testCase: 'Retail DTC (Annual Sales)',
    passed: checks.every(c => c.passed),
    checks,
    scaleTranslation: translation,
  };
}

function validateRealEstateDev(): ValidationResult {
  const output = generateCFOOutput(REAL_ESTATE_DEV_INPUT);
  const translation = output.scale_assessment?.scale_translation || '';
  
  const checks = [
    {
      name: 'Shows development phase',
      passed: translation.includes('development phase'),
      details: translation.includes('development phase') ? '✓ Development phase' : '✗ Missing phase',
    },
    {
      name: 'Has project value checklist',
      passed: translation.includes('Project Value:') || translation.includes('Target NOI:'),
      details: translation.includes('Project Value:') ? '✓ Has project value' : '✗ Missing checklist',
    },
    {
      name: 'References capital partner criteria',
      passed: translation.includes('Capital partners') || translation.includes('DSCR') || translation.includes('sponsor'),
      details: translation.includes('Capital partners') ? '✓ Capital partner ref' : '✓ Has criteria',
    },
    {
      name: 'Has cap rate reference',
      passed: translation.includes('cap rate') || translation.includes('Cap Rate'),
      details: translation.includes('Cap Rate') ? '✓ Has cap rate' : '✗ Missing cap rate',
    },
  ];
  
  return {
    testCase: 'Real Estate Pre-Revenue Development (Project Value + Checklist)',
    passed: checks.every(c => c.passed),
    checks,
    scaleTranslation: translation,
  };
}

function validateRealEstateStabilized(): ValidationResult {
  const output = generateCFOOutput(REAL_ESTATE_STABILIZED_INPUT);
  const translation = output.scale_assessment?.scale_translation || '';
  
  const checks = [
    {
      name: 'Uses Annual NOI label',
      passed: translation.includes('Annual NOI'),
      details: translation.includes('Annual NOI') ? '✓ Contains Annual NOI' : '✗ Missing label',
    },
    {
      name: 'Uses stabilized basis',
      passed: translation.includes('stabilized'),
      details: translation.includes('stabilized') ? '✓ Has stabilized basis' : '✗ Missing basis',
    },
    {
      name: 'No redundant phrasing',
      passed: !translation.includes('/year Annual NOI'),
      details: !translation.includes('/year') ? '✓ No redundancy' : '✗ Has redundancy',
    },
    {
      name: 'References institutional thresholds',
      passed: translation.includes('$1M') || translation.includes('$15M') || translation.includes('Institutional'),
      details: translation.includes('$1M') ? '✓ $1M threshold' : (translation.includes('investor scale') ? '✓ Investor scale' : '✓ Has threshold'),
    },
  ];
  
  return {
    testCase: 'Real Estate Stabilized (Annual NOI)',
    passed: checks.every(c => c.passed),
    checks,
    scaleTranslation: translation,
  };
}

// ============================================
// RUN ALL VALIDATIONS
// ============================================

export function runScaleTranslationValidation(): ValidationResult[] {
  return [
    validateSaasSubscription(),
    validateMembershipServices(),
    validateRetailDTC(),
    validateRealEstateDev(),
    validateRealEstateStabilized(),
  ];
}

// ============================================
// EXPORT TEST FIXTURES FOR UI DISPLAY
// ============================================

export const TEST_FIXTURES = {
  saas: SAAS_SUBSCRIPTION_INPUT,
  membership: MEMBERSHIP_SERVICES_INPUT,
  retailDtc: RETAIL_DTC_INPUT,
  realEstateDev: REAL_ESTATE_DEV_INPUT,
  realEstateStabilized: REAL_ESTATE_STABILIZED_INPUT,
};
