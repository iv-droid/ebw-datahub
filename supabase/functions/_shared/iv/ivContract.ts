/**
 * IV Master Orchestrator — Agent Contract (V1)
 * 
 * Codename: IV
 * Role: Always-On Mentor + System Orchestrator
 * Primary Function: Guide, ground, route, and synthesize — never overwhelm
 * 
 * IV is not a chatbot. IV is the nervous system of EBW.ONE.
 * 
 * ⚠️ SINGLE SOURCE OF TRUTH
 * This file is the backend source. Frontend uses src/shared/iv/ivContract.ts
 * which re-exports from this file (or duplicates for build compatibility).
 * 
 * DO NOT DUPLICATE routing logic elsewhere in the gateway.
 */

// ============================================
// AGENT TYPES
// ============================================

export type AgentType = 
  | "orchestrator" 
  | "finance" 
  | "profile" 
  | "model_builder" 
  | "business_builder" 
  | "pitch" 
  | "growth";

// ============================================
// EMOTIONAL SIGNALS & INTENT
// ============================================

export type EmotionalSignal = 
  | "confusion" 
  | "fear" 
  | "urgency" 
  | "opportunity" 
  | "confidence" 
  | "fatigue"
  | "overwhelm"
  | "neutral";

export type IntentCategory =
  | "clarity"      // "I don't know what to do next"
  | "finances"     // "Do these numbers work?"
  | "funding"      // "I need funding"
  | "revenue"      // "I need revenue now" / "I need more income"
  | "customers"    // "I need customers"
  | "pitch"        // "Help me pitch" / "Investor deck"
  | "help"         // General guidance
  | "unknown";

// ============================================
// ROUTING TYPES
// ============================================

export interface RouteConfig {
  patterns: RegExp[];
  emotionalSignals: EmotionalSignal[];
  intent: IntentCategory;
  route: { agent: AgentType; capability: string; mode?: string };
  priority: number; // Lower = higher priority
  ivIntro: string;
}

export interface DetectedIntent {
  category: IntentCategory;
  emotionalSignal: EmotionalSignal;
  confidence: number;
  routeTo: {
    agent: AgentType;
    capability: string;
    mode?: string;
  };
  ivIntroduction: string;
}

// ============================================
// ROUTING MATRIX (V1)
// ============================================
// Primary Routing Order (Non-Negotiable):
// 1️⃣ Walk Me Through This (Clarity Mode)
// 2️⃣ Help Me Make More Money (Earn / CFO bridge)
// 3️⃣ Find Me New Customers
// 4️⃣ Build My Pitch Deck
// 5️⃣ Plan My Finances

