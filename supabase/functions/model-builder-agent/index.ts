import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// ============================================
// CANONICAL MODULE KEYS
// Must match ModelBlueprint.modules in drivers.ts
// ============================================
const CANONICAL_MODULE_KEYS = {
  saas_membership: 'saas_membership',
  marketplace_affiliate: 'marketplace_affiliate',
  services: 'services',
  manufacturing: 'manufacturing',
  real_estate_capex: 'real_estate_capex',
  banxx_loyalty: 'banxx_loyalty',
  virality_referrals: 'virality_referrals',
  // Additional operational modules (not in ModelBlueprint.modules but used for cost drivers)
  usage_based: 'usage_based',
  enterprise: 'enterprise',
  payment_processing: 'payment_processing',
} as const;

// Synonym mapping for legacy/alternative keys
const MODULE_SYNONYMS: Record<string, string> = {
  // Legacy keys -> Canonical keys
  'saas_recurring': CANONICAL_MODULE_KEYS.saas_membership,
  'marketplace': CANONICAL_MODULE_KEYS.marketplace_affiliate,
  'loyalty_program': CANONICAL_MODULE_KEYS.banxx_loyalty,
  'referral_viral': CANONICAL_MODULE_KEYS.virality_referrals,
  'real_estate': CANONICAL_MODULE_KEYS.real_estate_capex,
};

// Normalize module key to canonical form
function normalizeModuleKey(key: string): string {
  return MODULE_SYNONYMS[key] || key;
}

// Format large numbers with K/M suffix for readability
function formatVolume(num: number): string {
  if (num >= 1000000) {
    return `${(num / 1000000).toFixed(1)}M`.replace('.0M', 'M');
  } else if (num >= 1000) {
    return `${(num / 1000).toFixed(1)}K`.replace('.0K', 'K');
  }
  return num.toString();
}

// Model modules that can be detected and included
const MODEL_MODULES = {
  saas_membership: {
    keywords: ['subscription', 'saas', 'monthly', 'recurring', 'mrr', 'arr', 'membership'],
    question: 'Do you have a subscription or recurring revenue model?',
    drivers: ['churn_rate', 'expansion_revenue', 'contraction']
  },
  marketplace_affiliate: {
    keywords: ['marketplace', 'platform', 'two-sided', 'take rate', 'commission', 'affiliate'],
    question: 'Do you operate a marketplace or platform with transaction fees?',
    drivers: ['gmv', 'take_rate', 'buyer_acquisition', 'seller_acquisition']
  },
  usage_based: {
    keywords: ['usage', 'consumption', 'metered', 'api', 'per-call', 'credits'],
    question: 'Do you charge based on usage or consumption?',
    drivers: ['usage_per_user', 'price_per_unit', 'overage_rate']
  },
  enterprise: {
    keywords: ['enterprise', 'b2b', 'contract', 'annual', 'seats', 'license'],
    question: 'Do you sell to enterprises with annual contracts?',
    drivers: ['contract_value', 'sales_cycle', 'expansion_seats']
  },
  real_estate_capex: {
    keywords: ['real estate', 'property', 'rental', 'lease', 'units', 'occupancy'],
    question: 'Do you have a real estate or property-based model?',
    drivers: ['occupancy_rate', 'rent_per_unit', 'property_expenses']
  },
  banxx_loyalty: {
    keywords: ['loyalty', 'points', 'rewards', 'banxx', 'credits', 'gamification'],
    question: 'Do you have a loyalty or rewards program?',
    drivers: ['redemption_rate', 'point_value', 'breakage']
  },
  virality_referrals: {
    keywords: ['referral', 'viral', 'word of mouth', 'k-factor', 'invite'],
    question: 'Do you rely on referrals or viral growth?',
    drivers: ['referral_rate', 'conversion_rate', 'k_factor']
  },
  payment_processing: {
    keywords: ['payment', 'stripe', 'processing', 'transaction fee'],
    question: 'Do you process payments and incur transaction fees?',
    drivers: ['processing_rate', 'fixed_fee_per_txn']
  },
  services: {
    keywords: ['service', 'consulting', 'hourly', 'project', 'billable'],
    question: 'Do you offer professional services or consulting?',
    drivers: ['hourly_rate', 'utilization', 'project_value']
  },
  manufacturing: {
    keywords: ['manufacturing', 'product', 'inventory', 'cogs', 'wholesale'],
    question: 'Do you manufacture or sell physical products?',
    drivers: ['cogs', 'inventory_turns', 'wholesale_margin']
  }
};

const CONVERSATION_STATES = {
  INITIAL: 'initial',
  DETECTING_MODULES: 'detecting_modules',
  COLLECTING_INPUTS: 'collecting_inputs',
  AWAITING_MODULE_ADDITION: 'awaiting_module_addition',
  GENERATING_BLUEPRINT: 'generating_blueprint',
  CONFIRMING_PATCH: 'confirming_patch',
  COMPLETE: 'complete',
};

// Clarification keywords that indicate a question rather than refusal
const CLARIFICATION_INDICATORS = [
  '?',
  'include',
  'usage',
  'fees',
  'how',
  'what about',
  'does this',
  'will this',
  'can i',
  'should i',
  'what if',
  'explain',
  'tell me',
  'mean',
  'difference',
  'between',
  'which',
  'why',
  'when',
  'where',
];

interface ExtractedSignals {
  affiliate_payout_percent?: number;
  payment_processing_percent?: number;
  membership_price_monthly?: number;
  membership_price_yearly?: number;
  arpu?: number;
  cac?: number;
  churn_rate?: number;
  growth_rate?: number;
  price_per_seat?: number;
  price_per_api_call?: number;
  price_per_minute?: number;
  // Volume extraction for usage-based pricing
  monthly_api_calls?: number;
  monthly_minutes?: number;
  monthly_usage_units?: number;
  // BANXX signals
  banxx_signup_bonus?: number;
  banxx_referral_bonus?: number;
  banxx_redemption_rate?: number;
  banxx_cost_per_credit?: number;
  banxx_subscription_bonus?: number;
  banxx_monthly_cap?: number;
  // Virality signals
  referral_rate?: number;
  referrals_per_referrer?: number;
  referral_conversion_rate?: number;
  time_to_refer_days?: number;
  // Other signals
  take_rate?: number;
  fixed_costs?: number;
  starting_users?: number;
  support_ticket_cost?: number;
  support_ticket_volume?: number;
  // Flags for "yes" mentions without numbers
  wants_affiliate?: boolean;
  wants_usage_based?: boolean;
}

