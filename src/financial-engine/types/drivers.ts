/**
 * Drivers Mode Types
 * Types for cost drivers, revenue streams, BANXX rules, and virality models
 */

// ============================================
// COST DRIVERS
// ============================================

export interface CostDriver {
  key: string;
  label: string;
  type: 'per_user' | 'per_action' | 'percent_revenue' | 'fixed';
  unit_cost: number;
  monthly_volume?: number; // For per_action types
  enabled: boolean;
}

export interface CostDrivers {
  // AI/API Costs
  ai_minutes?: CostDriver;
  ai_messages?: CostDriver;
  
  // Payment Processing
  payment_processing?: CostDriver;
  
  // Affiliate/Partner
  affiliate_payout?: CostDriver;
  
  // BANXX Specific
  banxx_liability?: CostDriver;
  banxx_redemption?: CostDriver;
  
  // Support
  support_tickets?: CostDriver;
  
  // Custom drivers
  custom?: CostDriver[];
}

export const DEFAULT_COST_DRIVERS: CostDrivers = {
  ai_minutes: {
    key: 'ai_minutes',
    label: 'AI Voice Minutes',
    type: 'per_action',
    unit_cost: 0.08,
    monthly_volume: 0,
    enabled: true,
  },
  ai_messages: {
    key: 'ai_messages',
    label: 'AI Chat Messages',
    type: 'per_action',
    unit_cost: 0.002,
    monthly_volume: 0,
    enabled: true,
  },
  payment_processing: {
    key: 'payment_processing',
    label: 'Payment Processing',
    type: 'percent_revenue',
    unit_cost: 0.029,
    enabled: true,
  },
  affiliate_payout: {
    key: 'affiliate_payout',
    label: 'Affiliate Payout',
    type: 'percent_revenue',
    unit_cost: 0.20,
    enabled: false,
  },
  banxx_liability: {
    key: 'banxx_liability',
    label: 'BANXX Issued (Liability)',
    type: 'per_action',
    unit_cost: 0.50,
    monthly_volume: 0,
    enabled: false,
  },
  banxx_redemption: {
    key: 'banxx_redemption',
    label: 'BANXX Redeemed',
    type: 'per_action',
    unit_cost: 1.00,
    monthly_volume: 0,
    enabled: false,
  },
  support_tickets: {
    key: 'support_tickets',
    label: 'Support Tickets',
    type: 'per_action',
    unit_cost: 15.00,
    monthly_volume: 0,
    enabled: true,
  },
};

// ============================================
// REVENUE STREAMS
// ============================================

export interface RevenueStream {
  key: string;
  label: string;
  type: 'subscription' | 'one_time' | 'usage_based' | 'affiliate';
  price: number;
  monthly_units?: number; // For one_time/usage
  conversion_rate?: number; // For funnels
  enabled: boolean;
}

export interface RevenueStreams {
  // Core revenue
  membership_subscription?: RevenueStream;
  
  // One-time
  assessment_sales?: RevenueStream;
  upsells?: RevenueStream;
  
  // Enterprise
  enterprise_contracts?: RevenueStream;
  
  // Usage-based
  usage_fees?: RevenueStream;
  
  // Affiliate
  affiliate_revenue?: RevenueStream;
  
  // Custom
  custom?: RevenueStream[];
}

export const DEFAULT_REVENUE_STREAMS: RevenueStreams = {
  membership_subscription: {
    key: 'membership_subscription',
    label: 'Membership Subscription',
    type: 'subscription',
    price: 49,
    enabled: true,
  },
  assessment_sales: {
    key: 'assessment_sales',
    label: 'Assessment Sales',
    type: 'one_time',
    price: 199,
    monthly_units: 0,
    enabled: false,
  },
  upsells: {
    key: 'upsells',
    label: 'Upsells & Add-ons',
    type: 'one_time',
    price: 99,
    monthly_units: 0,
    enabled: false,
  },
  enterprise_contracts: {
    key: 'enterprise_contracts',
    label: 'Enterprise Contracts',
    type: 'one_time',
    price: 10000,
    monthly_units: 0,
    enabled: false,
  },
  usage_fees: {
    key: 'usage_fees',
    label: 'Usage Fees',
    type: 'usage_based',
    price: 0,
    monthly_units: 0,
    enabled: false,
  },
  affiliate_revenue: {
    key: 'affiliate_revenue',
    label: 'Affiliate Revenue',
    type: 'affiliate',
    price: 0,
    conversion_rate: 0.02,
    enabled: false,
  },
};