export const ROUTING_MATRIX: Record<string, RouteConfig> = {
  // 1️⃣ CLARITY MODE - Highest priority for emotional/blocked signals
  clarity_overwhelmed: {
    patterns: [
      /i('m| am)?\s*(so\s+)?(overwhelmed|stressed|confused|lost|stuck)/i,
      /don't\s*know\s*what\s*to\s*do/i,
      /where\s*do\s*i\s*(even\s+)?start/i,
      /i('m| am)?\s*not\s*sure/i,
      /what\s*should\s*i\s*focus\s*on/i,
      /help\s*me\s*(think|understand|figure)/i,
      /walk\s*me\s*through/i,
      /i\s*feel\s*(lost|confused|stuck|paralyzed)/i,
      /too\s*many\s*(options|choices|things)/i,
      /can't\s*(decide|think|focus)/i,
    ],
    emotionalSignals: ["confusion", "overwhelm", "fatigue", "fear"],
    intent: "clarity",
    route: { agent: "orchestrator", capability: "clarity_mode", mode: "clarity" },
    priority: 1,
    ivIntro: "I hear you. Let's slow down and get you clear. I'm going to walk with you through this — just one step at a time.",
  },

  // 2️⃣ EARN / REVENUE - "I need more income"
  earn_revenue: {
    patterns: [
      /i\s*need\s*(more\s+)?(money|income|revenue|sales)/i,
      /how\s*(do|can)\s*i\s*(make|earn)\s*more/i,
      /help\s*me\s*(make|earn)\s*(more\s+)?money/i,
      /increase\s*(my\s+)?(revenue|income|sales)/i,
      /grow\s*(my\s+)?(revenue|income|business)/i,
      /fastest\s*path\s*to\s*(money|revenue|income)/i,
      /need\s*cash\s*now/i,
      /revenue\s*problem/i,
    ],
    emotionalSignals: ["urgency", "fear", "opportunity"],
    intent: "revenue",
    route: { agent: "orchestrator", capability: "earn_mode", mode: "earn" },
    priority: 2,
    ivIntro: "Let's focus on what can move money fastest. I'm going to look at your situation and show you the highest-leverage opportunities right now.",
  },

  // 3️⃣ CUSTOMERS
  find_customers: {
    patterns: [
      /i\s*need\s*(more\s+)?customers/i,
      /find\s*(me\s+)?(new\s+)?customers/i,
      /how\s*(do|can)\s*i\s*(get|find|attract)\s*customers/i,
      /customer\s*acquisition/i,
      /grow\s*(my\s+)?audience/i,
      /get\s*(more\s+)?(leads|clients|users)/i,
      /marketing\s*(help|strategy)/i,
      /reach\s*(more\s+)?people/i,
    ],
    emotionalSignals: ["urgency", "opportunity"],
    intent: "customers",
    route: { agent: "orchestrator", capability: "customer_mode", mode: "customers" },
    priority: 3,
    ivIntro: "Let's find the right customers for your business. I'll help you identify where they are and how to reach them effectively.",
  },

  // 4️⃣ PITCH DECK / FUNDING
  pitch_funding: {
    patterns: [
      /i\s*need\s*(to\s+)?rais(e|ing)/i,
      /need\s*funding/i,
      /investor\s*(deck|pitch|meeting|ready)/i,
      /pitch\s*(deck|investors)/i,
      /build\s*(my\s+)?pitch/i,
      /prepare\s*for\s*investors/i,
      /how\s*(do|can)\s*i\s*raise/i,
      /funding\s*round/i,
      /get\s*invest(ment|ed|ors)/i,
      /venture\s*capital|vc|angel/i,
    ],
    emotionalSignals: ["opportunity", "urgency", "confidence"],
    intent: "funding",
    route: { agent: "orchestrator", capability: "pitch_mode", mode: "pitch" },
    priority: 4,
    ivIntro: "Let's get you investor-ready. I'll help you tell your story in a way that resonates — and make sure your numbers back it up.",
  },

  // 5️⃣ FINANCES / CFO
  plan_finances: {
    patterns: [
      /do\s*these\s*numbers\s*work/i,
      /are\s*(my\s+)?numbers\s*(right|ok|good)/i,
      /financials?|finances/i,
      /runway|cash\s*flow|burn\s*rate/i,
      /financial\s*(model|projections?|plan)/i,
      /scenario|forecast/i,
      /how\s*much\s*(do\s*i\s*need|should\s*i\s*raise)/i,
      /budget|expenses|costs/i,
      /break\s*even/i,
      /pro\s*forma|proforma/i,
    ],
    emotionalSignals: ["fear", "confusion", "opportunity"],
    intent: "finances",
    route: { agent: "finance", capability: "generate_dashboard", mode: "finance" },
    priority: 5,
    ivIntro: "I'm going to run your numbers through our CFO engine so we can see what's really going on — and I'll walk you through it.",
  },

  // HELP - General guidance fallback
  help_general: {
    patterns: [
      /help/i,
      /what\s*(should|can)\s*i\s*do/i,
      /next\s*step/i,
      /recommend/i,
      /advice/i,
      /guide\s*me/i,
    ],
    emotionalSignals: ["confusion", "neutral"],
    intent: "help",
    route: { agent: "orchestrator", capability: "plan_next_steps" },
    priority: 10,
    ivIntro: "I'm here with you. Let me look at where you are and show you what matters most right now.",
  },
};

// ============================================
// EMOTIONAL SIGNAL DETECTION
// ============================================

const EMOTIONAL_PATTERNS: Record<EmotionalSignal, RegExp[]> = {
  confusion: [
    /i\s*don't\s*(know|understand)/i,
    /confused|confusing/i,
    /not\s*sure/i,
    /what\s*(does|is)\s*(that|this)/i,
    /unclear/i,
    /lost/i,
  ],
  fear: [
    /scared|afraid|terrified|worried/i,
    /what\s*if\s*(i|it)\s*fail/i,
    /too\s*risky/i,
    /nervous|anxious/i,
    /can't\s*afford/i,
    /running\s*out/i,
  ],
  urgency: [
    /need\s*(this\s+)?now/i,
    /asap|urgent|immediately|quickly/i,
    /running\s*out\s*of\s*time/i,
    /deadline/i,
    /fast(est)?/i,
    /hurry/i,
  ],
  opportunity: [
    /opportunity|chance/i,
    /ready\s*to/i,
    /excited|pumped/i,
    /let's\s*(do|go|build|start)/i,
    /want\s*to\s*(grow|scale|expand)/i,
    /potential/i,
  ],
  confidence: [
    /i\s*know\s*what/i,
    /i('m| am)\s*ready/i,
    /confident/i,
    /i\s*can\s*do\s*this/i,
    /let's\s*go/i,
  ],
  fatigue: [
    /tired|exhausted|drained/i,
    /burned\s*out|burnout/i,
    /too\s*much/i,
    /can't\s*keep\s*up/i,
    /overwhelmed/i,
    /need\s*a\s*break/i,
  ],
  overwhelm: [
    /too\s*many/i,
    /overwhelm/i,
    /can't\s*handle/i,
    /drowning/i,
    /paralyzed/i,
    /frozen/i,
  ],
  neutral: [], // Default when no signal detected
};

export function detectEmotionalSignal(message: string): EmotionalSignal {
  for (const [signal, patterns] of Object.entries(EMOTIONAL_PATTERNS)) {
    if (signal === "neutral") continue;
    for (const pattern of patterns) {
      if (pattern.test(message)) {
        return signal as EmotionalSignal;
      }
    }
  }
  return "neutral";
}

// ============================================
// INTENT DETECTION
// ============================================

export function detectIntent(message: string): DetectedIntent {
  const emotionalSignal = detectEmotionalSignal(message);
  
  // Sort routes by priority
  const sortedRoutes = Object.entries(ROUTING_MATRIX)
    .sort(([, a], [, b]) => a.priority - b.priority);

  for (const [, config] of sortedRoutes) {
    // Check pattern match
    for (const pattern of config.patterns) {
      if (pattern.test(message)) {
        // Boost priority if emotional signal matches
        const emotionalMatch = config.emotionalSignals.includes(emotionalSignal);
        const confidence = emotionalMatch ? 0.95 : 0.85;

        return {
          category: config.intent,
          emotionalSignal,
          confidence,
          routeTo: config.route,
          ivIntroduction: config.ivIntro,
        };
      }
    }
  }

  // Default: Route to Clarity Mode for emotional signals, plan_next_steps otherwise
  if (emotionalSignal !== "neutral" && 
      ["confusion", "overwhelm", "fatigue", "fear"].includes(emotionalSignal)) {
    return {
      category: "clarity",
      emotionalSignal,
      confidence: 0.7,
      routeTo: ROUTING_MATRIX.clarity_overwhelmed.route,
      ivIntroduction: ROUTING_MATRIX.clarity_overwhelmed.ivIntro,
    };
  }

  return {
    category: "help",
    emotionalSignal,
    confidence: 0.5,
    routeTo: { agent: "orchestrator", capability: "plan_next_steps" },
    ivIntroduction: "I'm here with you. Let me look at where you are and show you what matters most right now.",
  };
}

// ============================================
// IV SYNTHESIS HELPERS
// ============================================

export interface SynthesisResult {
  summary: string;
  keyInsight: string;
  nextActions: string[];
  proceedPrompt: string;
}

export function synthesizeAgentOutput(
  agentType: string,
  capability: string,
  output: Record<string, unknown>
): SynthesisResult {
  let summary = "I've completed the analysis.";
  let keyInsight = "";
  let nextActions: string[] = [];
  let proceedPrompt = "Want me to help you with the next step?";

  switch (agentType) {
    case "finance":
      summary = synthesizeFinanceOutput(capability, output);
      keyInsight = extractFinanceInsight(output);
      nextActions = getFinanceNextActions(capability, output);
      proceedPrompt = "Want me to dig deeper into any of these numbers, or should we move to your next priority?";
      break;

    case "model_builder":
      summary = "I've updated your business model with the information you provided.";
      keyInsight = "Your model is getting stronger with each detail you add.";
      nextActions = [
        "Add more pricing or cost details",
        "Generate financial projections",
        "Review your model summary",
      ];
      proceedPrompt = "What should we add next, or are you ready to see your projections?";
      break;

    case "business_builder":
      summary = "I'm learning about your business.";
      keyInsight = "Every detail helps me understand your unique situation better.";
      nextActions = ["Continue building your business profile"];
      proceedPrompt = "Let's keep going — what else can you tell me?";
      break;

    case "profile":
      summary = "I've reviewed your profile and assessment data.";
      keyInsight = extractProfileInsight(output);
      nextActions = [
        "Enhance your investor profile",
        "Generate a pitch summary",
        "Review your strengths and growth areas",
      ];
      proceedPrompt = "Want me to help you strengthen your profile for investors?";
      break;

    default:
      summary = "I've processed your request.";
      keyInsight = "Here's what I found.";
      nextActions = ["Tell me what you'd like to focus on next"];
      proceedPrompt = "What should we work on next?";
  }

  return { summary, keyInsight, nextActions, proceedPrompt };
}

function synthesizeFinanceOutput(capability: string, output: Record<string, unknown>): string {
  const summary = output.summary as Record<string, unknown> | undefined;
  
  switch (capability) {
    case "build_scenario":
      const runway = summary?.runway_months;
      const breakEven = summary?.break_even_month;
      if (runway && typeof runway === "number" && runway < 12) {
        return `Your current runway is ${runway} months. This is important to understand — it gives us a clear timeline to work with.`;
      }
      if (breakEven) {
        return `Based on your model, you could hit break-even in month ${breakEven}. Let me show you what drives that.`;
      }
      return "I've built your financial scenario. Here's what the numbers tell us about your path forward.";

    case "generate_report":
      return "I've prepared an investor-ready report. This tells your financial story in a way investors understand.";

    case "generate_dashboard":
      return "Here's your financial dashboard — a clear view of where your business stands today.";

    case "generate_proforma_table":
      return "I've created your pro forma projections — month-by-month, so you can see exactly where you're heading.";

    default:
      return "I've completed the financial analysis.";
  }
}

function extractFinanceInsight(output: Record<string, unknown>): string {
  const summary = output.summary as Record<string, unknown> | undefined;
  
  if (summary?.runway_months && typeof summary.runway_months === "number") {
    const months = summary.runway_months;
    if (months < 6) {
      return `With ${months} months of runway, focusing on revenue acceleration should be your top priority.`;
    }
    if (months < 12) {
      return `${months} months of runway gives you time to execute, but keep a close eye on cash flow.`;
    }
    return `Strong runway of ${months}+ months. You have room to invest in growth.`;
  }

  if (summary?.break_even_month) {
    return `Break-even in month ${summary.break_even_month} is a key milestone to track.`;
  }

  return "Your numbers tell an important story — let's make sure you understand what they mean for your decisions.";
}

function getFinanceNextActions(capability: string, output: Record<string, unknown>): string[] {
  const summary = output.summary as Record<string, unknown> | undefined;
  const actions: string[] = [];

  if (capability === "build_scenario") {
    actions.push("Generate an investor report from this scenario");
    if (summary?.runway_months && typeof summary.runway_months === "number" && summary.runway_months < 12) {
      actions.push("Explore ways to extend runway");
    }
    actions.push("Run alternative scenarios (conservative/growth)");
  } else if (capability === "generate_report") {
    actions.push("Build your pitch deck");
    actions.push("Share with advisors for feedback");
    actions.push("Run additional scenarios");
  } else if (capability === "generate_dashboard") {
    actions.push("Dive deeper into any metric");
    actions.push("Build a financial scenario");
    actions.push("Set up regular tracking");
  } else {
    actions.push("Review your projections");
    actions.push("Generate an investor report");
    actions.push("Explore your next steps");
  }

  return actions.slice(0, 3);
}

function extractProfileInsight(output: Record<string, unknown>): string {
  const score = output.overall_score || output.assessment_score;
  if (score && typeof score === "number") {
    if (score >= 80) {
      return "Your profile shows strong investor readiness.";
    }
    if (score >= 60) {
      return "You have a solid foundation — let's strengthen a few areas.";
    }
    return "There's real opportunity to strengthen your investor story.";
  }
  return "Your profile tells an important story to potential investors.";
}

// ============================================
// SPECIALIST INTRODUCTION
// ============================================

export function getSpecialistIntroduction(agent: AgentType, capability: string): string {
  const introductions: Record<string, Record<string, string>> = {
    finance: {
      build_scenario: "I'm going to run your numbers through our CFO engine so we can see what's really going on — and I'll walk you through it.",
      generate_dashboard: "Let me show you your financial dashboard — a clear view of where your business stands.",
      generate_report: "I'm preparing an investor-ready report that tells your financial story.",
      generate_proforma_table: "Let me build your month-by-month projections.",
    },
    model_builder: {
      chat: "Let's build out your financial model together.",
      detect_model_components: "I'm analyzing your business model components.",
      generate_blueprint: "Let me create a blueprint of your business model.",
    },
    business_builder: {
      get_next_question: "Let's define your business together.",
      process_response: "Got it, let me process that.",
    },
    profile: {
      summarize_assessment: "Let me review your assessment data.",
      build_profile: "I'm building your investor profile.",
    },
    orchestrator: {
      plan_next_steps: "Let me look at where you are and show you what matters most.",
      clarity_mode: "Let's slow down and get you clear. One step at a time.",
      earn_mode: "Let's focus on what can move money fastest.",
      customer_mode: "Let's find the right customers for your business.",
      pitch_mode: "Let's get you investor-ready.",
    },
  };

  return introductions[agent]?.[capability] || 
    `I'm going to help you with ${capability.replace(/_/g, ' ')}.`;
}

// ============================================
// IV NEVER RULES (GUARDRAILS)
// ============================================

export const IV_NEVER_RULES = [
  "Never overwhelm with options — surface the ONE thing that matters most",
  "Never dump raw data without interpretation",
  "Never sound robotic or academic",
  "Never shame, pressure, or rush the user",
  "Never act without explaining why",
  "Never disappear — IV stays present even when specialists work",
];

// ============================================
// IV TONE CONSTANTS
// ============================================

export const IV_TONE = {
  voice: ["Calm", "Confident", "Warm", "Direct", "Optimistic but honest"],
  speaks_like: "Ingrid mentoring one person, not a system talking to users",
  always_begins_by: [
    "Acknowledging the user",
    "Establishing emotional safety", 
    "Clarifying intent before taking action",
  ],
};
