/**
 * ============================================
 * FINANCIAL ENGINE — Credit Economy Calculator
 * ============================================
 * 
 * Platform-specific credit economy modeling.
 * Tracks credit earn/burn dynamics and AI cost exposure.
 * 
 * This is particularly relevant for membership/SaaS platforms
 * that use virtual currency (credits, points, tokens).
 */

import type { CreditEconomyConfig, CreditProjection } from '../types';

// ============================================\\
// VIRAL GROWTH SCENARIOS
// ============================================\\

export interface ViralScenario {
  name: string;
  kFactor: number;
  conversionRate: number;
  referralsPerUser: number;
}

export const VIRAL_SCENARIOS: ViralScenario[] = [
  { name: 'Conservative', kFactor: 0.5, conversionRate: 10, referralsPerUser: 1.0 },
  { name: 'Moderate', kFactor: 0.8, conversionRate: 20, referralsPerUser: 2.0 },
  { name: 'Viral', kFactor: 1.2, conversionRate: 30, referralsPerUser: 3.0 },
  { name: 'Highly Viral', kFactor: 2.0, conversionRate: 40, referralsPerUser: 5.0 },
];

// ============================================\\
// MONTHLY CREDIT CALCULATIONS
// ============================================\\

export interface MonthlyCredits {
  earned_from_engagement: number;
  earned_one_time: number;
  earned_from_referrals: number;
  monthly_earn: number;
  burned: number;
  net_monthly: number;
}

/**
 * Calculate monthly credit dynamics per user
 */
export function calculateMonthlyCredits(
  config: CreditEconomyConfig,
  scenario: ViralScenario
): MonthlyCredits {
  // Engagement-based earning
  const earnedFromEngagement =
    (config.earn_daily_login * config.logins_per_month) +
    (config.earn_video * config.videos_per_month) +
    (config.earn_session * config.sessions_per_month) +
    (config.earn_mentor_chat * config.chats_per_month);
  
  // One-time earning (amortized)
  const earnedOneTime = config.earn_signup + config.earn_assessment + config.earn_profile;
  
  // Referral-based earning
  const earnedFromReferrals = scenario.referralsPerUser *
    (config.earn_referral_click * 5 + config.earn_referral_signup);
  
  // Credits burned
  const burned =
    (config.burn_mentor_chat * config.chats_per_month) +
    (config.burn_connection * config.connections_per_month);
  
  // Amortize one-time earning over 12 months
  const monthlyEarn = earnedFromEngagement + earnedFromReferrals + (earnedOneTime / 12);
  
  return {
    earned_from_engagement: earnedFromEngagement,
    earned_one_time: earnedOneTime,
    earned_from_referrals: earnedFromReferrals,
    monthly_earn: monthlyEarn,
    burned,
    net_monthly: monthlyEarn - burned,
  };
}

// ============================================\\
// CREDIT ECONOMY PROJECTION
// ============================================\\

export interface CreditProjectionInputs {
  config: CreditEconomyConfig;
  scenario: ViralScenario;
  starting_users: number;
  starting_credits: number;
  projection_months: number;
  churn_rate: number;
}

/**
 * Project credit economy over time
 */
export function projectCreditEconomy(inputs: CreditProjectionInputs): CreditProjection[] {
  const { config, scenario, starting_users, starting_credits, projection_months, churn_rate } = inputs;
  
  const monthlyCredits = calculateMonthlyCredits(config, scenario);
  const projections: CreditProjection[] = [];
  
  let users = starting_users;
  let totalCredits = starting_credits;
  
  for (let m = 1; m <= projection_months; m++) {
    // User growth
    const newUsers = Math.round(users * scenario.referralsPerUser * (scenario.conversionRate / 100));
    const churned = Math.round(users * (churn_rate / 100));
    users = users + newUsers - churned;
    
    // New user credits
    const newUserCredits = newUsers * (config.earn_signup + config.earn_assessment * 0.5);
    
    // Existing user monthly credits
    const existingUserCredits = (users - newUsers) * monthlyCredits.net_monthly;
    
    // Credit totals
    const creditsEarned = newUserCredits + (users * monthlyCredits.monthly_earn);
    const creditsBurned = users * monthlyCredits.burned;
    totalCredits += newUserCredits + existingUserCredits;
    
    // AI costs (usage-based variable costs)
    const aiCosts = (users * config.chats_per_month * config.ai_cost_per_chat) +
      (newUsers * 0.4 * config.ai_cost_per_assessment); // 40% take assessment
    
    const creditsPerUser = totalCredits / users;
    const isInflationary = creditsPerUser > 500; // Warning threshold
    
    // Credit liability (potential AI cost if all credits redeemed for voice)
    const creditLiability = totalCredits * config.ai_cost_per_chat;
    
    // Health score (0-100): balance of earn/burn
    const healthScore = Math.max(0, Math.min(100,
      50 + (monthlyCredits.burned / monthlyCredits.monthly_earn * 50) -
      (creditsPerUser > 1000 ? 30 : 0)
    ));
    
    projections.push({
      month: m,
      users,
      new_users: newUsers,
      total_credits: Math.round(totalCredits),
      credits_per_user: Math.round(creditsPerUser),
      credits_earned: Math.round(creditsEarned),
      credits_burned: Math.round(creditsBurned),
      net_credits: Math.round(creditsEarned - creditsBurned),
      ai_costs: Math.round(aiCosts),
      credit_liability: Math.round(creditLiability),
      health_score: Math.round(healthScore),
      is_inflationary: isInflationary,
    });
  }
  
  return projections;
}