interface ConversationContext {
  state: string;
  detected_modules: string[];
  collected_data: Record<string, any>;
  questions_asked: number;
  assessment_summary?: string;
  pending_blueprint?: any;
  pending_signals?: ExtractedSignals;
  pending_changes?: string[];
  pending_module_addition?: string; // Module awaiting user confirmation
  pending_module_followup?: string; // Follow-up question for module
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  // DEPRECATION WARNING - Log on every request
  console.warn("[DEPRECATED] model-builder-agent is deprecated. Use agent-gateway with agent='model_builder' instead.");

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(
        JSON.stringify({ error: "Unauthorized" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY")!;
    const token = authHeader.replace("Bearer ", "");
    
    // Create client with user's auth token - respects RLS
    const supabase = createClient(supabaseUrl, anonKey, {
      global: { headers: { Authorization: `Bearer ${token}` } }
    });

    // Validate JWT and get user
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      console.error("Auth error:", authError);
      throw new Error("Unauthorized");
    }

    const userId = user.id;
    const body = await req.json();
    const { capability, message, context, businessConfigId, business_config_id } = body;
    const configId = businessConfigId || business_config_id;

    console.log(`[model-builder-agent] DEPRECATED - capability=${capability}, userId=${userId}, state=${context?.state}`);

    switch (capability) {
      case 'detect_model_components':
        return detectModelComponents(supabase, userId, configId, message);
      
      case 'collect_missing_inputs':
        return collectMissingInputs(supabase, userId, context, message);
      
      case 'generate_blueprint':
        return generateBlueprint(supabase, userId, configId, context);
      
      case 'chat':
        return handleChat(supabase, userId, configId, context, message);
      
      case 'save_blueprint':
        // Redirect to generate_blueprint
        return generateBlueprint(supabase, userId, configId, context);
      
      default:
        return new Response(
          JSON.stringify({ error: `Unknown capability: ${capability}` }),
          { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
    }
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    console.error("[model-builder-agent] Error:", errorMessage);
    return new Response(
      JSON.stringify({ error: errorMessage }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});

// ============================================
// Extract Signals from Freeform Message
// ============================================
function extractSignals(message: string): ExtractedSignals {
  const signals: ExtractedSignals = {};
  const messageLower = message.toLowerCase();

  // Affiliate payout percentage (e.g., "20% affiliate", "affiliate 15%", "20 percent commission")
  const affiliatePatterns = [
    /(\d+(?:\.\d+)?)\s*%?\s*(?:affiliate|commission|payout|referral\s*(?:fee|payout))/i,
    /(?:affiliate|commission|payout|referral\s*(?:fee|payout))\s*(?:of\s*)?(\d+(?:\.\d+)?)\s*%?/i,
  ];
  for (const pattern of affiliatePatterns) {
    const match = message.match(pattern);
    if (match) {
      signals.affiliate_payout_percent = parseFloat(match[1]) / 100;
      break;
    }
  }

  // Check for "yes affiliate" without numbers
  if (!signals.affiliate_payout_percent && 
      (messageLower.includes('yes affiliate') || 
       messageLower.includes('affiliate yes') ||
       (messageLower.includes('yes') && messageLower.includes('affiliate')))) {
    signals.wants_affiliate = true;
  }

  // Payment processing percentage (e.g., "2.9% processing", "stripe 2.9%", "3% transaction fee")
  const paymentPatterns = [
    /(\d+(?:\.\d+)?)\s*%?\s*(?:payment|processing|transaction|stripe|paypal)/i,
    /(?:payment|processing|transaction|stripe|paypal)\s*(?:fee\s*(?:of\s*)?)?(\d+(?:\.\d+)?)\s*%?/i,
  ];
  for (const pattern of paymentPatterns) {
    const match = message.match(pattern);
    if (match) {
      signals.payment_processing_percent = parseFloat(match[1]) / 100;
      break;
    }
  }

  // Membership price monthly (e.g., "$49/mo", "$197 per month", "49 dollars monthly")
  const monthlyPricePatterns = [
    /\$\s*(\d+(?:\.\d+)?)\s*(?:\/|\s*per\s*)?\s*(?:mo|month|monthly)/i,
    /(\d+(?:\.\d+)?)\s*(?:dollars?|usd)\s*(?:\/|\s*per\s*)?\s*(?:mo|month|monthly)/i,
    /(?:monthly|mo)\s*(?:price|fee|cost|subscription)?\s*(?:of\s*)?\$?\s*(\d+(?:\.\d+)?)/i,
  ];
  for (const pattern of monthlyPricePatterns) {
    const match = message.match(pattern);
    if (match) {
      signals.membership_price_monthly = parseFloat(match[1]);
      break;
    }
  }

  // Membership price yearly (e.g., "$499/yr", "$1997 per year", "annual subscription $997")
  const yearlyPricePatterns = [
    /\$\s*(\d+(?:\.\d+)?)\s*(?:\/|\s*per\s*)?\s*(?:yr|year|yearly|annual)/i,
    /(\d+(?:\.\d+)?)\s*(?:dollars?|usd)\s*(?:\/|\s*per\s*)?\s*(?:yr|year|yearly|annual)/i,
    /(?:yearly|annual|yr)\s*(?:price|fee|cost|subscription)?\s*(?:of\s*)?\$?\s*(\d+(?:\.\d+)?)/i,
  ];
  for (const pattern of yearlyPricePatterns) {
    const match = message.match(pattern);
    if (match) {
      signals.membership_price_yearly = parseFloat(match[1]);
      break;
    }
  }

  // ARPU (e.g., "ARPU $49", "$75 arpu", "average revenue $100")
  const arpuPatterns = [
    /arpu\s*(?:of\s*)?\$?\s*(\d+(?:\.\d+)?)/i,
    /\$\s*(\d+(?:\.\d+)?)\s*arpu/i,
    /average\s*revenue\s*(?:per\s*user)?\s*(?:of\s*)?\$?\s*(\d+(?:\.\d+)?)/i,
  ];
  for (const pattern of arpuPatterns) {
    const match = message.match(pattern);
    if (match) {
      signals.arpu = parseFloat(match[1]);
      break;
    }
  }

  // CAC (e.g., "CAC $50", "$30 cac", "customer acquisition cost $75")
  const cacPatterns = [
    /cac\s*(?:of\s*)?\$?\s*(\d+(?:\.\d+)?)/i,
    /\$\s*(\d+(?:\.\d+)?)\s*cac/i,
    /(?:customer\s*)?acquisition\s*cost\s*(?:of\s*)?\$?\s*(\d+(?:\.\d+)?)/i,
  ];
  for (const pattern of cacPatterns) {
    const match = message.match(pattern);
    if (match) {
      signals.cac = parseFloat(match[1]);
      break;
    }
  }

  // Churn rate (e.g., "5% churn", "churn 3%", "monthly churn of 2%")
  const churnPatterns = [
    /(\d+(?:\.\d+)?)\s*%?\s*churn/i,
    /churn\s*(?:rate\s*)?(?:of\s*)?(\d+(?:\.\d+)?)\s*%?/i,
  ];
  for (const pattern of churnPatterns) {
    const match = message.match(pattern);
    if (match) {
      signals.churn_rate = parseFloat(match[1]) / 100;
      break;
    }
  }

  // Growth rate (e.g., "10% growth", "growth 8%", "monthly growth of 15%")
  const growthPatterns = [
    /(\d+(?:\.\d+)?)\s*%?\s*(?:monthly\s*)?growth/i,
    /(?:monthly\s*)?growth\s*(?:rate\s*)?(?:of\s*)?(\d+(?:\.\d+)?)\s*%?/i,
  ];
  for (const pattern of growthPatterns) {
    const match = message.match(pattern);
    if (match) {
      signals.growth_rate = parseFloat(match[1]) / 100;
      break;
    }
  }

  // Price per seat (e.g., "$10/seat", "$25 per seat", "seat price $15")
  const seatPatterns = [
    /\$\s*(\d+(?:\.\d+)?)\s*(?:\/|\s*per\s*)\s*seat/i,
    /(\d+(?:\.\d+)?)\s*(?:dollars?|usd)\s*(?:\/|\s*per\s*)\s*seat/i,
    /seat\s*(?:price|cost)?\s*(?:of\s*)?\$?\s*(\d+(?:\.\d+)?)/i,
  ];
  for (const pattern of seatPatterns) {
    const match = message.match(pattern);
    if (match) {
      signals.price_per_seat = parseFloat(match[1]);
      break;
    }
  }

  // Price per API call (e.g., "$0.001 per call", "$0.01/api call", "api pricing $0.005")
  const apiPatterns = [
    /\$\s*(\d+(?:\.\d+)?)\s*(?:\/|\s*per\s*)\s*(?:api\s*)?call/i,
    /(?:api\s*)?(?:call\s*)?(?:price|cost|pricing)\s*(?:of\s*)?\$?\s*(\d+(?:\.\d+)?)/i,
  ];
  for (const pattern of apiPatterns) {
    const match = message.match(pattern);
    if (match) {
      signals.price_per_api_call = parseFloat(match[1]);
      break;
    }
  }

  // Monthly API call volume (e.g., "2M calls/month", "500k api calls per month", "1 million calls monthly")
  const apiVolumePatterns = [
    /(\d+(?:,\d{3})*(?:\.\d+)?)\s*(k|m|million|thousand)?\s*(?:api\s*)?calls?\s*(?:\/|\s*per\s*)\s*(?:mo|month|monthly)/i,
    /(\d+(?:,\d{3})*(?:\.\d+)?)\s*(k|m|million|thousand)?\s*(?:api\s*)?calls?\s*(?:a\s*)?month/i,
    /(?:monthly|per\s*month)\s*(?:volume|usage)?\s*(?:of\s*)?(\d+(?:,\d{3})*(?:\.\d+)?)\s*(k|m|million|thousand)?\s*(?:api\s*)?calls?/i,
  ];
  for (const pattern of apiVolumePatterns) {
    const match = message.match(pattern);
    if (match) {
      let volume = parseFloat(match[1].replace(/,/g, ''));
      const multiplier = match[2]?.toLowerCase();
      if (multiplier === 'k' || multiplier === 'thousand') volume *= 1000;
      else if (multiplier === 'm' || multiplier === 'million') volume *= 1000000;
      signals.monthly_api_calls = volume;
      break;
    }
  }

  // Price per minute (e.g., "$0.10/min", "$0.05 per minute", "voice at $0.08/minute")
  const minutePatterns = [
    /\$\s*(\d+(?:\.\d+)?)\s*(?:\/|\s*per\s*)\s*(?:min|minute)/i,
    /(\d+(?:\.\d+)?)\s*(?:cents?|¢)\s*(?:\/|\s*per\s*)\s*(?:min|minute)/i,
    /(?:min|minute)\s*(?:price|cost|rate)?\s*(?:of\s*)?\$?\s*(\d+(?:\.\d+)?)/i,
  ];
  for (const pattern of minutePatterns) {
    const match = message.match(pattern);
    if (match) {
      const value = parseFloat(match[1]);
      // Check if it was in cents
      signals.price_per_minute = messageLower.includes('cent') ? value / 100 : value;
      break;
    }
  }

  // Monthly minutes volume (e.g., "10k minutes/month", "500 minutes monthly")
  const minuteVolumePatterns = [
    /(\d+(?:,\d{3})*(?:\.\d+)?)\s*(k|m|million|thousand)?\s*(?:voice\s*)?(?:min|minute)s?\s*(?:\/|\s*per\s*)\s*(?:mo|month|monthly)/i,
    /(\d+(?:,\d{3})*(?:\.\d+)?)\s*(k|m|million|thousand)?\s*(?:voice\s*)?(?:min|minute)s?\s*(?:a\s*)?month/i,
  ];
  for (const pattern of minuteVolumePatterns) {
    const match = message.match(pattern);
    if (match) {
      let volume = parseFloat(match[1].replace(/,/g, ''));
      const multiplier = match[2]?.toLowerCase();
      if (multiplier === 'k' || multiplier === 'thousand') volume *= 1000;
      else if (multiplier === 'm' || multiplier === 'million') volume *= 1000000;
      signals.monthly_minutes = volume;
      break;
    }
  }

  // Generic usage units volume (e.g., "50k units/month", "100k credits monthly")
  const unitsVolumePatterns = [
    /(\d+(?:,\d{3})*(?:\.\d+)?)\s*(k|m|million|thousand)?\s*(?:unit|credit|request|transaction)s?\s*(?:\/|\s*per\s*)\s*(?:mo|month|monthly)/i,
    /(\d+(?:,\d{3})*(?:\.\d+)?)\s*(k|m|million|thousand)?\s*(?:unit|credit|request|transaction)s?\s*(?:a\s*)?month/i,
  ];
  for (const pattern of unitsVolumePatterns) {
    const match = message.match(pattern);
    if (match) {
      let volume = parseFloat(match[1].replace(/,/g, ''));
      const multiplier = match[2]?.toLowerCase();
      if (multiplier === 'k' || multiplier === 'thousand') volume *= 1000;
      else if (multiplier === 'm' || multiplier === 'million') volume *= 1000000;
      signals.monthly_usage_units = volume;
      break;
    }
  }

  // Support ticket cost (e.g., "$15/ticket", "$20 per support ticket")
  const supportCostPatterns = [
    /\$\s*(\d+(?:\.\d+)?)\s*(?:\/|\s*per\s*)\s*(?:support\s*)?ticket/i,
    /(?:support\s*)?ticket\s*(?:cost|price)?\s*(?:of\s*)?\$?\s*(\d+(?:\.\d+)?)/i,
  ];
  for (const pattern of supportCostPatterns) {
    const match = message.match(pattern);
    if (match) {
      signals.support_ticket_cost = parseFloat(match[1]);
      break;
    }
  }

  // Time to refer (e.g., "30 days to refer", "refers within 2 weeks")
  const timeToReferPatterns = [
    /(\d+)\s*(?:days?)\s*(?:to\s*)?refer/i,
    /refer\s*(?:within\s*)?(\d+)\s*(?:days?|weeks?)/i,
  ];
  for (const pattern of timeToReferPatterns) {
    const match = message.match(pattern);
    if (match) {
      let days = parseInt(match[1]);
      if (messageLower.includes('week')) days *= 7;
      signals.time_to_refer_days = days;
      break;
    }
  }

  // BANXX subscription bonus (e.g., "5 credits per subscription", "5 banxx on subscribe")
  const subscriptionBonusPatterns = [
    /(\d+)\s*(?:credits?|banxx|points?)\s*(?:per\s*|on\s*)?subscri/i,
    /subscri\S*\s*(?:bonus\s*)?(?:of\s*)?(\d+)\s*(?:credits?|banxx|points?)/i,
  ];
  for (const pattern of subscriptionBonusPatterns) {
    const match = message.match(pattern);
    if (match) {
      signals.banxx_subscription_bonus = parseInt(match[1]);
      break;
    }
  }

  // BANXX monthly cap (e.g., "100 credits cap", "max 200 credits/month")
  const capPatterns = [
    /(\d+)\s*(?:credits?|banxx|points?)\s*(?:monthly\s*)?cap/i,
    /(?:max|cap|limit)\s*(?:of\s*)?(\d+)\s*(?:credits?|banxx|points?)/i,
  ];
  for (const pattern of capPatterns) {
    const match = message.match(pattern);
    if (match) {
      signals.banxx_monthly_cap = parseInt(match[1]);
      break;
    }
  }

  // BANXX signup bonus (e.g., "50 credits signup", "signup bonus 100 banxx", "100 credits on signup")
  const signupBonusPatterns = [
    /(\d+)\s*(?:credits?|banxx|points?)\s*(?:on\s*)?(?:sign\s*up|signup|registration)/i,
    /(?:sign\s*up|signup|registration)\s*(?:bonus\s*)?(?:of\s*)?(\d+)\s*(?:credits?|banxx|points?)/i,
  ];
  for (const pattern of signupBonusPatterns) {
    const match = message.match(pattern);
    if (match) {
      signals.banxx_signup_bonus = parseInt(match[1]);
      break;
    }
  }

  // BANXX referral bonus (e.g., "10 credits per referral", "referral bonus 25 banxx")
  const referralBonusPatterns = [
    /(\d+)\s*(?:credits?|banxx|points?)\s*(?:per\s*)?referral/i,
    /referral\s*(?:bonus\s*)?(?:of\s*)?(\d+)\s*(?:credits?|banxx|points?)/i,
  ];
  for (const pattern of referralBonusPatterns) {
    const match = message.match(pattern);
    if (match) {
      signals.banxx_referral_bonus = parseInt(match[1]);
      break;
    }
  }

  // BANXX redemption rate (e.g., "40% redemption", "redemption rate 35%")
  const redemptionPatterns = [
    /(\d+(?:\.\d+)?)\s*%?\s*redemption/i,
    /redemption\s*(?:rate\s*)?(?:of\s*)?(\d+(?:\.\d+)?)\s*%?/i,
  ];
  for (const pattern of redemptionPatterns) {
    const match = message.match(pattern);
    if (match) {
      signals.banxx_redemption_rate = parseFloat(match[1]) / 100;
      break;
    }
  }

  // BANXX cost per credit (e.g., "$0.10 per credit", "credit cost $0.05")
  const creditCostPatterns = [
    /\$\s*(\d+(?:\.\d+)?)\s*(?:\/|\s*per\s*)\s*credit/i,
    /credit\s*(?:cost|value)\s*(?:of\s*)?\$?\s*(\d+(?:\.\d+)?)/i,
  ];
  for (const pattern of creditCostPatterns) {
    const match = message.match(pattern);
    if (match) {
      signals.banxx_cost_per_credit = parseFloat(match[1]);
      break;
    }
  }

  // Referral rate (e.g., "15% referral rate", "15% of users refer")
  const referralRatePatterns = [
    /(\d+(?:\.\d+)?)\s*%?\s*(?:of\s*users?\s*)?refer(?:ral)?\s*rate/i,
    /(\d+(?:\.\d+)?)\s*%?\s*(?:of\s*)?users?\s*refer/i,
    /referral\s*rate\s*(?:of\s*)?(\d+(?:\.\d+)?)\s*%?/i,
  ];
  for (const pattern of referralRatePatterns) {
    const match = message.match(pattern);
    if (match) {
      signals.referral_rate = parseFloat(match[1]) / 100;
      break;
    }
  }

  // Referrals per referrer (e.g., "2 referrals per user", "each user refers 3")
  const referralsPerPatterns = [
    /(\d+(?:\.\d+)?)\s*referrals?\s*(?:per|each)\s*(?:user|referrer|member)/i,
    /(?:each\s*)?(?:user|referrer|member)\s*refers?\s*(\d+(?:\.\d+)?)/i,
  ];
  for (const pattern of referralsPerPatterns) {
    const match = message.match(pattern);
    if (match) {
      signals.referrals_per_referrer = parseFloat(match[1]);
      break;
    }
  }

  // Referral conversion rate (e.g., "25% conversion", "conversion rate 30%", "30% of referrals convert")
  const conversionPatterns = [
    /(\d+(?:\.\d+)?)\s*%?\s*(?:referral\s*)?conversion/i,
    /conversion\s*(?:rate\s*)?(?:of\s*)?(\d+(?:\.\d+)?)\s*%?/i,
    /(\d+(?:\.\d+)?)\s*%?\s*(?:of\s*)?referrals?\s*convert/i,
  ];
  for (const pattern of conversionPatterns) {
    const match = message.match(pattern);
    if (match) {
      signals.referral_conversion_rate = parseFloat(match[1]) / 100;
      break;
    }
  }

  // Take rate (e.g., "15% take rate", "platform fee 10%", "commission 20%")
  const takeRatePatterns = [
    /(\d+(?:\.\d+)?)\s*%?\s*take\s*rate/i,
    /take\s*rate\s*(?:of\s*)?(\d+(?:\.\d+)?)\s*%?/i,
    /(\d+(?:\.\d+)?)\s*%?\s*platform\s*(?:fee|commission)/i,
  ];
  for (const pattern of takeRatePatterns) {
    const match = message.match(pattern);
    if (match) {
      signals.take_rate = parseFloat(match[1]) / 100;
      break;
    }
  }

  // Fixed costs (e.g., "$10k fixed costs", "fixed costs $5000/mo", "$15,000 monthly overhead")
  const fixedCostPatterns = [
    /\$\s*(\d+(?:,\d{3})*(?:\.\d+)?)\s*k?\s*(?:\/mo|monthly|per\s*month)?\s*(?:fixed|overhead)/i,
    /(?:fixed|overhead)\s*(?:costs?)?\s*(?:of\s*)?\$?\s*(\d+(?:,\d{3})*(?:\.\d+)?)\s*k?/i,
  ];
  for (const pattern of fixedCostPatterns) {
    const match = message.match(pattern);
    if (match) {
      let value = parseFloat(match[1].replace(/,/g, ''));
      if (messageLower.includes('k')) value *= 1000;
      signals.fixed_costs = value;
      break;
    }
  }

  // Starting users (e.g., "500 users", "starting with 1000 customers", "100 current members")
  const usersPatterns = [
    /(\d+(?:,\d{3})*)\s*(?:current\s*)?(?:users?|customers?|members?|subscribers?)/i,
    /starting\s*(?:with\s*)?(\d+(?:,\d{3})*)\s*(?:users?|customers?|members?)/i,
  ];
  for (const pattern of usersPatterns) {
    const match = message.match(pattern);
    if (match) {
      signals.starting_users = parseInt(match[1].replace(/,/g, ''));
      break;
    }
  }

  // Check for "yes usage" without numbers
  if (!signals.price_per_api_call && !signals.price_per_minute &&
      (messageLower.includes('yes usage') || 
       messageLower.includes('usage yes') ||
       (messageLower.includes('yes') && (messageLower.includes('metered') || messageLower.includes('usage'))))) {
    signals.wants_usage_based = true;
  }

  console.log('[model-builder-agent] Extracted signals:', signals);
  return signals;
}

// ============================================
// Check if message contains extractable signals
// ============================================
function hasExtractableSignals(message: string): boolean {
  const signals = extractSignals(message);
  // Check if any actual numeric values were extracted (not just flags)
  const numericKeys = Object.keys(signals).filter(k => !k.startsWith('wants_'));
  return numericKeys.length > 0 || signals.wants_affiliate === true || signals.wants_usage_based === true;
}

// ============================================
// Patch Blueprint with Extracted Signals
// MUST match schema from drivers.ts: CostDriver, RevenueStream, BanxxRules, ViralityModel
// ============================================
function patchBlueprint(
  blueprint: any,
  signals: ExtractedSignals
): { patchedBlueprint: any; changes: string[] } {
  const patchedBlueprint = JSON.parse(JSON.stringify(blueprint)); // Deep clone
  const changes: string[] = [];

  // ============================================
  // Patch revenue_streams (must match RevenueStreams interface)
  // RevenueStream: { key, label, type, price, monthly_units?, conversion_rate?, enabled }
  // ============================================
  if (!patchedBlueprint.revenue_streams) {
    patchedBlueprint.revenue_streams = {};
  }

  if (signals.membership_price_monthly !== undefined) {
    patchedBlueprint.revenue_streams.membership_subscription = {
      key: 'membership_subscription',
      label: 'Membership Subscription',
      type: 'subscription',
      price: signals.membership_price_monthly,
      enabled: true,
    };
    changes.push(`Set membership price to $${signals.membership_price_monthly}/mo`);
  }

  if (signals.membership_price_yearly !== undefined) {
    // Add as custom stream for annual
    if (!patchedBlueprint.revenue_streams.custom) {
      patchedBlueprint.revenue_streams.custom = [];
    }
    patchedBlueprint.revenue_streams.custom.push({
      key: 'annual_subscription',
      label: 'Annual Subscription',
      type: 'subscription',
      price: signals.membership_price_yearly / 12, // Convert to monthly equivalent
      enabled: true,
    });
    changes.push(`Set annual membership to $${signals.membership_price_yearly}/yr`);
  }

  if (signals.arpu !== undefined) {
    if (patchedBlueprint.revenue_streams.membership_subscription) {
      patchedBlueprint.revenue_streams.membership_subscription.price = signals.arpu;
    } else {
      patchedBlueprint.revenue_streams.membership_subscription = {
        key: 'membership_subscription',
        label: 'Membership Subscription',
        type: 'subscription',
        price: signals.arpu,
        enabled: true,
      };
    }
    if (patchedBlueprint.recommended_assumptions) {
      patchedBlueprint.recommended_assumptions.arpu = signals.arpu;
    }
    changes.push(`Set ARPU to $${signals.arpu}`);
  }

  if (signals.take_rate !== undefined) {
    patchedBlueprint.revenue_streams.affiliate_revenue = {
      key: 'affiliate_revenue',
      label: 'Marketplace/Affiliate Revenue',
      type: 'affiliate',
      price: 0, // Calculated from GMV
      conversion_rate: signals.take_rate,
      enabled: true,
    };
    changes.push(`Set marketplace take rate to ${(signals.take_rate * 100).toFixed(1)}%`);
  }

  if (signals.price_per_seat !== undefined) {
    patchedBlueprint.revenue_streams.enterprise_contracts = {
      key: 'enterprise_contracts',
      label: 'Enterprise Seat Licenses',
      type: 'one_time',
      price: signals.price_per_seat,
      monthly_units: 0,
      enabled: true,
    };
    changes.push(`Set seat pricing to $${signals.price_per_seat}/seat`);
  }

  if (signals.price_per_api_call !== undefined) {
    const volume = signals.monthly_api_calls || signals.monthly_usage_units || 10000;
    patchedBlueprint.revenue_streams.usage_fees = {
      key: 'usage_fees',
      label: 'API Usage Fees',
      type: 'usage_based',
      price: signals.price_per_api_call,
      monthly_units: volume,
      enabled: true,
    };
    changes.push(`Set API call pricing to $${signals.price_per_api_call}/call${signals.monthly_api_calls ? ` (${formatVolume(signals.monthly_api_calls)}/mo)` : ''}`);
  } else if (signals.monthly_api_calls !== undefined && !signals.price_per_api_call) {
    // Volume specified without price - use default price
    patchedBlueprint.revenue_streams.usage_fees = {
      key: 'usage_fees',
      label: 'API Usage Fees',
      type: 'usage_based',
      price: 0.01, // Default $0.01/call
      monthly_units: signals.monthly_api_calls,
      enabled: true,
    };
    changes.push(`Set API volume to ${formatVolume(signals.monthly_api_calls)}/mo (default $0.01/call - refine in dashboard)`);
  }

  if (signals.price_per_minute !== undefined) {
    const volume = signals.monthly_minutes || 1000;
    patchedBlueprint.revenue_streams.usage_fees = {
      key: 'usage_fees',
      label: 'Voice/Minute Usage Fees',
      type: 'usage_based',
      price: signals.price_per_minute,
      monthly_units: volume,
      enabled: true,
    };
    changes.push(`Set per-minute pricing to $${signals.price_per_minute}/min${signals.monthly_minutes ? ` (${formatVolume(signals.monthly_minutes)}/mo)` : ''}`);
  } else if (signals.monthly_minutes !== undefined && !signals.price_per_minute) {
    // Volume specified without price
    patchedBlueprint.revenue_streams.usage_fees = {
      key: 'usage_fees',
      label: 'Voice/Minute Usage Fees',
      type: 'usage_based',
      price: 0.10, // Default $0.10/min
      monthly_units: signals.monthly_minutes,
      enabled: true,
    };
    changes.push(`Set voice volume to ${formatVolume(signals.monthly_minutes)} min/mo (default $0.10/min - refine in dashboard)`);
  }

  // Generic usage units
  if (signals.monthly_usage_units !== undefined && !signals.price_per_api_call && !signals.price_per_minute) {
    patchedBlueprint.revenue_streams.usage_fees = {
      key: 'usage_fees',
      label: 'Usage-Based Fees',
      type: 'usage_based',
      price: 0.01,
      monthly_units: signals.monthly_usage_units,
      enabled: true,
    };
    changes.push(`Set usage volume to ${formatVolume(signals.monthly_usage_units)} units/mo (default $0.01/unit - refine in dashboard)`);
  }

  // ============================================
  // Patch cost_drivers (must match CostDrivers interface)
  // CostDriver: { key, label, type, unit_cost, monthly_volume?, enabled }
  // type: 'per_user' | 'per_action' | 'percent_revenue' | 'fixed'
  // ============================================
  if (!patchedBlueprint.cost_drivers) {
    patchedBlueprint.cost_drivers = {};
  }

  if (signals.payment_processing_percent !== undefined) {
    patchedBlueprint.cost_drivers.payment_processing = {
      key: 'payment_processing',
      label: 'Payment Processing',
      type: 'percent_revenue',
      unit_cost: signals.payment_processing_percent, // e.g., 0.029 for 2.9%
      enabled: true,
    };
    changes.push(`Set payment processing to ${(signals.payment_processing_percent * 100).toFixed(1)}%`);
  }

  if (signals.affiliate_payout_percent !== undefined) {
    patchedBlueprint.cost_drivers.affiliate_payout = {
      key: 'affiliate_payout',
      label: 'Affiliate Payout',
      type: 'percent_revenue',
      unit_cost: signals.affiliate_payout_percent, // e.g., 0.20 for 20%
      enabled: true,
    };
    // Also add affiliate revenue stream with 0 (placeholder)
    if (!patchedBlueprint.revenue_streams.affiliate_revenue) {
      patchedBlueprint.revenue_streams.affiliate_revenue = {
        key: 'affiliate_revenue',
        label: 'Affiliate Revenue',
        type: 'affiliate',
        price: 0,
        conversion_rate: 0.02,
        enabled: true,
      };
    }
    changes.push(`Set affiliate payout to ${(signals.affiliate_payout_percent * 100).toFixed(0)}% commission`);
  }

  // Handle "yes affiliate" without numbers - set defaults
  if (signals.wants_affiliate && !signals.affiliate_payout_percent) {
    patchedBlueprint.cost_drivers.affiliate_payout = {
      key: 'affiliate_payout',
      label: 'Affiliate Payout',
      type: 'percent_revenue',
      unit_cost: 0.20, // Default 20%
      enabled: true,
    };
    patchedBlueprint.revenue_streams.affiliate_revenue = {
      key: 'affiliate_revenue',
      label: 'Affiliate Revenue',
      type: 'affiliate',
      price: 0,
      conversion_rate: 0.02,
      enabled: true,
    };
    // Add detected module
    if (!patchedBlueprint.detected_modules?.includes('marketplace_affiliate')) {
      patchedBlueprint.detected_modules = patchedBlueprint.detected_modules || [];
      patchedBlueprint.detected_modules.push('marketplace_affiliate');
    }
    changes.push(`Set affiliate commission to 20% (placeholder - refine in dashboard)`);
  }

  // Handle "yes usage" without numbers - set defaults
  if (signals.wants_usage_based && !signals.price_per_api_call && !signals.price_per_minute) {
    patchedBlueprint.revenue_streams.usage_fees = {
      key: 'usage_fees',
      label: 'Usage-Based Fees',
      type: 'usage_based',
      price: 0.01, // Default $0.01/unit
      monthly_units: 1000,
      enabled: true,
    };
    // Add detected module
    if (!patchedBlueprint.detected_modules?.includes('usage_based')) {
      patchedBlueprint.detected_modules = patchedBlueprint.detected_modules || [];
      patchedBlueprint.detected_modules.push('usage_based');
    }
    changes.push(`Added usage-based pricing at $0.01/unit (placeholder - refine in dashboard)`);
  }

  if (signals.cac !== undefined) {
    // CAC as a per-user acquisition cost
    if (!patchedBlueprint.cost_drivers.custom) {
      patchedBlueprint.cost_drivers.custom = [];
    }
    patchedBlueprint.cost_drivers.custom.push({
      key: 'customer_acquisition',
      label: 'Customer Acquisition',
      type: 'per_user',
      unit_cost: signals.cac,
      enabled: true,
    });
    changes.push(`Set CAC to $${signals.cac}`);
  }

  if (signals.fixed_costs !== undefined) {
    // Fixed costs as a fixed monthly amount
    if (!patchedBlueprint.cost_drivers.custom) {
      patchedBlueprint.cost_drivers.custom = [];
    }
    patchedBlueprint.cost_drivers.custom.push({
      key: 'fixed_overhead',
      label: 'Fixed Overhead',
      type: 'fixed',
      unit_cost: signals.fixed_costs,
      enabled: true,
    });
    if (patchedBlueprint.recommended_assumptions) {
      patchedBlueprint.recommended_assumptions.fixed_costs_monthly = signals.fixed_costs;
    }
    changes.push(`Set fixed costs to $${signals.fixed_costs.toLocaleString()}/mo`);
  }

  // ============================================
  // Patch banxx_rules (must match BanxxRules interface)
  // { enabled, credits_per_signup, credits_per_referral, credits_per_subscription,
  //   redemption_value, liability_factor, monthly_cap_per_user }
  // ============================================
  if (signals.banxx_signup_bonus !== undefined || 
      signals.banxx_referral_bonus !== undefined || 
      signals.banxx_redemption_rate !== undefined ||
      signals.banxx_cost_per_credit !== undefined ||
      signals.banxx_subscription_bonus !== undefined ||
      signals.banxx_monthly_cap !== undefined) {
    
    if (!patchedBlueprint.banxx_rules) {
      patchedBlueprint.banxx_rules = {
        enabled: true,
        credits_per_signup: 50,
        credits_per_referral: 10,
        credits_per_subscription: 5,
        redemption_value: 1.00,
        liability_factor: 0.30,
        monthly_cap_per_user: 100,
      };
    }
    patchedBlueprint.banxx_rules.enabled = true;

    if (signals.banxx_signup_bonus !== undefined) {
      patchedBlueprint.banxx_rules.credits_per_signup = signals.banxx_signup_bonus;
      changes.push(`Set BANXX signup bonus to ${signals.banxx_signup_bonus} credits`);
    }

    if (signals.banxx_referral_bonus !== undefined) {
      patchedBlueprint.banxx_rules.credits_per_referral = signals.banxx_referral_bonus;
      changes.push(`Set BANXX referral bonus to ${signals.banxx_referral_bonus} credits`);
    }

    if (signals.banxx_subscription_bonus !== undefined) {
      patchedBlueprint.banxx_rules.credits_per_subscription = signals.banxx_subscription_bonus;
      changes.push(`Set BANXX subscription bonus to ${signals.banxx_subscription_bonus} credits`);
    }

    if (signals.banxx_redemption_rate !== undefined) {
      patchedBlueprint.banxx_rules.liability_factor = signals.banxx_redemption_rate;
      changes.push(`Set BANXX redemption rate to ${(signals.banxx_redemption_rate * 100).toFixed(0)}%`);
    }

    if (signals.banxx_cost_per_credit !== undefined) {
      patchedBlueprint.banxx_rules.redemption_value = signals.banxx_cost_per_credit;
      changes.push(`Updated BANXX internal cost modeling factor`);
    }

    if (signals.banxx_monthly_cap !== undefined) {
      patchedBlueprint.banxx_rules.monthly_cap_per_user = signals.banxx_monthly_cap;
      changes.push(`Set BANXX monthly cap to ${signals.banxx_monthly_cap} credits`);
    }

    // Enable BANXX cost drivers
    if (!patchedBlueprint.cost_drivers.banxx_liability) {
      patchedBlueprint.cost_drivers.banxx_liability = {
        key: 'banxx_liability',
        label: 'BANXX Issued (Liability)',
        type: 'per_action',
        unit_cost: patchedBlueprint.banxx_rules.redemption_value * patchedBlueprint.banxx_rules.liability_factor,
        monthly_volume: 0,
        enabled: true,
      };
    }

    // Add detected module if not present
    if (!patchedBlueprint.detected_modules?.includes('banxx_loyalty')) {
      patchedBlueprint.detected_modules = patchedBlueprint.detected_modules || [];
      patchedBlueprint.detected_modules.push('banxx_loyalty');
    }
  }

  // Support ticket cost
  if (signals.support_ticket_cost !== undefined) {
    patchedBlueprint.cost_drivers.support_tickets = {
      key: 'support_tickets',
      label: 'Support Tickets',
      type: 'per_action',
      unit_cost: signals.support_ticket_cost,
      monthly_volume: signals.support_ticket_volume || 0,
      enabled: true,
    };
    changes.push(`Set support ticket cost to $${signals.support_ticket_cost}/ticket`);
  }

  // ============================================
  // Patch virality_model (must match ViralityModel interface)
  // { enabled, referral_rate, referrals_per_referrer, referral_conversion_rate,
  //   viral_coefficient, time_to_refer_days }
  // ============================================
  if (signals.referral_rate !== undefined || 
      signals.referrals_per_referrer !== undefined || 
      signals.referral_conversion_rate !== undefined ||
      signals.time_to_refer_days !== undefined) {
    
    if (!patchedBlueprint.virality_model) {
      patchedBlueprint.virality_model = {
        enabled: true,
        referral_rate: 0.05,
        referrals_per_referrer: 2,
        referral_conversion_rate: 0.25,
        viral_coefficient: 0.025,
        time_to_refer_days: 30,
      };
    }
    patchedBlueprint.virality_model.enabled = true;

    if (signals.referral_rate !== undefined) {
      patchedBlueprint.virality_model.referral_rate = signals.referral_rate;
      changes.push(`Set referral rate to ${(signals.referral_rate * 100).toFixed(0)}%`);
    }

    if (signals.referrals_per_referrer !== undefined) {
      patchedBlueprint.virality_model.referrals_per_referrer = signals.referrals_per_referrer;
      changes.push(`Set referrals per user to ${signals.referrals_per_referrer}`);
    }

    if (signals.referral_conversion_rate !== undefined) {
      patchedBlueprint.virality_model.referral_conversion_rate = signals.referral_conversion_rate;
      changes.push(`Set referral conversion to ${(signals.referral_conversion_rate * 100).toFixed(0)}%`);
    }

    if (signals.time_to_refer_days !== undefined) {
      patchedBlueprint.virality_model.time_to_refer_days = signals.time_to_refer_days;
      changes.push(`Set time to refer to ${signals.time_to_refer_days} days`);
    }

    // Recalculate viral coefficient (K-factor)
    const refRate = patchedBlueprint.virality_model.referral_rate;
    const refsPerUser = patchedBlueprint.virality_model.referrals_per_referrer;
    const convRate = patchedBlueprint.virality_model.referral_conversion_rate;
    patchedBlueprint.virality_model.viral_coefficient = refRate * refsPerUser * convRate;

    // Add detected module if not present
    if (!patchedBlueprint.detected_modules?.includes('virality_referrals')) {
      patchedBlueprint.detected_modules = patchedBlueprint.detected_modules || [];
      patchedBlueprint.detected_modules.push('virality_referrals');
    }
  }

  // ============================================
  // Patch recommended_assumptions
  // ============================================
  if (!patchedBlueprint.recommended_assumptions) {
    patchedBlueprint.recommended_assumptions = {
      growth_rate_monthly: 0.08,
      churn_rate_monthly: 0.04,
      arpu: 49,
      fixed_costs_monthly: 50000,
      projection_months: 36,
    };
  }

  if (signals.churn_rate !== undefined) {
    patchedBlueprint.recommended_assumptions.churn_rate_monthly = signals.churn_rate;
    changes.push(`Set monthly churn to ${(signals.churn_rate * 100).toFixed(1)}%`);
  }

  if (signals.growth_rate !== undefined) {
    patchedBlueprint.recommended_assumptions.growth_rate_monthly = signals.growth_rate;
    changes.push(`Set monthly growth to ${(signals.growth_rate * 100).toFixed(0)}%`);
  }

  if (signals.starting_users !== undefined) {
    patchedBlueprint.recommended_assumptions.starting_users = signals.starting_users;
    changes.push(`Set starting users to ${signals.starting_users.toLocaleString()}`);
  }

  return { patchedBlueprint, changes };
}

// ============================================
// Detect Model Components
// ============================================
async function detectModelComponents(
  supabase: any,
  userId: string,
  businessConfigId: string,
  userMessage: string
) {
  // Get existing business config and assessment data
  let businessData = null;
  let assessmentData = null;

  if (businessConfigId) {
    const { data } = await supabase
      .from('business_config')
      .select('*, assessment_data(*)')
      .eq('id', businessConfigId)
      .eq('user_id', userId)
      .single();
    businessData = data;
  }

  // Also get latest assessment
  const { data: assessment } = await supabase
    .from('assessment_data')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(1)
    .single();
  assessmentData = assessment;

  // Combine all text for analysis
  const textToAnalyze = [
    userMessage,
    businessData?.business_name,
    businessData?.business_type,
    assessmentData?.business_description,
    assessmentData?.industry,
    assessmentData?.vision,
  ].filter(Boolean).join(' ').toLowerCase();

  // Detect modules using canonical keys
  const detectedModules: string[] = [];
  const questions: string[] = [];

  for (const [moduleKey, config] of Object.entries(MODEL_MODULES)) {
    const hasKeyword = config.keywords.some(kw => textToAnalyze.includes(kw));
    if (hasKeyword) {
      detectedModules.push(moduleKey); // Already canonical
    } else {
      questions.push(config.question);
    }
  }

  // Build assessment summary
  const assessmentSummary = assessmentData 
    ? `Based on your Full Assessment: ${assessmentData.business_name || 'Your business'} is in ${assessmentData.industry || 'your industry'}, ${assessmentData.business_description || ''}.`
    : businessData 
      ? `Based on your configuration: ${businessData.business_name} is a ${businessData.business_type} business.`
      : 'Tell me about your business so I can build the right financial model.';

  const context: ConversationContext = {
    state: CONVERSATION_STATES.DETECTING_MODULES,
    detected_modules: detectedModules,
    collected_data: {
      business_type: businessData?.business_type,
      business_name: businessData?.business_name,
      current_revenue: businessData?.current_revenue,
      current_customers: businessData?.current_customers,
    },
    questions_asked: 0,
    assessment_summary: assessmentSummary,
  };

  // Generate response
  let responseMessage = assessmentSummary + '\n\n';
  
  if (detectedModules.length > 0) {
    responseMessage += `I've detected these components for your model:\n`;
    for (const mod of detectedModules) {
      const label = formatModuleLabel(mod);
      responseMessage += `✓ ${label}\n`;
    }
    responseMessage += '\n';
  }

  if (questions.length > 0) {
    responseMessage += `To complete your model blueprint, I need to ask:\n\n${questions[0]}`;
    context.questions_asked = 1;
  } else {
    responseMessage += `I have enough information to generate your model blueprint. Would you like me to proceed?`;
    context.state = CONVERSATION_STATES.GENERATING_BLUEPRINT;
  }

  return new Response(
    JSON.stringify({
      message: responseMessage,
      context,
      detected_modules: detectedModules,
    }),
    { headers: { ...corsHeaders, "Content-Type": "application/json" } }
  );
}

// ============================================
// Format module key to display label
// ============================================
function formatModuleLabel(moduleKey: string): string {
  const labels: Record<string, string> = {
    saas_membership: 'SaaS/Membership Revenue',
    marketplace_affiliate: 'Marketplace/Affiliate',
    services: 'Professional Services',
    manufacturing: 'Manufacturing/Products',
    real_estate_capex: 'Real Estate/CapEx',
    banxx_loyalty: 'BANXX Loyalty Program',
    virality_referrals: 'Viral/Referral Growth',
    usage_based: 'Usage-Based Pricing',
    enterprise: 'Enterprise Contracts',
    payment_processing: 'Payment Processing Costs',
  };
  return labels[moduleKey] || moduleKey.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
}

// ============================================
// Collect Missing Inputs
// ============================================
async function collectMissingInputs(
  supabase: any,
  userId: string,
  context: ConversationContext,
  userMessage: string
) {
  const updatedContext = { ...context };
  const messageLower = userMessage.toLowerCase();

  // Process user response to determine module inclusion
  const moduleKeys = Object.keys(MODEL_MODULES);
  const currentModuleIndex = context.questions_asked - 1;
  
  if (currentModuleIndex < moduleKeys.length) {
    const currentModule = moduleKeys[currentModuleIndex];
    const isYes = messageLower.includes('yes') || messageLower.includes('yeah') || messageLower === 'y';
    
    if (isYes && !updatedContext.detected_modules.includes(currentModule)) {
      updatedContext.detected_modules.push(currentModule);
    }
  }

  // Ask next question or complete
  const nextQuestionIndex = context.questions_asked;
  const unansweredModules = moduleKeys.filter(
    (mod, idx) => idx >= nextQuestionIndex && !updatedContext.detected_modules.includes(mod)
  );

  if (unansweredModules.length > 0) {
    const nextModule = unansweredModules[0];
    const nextQuestion = MODEL_MODULES[nextModule as keyof typeof MODEL_MODULES].question;
    updatedContext.questions_asked += 1;

    return new Response(
      JSON.stringify({
        message: nextQuestion,
        context: updatedContext,
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }

  // All questions answered - ready to generate
  updatedContext.state = CONVERSATION_STATES.GENERATING_BLUEPRINT;
  
  let moduleList = '';
  for (const mod of updatedContext.detected_modules) {
    const label = formatModuleLabel(mod);
    moduleList += `• ${label}\n`;
  }

  return new Response(
    JSON.stringify({
      message: `Great! I'll build your model with these components:\n\n${moduleList}\nShall I proceed with generating your financial blueprint?`,
      context: updatedContext,
    }),
    { headers: { ...corsHeaders, "Content-Type": "application/json" } }
  );
}

// ============================================
// Generate Blueprint
// ============================================
async function generateBlueprint(
  supabase: any,
  userId: string,
  businessConfigId: string,
  context: ConversationContext
) {
  const detectedModules = context.detected_modules || [];
  const collectedData = context.collected_data || {};

  // Use pending blueprint if available (from patch flow)
  const blueprint = context.pending_blueprint || {
    version: '1.0',
    created_at: new Date().toISOString(),
    detected_modules: detectedModules,
    modules: buildModulesObject(detectedModules),
    cost_drivers: buildCostDrivers(detectedModules),
    revenue_streams: buildRevenueStreams(detectedModules, collectedData),
    banxx_rules: detectedModules.includes('banxx_loyalty') ? buildBanxxRules() : null,
    virality_model: detectedModules.includes('virality_referrals') ? buildViralityModel() : null,
    recommended_assumptions: calculateRecommendedAssumptions(detectedModules, collectedData),
  };

  // Save the blueprint
  const result = await saveBlueprint(supabase, userId, businessConfigId, blueprint, context);
  return result;
}

// ============================================
// Build modules object matching ModelBlueprint.modules
// ============================================
function buildModulesObject(detectedModules: string[]): Record<string, boolean> {
  return {
    saas_membership: detectedModules.includes('saas_membership'),
    marketplace_affiliate: detectedModules.includes('marketplace_affiliate'),
    services: detectedModules.includes('services'),
    manufacturing: detectedModules.includes('manufacturing'),
    real_estate_capex: detectedModules.includes('real_estate_capex'),
    banxx_loyalty: detectedModules.includes('banxx_loyalty'),
    virality_referrals: detectedModules.includes('virality_referrals'),
  };
}

// ============================================
// Save Blueprint
// ============================================
async function saveBlueprint(
  supabase: any,
  userId: string,
  businessConfigId: string,
  blueprint: any,
  context: ConversationContext
) {
  // Save to model_blueprints table
  const { data: blueprintData, error: blueprintError } = await supabase
    .from('model_blueprints')
    .insert({
      user_id: userId,
      business_config_id: businessConfigId,
      blueprint,
      founder_summary: generateFounderSummary(blueprint, context),
      visibility_role: 'founder',
    })
    .select()
    .single();

  if (blueprintError) {
    throw new Error(`Failed to save blueprint: ${blueprintError.message}`);
  }

  // Update business_config with drivers - RLS ensures user can only update their own
  const { error: configError } = await supabase
    .from('business_config')
    .update({
      cost_drivers: blueprint.cost_drivers,
      revenue_streams: blueprint.revenue_streams,
      banxx_rules: blueprint.banxx_rules,
      virality_model: blueprint.virality_model,
      model_mode: 'drivers',
      default_assumptions: blueprint.recommended_assumptions,
    })
    .eq('id', businessConfigId)
    .eq('user_id', userId);

  if (configError) {
    throw new Error(`Failed to update business config: ${configError.message}`);
  }

  const updatedContext = {
    ...context,
    state: CONVERSATION_STATES.COMPLETE,
    pending_blueprint: undefined,
    pending_signals: undefined,
    pending_changes: undefined,
  };

  return new Response(
    JSON.stringify({
      message: `✅ Your financial model blueprint is ready!\n\n${generateFounderSummary(blueprint, context)}\n\nYour model is now active in Drivers Mode. You can view and customize all the components in your Financial Dashboard.`,
      context: updatedContext,
      blueprint_id: blueprintData.id,
      blueprint_summary: blueprint,
    }),
    { headers: { ...corsHeaders, "Content-Type": "application/json" } }
  );
}

// ============================================
// Handle Clarification Questions with Module Addition Flow
// ============================================
function handleClarificationQuestion(
  context: ConversationContext,
  message: string
): Response {
  const messageLower = message.toLowerCase();
  const detectedModules = context.detected_modules || [];
  
  // Build context-aware response based on detected modules and question content
  let clarificationResponse = '';
  let pendingModuleAddition: string | undefined;

  // Check for specific module-related questions and offer to add if not present
  if (messageLower.includes('usage') || messageLower.includes('metered') || messageLower.includes('consumption') || messageLower.includes('api') || messageLower.includes('per call')) {
    const hasUsageBased = detectedModules.includes('usage_based');
    if (hasUsageBased) {
      clarificationResponse = `Yes, your model includes **usage-based pricing**. This means I'll track:\n• Price per unit of consumption\n• Monthly usage volume (units × price = revenue)\n• Revenue stream: \`usage_fees\`\n\nThis is great for API products, cloud services, or metered utilities.`;
    } else {
      clarificationResponse = `Usage-based pricing isn't currently in your model. If you charge based on consumption (API calls, storage, credits used), I can add the **usage_fees** revenue stream.\n\n**Add Usage-Based Pricing now?** (Yes / No)\n\nIf yes, you can optionally tell me:\n• Price per unit (e.g., "$0.01/call")\n• Monthly volume (e.g., "2M calls/month")`;
      pendingModuleAddition = 'usage_based';
    }
  } else if (messageLower.includes('fee') || messageLower.includes('processing') || messageLower.includes('stripe') || messageLower.includes('payment')) {
    const hasPaymentProcessing = detectedModules.includes('payment_processing');
    if (hasPaymentProcessing) {
      clarificationResponse = `Your model includes **payment processing costs**. I'll factor in:\n• Transaction fees (currently set to 2.9%)\n• These are variable costs that scale with revenue\n\nThis ensures your margins are accurate as you grow.`;
    } else {
      clarificationResponse = `Payment processing fees aren't currently included. If you accept payments via Stripe, PayPal, or similar, I should add processing costs.\n\n**Add Payment Processing costs now?** (Yes / No)\n\nDefault is 2.9% + $0.30 per transaction (Stripe standard).`;
      pendingModuleAddition = 'payment_processing';
    }
  } else if (messageLower.includes('loyalty') || messageLower.includes('banxx') || messageLower.includes('point') || messageLower.includes('reward')) {
    const hasLoyalty = detectedModules.includes('banxx_loyalty');
    if (hasLoyalty) {
      clarificationResponse = `Your model includes a **BANXX loyalty program**. I'll track:\n• Credit issuance (signup/referral bonuses)\n• Redemption rates and liability\n• Point breakage (unredeemed credits)\n\nThis helps you balance engagement incentives with profitability.`;
    } else {
      clarificationResponse = `A loyalty program isn't in your current model. If you plan to offer points, credits, or rewards, I can add BANXX rules.\n\n**Add BANXX Loyalty module now?** (Yes / No)\n\nYou can specify:\n• Signup bonus (e.g., "50 credits")\n• Referral bonus (e.g., "10 credits")\n• Redemption rate (e.g., "30%")`;
      pendingModuleAddition = 'banxx_loyalty';
    }
  } else if (messageLower.includes('referral') || messageLower.includes('viral') || messageLower.includes('k-factor') || messageLower.includes('invite')) {
    const hasViral = detectedModules.includes('virality_referrals');
    if (hasViral) {
      clarificationResponse = `Your model includes **viral/referral growth**. I'll calculate:\n• Referral rate (% of users who refer)\n• K-factor (viral coefficient)\n• Organic user acquisition from word-of-mouth\n\nThis reduces your CAC projections as you scale.`;
    } else {
      clarificationResponse = `Viral growth isn't currently modeled. If referrals are a significant growth channel, I can add K-factor calculations.\n\n**Add Viral/Referral Growth module now?** (Yes / No)\n\nYou can provide:\n• Referral rate (e.g., "15% of users refer")\n• Conversion rate (e.g., "25% of referrals sign up")`;
      pendingModuleAddition = 'virality_referrals';
    }
  } else if (messageLower.includes('affiliate') || messageLower.includes('commission') || messageLower.includes('payout')) {
    const hasAffiliate = detectedModules.includes('marketplace_affiliate');
    if (hasAffiliate) {
      clarificationResponse = `Your model includes **affiliate/commission costs**. I'll track:\n• Commission payout as % of revenue\n• Affiliate-driven revenue attribution\n\nThis helps model partner channel economics.`;
    } else {
      clarificationResponse = `Affiliate/commission costs aren't in your model. If you pay commissions to partners or affiliates, I can add this.\n\n**Add Affiliate/Commission costs now?** (Yes / No)\n\nYou can specify the payout rate (e.g., "20% commission").`;
      pendingModuleAddition = 'marketplace_affiliate';
    }
  } else if (messageLower.includes('subscription') || messageLower.includes('recurring') || messageLower.includes('mrr') || messageLower.includes('arr')) {
    const hasSaaS = detectedModules.includes('saas_membership');
    if (hasSaaS) {
      clarificationResponse = `Your model includes **SaaS/recurring revenue**. I'll model:\n• Monthly recurring revenue (MRR)\n• Churn and retention rates\n• Expansion/contraction revenue\n• Net revenue retention\n\nThis gives you visibility into predictable revenue streams.`;
    } else {
      clarificationResponse = `Recurring revenue isn't in your current model. If you have subscriptions or monthly billing, I should add SaaS metrics.\n\n**Add SaaS/Membership module now?** (Yes / No)\n\nYou can provide ARPU (e.g., "$49/mo") and churn rate (e.g., "4%").`;
      pendingModuleAddition = 'saas_membership';
    }
  } else if (messageLower.includes('marketplace') || messageLower.includes('platform') || messageLower.includes('take rate') || messageLower.includes('gmv')) {
    const hasMarketplace = detectedModules.includes('marketplace_affiliate');
    if (hasMarketplace) {
      clarificationResponse = `Your model includes **marketplace economics**. I'll track:\n• Gross Merchandise Value (GMV)\n• Take rate / commission percentage\n• Buyer and seller acquisition costs\n• Unit economics per transaction\n\nThis is essential for two-sided platforms.`;
    } else {
      clarificationResponse = `Marketplace metrics aren't in your model. If you facilitate transactions between buyers and sellers, I can add GMV and take rate modeling.\n\n**Add Marketplace module now?** (Yes / No)\n\nYou can specify the take rate (e.g., "15%").`;
      pendingModuleAddition = 'marketplace_affiliate';
    }
  } else {
    // Generic clarification response
    const moduleLabels = detectedModules.map(mod => formatModuleLabel(mod));
    
    if (moduleLabels.length > 0) {
      clarificationResponse = `Currently, your model includes: ${moduleLabels.join(', ')}.\n\nEach module adds specific cost drivers and revenue calculations:\n• SaaS/Membership → churn and expansion tracking\n• Payment Processing → variable transaction fees\n• Viral Growth → organic acquisition modeling\n• BANXX Loyalty → credit liability tracking\n\nIs there a specific module you'd like me to explain or add?`;
    } else {
      clarificationResponse = `I haven't detected any specific modules yet. Based on your business, I can include:\n• SaaS/Membership revenue\n• Marketplace economics\n• Usage-based pricing\n• Payment processing costs\n• Loyalty programs (BANXX)\n• Viral/referral growth\n\nTell me more about how your business generates revenue.`;
    }
  }

  // Set up context for module addition if offered
  const updatedContext = { ...context };
  if (pendingModuleAddition) {
    updatedContext.pending_module_addition = pendingModuleAddition;
    updatedContext.state = CONVERSATION_STATES.AWAITING_MODULE_ADDITION;
  } else {
    clarificationResponse += `\n\n**Would you like me to proceed with generating your model blueprint?**`;
  }

  return new Response(
    JSON.stringify({
      message: clarificationResponse,
      context: updatedContext,
    }),
    { headers: { ...corsHeaders, "Content-Type": "application/json" } }
  );
}

// ============================================
// Handle Module Addition Response
// ============================================
function handleModuleAdditionResponse(
  context: ConversationContext,
  message: string
): Response {
  const messageLower = message.toLowerCase();
  const updatedContext = { ...context };
  const pendingModule = context.pending_module_addition;
  
  // Check for yes/no response
  const isYes = ['yes', 'yeah', 'y', 'sure', 'ok', 'okay', 'please', 'add it', 'do it'].some(kw => messageLower.includes(kw));
  const isNo = ['no', 'nope', 'n', 'skip', 'don\'t', 'not now', 'later'].some(kw => messageLower.includes(kw));
  
  // Also check for freeform numeric input (user might say "yes, 20% affiliate")
  if (hasExtractableSignals(message)) {
    // Add the module and extract signals
    if (pendingModule && !updatedContext.detected_modules.includes(pendingModule)) {
      updatedContext.detected_modules.push(pendingModule);
    }
    updatedContext.pending_module_addition = undefined;
    updatedContext.state = CONVERSATION_STATES.GENERATING_BLUEPRINT;
    
    // Route to signal extraction
    return handleSignalExtraction(updatedContext, message);
  }
  
  if (isYes) {
    // Add the module with defaults
    if (pendingModule && !updatedContext.detected_modules.includes(pendingModule)) {
      updatedContext.detected_modules.push(pendingModule);
    }
    
    const moduleLabel = formatModuleLabel(pendingModule || '');
    updatedContext.pending_module_addition = undefined;
    updatedContext.state = CONVERSATION_STATES.GENERATING_BLUEPRINT;
    
    // Build message based on module type
    let confirmMessage = `✓ Added **${moduleLabel}** to your model`;
    
    if (pendingModule === 'usage_based') {
      confirmMessage += ` with default pricing ($0.01/unit, 1000 units/mo). Revenue = monthly_units × price. Refine in dashboard.`;
    } else if (pendingModule === 'payment_processing') {
      confirmMessage += ` with Stripe standard rates (2.9% + $0.30).`;
    } else if (pendingModule === 'marketplace_affiliate') {
      confirmMessage += ` with 20% default commission. Adjust in the dashboard as needed.`;
    } else if (pendingModule === 'banxx_loyalty') {
      confirmMessage += ` with 50 credits signup bonus, 10 credits per referral, 30% redemption rate.`;
    } else if (pendingModule === 'virality_referrals') {
      confirmMessage += ` with 5% referral rate, 2 referrals per user, 25% conversion.`;
    } else if (pendingModule === 'saas_membership') {
      confirmMessage += ` with $49/mo ARPU and 4% churn defaults.`;
    }
    
    confirmMessage += `\n\n**Ready to generate your blueprint?** (Yes to proceed, or provide more details)`;
    
    return new Response(
      JSON.stringify({
        message: confirmMessage,
        context: updatedContext,
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } else if (isNo) {
    // Skip the module
    updatedContext.pending_module_addition = undefined;
    updatedContext.state = CONVERSATION_STATES.GENERATING_BLUEPRINT;
    
    return new Response(
      JSON.stringify({
        message: `No problem, I'll leave that out for now. You can always add it later in the dashboard.\n\n**Would you like me to proceed with generating your model blueprint?**`,
        context: updatedContext,
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } else {
    // Unclear response - ask again
    return new Response(
      JSON.stringify({
        message: `I didn't catch that. Would you like me to add the **${formatModuleLabel(pendingModule || '')}** module? (Yes / No)`,
        context: updatedContext,
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
}

// ============================================
// Check if message is a clarification question
// ============================================
function isClarificationQuestion(message: string): boolean {
  const messageLower = message.toLowerCase();
  
  for (const indicator of CLARIFICATION_INDICATORS) {
    if (messageLower.includes(indicator)) {
      return true;
    }
  }
  
  return false;
}

// ============================================
// Handle Chat (Main Conversation Router)
// ============================================
async function handleChat(
  supabase: any,
  userId: string,
  businessConfigId: string,
  context: ConversationContext | null,
  message: string
) {
  // Initial message - start detection
  if (!context || context.state === CONVERSATION_STATES.INITIAL) {
    return detectModelComponents(supabase, userId, businessConfigId, message);
  }

  // Route based on state
  switch (context.state) {
    case CONVERSATION_STATES.DETECTING_MODULES:
    case CONVERSATION_STATES.COLLECTING_INPUTS:
      return collectMissingInputs(supabase, userId, context, message);

    case CONVERSATION_STATES.AWAITING_MODULE_ADDITION:
      return handleModuleAdditionResponse(context, message);

    case CONVERSATION_STATES.CONFIRMING_PATCH:
      // User is confirming/rejecting a patch
      const patchMessageLower = message.toLowerCase();
      const patchConfirmKeywords = ['yes', 'proceed', 'go', 'generate', 'do it', 'let\'s go', 'sure', 'okay', 'ok', 'yep', 'yeah', 'absolutely', 'please', 'confirm'];
      const isPatchConfirmed = patchConfirmKeywords.some(kw => patchMessageLower.includes(kw));
      
      if (isPatchConfirmed && context.pending_blueprint) {
        // Generate with patched blueprint
        return generateBlueprint(supabase, userId, businessConfigId, context);
      } else {
        // Check if they're providing more signals
        if (hasExtractableSignals(message)) {
          return handleSignalExtraction(context, message);
        }
        
        // Reset to generating state without the patch
        const resetContext = {
          ...context,
          state: CONVERSATION_STATES.GENERATING_BLUEPRINT,
          pending_blueprint: undefined,
          pending_signals: undefined,
          pending_changes: undefined,
        };
        return new Response(
          JSON.stringify({
            message: "No problem! I'll keep the original values. Would you like me to proceed with the standard blueprint, or tell me what adjustments you'd like to make?",
            context: resetContext,
          }),
          { headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

    case CONVERSATION_STATES.GENERATING_BLUEPRINT:
      const messageLower = message.toLowerCase();
      
      // First, check for extractable signals (freeform numeric input)
      if (hasExtractableSignals(message)) {
        console.log(`[model-builder-agent] Extractable signals detected in: "${message}"`);
        return handleSignalExtraction(context, message);
      }
      
      // Second, check if this is a clarification question
      if (isClarificationQuestion(message)) {
        console.log(`[model-builder-agent] Clarification question detected: "${message}"`);
        return handleClarificationQuestion(context, message);
      }
      
      // Check for explicit confirmation to proceed
      const confirmationKeywords = ['yes', 'proceed', 'go', 'generate', 'do it', 'let\'s go', 'sure', 'okay', 'ok', 'yep', 'yeah', 'absolutely', 'please'];
      const isConfirmation = confirmationKeywords.some(kw => messageLower.includes(kw));
      
      if (isConfirmation) {
        return generateBlueprint(supabase, userId, businessConfigId, context);
      } else {
        // Not a clarification and not a confirmation - ask what they'd like to change
        return new Response(
          JSON.stringify({
            message: "No problem! Is there anything you'd like me to add or change in the model before we proceed?\n\nYou can provide specific numbers like:\n• \"$197/mo membership with 20% affiliate payout\"\n• \"5% churn, 10% growth, ARPU $49\"\n• \"50 BANXX signup bonus, 40% redemption rate\"\n\nOr ask about specific components. What would you like to adjust?",
            context,
          }),
          { headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

    case CONVERSATION_STATES.COMPLETE:
      return new Response(
        JSON.stringify({
          message: "Your model is already generated! You can view and customize it in your Financial Dashboard. If you'd like to start fresh with a new model, just let me know.",
          context,
        }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );

    default:
      return detectModelComponents(supabase, userId, businessConfigId, message);
  }
}

// ============================================
// Handle Signal Extraction and Patching
// ============================================
function handleSignalExtraction(
  context: ConversationContext,
  message: string
): Response {
  const signals = extractSignals(message);
  const detectedModules = context.detected_modules || [];
  const collectedData = context.collected_data || {};

  // Build base blueprint to patch
  const baseBlueprint = context.pending_blueprint || {
    version: '1.0',
    created_at: new Date().toISOString(),
    detected_modules: detectedModules,
    modules: buildModulesObject(detectedModules),
    cost_drivers: buildCostDrivers(detectedModules),
    revenue_streams: buildRevenueStreams(detectedModules, collectedData),
    banxx_rules: detectedModules.includes('banxx_loyalty') ? buildBanxxRules() : null,
    virality_model: detectedModules.includes('virality_referrals') ? buildViralityModel() : null,
    recommended_assumptions: calculateRecommendedAssumptions(detectedModules, collectedData),
  };

  // Apply the patch
  const { patchedBlueprint, changes } = patchBlueprint(baseBlueprint, signals);

  if (changes.length === 0) {
    return new Response(
      JSON.stringify({
        message: "I couldn't extract specific values from your message. Could you try again with clearer numbers?\n\nExamples:\n• \"$49/mo ARPU with 3% churn\"\n• \"20% affiliate commission\"\n• \"50 credits signup bonus\"\n\nWhat values would you like to set?",
        context,
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }

  // Format changes for display
  let changesMessage = "**I'll update your blueprint with:**\n\n";
  for (const change of changes) {
    changesMessage += `• ${change}\n`;
  }

  // Add note about defaults if applicable
  if (signals.wants_affiliate || signals.wants_usage_based) {
    changesMessage += "\n**Note:** I've set placeholder values that you can refine in the dashboard.";
  }

  // Explain the rationale
  changesMessage += "\n\n**Why:** These values will be used to calculate accurate projections for your revenue, costs, and profitability metrics. They'll also inform the break-even analysis and runway calculations.";
  
  changesMessage += "\n\n**Proceed to generate blueprint with these updates?**";

  const updatedContext: ConversationContext = {
    ...context,
    state: CONVERSATION_STATES.CONFIRMING_PATCH,
    pending_blueprint: patchedBlueprint,
    pending_signals: signals,
    pending_changes: changes,
  };

  return new Response(
    JSON.stringify({
      message: changesMessage,
      context: updatedContext,
      extracted_signals: signals,
      pending_changes: changes,
    }),
    { headers: { ...corsHeaders, "Content-Type": "application/json" } }
  );
}

// ============================================
// Helper: Build Cost Drivers (matching CostDrivers interface)
// ============================================
function buildCostDrivers(detectedModules: string[]): Record<string, any> {
  const drivers: Record<string, any> = {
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
    support_tickets: {
      key: 'support_tickets',
      label: 'Support Tickets',
      type: 'per_action',
      unit_cost: 15.00,
      monthly_volume: 0,
      enabled: true,
    },
  };

  if (detectedModules.includes('payment_processing')) {
    drivers.payment_processing = {
      key: 'payment_processing',
      label: 'Payment Processing',
      type: 'percent_revenue',
      unit_cost: 0.029, // 2.9%
      enabled: true,
    };
  }

  if (detectedModules.includes('marketplace_affiliate')) {
    drivers.affiliate_payout = {
      key: 'affiliate_payout',
      label: 'Affiliate Payout',
      type: 'percent_revenue',
      unit_cost: 0.20, // 20%
      enabled: true,
    };
  }

  if (detectedModules.includes('banxx_loyalty')) {
    drivers.banxx_liability = {
      key: 'banxx_liability',
      label: 'BANXX Issued (Liability)',
      type: 'per_action',
      unit_cost: 0.50,
      monthly_volume: 0,
      enabled: true,
    };
    drivers.banxx_redemption = {
      key: 'banxx_redemption',
      label: 'BANXX Redeemed',
      type: 'per_action',
      unit_cost: 1.00,
      monthly_volume: 0,
      enabled: true,
    };
  }

  return drivers;
}

// ============================================
// Helper: Build Revenue Streams (matching RevenueStreams interface)
// ============================================
function buildRevenueStreams(
  detectedModules: string[],
  collectedData: Record<string, any>
): Record<string, any> {
  const streams: Record<string, any> = {};

  if (detectedModules.includes('saas_membership')) {
    streams.membership_subscription = {
      key: 'membership_subscription',
      label: 'Membership Subscription',
      type: 'subscription',
      price: collectedData.arpu || 49,
      enabled: true,
    };
  }

  if (detectedModules.includes('marketplace_affiliate')) {
    streams.affiliate_revenue = {
      key: 'affiliate_revenue',
      label: 'Affiliate Revenue',
      type: 'affiliate',
      price: 0,
      conversion_rate: 0.15, // 15% take rate
      enabled: true,
    };
  }

  if (detectedModules.includes('usage_based')) {
    streams.upsells = {
      key: 'upsells',
      label: 'Usage-Based Revenue',
      type: 'usage_based',
      price: 0.01,
      monthly_units: 1000,
      enabled: true,
    };
  }

  if (detectedModules.includes('enterprise')) {
    streams.enterprise_contracts = {
      key: 'enterprise_contracts',
      label: 'Enterprise Contracts',
      type: 'one_time',
      price: 10000,
      monthly_units: 0,
      enabled: true,
    };
  }

  if (detectedModules.includes('services')) {
    streams.assessment_sales = {
      key: 'assessment_sales',
      label: 'Professional Services',
      type: 'one_time',
      price: 500,
      monthly_units: 0,
      enabled: true,
    };
  }

  // Default stream if none detected
  if (Object.keys(streams).length === 0) {
    streams.membership_subscription = {
      key: 'membership_subscription',
      label: 'Primary Revenue',
      type: 'subscription',
      price: collectedData.arpu || 49,
      enabled: true,
    };
  }

  return streams;
}

// ============================================
// Helper: Build BANXX Rules (matching BanxxRules interface)
// ============================================
function buildBanxxRules(): Record<string, any> {
  return {
    enabled: true,
    credits_per_signup: 50,
    credits_per_referral: 10,
    credits_per_subscription: 5,
    redemption_value: 1.00,
    liability_factor: 0.30,
    monthly_cap_per_user: 100,
  };
}

// ============================================
// Helper: Build Virality Model (matching ViralityModel interface)
// ============================================
function buildViralityModel(): Record<string, any> {
  return {
    enabled: true,
    referral_rate: 0.05,
    referrals_per_referrer: 2,
    referral_conversion_rate: 0.25,
    viral_coefficient: 0.025,
    time_to_refer_days: 30,
  };
}

// ============================================
// Helper: Calculate Recommended Assumptions
// ============================================
function calculateRecommendedAssumptions(
  detectedModules: string[],
  collectedData: Record<string, any>
): Record<string, any> {
  const assumptions: Record<string, any> = {
    growth_rate_monthly: 0.08,
    churn_rate_monthly: 0.04,
    arpu: collectedData.arpu || 49,
    fixed_costs_monthly: 50000,
    projection_months: 36,
    starting_users: collectedData.current_customers || 100,
    starting_cash: collectedData.cash_on_hand || 500000,
  };

  // Adjust based on detected modules
  if (detectedModules.includes('enterprise')) {
    assumptions.growth_rate_monthly = 0.05; // Slower growth
    assumptions.churn_rate_monthly = 0.02; // Lower churn
    assumptions.arpu = 5000; // Higher ARPU
  }

  if (detectedModules.includes('virality_referrals')) {
    assumptions.growth_rate_monthly = 0.12; // Higher growth from virality
  }

  if (detectedModules.includes('marketplace_affiliate')) {
    assumptions.churn_rate_monthly = 0.06; // Higher churn typical for marketplaces
  }

  return assumptions;
}

// ============================================
// Helper: Generate Founder Summary
// ============================================
function generateFounderSummary(blueprint: any, context: ConversationContext): string {
  const modules = blueprint.detected_modules || context.detected_modules || [];
  const moduleLabels = modules.map((mod: string) => formatModuleLabel(mod));
  
  let summary = `**Your Financial Model Blueprint**\n\n`;
  summary += `**Active Modules:** ${moduleLabels.length > 0 ? moduleLabels.join(', ') : 'Standard Model'}\n\n`;
  
  if (blueprint.revenue_streams) {
    const enabledStreams = Object.values(blueprint.revenue_streams)
      .filter((s: any) => s && typeof s === 'object' && s.enabled && s.label)
      .map((s: any) => s.label);
    if (enabledStreams.length > 0) {
      summary += `**Revenue Streams:** ${enabledStreams.join(', ')}\n`;
    }
  }
  
  if (blueprint.cost_drivers) {
    const enabledDrivers = Object.values(blueprint.cost_drivers)
      .filter((d: any) => d && typeof d === 'object' && d.enabled && d.label)
      .map((d: any) => d.label);
    if (enabledDrivers.length > 0) {
      summary += `**Cost Drivers:** ${enabledDrivers.join(', ')}\n`;
    }
  }
  
  if (blueprint.banxx_rules?.enabled) {
    summary += `**BANXX Loyalty:** ${blueprint.banxx_rules.credits_per_signup} credits signup, ${(blueprint.banxx_rules.liability_factor * 100).toFixed(0)}% redemption\n`;
  }
  
  if (blueprint.virality_model?.enabled) {
    summary += `**Viral Growth:** ${(blueprint.virality_model.referral_rate * 100).toFixed(0)}% refer, K=${blueprint.virality_model.viral_coefficient.toFixed(3)}\n`;
  }
  
  if (blueprint.recommended_assumptions) {
    const a = blueprint.recommended_assumptions;
    summary += `\n**Starting Assumptions:**\n`;
    summary += `• Growth: ${(a.growth_rate_monthly * 100).toFixed(0)}%/mo | Churn: ${(a.churn_rate_monthly * 100).toFixed(1)}%/mo\n`;
    summary += `• ARPU: $${a.arpu} | Fixed Costs: $${a.fixed_costs_monthly?.toLocaleString()}/mo\n`;
  }
  
  return summary;
}