// ============================================
// BANXX RULES
// ============================================

export interface BanxxRules {
  enabled: boolean;
  credits_per_signup: number;
  credits_per_referral: number;
  credits_per_subscription: number;
  redemption_value: number; // $ per credit when redeemed
  liability_factor: number; // % of credits expected to be redeemed
  monthly_cap_per_user: number;
}

export const DEFAULT_BANXX_RULES: BanxxRules = {
  enabled: false,
  credits_per_signup: 50,
  credits_per_referral: 10,
  credits_per_subscription: 5,
  redemption_value: 1.00,
  liability_factor: 0.30,
  monthly_cap_per_user: 100,
};

// ============================================
// VIRALITY MODEL
// ============================================

export interface ViralityModel {
  enabled: boolean;
  referral_rate: number; // % of users who refer
  referrals_per_referrer: number; // avg referrals per referrer
  referral_conversion_rate: number; // % of referrals that sign up
  viral_coefficient: number; // k-factor (auto-calculated)
  time_to_refer_days: number;
}

export const DEFAULT_VIRALITY_MODEL: ViralityModel = {
  enabled: false,
  referral_rate: 0.05,
  referrals_per_referrer: 2,
  referral_conversion_rate: 0.25,
  viral_coefficient: 0.025,
  time_to_refer_days: 30,
};

// ============================================
// MODEL BLUEPRINT
// ============================================

export interface ModelBlueprint {
  // Meta
  version: string;
  created_at: string;
  
  // Detected modules
  modules: {
    saas_membership: boolean;
    marketplace_affiliate: boolean;
    services: boolean;
    manufacturing: boolean;
    real_estate_capex: boolean;
    banxx_loyalty: boolean;
    virality_referrals: boolean;
  };
  
  // Drivers
  cost_drivers: CostDrivers;
  revenue_streams: RevenueStreams;
  banxx_rules: BanxxRules;
  virality_model: ViralityModel;
  
  // Computed defaults
  recommended_assumptions: {
    growth_rate_monthly: number;
    churn_rate_monthly: number;
    arpu: number;
    fixed_costs_monthly: number;
    projection_months: number;
  };
}

export const createEmptyBlueprint = (): ModelBlueprint => ({
  version: '1.0',
  created_at: new Date().toISOString(),
  modules: {
    saas_membership: false,
    marketplace_affiliate: false,
    services: false,
    manufacturing: false,
    real_estate_capex: false,
    banxx_loyalty: false,
    virality_referrals: false,
  },
  cost_drivers: DEFAULT_COST_DRIVERS,
  revenue_streams: DEFAULT_REVENUE_STREAMS,
  banxx_rules: DEFAULT_BANXX_RULES,
  virality_model: DEFAULT_VIRALITY_MODEL,
  recommended_assumptions: {
    growth_rate_monthly: 0.08,
    churn_rate_monthly: 0.04,
    arpu: 49,
    fixed_costs_monthly: 50000,
    projection_months: 36,
  },
});

// ============================================
// DRIVERS MODE CALCULATION
// ============================================

export interface DriversProjectionInput {
  month: number;
  users: number;
  revenue: number;
  cost_drivers: CostDrivers;
  banxx_rules: BanxxRules;
  virality_model: ViralityModel;
  new_users_base: number;
}