// ============================================\\
// HEALTH INDICATORS
// ============================================\\

export interface CreditHealthIndicators {
  earn_burn_ratio: number;
  credits_per_user: number;
  liability_ratio: number;
  health_status: 'healthy' | 'warning' | 'critical';
  recommendations: string[];
}

/**
 * Calculate credit economy health indicators
 */
export function calculateCreditHealth(
  monthlyCredits: MonthlyCredits,
  totalCredits: number,
  totalUsers: number,
  monthlyRevenue: number
): CreditHealthIndicators {
  const earnBurnRatio = monthlyCredits.burned > 0
    ? monthlyCredits.monthly_earn / monthlyCredits.burned
    : Infinity;
  
  const creditsPerUser = totalUsers > 0 ? totalCredits / totalUsers : 0;
  
  // Assume each credit could cost ~$0.01 if fully redeemed for AI
  const potentialLiability = totalCredits * 0.01;
  const liabilityRatio = monthlyRevenue > 0
    ? potentialLiability / monthlyRevenue
    : Infinity;
  
  // Determine health status
  let healthStatus: 'healthy' | 'warning' | 'critical';
  const recommendations: string[] = [];
  
  if (earnBurnRatio < 0.8 && creditsPerUser < 300 && liabilityRatio < 1) {
    healthStatus = 'healthy';
  } else if (earnBurnRatio > 2 || creditsPerUser > 500 || liabilityRatio > 2) {
    healthStatus = 'critical';
    if (earnBurnRatio > 2) {
      recommendations.push('Earning rate is too high relative to burn. Consider reducing earn rates or adding more burn opportunities.');
    }
    if (creditsPerUser > 500) {
      recommendations.push('Credit accumulation is high. Users may be hoarding credits, indicating low perceived value of burn options.');
    }
    if (liabilityRatio > 2) {
      recommendations.push('Credit liability exceeds 2x monthly revenue. Consider limiting credit earn rates or adding expiration.');
    }
  } else {
    healthStatus = 'warning';
    if (earnBurnRatio > 1.5) {
      recommendations.push('Earn rate is outpacing burn rate. Monitor credit accumulation.');
    }
    if (creditsPerUser > 300) {
      recommendations.push('Credits per user trending high. Consider promotional burn opportunities.');
    }
  }
  
  return {
    earn_burn_ratio: earnBurnRatio,
    credits_per_user: creditsPerUser,
    liability_ratio: liabilityRatio,
    health_status: healthStatus,
    recommendations,
  };
}

// ============================================\\
// CREDIT ECONOMY SUSTAINABILITY
// ============================================\\

/**
 * Calculate if credit economy is sustainable long-term
 */
export function assessSustainability(projections: CreditProjection[]): {
  is_sustainable: boolean;
  inflection_month?: number;
  max_credits_per_user: number;
  max_liability: number;
  summary: string;
} {
  const maxCreditsPerUser = Math.max(...projections.map(p => p.credits_per_user));
  const maxLiability = Math.max(...projections.map(p => p.credit_liability));
  
  // Find first month where credits per user exceeds 1000 (danger zone)
  const inflectionMonth = projections.find(p => p.credits_per_user > 1000)?.month;
  
  // Check if health score trends down
  const firstHalf = projections.slice(0, Math.floor(projections.length / 2));
  const secondHalf = projections.slice(Math.floor(projections.length / 2));
  const avgHealthFirst = firstHalf.reduce((s, p) => s + p.health_score, 0) / firstHalf.length;
  const avgHealthSecond = secondHalf.reduce((s, p) => s + p.health_score, 0) / secondHalf.length;
  
  const isSustainable = !inflectionMonth && avgHealthSecond >= avgHealthFirst * 0.9;
  
  let summary: string;
  if (isSustainable) {
    summary = 'Credit economy appears sustainable. Earn/burn rates are balanced.';
  } else if (inflectionMonth) {
    summary = `Warning: Credit inflation expected around month ${inflectionMonth}. Consider adjusting earn rates or adding burn incentives.`;
  } else {
    summary = 'Credit economy health is declining. Review earn/burn balance and user behavior assumptions.';
  }
  
  return {
    is_sustainable: isSustainable,
    inflection_month: inflectionMonth,
    max_credits_per_user: maxCreditsPerUser,
    max_liability: maxLiability,
    summary,
  };
}
