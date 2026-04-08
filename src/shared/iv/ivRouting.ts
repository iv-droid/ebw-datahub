/**
 * IV Routing Module for Agent Gateway
 * 
 * Server-side routing logic that imports from the shared IV contract.
 * This ensures a single source of truth for all routing decisions.
 */

import {
  AgentType,
  EmotionalSignal,
  IntentCategory,
  DetectedIntent,
  detectEmotionalSignal,
  detectIntent,
  getSpecialistIntroduction,
  synthesizeAgentOutput,
  SynthesisResult,
} from './ivContract';

// ============================================
// GATEWAY-LEVEL TYPES
// ============================================

export interface RouteIntentInput {
  message: string;
  user_context?: Record<string, unknown>;   // blueprint/badge/etc
  business_config_id?: string;
  orchestrator_state?: string;
  last_agent_used?: { agent: AgentType; capability: string } | null;
}

export interface RouteIntentResult {
  detected: {
    category: IntentCategory;
    emotionalSignal: EmotionalSignal;
    confidence: number;
  };
  route_to: {
    agent: AgentType;
    capability: string;
    mode?: string;
  };
  iv_introduction: string;
  step_params: Record<string, unknown>;
  // Optional "blocked" behavior:
  blocked_reason?: 'missing_inputs';
  question?: { question: string; key: string; expected_type: string };
}

// ============================================
// CONTEXT AUTO-LOAD
// ============================================

/**
 * Builds step_params from user context to avoid re-asking known information.
 */
function buildStepParams(
  message: string,
  userContext?: Record<string, unknown>,
  businessConfigId?: string
): Record<string, unknown> {
  const params: Record<string, unknown> = {
    message,
    timestamp: new Date().toISOString(),
  };

  if (businessConfigId) {
    params.business_config_id = businessConfigId;
  }

  if (userContext) {
    params.context = {
      // From Blueprint
      blueprint_summary: userContext.blueprint_summary,
      badge_level: userContext.badge_level,
      vision: userContext.vision,
      goals: userContext.goals,
      
      // From Clarity sessions
      clarity: {
        known_fears: userContext.known_fears,
        known_blockers: userContext.known_blockers,
      },
      
      // From prior agent outputs
      prior_finance: userContext.prior_cfo_outputs,
      prior_pitch: userContext.prior_pitch_outputs,
      prior_earnings_plan: userContext.prior_earnings_plan,
      
      // Dashboard signals
      dashboard: {
        revenue: userContext.current_revenue,
        runway_months: userContext.runway_months,
        banxx_balance: userContext.banxx_balance,
        recent_actions: userContext.recent_actions,
      },
    };
  }

  return params;
}

// ============================================
// MAIN ROUTING FUNCTION
// ============================================

/**
 * Primary routing function for agent-gateway.
 * 
 * This is the SINGLE SOURCE OF TRUTH for routing decisions.
 * 
 * Priority Order (Non-Negotiable):
 * 1️⃣ Clarity Mode
 * 2️⃣ Earn Mode
 * 3️⃣ Customer Mode
 * 4️⃣ Pitch Mode
 * 5️⃣ Finances
 * 
 * @param input - The routing input with message and context
 * @returns RouteIntentResult with detected intent, target route, and IV introduction
 */
export function routeIntent(input: RouteIntentInput): RouteIntentResult {
  const { message, user_context, business_config_id, orchestrator_state, last_agent_used } = input;

  // 1. Detect intent using the IV contract
  const detected = detectIntent(message);

  // 2. Build step params from context (auto-load known information)
  const step_params = buildStepParams(message, user_context, business_config_id);

  // 3. Get the IV introduction for this route
  const iv_introduction = detected.ivIntroduction || 
    getSpecialistIntroduction(detected.routeTo.agent, detected.routeTo.capability);

  // 4. Build the route result
  const result: RouteIntentResult = {
    detected: {
      category: detected.category,
      emotionalSignal: detected.emotionalSignal,
      confidence: detected.confidence,
    },
    route_to: {
      agent: detected.routeTo.agent as AgentType,
      capability: detected.routeTo.capability,
      mode: detected.routeTo.mode,
    },
    iv_introduction,
    step_params,
  };

  // 5. Check for missing inputs that would block execution
  const missingCheck = checkMissingInputsForRoute(
    detected.routeTo.agent as AgentType,
    detected.routeTo.capability,
    user_context,
    business_config_id
  );

  if (missingCheck) {
    result.blocked_reason = 'missing_inputs';
    result.question = missingCheck;
  }

  return result;
}

// ============================================
// MISSING INPUTS CHECK
// ============================================

interface MissingInputQuestion {
  question: string;
  key: string;
  expected_type: string;
}

/**
 * Checks if any required inputs are missing for the target route.
 * Returns a question to ask if blocked, or null if ready to proceed.
 */
function checkMissingInputsForRoute(
  agent: AgentType,
  capability: string,
  userContext?: Record<string, unknown>,
  businessConfigId?: string
): MissingInputQuestion | null {
  // Finance write capabilities need business config
  if (agent === 'finance' && !businessConfigId) {
    const writeCapabilities = ['build_scenario', 'generate_report', 'generate_proforma_table'];
    if (writeCapabilities.includes(capability)) {
      return {
        question: "Before I can run the numbers, I need to understand your business a bit better. What's the name of your business?",
        key: 'business_name',
        expected_type: 'text',
      };
    }
  }

  // Check for ARPU/pricing for finance capabilities
  if (agent === 'finance' && userContext) {
    const hasARPU = userContext.arpu || userContext.price_per_unit;
    const hasPricing = userContext.revenue_streams;
    
    if (!hasARPU && !hasPricing) {
      if (capability === 'build_scenario' || capability === 'generate_proforma_table') {
        return {
          question: "What do you charge your customers? Give me a rough price or pricing model.",
          key: 'arpu',
          expected_type: 'currency',
        };
      }
    }
  }

  // Business builder always starts with a question if no config
  if (agent === 'business_builder' && !businessConfigId) {
    return {
      question: "Let's get started! What's the name of your business?",
      key: 'business_name',
      expected_type: 'text',
    };
  }

  return null;
}

// ============================================
// POST-AGENT SYNTHESIS (Gateway-level)
// ============================================

export interface GatewaySynthesis {
  iv_introduction: string;
  specialist_output: Record<string, unknown>;
  iv_synthesis: SynthesisResult;
}

/**
 * Wraps specialist agent output with IV synthesis.
 * Ensures IV "never disappears" even when specialists do the work.
 */
export function wrapWithIVSynthesis(
  routeResult: RouteIntentResult,
  specialistOutput: Record<string, unknown>,
  userName?: string
): GatewaySynthesis {
  const synthesis = synthesizeAgentOutput(
    routeResult.route_to.agent,
    routeResult.route_to.capability,
    specialistOutput,
    userName
  );

  return {
    iv_introduction: routeResult.iv_introduction,
    specialist_output: specialistOutput,
    iv_synthesis: synthesis,
  };
}

// ============================================
// RE-EXPORTS FOR GATEWAY CONVENIENCE
// ============================================

export {
  detectEmotionalSignal,
  detectIntent,
  getSpecialistIntroduction,
  synthesizeAgentOutput,
};

export type { AgentType, EmotionalSignal, IntentCategory, DetectedIntent, SynthesisResult };