export function calculateVariableCostsFromDrivers(input: DriversProjectionInput): number {
  const { users, revenue, cost_drivers, banxx_rules, virality_model, new_users_base } = input;
  let total = 0;

  // AI Minutes
  if (cost_drivers.ai_minutes?.enabled) {
    const volume = cost_drivers.ai_minutes.monthly_volume || (users * 5); // default 5 min/user
    total += volume * cost_drivers.ai_minutes.unit_cost;
  }

  // AI Messages
  if (cost_drivers.ai_messages?.enabled) {
    const volume = cost_drivers.ai_messages.monthly_volume || (users * 20); // default 20 msg/user
    total += volume * cost_drivers.ai_messages.unit_cost;
  }

  // Payment Processing (% of revenue)
  if (cost_drivers.payment_processing?.enabled) {
    total += revenue * cost_drivers.payment_processing.unit_cost;
  }

  // Affiliate Payout (% of revenue)
  if (cost_drivers.affiliate_payout?.enabled) {
    total += revenue * cost_drivers.affiliate_payout.unit_cost;
  }

  // BANXX Liability
  if (banxx_rules.enabled && cost_drivers.banxx_liability?.enabled) {
    const credits_issued = new_users_base * banxx_rules.credits_per_signup + 
                           users * banxx_rules.credits_per_referral * 0.05; // 5% referral rate
    total += credits_issued * banxx_rules.liability_factor * banxx_rules.redemption_value;
  }

  // BANXX Redemption
  if (banxx_rules.enabled && cost_drivers.banxx_redemption?.enabled) {
    const volume = cost_drivers.banxx_redemption.monthly_volume || (users * 2);
    total += volume * cost_drivers.banxx_redemption.unit_cost;
  }

  // Support Tickets
  if (cost_drivers.support_tickets?.enabled) {
    const volume = cost_drivers.support_tickets.monthly_volume || (users * 0.1); // 10% ticket rate
    total += volume * cost_drivers.support_tickets.unit_cost;
  }

  // Custom drivers
  if (cost_drivers.custom) {
    for (const driver of cost_drivers.custom) {
      if (!driver.enabled) continue;
      switch (driver.type) {
        case 'per_user':
          total += users * driver.unit_cost;
          break;
        case 'per_action':
          total += (driver.monthly_volume || 0) * driver.unit_cost;
          break;
        case 'percent_revenue':
          total += revenue * driver.unit_cost;
          break;
        case 'fixed':
          total += driver.unit_cost;
          break;
      }
    }
  }

  return total;
}

export function calculateRevenueFromStreams(
  streams: RevenueStreams,
  users: number
): { total: number; breakdown: Record<string, number> } {
  const breakdown: Record<string, number> = {};
  let total = 0;

  // Membership subscription
  if (streams.membership_subscription?.enabled) {
    const rev = users * streams.membership_subscription.price;
    breakdown.membership = rev;
    total += rev;
  }

  // Assessment sales
  if (streams.assessment_sales?.enabled) {
    const rev = (streams.assessment_sales.monthly_units || 0) * streams.assessment_sales.price;
    breakdown.assessments = rev;
    total += rev;
  }

  // Upsells
  if (streams.upsells?.enabled) {
    const rev = (streams.upsells.monthly_units || 0) * streams.upsells.price;
    breakdown.upsells = rev;
    total += rev;
  }

  // Enterprise
  if (streams.enterprise_contracts?.enabled) {
    const rev = (streams.enterprise_contracts.monthly_units || 0) * streams.enterprise_contracts.price;
    breakdown.enterprise = rev;
    total += rev;
  }

  // Usage fees (usage_based = monthly_units * price)
  if (streams.usage_fees?.enabled) {
    const rev = (streams.usage_fees.monthly_units || 0) * streams.usage_fees.price;
    breakdown.usage_fees = rev;
    total += rev;
  }

  // Affiliate
  if (streams.affiliate_revenue?.enabled) {
    const rev = streams.affiliate_revenue.price || 0;
    breakdown.affiliate = rev;
    total += rev;
  }

  // Custom streams
  if (streams.custom) {
    for (const stream of streams.custom) {
      if (!stream.enabled) continue;
      let rev = 0;
      switch (stream.type) {
        case 'subscription':
          rev = users * stream.price;
          break;
        case 'one_time':
        case 'usage_based':
          rev = (stream.monthly_units || 0) * stream.price;
          break;
        case 'affiliate':
          rev = stream.price || 0;
          break;
      }
      breakdown[stream.key] = rev;
      total += rev;
    }
  }

  return { total, breakdown };
}

export function calculateViralUsers(
  model: ViralityModel,
  currentUsers: number,
  monthIndex: number
): number {
  if (!model.enabled) return 0;
  
  // Viral users = current users * referral_rate * referrals_per_referrer * conversion_rate
  const viralCoefficient = model.referral_rate * model.referrals_per_referrer * model.referral_conversion_rate;
  
  // Only start viral growth after first month
  if (monthIndex === 0) return 0;
  
  return Math.round(currentUsers * viralCoefficient);
}
