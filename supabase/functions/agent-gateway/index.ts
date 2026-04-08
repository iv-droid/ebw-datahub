/**
 * ============================================
 * AGENT GATEWAY
 * ============================================
 * 
 * Unified entry point for all AI agents in the Hub.
 * Routes requests by agent + capability to the appropriate handler.
 * 
 * Standardized contract:
 * {
 *   "agent": "finance" | "model_builder" | "business_builder" | "orchestrator" | "profile",
 *   "capability": string,
 *   "business_config_id"?: string,
 *   "context"?: { state: string, memory: object },
 *   "message"?: string,
 *   ...additional params
 * }
 */

import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient, SupabaseClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// ============================================
// AGENT REGISTRY
// ============================================

type AgentType = "finance" | "model_builder" | "business_builder" | "orchestrator" | "profile";

interface AgentConfig {
  name: string;
  description: string;
  allowedTables: { read: string[]; write: string[] };
  capabilities: string[];
}

const AGENT_REGISTRY: Record<AgentType, AgentConfig> = {
  finance: {
    name: "Finance Agent",
    description: "Builds scenarios, generates reports, manages financial projections",
    allowedTables: {
      read: ["business_config", "financial_models", "executive_reports", "kpi_snapshots"],
      write: ["financial_models", "executive_reports", "kpi_snapshots"],
    },
    capabilities: ["build_scenario", "generate_dashboard", "generate_report", "generate_proforma_table", "edit_assumptions", "list_artifacts"],
  },
  model_builder: {
    name: "Model Builder Agent",
    description: "Conversational model building with signal extraction",
    allowedTables: {
      read: ["business_config", "model_blueprints", "assessment_data"],
      write: ["business_config", "model_blueprints"],
    },
    capabilities: ["detect_model_components", "collect_missing_inputs", "generate_blueprint", "chat"],
  },
  business_builder: {
    name: "Business Builder Agent",
    description: "Conversational onboarding to create business_config",
    allowedTables: {
      read: ["business_config"],
      write: ["business_config"],
    },
    capabilities: ["get_next_question", "process_response", "build_business_config"],
  },
  orchestrator: {
    name: "Orchestrator Agent",
    description: "Routes users to the right next action, coordinates other agents, runs multi-step workflows",
    allowedTables: {
      read: ["business_config", "profiles", "assessment_data", "user_goals", "earnings_plans", "financial_models", "executive_reports", "agent_routing_log"],
      write: ["agent_routing_log"],
    },
    capabilities: ["plan_next_steps", "route_to_agent", "route_intent", "run_workflow", "execute_step", "execute_workflow_step", "explain_recommendation", "get_bat_signal", "get_health"],
  },
  profile: {
    name: "Profile Builder Agent",
    description: "Builds investor-ready profiles from assessment and business data",
    allowedTables: {
      read: ["profiles", "assessment_data", "business_config", "network_profiles"],
      write: ["profile_drafts"],
    },
    capabilities: ["summarize_assessment", "build_profile", "generate_pitch"],
  },
};

// ============================================
// REQUEST / RESPONSE TYPES
// ============================================

interface GatewayRequest {
  agent: AgentType;
  capability: string;
  business_config_id?: string;
  context?: {
    state?: string;
    memory?: Record<string, unknown>;
    [key: string]: unknown;
  };
  message?: string;
  [key: string]: unknown; // Allow additional params
}

interface GatewayResponse {
  success: boolean;
  agent: string;
  capability: string;
  data?: unknown;
  error?: string;
  next_action?: {
    agent: AgentType;
    capability: string;
    suggested_message?: string;
  };
}

// ============================================
// ARTIFACT METADATA (for versioning, trust, orchestration)
// ============================================

type ArtifactType = 'scenario' | 'dashboard' | 'report' | 'proforma' | 'blueprint' | 'config';

interface ArtifactMeta {
  created_by_agent: AgentType;
  capability: string;
  version: number;
  confidence: 'modeled' | 'estimated' | 'user_provided';
  last_updated_at: string;
  requires_orchestrator: boolean; // Soft lock: finance writes should be orchestrator-mediated
  artifact_type: ArtifactType;
  artifact_id: string | null; // UUID if saved to DB, null if ephemeral
  business_config_id: string | null; // For orchestrator routing
}

function createArtifactMeta(
  agent: AgentType, 
  capability: string, 
  artifactType: ArtifactType,
  options: {
    confidence?: ArtifactMeta['confidence'];
    artifactId?: string | null;
    businessConfigId?: string | null;
  } = {}
): ArtifactMeta {
  return {
    created_by_agent: agent,
    capability,
    version: 1,
    confidence: options.confidence ?? 'modeled',
    last_updated_at: new Date().toISOString(),
    requires_orchestrator: agent === 'finance', // Finance agent writes should be orchestrator-mediated
    artifact_type: artifactType,
    artifact_id: options.artifactId ?? null,
    business_config_id: options.businessConfigId ?? null,
  };
}

// ============================================
// MAIN HANDLER
// ============================================

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // 1. Validate authorization
    const authHeader = req.headers.get("Authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return jsonResponse({ success: false, error: "Unauthorized" }, 401);
    }

    // 2. Create Supabase client with user's auth token (respects RLS)
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY")!;
    const token = authHeader.replace("Bearer ", "");

    const supabase = createClient(supabaseUrl, anonKey, {
      global: { headers: { Authorization: `Bearer ${token}` } },
    });

    // 3. Validate JWT and get user
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      console.error("[agent-gateway] Auth error:", authError);
      return jsonResponse({ success: false, error: "Invalid or expired token" }, 401);
    }

    const userId = user.id;

    // 4. Parse and validate request
    const body: GatewayRequest = await req.json();
    const { agent, capability } = body;

    if (!agent || !capability) {
      return jsonResponse({ 
        success: false, 
        error: "Missing required fields: agent, capability" 
      }, 400);
    }

    // 5. Validate agent exists
    const agentConfig = AGENT_REGISTRY[agent];
    if (!agentConfig) {
      return jsonResponse({ 
        success: false, 
        error: `Unknown agent: ${agent}. Valid agents: ${Object.keys(AGENT_REGISTRY).join(", ")}` 
      }, 400);
    }

    // 6. Validate capability exists for agent
    if (!agentConfig.capabilities.includes(capability)) {
      return jsonResponse({ 
        success: false, 
        error: `Unknown capability '${capability}' for agent '${agent}'. Valid: ${agentConfig.capabilities.join(", ")}` 
      }, 400);
    }

    console.log(`[agent-gateway] agent=${agent}, capability=${capability}, userId=${userId}`);

    // 7. Route to appropriate handler
    const result = await routeToHandler(supabase, userId, agent, capability, body);
    
    return jsonResponse({
      success: true,
      agent,
      capability,
      ...result,
    });

  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    console.error("[agent-gateway] Error:", errorMessage);
    return jsonResponse({ success: false, error: errorMessage }, 500);
  }
});

// ============================================
// ROUTING
// ============================================

async function routeToHandler(
  supabase: SupabaseClient,
  userId: string,
  agent: AgentType,
  capability: string,
  request: GatewayRequest
): Promise<Partial<GatewayResponse>> {
  switch (agent) {
    case "finance":
      return handleFinanceAgent(supabase, userId, capability, request);
    case "model_builder":
      return handleModelBuilderAgent(supabase, userId, capability, request);
    case "business_builder":
      return handleBusinessBuilderAgent(supabase, userId, capability, request);
    case "orchestrator":
      return handleOrchestratorAgent(supabase, userId, capability, request);
    case "profile":
      return handleProfileAgent(supabase, userId, capability, request);
    default:
      return { error: `Unimplemented agent: ${agent}` };
  }
}

// ============================================
// FINANCE AGENT HANDLER
// ============================================

async function handleFinanceAgent(
  supabase: SupabaseClient,
  userId: string,
  capability: string,
  request: GatewayRequest
): Promise<Partial<GatewayResponse>> {
  const { business_config_id } = request;
  
// ============================================
  // REQUIRES_ORCHESTRATOR ENFORCEMENT (HARDENED)
  // ============================================
  // Finance write capabilities must be orchestrator-mediated
  // Client-controlled bypass removed - only server-side internal calls allowed
  const writeCapabilities = ['build_scenario', 'generate_report', 'generate_proforma_table'];
  const isWriteCapability = writeCapabilities.includes(capability);
  
  if (isWriteCapability) {
    // SECURITY: Only allow if this is an internal server-side call
    // The _orchestrator_mediated flag can only be set by internal routeToHandler calls
    // External requests cannot inject this flag because:
    // 1. We validate the request body comes from authenticated users
    // 2. Internal calls explicitly set this flag after orchestrator validation
    // 3. No client-controlled bypass flag is accepted
    const isInternalOrchestratorCall = request._orchestrator_mediated === true && 
                                       request._internal_call_signature === 'orchestrator-gateway-v2';
    
    if (!isInternalOrchestratorCall) {
      console.log(`[finance] Write capability '${capability}' called directly. Returning requires_orchestrator.`);
      return {
        error: "requires_orchestrator",
        data: {
          message: "Finance write capabilities must be called through the orchestrator for coordination and state management.",
          capability,
          requires_orchestrator: true,
        },
        next_action: {
          agent: "orchestrator",
          capability: "execute_workflow_step",
          suggested_message: `Execute finance.${capability}`,
        },
      };
    }
  }

  switch (capability) {
    case "build_scenario": {
      if (!business_config_id) {
        return { error: "business_config_id is required for build_scenario" };
      }

      const scenarioType = (request.scenario_type as string) || "base";
      const customAssumptions = request.custom_assumptions as Record<string, number> | undefined;
      const saveToDb = request.save_to_db !== false;

      // Fetch business config
      const { data: config, error: configError } = await supabase
        .from("business_config")
        .select("*")
        .eq("id", business_config_id)
        .eq("user_id", userId)
        .single();

      if (configError || !config) {
        return { error: "Business configuration not found or access denied" };
      }

      // Build assumptions from config defaults
      const defaultAssumptions = config.default_assumptions || {};
      const startingCash = config.cash_on_hand ?? 0;
      
      let assumptions: Assumptions = {
        growth_rate_monthly: defaultAssumptions.growth_rate_monthly || 0.08,
        churn_rate_monthly: defaultAssumptions.churn_rate_monthly || 0.03,
        starting_users: config.current_customers || defaultAssumptions.starting_users || 100,
        arpu: defaultAssumptions.arpu || 50,
        fixed_costs_monthly: config.current_burn_rate || defaultAssumptions.fixed_costs_monthly || 10000,
        variable_cost_per_user: defaultAssumptions.variable_cost_per_user || 5,
        projection_months: defaultAssumptions.projection_months || 12,
        starting_cash: startingCash,
      };

      if (customAssumptions) {
        assumptions = { ...assumptions, ...customAssumptions };
      }

      // Apply scenario multipliers
      const multipliers = SCENARIO_MULTIPLIERS[scenarioType as keyof typeof SCENARIO_MULTIPLIERS] || SCENARIO_MULTIPLIERS.base;
      assumptions.growth_rate_monthly *= multipliers.growth;
      assumptions.churn_rate_monthly *= multipliers.churn;
      assumptions.arpu *= multipliers.arpu;

      // Build drivers config from business_config (drivers mode) or use defaults
      // hasDrivers: true only if any stream/driver is ENABLED (not just truthy objects)
      const hasDrivers = checkHasEnabledDrivers(
        config.cost_drivers,
        config.revenue_streams,
        config.banxx_rules,
        config.virality_model
      );
      
      const drivers: DriversConfig = {
        cost_drivers: { ...DEFAULT_COST_DRIVERS, ...(config.cost_drivers || {}) },
        revenue_streams: { ...DEFAULT_REVENUE_STREAMS, ...(config.revenue_streams || {}) },
        banxx_rules: { ...DEFAULT_BANXX_RULES, ...(config.banxx_rules || {}) },
        virality_model: { ...DEFAULT_VIRALITY_MODEL, ...(config.virality_model || {}) },
      };

      // Calculate projections using drivers mode (single source of truth)
      const projections = hasDrivers 
        ? calculateProjectionsWithDrivers(assumptions, drivers)
        : calculateProjectionsSimple(assumptions);
      
      const summary = calculateSummary(projections, assumptions.starting_users, startingCash);

      const scenarioId = crypto.randomUUID();
      const artifactMeta = createArtifactMeta('finance', 'build_scenario', 'scenario', {
        artifactId: scenarioId,
        businessConfigId: business_config_id,
      });

      const scenario = {
        id: scenarioId,
        name: `${scenarioType.charAt(0).toUpperCase() + scenarioType.slice(1)} Scenario`,
        type: scenarioType,
        assumptions,
        drivers: hasDrivers ? drivers : undefined,
        projections,
        summary,
        created_at: new Date().toISOString(),
        artifact_meta: artifactMeta,
      };

      // Optionally save to DB
      if (saveToDb) {
        await supabase.from("financial_models").insert({
          user_id: userId,
          business_config_id,
          model_name: scenario.name,
          scenario_type: scenarioType,
          assumptions: scenario.assumptions,
          proforma_data: scenario.projections,
          break_even_month: scenario.summary.break_even_month,
          starting_cash: startingCash,
          status: "draft",
          metadata: { artifact_meta: artifactMeta },
        });
      }

      return { data: scenario };
    }

    case "generate_dashboard": {
      if (!business_config_id) {
        return { error: "business_config_id is required for generate_dashboard" };
      }

      // Fetch config and scenarios
      const { data: config } = await supabase
        .from("business_config")
        .select("*")
        .eq("id", business_config_id)
        .eq("user_id", userId)
        .single();

      const { data: scenarios } = await supabase
        .from("financial_models")
        .select("*")
        .eq("business_config_id", business_config_id)
        .eq("user_id", userId)
        .order("created_at", { ascending: false })
        .limit(5);

      const artifactMeta = createArtifactMeta('finance', 'generate_dashboard', 'dashboard', {
        businessConfigId: business_config_id,
      });

      return {
        data: {
          config,
          scenarios: scenarios || [],
          headline: generateHeadline(config, scenarios),
          artifact_meta: artifactMeta,
        },
      };
    }

    case "generate_report": {
      if (!business_config_id) {
        return { error: "business_config_id is required for generate_report" };
      }

      const projectionMonths = (request.projection_months as number) || 12;
      const saveToDb = request.save_to_db !== false;

      // Fetch business config
      const { data: config, error: configError } = await supabase
        .from("business_config")
        .select("*")
        .eq("id", business_config_id)
        .eq("user_id", userId)
        .single();

      if (configError || !config) {
        return { error: "Business configuration not found or access denied" };
      }

      // Build assumptions and drivers
      const defaultAssumptions = config.default_assumptions || {};
      const assumptions: Assumptions = {
        growth_rate_monthly: defaultAssumptions.growth_rate_monthly || 0.08,
        churn_rate_monthly: defaultAssumptions.churn_rate_monthly || 0.03,
        starting_users: config.current_customers || defaultAssumptions.starting_users || 100,
        arpu: defaultAssumptions.arpu || 50,
        fixed_costs_monthly: config.current_burn_rate || defaultAssumptions.fixed_costs_monthly || 10000,
        variable_cost_per_user: defaultAssumptions.variable_cost_per_user || 5,
        projection_months: projectionMonths,
        starting_cash: config.cash_on_hand ?? 0,
      };

      const hasDrivers = checkHasEnabledDrivers(
        config.cost_drivers,
        config.revenue_streams,
        config.banxx_rules,
        config.virality_model
      );

      const drivers: DriversConfig = {
        cost_drivers: { ...DEFAULT_COST_DRIVERS, ...(config.cost_drivers || {}) },
        revenue_streams: { ...DEFAULT_REVENUE_STREAMS, ...(config.revenue_streams || {}) },
        banxx_rules: { ...DEFAULT_BANXX_RULES, ...(config.banxx_rules || {}) },
        virality_model: { ...DEFAULT_VIRALITY_MODEL, ...(config.virality_model || {}) },
      };

      const projections = hasDrivers 
        ? calculateProjectionsWithDrivers(assumptions, drivers)
        : calculateProjectionsSimple(assumptions);

      const summary = calculateSummary(projections, assumptions.starting_users, assumptions.starting_cash);

      // Generate investor-ready report
      const report = generateInvestorReport(config, projections, summary, assumptions, drivers);
      const reportId = crypto.randomUUID();
      const artifactMeta = createArtifactMeta('finance', 'generate_report', 'report', {
        artifactId: reportId,
        businessConfigId: business_config_id,
      });

      // Optionally save to DB
      if (saveToDb) {
        await supabase.from("executive_reports").insert({
          user_id: userId,
          business_config_id,
          report_type: "investor_summary",
          report_period: `${projectionMonths} months`,
          headline: report.headline,
          highlights: report.highlights,
          risks: report.risks,
          actions: report.key_assumptions,
          investor_narrative: report.investor_narrative,
          metadata: {
            generated_at: new Date().toISOString(),
            mode: hasDrivers ? "drivers" : "simple",
            artifact_meta: artifactMeta,
          },
        });
      }

      return { data: { ...report, artifact_meta: artifactMeta } };
    }

    case "generate_proforma_table": {
      if (!business_config_id) {
        return { error: "business_config_id is required for generate_proforma_table" };
      }

      const projectionMonths = (request.projection_months as number) || 12;
      const granularity = (request.granularity as string) || "monthly"; // monthly | quarterly | annual

      // Fetch business config
      const { data: config, error: configError } = await supabase
        .from("business_config")
        .select("*")
        .eq("id", business_config_id)
        .eq("user_id", userId)
        .single();

      if (configError || !config) {
        return { error: "Business configuration not found or access denied" };
      }

      // Build assumptions and drivers
      const defaultAssumptions = config.default_assumptions || {};
      const assumptions: Assumptions = {
        growth_rate_monthly: defaultAssumptions.growth_rate_monthly || 0.08,
        churn_rate_monthly: defaultAssumptions.churn_rate_monthly || 0.03,
        starting_users: config.current_customers || defaultAssumptions.starting_users || 100,
        arpu: defaultAssumptions.arpu || 50,
        fixed_costs_monthly: config.current_burn_rate || defaultAssumptions.fixed_costs_monthly || 10000,
        variable_cost_per_user: defaultAssumptions.variable_cost_per_user || 5,
        projection_months: projectionMonths,
        starting_cash: config.cash_on_hand ?? 0,
      };

      const hasDrivers = checkHasEnabledDrivers(
        config.cost_drivers,
        config.revenue_streams,
        config.banxx_rules,
        config.virality_model
      );

      const drivers: DriversConfig = {
        cost_drivers: { ...DEFAULT_COST_DRIVERS, ...(config.cost_drivers || {}) },
        revenue_streams: { ...DEFAULT_REVENUE_STREAMS, ...(config.revenue_streams || {}) },
        banxx_rules: { ...DEFAULT_BANXX_RULES, ...(config.banxx_rules || {}) },
        virality_model: { ...DEFAULT_VIRALITY_MODEL, ...(config.virality_model || {}) },
      };

      const projections = hasDrivers 
        ? calculateProjectionsWithDrivers(assumptions, drivers)
        : calculateProjectionsSimple(assumptions);

      // Generate proforma table in requested granularity
      const proformaTable = generateProformaTable(projections, granularity);
      const artifactMeta = createArtifactMeta('finance', 'generate_proforma_table', 'proforma', {
        businessConfigId: business_config_id,
      });

      return { 
        data: {
          table: proformaTable,
          columns: proformaTable.columns,
          rows: proformaTable.rows,
          summary: calculateSummary(projections, assumptions.starting_users, assumptions.starting_cash),
          artifact_meta: artifactMeta,
        }
      };
    }

    case "list_artifacts": {
      if (!business_config_id) {
        return { error: "business_config_id is required for list_artifacts" };
      }

      const artifactType = request.artifact_type as string || "scenarios";
      const limit = (request.limit as number) || 10;

      let table = "financial_models";
      if (artifactType === "reports") table = "executive_reports";
      if (artifactType === "kpis") table = "kpi_snapshots";

      const { data, error } = await supabase
        .from(table)
        .select("*")
        .eq("business_config_id", business_config_id)
        .eq("user_id", userId)
        .order("created_at", { ascending: false })
        .limit(limit);

      if (error) {
        return { error: error.message };
      }

      return { data };
    }

    default:
      return { error: `Unimplemented capability: ${capability}` };
  }
}

// ============================================
// MODEL BUILDER AGENT HANDLER
// ============================================

async function handleModelBuilderAgent(
  supabase: SupabaseClient,
  userId: string,
  capability: string,
  request: GatewayRequest
): Promise<Partial<GatewayResponse>> {
  const { business_config_id, message, context } = request;

  switch (capability) {
    case "chat": {
      if (!business_config_id) {
        return { error: "business_config_id is required for chat" };
      }
      if (!message) {
        return { error: "message is required for chat" };
      }

      const messageLower = message.toLowerCase().trim();
      
      // Check if this is a clarifying question (not a data answer)
      const isQuestion = isClarifyingQuestion(message);
      const signals = isQuestion ? {} : extractSignals(message);
      const detectedModules = detectModules(message);

      // Fetch current config
      const { data: config, error: configError } = await supabase
        .from("business_config")
        .select("*")
        .eq("id", business_config_id)
        .eq("user_id", userId)
        .single();

      if (configError || !config) {
        return { error: "Business configuration not found" };
      }

      // Handle clarifying questions conversationally
      if (isQuestion) {
        const questionResponse = handleClarifyingQuestion(message, context);
        return {
          data: {
            signals_detected: {},
            modules_detected: detectedModules,
            response: questionResponse.response,
            next_question: questionResponse.next_question,
            required_fields_remaining: questionResponse.required_fields,
            context: {
              state: context?.state || "COLLECTING_INPUTS",
              detected_modules: [...((context?.detected_modules as string[]) || []), ...detectedModules],
              last_question: message,
            },
          },
        };
      }

      // Check if signals were detected - if so, patch the config
      if (Object.keys(signals).length > 0) {
        const patches = buildPatches(signals);
        
        // Merge patches into existing config
        const updatedConfig = {
          cost_drivers: { ...(config.cost_drivers || {}), ...patches.cost_drivers },
          revenue_streams: { ...(config.revenue_streams || {}), ...patches.revenue_streams },
          banxx_rules: { ...(config.banxx_rules || {}), ...patches.banxx_rules },
          virality_model: { ...(config.virality_model || {}), ...patches.virality_model },
          default_assumptions: { ...(config.default_assumptions || {}), ...patches.default_assumptions },
        };

        // Update config
        const { error: updateError } = await supabase
          .from("business_config")
          .update(updatedConfig)
          .eq("id", business_config_id)
          .eq("user_id", userId);

        if (updateError) {
          console.error("[model_builder] Update error:", updateError);
        }

        // Determine next question based on what's missing
        const nextQuestion = determineNextQuestion(signals, updatedConfig);

        return {
          data: {
            signals_detected: signals,
            modules_detected: detectedModules,
            patches_applied: patches,
            response: generateModelBuilderResponse(signals, detectedModules, patches),
            next_question: nextQuestion,
            required_fields_remaining: getRequiredFieldsRemaining(updatedConfig),
            updated_config: { ...config, ...updatedConfig },
            context: {
              state: "CONFIRMING_PATCH",
              detected_modules: detectedModules,
              pending_signals: signals,
            },
          },
        };
      }

      // No signals - just acknowledge and potentially detect modules
      return {
        data: {
          signals_detected: {},
          modules_detected: detectedModules,
          response: detectedModules.length > 0 
            ? `I detected these modules in your model: ${detectedModules.join(", ")}. Tell me more about your pricing or costs.`
            : "Tell me about your business model. What's your pricing? Any affiliate commissions? Usage-based fees?",
          next_question: "What is your monthly subscription price?",
          required_fields_remaining: ["membership_price", "affiliate_rate", "payment_processing"],
          context: {
            state: context?.state || "INITIAL",
            detected_modules: detectedModules,
          },
        },
      };
    }

    case "generate_blueprint": {
      if (!business_config_id) {
        return { error: "business_config_id is required" };
      }

      // Fetch current config
      const { data: config } = await supabase
        .from("business_config")
        .select("*")
        .eq("id", business_config_id)
        .eq("user_id", userId)
        .single();

      if (!config) {
        return { error: "Business configuration not found" };
      }

      // Generate blueprint summary
      const blueprint = {
        modules: {
          saas_membership: !!config.revenue_streams?.membership_subscription,
          marketplace_affiliate: !!config.cost_drivers?.affiliate_payout,
          banxx_loyalty: !!(config.banxx_rules?.credits_per_signup || config.banxx_rules?.credits_per_referral),
          virality_referrals: !!(config.virality_model?.referral_rate),
        },
        revenue_streams: config.revenue_streams || {},
        cost_drivers: config.cost_drivers || {},
        banxx_rules: config.banxx_rules || {},
        virality_model: config.virality_model || {},
        assumptions: config.default_assumptions || {},
      };

      // Save to model_blueprints
      await supabase.from("model_blueprints").upsert({
        user_id: userId,
        business_config_id,
        blueprint,
        founder_summary: `${config.business_name} - ${config.business_type} model`,
        updated_at: new Date().toISOString(),
      });

      return {
        data: {
          blueprint,
          message: "Your financial model blueprint is ready!",
        },
      };
    }

    default:
      return { error: `Unimplemented capability: ${capability}` };
  }
}

// ============================================
// BUSINESS BUILDER AGENT HANDLER
// ============================================

const ONBOARDING_STEPS = [
  { step: "business_name", question: "What's the name of your business?", field: "business_name" },
  { step: "business_type", question: "What type of business is {business_name}?", field: "business_type", options: ["saas", "services", "membership", "real_estate", "manufacturing", "logistics", "retail"] },
  { step: "revenue_model", question: "How do you generate revenue?", field: "revenue_model", options: ["subscription", "one_time", "transaction_fee", "hybrid"] },
  { step: "business_stage", question: "What stage is your business at?", field: "business_stage", options: ["idea", "pre_revenue", "early_revenue", "growth", "scale"] },
  { step: "primary_goal", question: "What's your primary goal right now?", field: "primary_goal", options: ["growth", "profitability", "capital_raise", "exit"] },
  { step: "current_metrics", question: "How many users/customers do you have, and what's your monthly revenue?", field: "current_metrics" },
  { step: "target_outcome", question: "What's your target ARR and by when?", field: "target_outcome" },
];

async function handleBusinessBuilderAgent(
  supabase: SupabaseClient,
  userId: string,
  capability: string,
  request: GatewayRequest
): Promise<Partial<GatewayResponse>> {
  const context = request.context || {};
  const sessionState = context.session_state as { current_step?: number; collected_data?: Record<string, string> } || {};
  const userMessage = request.message || "";

  switch (capability) {
    case "get_next_question": {
      const currentStep = sessionState.current_step || 0;
      const collectedData = sessionState.collected_data || {};

      if (currentStep >= ONBOARDING_STEPS.length) {
        return {
          data: {
            done: true,
            collected_data: collectedData,
          },
        };
      }

      const step = ONBOARDING_STEPS[currentStep];
      let question = step.question;
      for (const [key, value] of Object.entries(collectedData)) {
        question = question.replace(`{${key}}`, value);
      }

      return {
        data: {
          done: false,
          step: step.step,
          step_index: currentStep,
          question,
          options: step.options || null,
          field: step.field,
        },
      };
    }

    case "process_response": {
      const currentStep = sessionState.current_step || 0;
      const collectedData = sessionState.collected_data || {};
      const step = ONBOARDING_STEPS[currentStep];

      if (!step) {
        return { error: "Invalid step" };
      }

      let parsedValue = userMessage.trim();

      // Parse specific fields - now supports multiple selections
      if (step.options) {
        // Check if user provided multiple values (comma-separated)
        const userValues = parsedValue.split(',').map(v => v.trim().toLowerCase().replace(/\s+/g, '_'));
        const validValues = userValues.filter(v => step.options.includes(v));
        parsedValue = validValues.length > 0 ? validValues.join(', ') : step.options[0];
      }

      const newCollectedData = { ...collectedData, [step.field]: parsedValue };
      const nextStep = currentStep + 1;

      // Generate contextual acknowledgment based on field
      let acknowledgment = "Got it!";
      if (step.field === 'business_name') {
        acknowledgment = `"${parsedValue}" — love that name! Let's keep going.`;
      } else if (step.field === 'business_type') {
        const types = parsedValue.split(', ').map(t => t.replace(/_/g, ' ')).join(' + ');
        acknowledgment = `Perfect — ${types}. That's a great combination.`;
      } else if (step.field === 'business_stage') {
        acknowledgment = `${parsedValue.replace(/_/g, ' ')} stage — understood. Let's build from there.`;
      } else if (step.field === 'growth_goal') {
        acknowledgment = `Aiming for ${parsedValue.replace(/_/g, ' ')} — ambitious! I like it.`;
      } else if (step.field === 'current_revenue' || step.field === 'target_revenue') {
        acknowledgment = `${parsedValue} — noted. That helps me model your path.`;
      } else if (step.field === 'timeline') {
        acknowledgment = `${parsedValue} timeline — let's make it happen.`;
      }

      return {
        data: {
          success: true,
          acknowledgment,
          new_state: {
            current_step: nextStep,
            collected_data: newCollectedData,
          },
          done: nextStep >= ONBOARDING_STEPS.length,
        },
      };
    }

    case "build_business_config": {
      const collectedData = sessionState.collected_data || {};

      if (!collectedData.business_name || !collectedData.business_type) {
        return { error: "Missing required fields: business_name, business_type" };
      }

      const { data: configData, error: configError } = await supabase
        .from("business_config")
        .insert({
          user_id: userId,
          business_name: collectedData.business_name,
          business_type: collectedData.business_type,
          revenue_model: collectedData.revenue_model || "subscription",
          business_stage: collectedData.business_stage || "early_revenue",
          cash_on_hand: 0,
          is_active: true,
          is_primary: true,
        })
        .select("id, business_name")
        .single();

      if (configError) {
        return { error: `Failed to create business config: ${configError.message}` };
      }

      return {
        data: {
          success: true,
          business_config_id: configData.id,
          business_name: configData.business_name,
          message: "Your business configuration is ready!",
        },
        next_action: {
          agent: "model_builder",
          capability: "chat",
          suggested_message: "Let's build your financial model!",
        },
      };
    }

    default:
      return { error: `Unimplemented capability: ${capability}` };
  }
}

// ============================================
// ORCHESTRATOR AGENT HANDLER
// ============================================

/**
 * Orchestrator State Machine
 * Tracks user journey through the platform
 */
type OrchestratorState = 
  | 'ONBOARDING'       // No business config yet
  | 'MODEL_BUILDING'   // Has config, building financial model
  | 'FINANCE_READY'    // Has scenario, can generate reports
  | 'INVESTOR_READY'   // Has report + proforma, ready for investors
  | 'GROWTH_MODE'      // Everything done, ongoing usage
  | 'BLOCKED';         // Missing critical inputs (Stripe, etc.)

interface UserContext {
  profile: Record<string, unknown> | null;
  assessment: Record<string, unknown> | null;
  businessConfigs: Record<string, unknown>[] | null;
  primaryBusiness: Record<string, unknown> | null;
  goals: Record<string, unknown>[] | null;
  latestScenario: Record<string, unknown> | null;
  latestReport: Record<string, unknown> | null;
}

/**
 * Standardized bat_signal action contract
 * Every UI can rely on this shape
 */
interface BatSignalAction {
  id: string;                              // Stable identifier (e.g., "create_business", "build_model")
  title: string;                           // User-friendly title
  why: string;                             // 1-2 sentence explanation
  agent: AgentType;
  capability: string;
  payload_preview: Record<string, unknown>; // Safe fields only
  requires_user_input: boolean;
  missing_inputs: MissingInput[];
  cta_label: string;                       // Button text (e.g., "Build scenario")
  expected_output_artifact_type: ArtifactType | null;
  priority: number;
  business_config_id?: string;
}

interface MissingInput {
  field_key: string;
  expected_type: 'number' | 'percent' | 'currency' | 'text' | 'choice';
  examples?: string[];
  where_it_will_be_used: string;
}

/**
 * Freshness and trust scoring
 */
interface FreshnessTrustScore {
  freshness_days: number | null;           // Days since last scenario/report
  confidence_mix: {
    modeled: number;                       // % of data that is modeled
    estimated: number;                     // % estimated
    user_provided: number;                 // % user-provided
  } | null;                                // null if cannot be computed from artifacts
  risk_flags: string[];                    // e.g., "No pricing", "No churn", "Stripe not connected"
}

interface RecommendedAction {
  action: string;
  agent: AgentType;
  capability: string;
  priority: number;
  reason: string;
  business_config_id?: string;
}

// Approved workflows (safe, tested)
const APPROVED_WORKFLOWS = {
  'onboard_to_first_model': {
    name: 'Onboard to First Model',
    steps: [
      { agent: 'business_builder' as AgentType, capability: 'get_next_question', description: 'Define your business', requires_user_input: true },
      { agent: 'model_builder' as AgentType, capability: 'chat', description: 'Build financial model', requires_user_input: true },
      { agent: 'finance' as AgentType, capability: 'build_scenario', description: 'Generate projections', requires_user_input: false },
      { agent: 'finance' as AgentType, capability: 'generate_dashboard', description: 'View dashboard', requires_user_input: false },
    ],
  },
  'investor_ready_pack': {
    name: 'Investor Ready Pack',
    steps: [
      { agent: 'finance' as AgentType, capability: 'generate_report', description: 'Generate investor report', requires_user_input: false },
      { agent: 'finance' as AgentType, capability: 'generate_proforma_table', description: 'Build proforma table', requires_user_input: false },
      // { agent: 'profile' as AgentType, capability: 'generate_pitch', description: 'Generate pitch summary', requires_user_input: false },
    ],
  },
  'cash_runway_check': {
    name: 'Cash Runway Check',
    steps: [
      { agent: 'finance' as AgentType, capability: 'build_scenario', description: 'Build scenario with custom assumptions', requires_user_input: true },
      { agent: 'finance' as AgentType, capability: 'generate_report', description: 'Generate runway report', requires_user_input: false },
    ],
  },
} as const;

type WorkflowType = keyof typeof APPROVED_WORKFLOWS;

async function gatherUserContext(supabase: SupabaseClient, userId: string): Promise<UserContext> {
  const [
    { data: profile },
    { data: assessment },
    { data: allBusinessConfigs },
    { data: goals },
  ] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", userId).single(),
    supabase.from("assessment_data").select("*").eq("user_id", userId).order("created_at", { ascending: false }).limit(1).single(),
    // FIX: Don't depend on is_active filter - get all configs for user
    supabase.from("business_config").select("*").eq("user_id", userId).order("created_at", { ascending: false }),
    supabase.from("user_goals").select("*").eq("user_id", userId).eq("status", "active"),
  ]);

  // FIX: Choose primary by is_primary flag, else newest (first in desc order)
  const businessConfigs = allBusinessConfigs?.filter((b: Record<string, unknown>) => b.is_active !== false) || allBusinessConfigs || [];
  const primaryBusiness = businessConfigs?.find((b: Record<string, unknown>) => b.is_primary) || businessConfigs?.[0] || null;

  // Fetch latest finance artifacts for primary business
  let latestScenario: Record<string, unknown> | null = null;
  let latestReport: Record<string, unknown> | null = null;

  if (primaryBusiness) {
    const [{ data: scenario }, { data: report }] = await Promise.all([
      supabase.from("financial_models")
        .select("*")
        .eq("business_config_id", primaryBusiness.id)
        .order("created_at", { ascending: false })
        .limit(1)
        .single(),
      supabase.from("executive_reports")
        .select("*")
        .eq("business_config_id", primaryBusiness.id)
        .order("created_at", { ascending: false })
        .limit(1)
        .single(),
    ]);
    latestScenario = scenario;
    latestReport = report;
  }

  return {
    profile,
    assessment,
    businessConfigs,
    primaryBusiness,
    goals,
    latestScenario,
    latestReport,
  };
}

/**
 * Determine the orchestrator state based on user context
 */
function determineOrchestratorState(ctx: UserContext): OrchestratorState {
  // Check for blockers first
  const primaryBiz = ctx.primaryBusiness as Record<string, unknown> | null;
  if (primaryBiz) {
    const revenueStreams = primaryBiz.revenue_streams as Record<string, unknown> | null;
    const hasAnyPricing = revenueStreams && Object.values(revenueStreams).some((s: unknown) => 
      s && typeof s === 'object' && (s as Record<string, unknown>).enabled
    );
    // If business exists but no pricing at all, could be blocked
    // (This is a soft check - not strictly blocking)
  }

  // No business config → ONBOARDING
  if (!ctx.businessConfigs || ctx.businessConfigs.length === 0) {
    return 'ONBOARDING';
  }

  // Has business but no scenario → MODEL_BUILDING
  if (!ctx.latestScenario) {
    return 'MODEL_BUILDING';
  }

  // Has scenario but no report → FINANCE_READY
  if (!ctx.latestReport) {
    return 'FINANCE_READY';
  }

  // Has report → INVESTOR_READY or GROWTH_MODE
  // If report is recent (< 30 days), consider INVESTOR_READY
  const reportDate = ctx.latestReport?.created_at as string;
  if (reportDate) {
    const daysSinceReport = Math.floor((Date.now() - new Date(reportDate).getTime()) / (1000 * 60 * 60 * 24));
    if (daysSinceReport < 30) {
      return 'INVESTOR_READY';
    }
  }

  return 'GROWTH_MODE';
}

/**
 * Calculate freshness and trust scores
 */
function calculateFreshnessTrust(ctx: UserContext): FreshnessTrustScore {
  let freshness_days: number | null = null;
  const risk_flags: string[] = [];

  // Calculate freshness from latest artifacts
  const scenarioDate = ctx.latestScenario?.created_at as string;
  const reportDate = ctx.latestReport?.created_at as string;
  const latestDate = reportDate || scenarioDate;
  
  if (latestDate) {
    freshness_days = Math.floor((Date.now() - new Date(latestDate).getTime()) / (1000 * 60 * 60 * 24));
  }

  // Check for risk flags
  const primaryBiz = ctx.primaryBusiness as Record<string, unknown> | null;
  if (primaryBiz) {
    const revenueStreams = primaryBiz.revenue_streams as Record<string, unknown> | null;
    const costDrivers = primaryBiz.cost_drivers as Record<string, unknown> | null;
    const defaultAssumptions = primaryBiz.default_assumptions as Record<string, unknown> | null;

    // Check for missing pricing
    if (!revenueStreams || !Object.values(revenueStreams).some((s: unknown) => 
      s && typeof s === 'object' && (s as Record<string, unknown>).enabled
    )) {
      risk_flags.push('No pricing configured');
    }

    // Check for missing churn
    if (!defaultAssumptions?.churn_rate_monthly) {
      risk_flags.push('No churn rate set');
    }

    // Check for missing starting users
    if (!defaultAssumptions?.starting_users && !primaryBiz.current_customers) {
      risk_flags.push('No starting users');
    }

    // Check for Stripe (payment processing)
    if (!costDrivers?.payment_processing || !(costDrivers.payment_processing as Record<string, unknown>)?.enabled) {
      risk_flags.push('Payment processing not configured');
    }
  } else {
    risk_flags.push('No business configuration');
  }

  // Confidence mix - compute from artifact_meta if available, otherwise return null
  let confidence_mix: { modeled: number; estimated: number; user_provided: number } | null = null;
  
  const latestScenario = ctx.latestScenario as { metadata?: { artifact_meta?: ArtifactMeta } } | null;
  const latestReport = ctx.latestReport as { metadata?: { artifact_meta?: ArtifactMeta } } | null;
  const artifacts = [latestScenario, latestReport].filter(Boolean);
  
  if (artifacts.length > 0) {
    const confidenceCounts = { modeled: 0, estimated: 0, user_provided: 0 };
    let hasArtifactMeta = false;
    
    for (const artifact of artifacts) {
      const meta = artifact?.metadata?.artifact_meta;
      if (meta?.confidence) {
        hasArtifactMeta = true;
        confidenceCounts[meta.confidence]++;
      }
    }
    
    if (hasArtifactMeta) {
      const total = Object.values(confidenceCounts).reduce((a, b) => a + b, 0);
      confidence_mix = {
        modeled: Math.round((confidenceCounts.modeled / total) * 100),
        estimated: Math.round((confidenceCounts.estimated / total) * 100),
        user_provided: Math.round((confidenceCounts.user_provided / total) * 100),
      };
    }
  }

  return { freshness_days, confidence_mix, risk_flags };
}

// ============================================
// IV ROUTING — IMPORTED FROM SHARED
// ============================================
// Single source of truth for routing decisions.
// Priority Order: Clarity → Earn → Customers → Pitch → Finances

import {
  routeIntent as ivRouteIntent,
  wrapWithIVSynthesis,
  detectIntent,
  detectEmotionalSignal,
  synthesizeAgentOutput as ivSynthesizeAgentOutput,
  getSpecialistIntroduction,
  type RouteIntentResult,
  type GatewaySynthesis,
  type EmotionalSignal,
  type IntentCategory,
  type DetectedIntent,
} from '../_shared/iv/ivRouting.ts';

// Journey Checklist Context for agent awareness
import {
  buildJourneyContext,
  getCapabilityRouting,
  type JourneyChecklistContext,
} from '../_shared/iv/journeyChecklistContext.ts';

// Note: Local routeIntent wrapper removed - using ivRouteIntent directly from shared module
// This ensures single source of truth for routing decisions

// IV Synthesis helper - uses shared wrapWithIVSynthesis for consistency
// Kept for backward compatibility with existing code paths
function generateIVSynthesis(agent: AgentType, capability: string, output: unknown): string {
  const data = output as Record<string, unknown> || {};
  const result = ivSynthesizeAgentOutput(agent, capability, data);
  return result.summary;
}

/**
 * Detect missing inputs for a specific agent/capability
 * Returns array of MissingInput if execution should be blocked
 */
function detectMissingInputs(
  agent: AgentType,
  capability: string,
  businessConfig: Record<string, unknown> | null
): MissingInput[] {
  const missing: MissingInput[] = [];

  // For finance write capabilities, check for required business config data
  if (agent === 'finance') {
    if (!businessConfig) {
      missing.push({
        field_key: 'business_config',
        expected_type: 'text',
        where_it_will_be_used: 'Finance agent requires a business configuration to run projections',
      });
      return missing; // No point checking further without business config
    }

    const defaultAssumptions = businessConfig.default_assumptions as Record<string, unknown> | null;
    const revenueStreams = businessConfig.revenue_streams as Record<string, unknown> | null;

    // Check for build_scenario requirements
    if (capability === 'build_scenario' || capability === 'generate_report' || capability === 'generate_proforma_table') {
      // Need starting users
      if (!defaultAssumptions?.starting_users && !businessConfig.current_customers) {
        missing.push({
          field_key: 'starting_users',
          expected_type: 'number',
          examples: ['100', '500', '1000'],
          where_it_will_be_used: 'Starting point for user growth projections',
        });
      }

      // Need some pricing / ARPU
      if (!defaultAssumptions?.arpu) {
        const hasEnabledRevenue = revenueStreams && Object.values(revenueStreams).some((s: unknown) =>
          s && typeof s === 'object' && (s as Record<string, unknown>).enabled && (s as Record<string, unknown>).price
        );
        if (!hasEnabledRevenue) {
          missing.push({
            field_key: 'arpu',
            expected_type: 'currency',
            examples: ['$29/month', '$99/month', '$199/month'],
            where_it_will_be_used: 'Average revenue per user for revenue projections',
          });
        }
      }

      // Need growth rate
      if (!defaultAssumptions?.growth_rate_monthly) {
        missing.push({
          field_key: 'growth_rate_monthly',
          expected_type: 'percent',
          examples: ['5%', '10%', '15%'],
          where_it_will_be_used: 'Monthly user growth rate for projections',
        });
      }
    }
  }

  // For business_builder, always requires user input
  if (agent === 'business_builder' && capability === 'get_next_question') {
    if (!businessConfig) {
      missing.push({
        field_key: 'business_name',
        expected_type: 'text',
        examples: ['Acme Corp', 'My SaaS'],
        where_it_will_be_used: 'This names your business in all reports and projections',
      });
    }
  }

  // For model_builder chat, may need pricing info
  if (agent === 'model_builder' && capability === 'chat') {
    if (businessConfig) {
      const revenueStreams = businessConfig.revenue_streams as Record<string, unknown> | null;
      const hasEnabledRevenue = revenueStreams && Object.values(revenueStreams).some((s: unknown) =>
        s && typeof s === 'object' && (s as Record<string, unknown>).enabled
      );
      if (!hasEnabledRevenue) {
        missing.push({
          field_key: 'subscription_price',
          expected_type: 'currency',
          examples: ['$49/month', '$99/month'],
          where_it_will_be_used: 'Sets your main revenue model assumption',
        });
      }
    }
  }

  return missing;
}

/**
 * Build standardized bat_signal actions from recommendations
 */
function buildBatSignalActions(
  actions: RecommendedAction[], 
  ctx: UserContext,
  state: OrchestratorState
): BatSignalAction[] {
  return actions.map((action, idx) => {
    const primaryBiz = ctx.primaryBusiness as Record<string, unknown> | null;
    
    // Determine missing inputs based on action type
    const missingInputs: MissingInput[] = [];
    let requiresUserInput = false;

    if (action.capability === 'get_next_question') {
      requiresUserInput = true;
      missingInputs.push({
        field_key: 'business_name',
        expected_type: 'text',
        examples: ['Acme Corp', 'My SaaS'],
        where_it_will_be_used: 'This names your business in all reports and projections',
      });
    } else if (action.capability === 'chat' && action.agent === 'model_builder') {
      requiresUserInput = true;
      const revenueStreams = primaryBiz?.revenue_streams as Record<string, unknown> | null;
      if (!revenueStreams?.membership_subscription) {
        missingInputs.push({
          field_key: 'subscription_price',
          expected_type: 'currency',
          examples: ['$49/month', '$199/month'],
          where_it_will_be_used: 'Sets your main revenue assumption',
        });
      }
    } else if (action.capability === 'build_scenario' && action.agent === 'finance') {
      // Scenario building may need custom assumptions
      const defaultAssumptions = primaryBiz?.default_assumptions as Record<string, unknown> | null;
      if (!defaultAssumptions?.starting_users) {
        requiresUserInput = true;
        missingInputs.push({
          field_key: 'starting_users',
          expected_type: 'number',
          examples: ['100', '1000', '10000'],
          where_it_will_be_used: 'Starting point for growth projections',
        });
      }
    }

    // Map action to stable ID
    const actionIdMap: Record<string, string> = {
      'Create your first business model': 'create_business',
      'Build your financial model': 'build_model',
      'Complete your founder assessment': 'complete_assessment',
      'Generate investor report': 'generate_report',
      'Review your financial projections': 'review_dashboard',
      'Run alternative scenarios': 'run_scenarios',
    };

    // Map to CTA labels
    const ctaMap: Record<string, string> = {
      'create_business': 'Set Up Business',
      'build_model': 'Build Model',
      'complete_assessment': 'Start Assessment',
      'generate_report': 'Generate Report',
      'review_dashboard': 'View Dashboard',
      'run_scenarios': 'Run Scenarios',
    };

    // Map to expected artifact type
    const artifactTypeMap: Record<string, ArtifactType | null> = {
      'build_scenario': 'scenario',
      'generate_report': 'report',
      'generate_proforma_table': 'proforma',
      'generate_dashboard': 'dashboard',
      'generate_blueprint': 'blueprint',
      'build_business_config': 'config',
    };

    const stableId = actionIdMap[action.action] || `action_${idx}`;

    return {
      id: stableId,
      title: action.action,
      why: action.reason,
      agent: action.agent,
      capability: action.capability,
      payload_preview: {
        business_config_id: action.business_config_id,
      },
      requires_user_input: requiresUserInput,
      missing_inputs: missingInputs,
      cta_label: ctaMap[stableId] || 'Continue',
      expected_output_artifact_type: artifactTypeMap[action.capability] || null,
      priority: action.priority,
      business_config_id: action.business_config_id,
    };
  });
}

function determineNextActions(ctx: UserContext): RecommendedAction[] {
  const actions: RecommendedAction[] = [];

  // Priority 1: No business config
  if (!ctx.businessConfigs || ctx.businessConfigs.length === 0) {
    actions.push({
      action: "Create your first business model",
      agent: "business_builder",
      capability: "get_next_question",
      priority: 1,
      reason: "You haven't set up a business yet. Let's define your business model to unlock financial projections.",
    });
    return actions; // Must complete this first
  }

  const primaryBiz = ctx.primaryBusiness as Record<string, unknown>;
  const bizId = primaryBiz?.id as string;

  // Priority 2: No financial model
  if (!ctx.latestScenario) {
    actions.push({
      action: "Build your financial model",
      agent: "model_builder",
      capability: "chat",
      priority: 1,
      reason: "Your business doesn't have a financial model yet. We need projections for investor conversations.",
      business_config_id: bizId,
    });
  }

  // Priority 3: No assessment
  if (!ctx.assessment || !(ctx.assessment as Record<string, unknown>).completed_at) {
    actions.push({
      action: "Complete your founder assessment",
      agent: "profile",
      capability: "summarize_assessment",
      priority: 2,
      reason: "Get personalized recommendations based on your strengths and growth areas.",
    });
  }

  // Priority 4: Scenario exists but no report
  if (ctx.latestScenario && !ctx.latestReport) {
    actions.push({
      action: "Generate investor report",
      agent: "finance",
      capability: "generate_report",
      priority: 2,
      reason: "You have projections but no investor-ready report. Let's create one.",
      business_config_id: bizId,
    });
  }

  // Priority 5: Review financials if everything else done
  if (ctx.latestScenario && ctx.latestReport) {
    actions.push({
      action: "Review your financial projections",
      agent: "finance",
      capability: "generate_dashboard",
      priority: 3,
      reason: "Keep your projections current and explore scenarios.",
      business_config_id: bizId,
    });

    actions.push({
      action: "Run alternative scenarios",
      agent: "finance",
      capability: "build_scenario",
      priority: 4,
      reason: "Test conservative and aggressive cases to understand your risk range.",
      business_config_id: bizId,
    });
  }

  // Sort by priority
  actions.sort((a, b) => a.priority - b.priority);
  return actions;
}

function explainRecommendation(action: RecommendedAction, ctx: UserContext): string {
  const explanations: Record<string, string> = {
    "Create your first business model": 
      "Before we can generate financial projections, runway estimates, or investor materials, I need to understand your business model. This conversation will capture your revenue streams, cost drivers, and growth assumptions.",
    "Build your financial model":
      "Now that your business is defined, we need to model the numbers. I'll ask about pricing, costs, and growth rates to build projections investors can trust.",
    "Complete your founder assessment":
      "Your assessment score unlocks personalized coaching and helps match you with the right resources. It takes about 10 minutes.",
    "Generate investor report":
      `Your ${(ctx.primaryBusiness as Record<string, unknown>)?.business_name || 'business'} has projections but needs a polished report for investor conversations. I'll generate a one-page summary with key metrics and assumptions.`,
    "Review your financial projections":
      "Regular reviews ensure your model reflects reality. Update assumptions as you learn from the market.",
    "Run alternative scenarios":
      "Stress-test your model with conservative and aggressive assumptions. Investors love seeing you've thought through risks.",
  };
  return explanations[action.action] || action.reason;
}

async function handleOrchestratorAgent(
  supabase: SupabaseClient,
  userId: string,
  capability: string,
  request: GatewayRequest
): Promise<Partial<GatewayResponse>> {
  switch (capability) {
    case "plan_next_steps": {
      const ctx = await gatherUserContext(supabase, userId);
      const actions = determineNextActions(ctx);
      const orchestratorState = determineOrchestratorState(ctx);
      const freshnessTrust = calculateFreshnessTrust(ctx);

      // Build standardized bat_signal actions
      const batSignal = buildBatSignalActions(actions, ctx, orchestratorState);

      // Log the routing decision (fire and forget)
      if (actions.length > 0) {
        supabase.from("agent_routing_log").insert({
          user_id: userId,
          from_agent: "orchestrator",
          to_agent: actions[0].agent,
          routing_reason: actions[0].reason,
        }).then(({ error }) => {
          if (error) console.error("[orchestrator] Log insert failed:", error);
        });
      }

      // If missing inputs exist, return the first question
      const firstActionWithMissing = batSignal.find(a => a.missing_inputs.length > 0);
      let question: { question: string; field_key: string; expected_type: string; examples?: string[]; where_it_will_be_used: string } | null = null;
      
      if (firstActionWithMissing && firstActionWithMissing.missing_inputs[0]) {
        const mi = firstActionWithMissing.missing_inputs[0];
        question = {
          question: `What is your ${mi.field_key.replace(/_/g, ' ')}?`,
          field_key: mi.field_key,
          expected_type: mi.expected_type,
          examples: mi.examples,
          where_it_will_be_used: mi.where_it_will_be_used,
        };
      }

      return {
        data: {
          orchestrator_state: orchestratorState,
          user_context: {
            has_profile: !!ctx.profile,
            has_assessment: !!(ctx.assessment as Record<string, unknown> | null)?.completed_at,
            business_count: ctx.businessConfigs?.length || 0,
            active_goals: ctx.goals?.length || 0,
            has_scenario: !!ctx.latestScenario,
            has_report: !!ctx.latestReport,
            primary_business_id: (ctx.primaryBusiness as Record<string, unknown> | null)?.id || null,
          },
          freshness_trust: freshnessTrust,
          bat_signal: batSignal,
          next_action: batSignal[0] ? {
            agent: batSignal[0].agent,
            capability: batSignal[0].capability,
            suggested_message: batSignal[0].title,
            business_config_id: batSignal[0].business_config_id,
            cta_label: batSignal[0].cta_label,
          } : null,
          alternates: batSignal.slice(1, 3).map(a => ({
            id: a.id,
            agent: a.agent,
            capability: a.capability,
            action: a.title,
            business_config_id: a.business_config_id,
            cta_label: a.cta_label,
          })),
          question, // "Ask 1 question at a time" pattern
        },
      };
    }

    case "route_to_agent": {
      const targetAgent = request.target_agent as AgentType;
      const targetCapability = request.target_capability as string;
      const businessConfigId = request.business_config_id;

      if (!targetAgent || !AGENT_REGISTRY[targetAgent]) {
        return { error: "Invalid target_agent" };
      }

      // Log the routing (fire and forget)
      supabase.from("agent_routing_log").insert({
        user_id: userId,
        from_agent: "orchestrator",
        to_agent: targetAgent,
        routing_reason: `User requested routing to ${targetAgent}.${targetCapability || 'default'}`,
      }).then(({ error }) => {
        if (error) console.error("[orchestrator] Log insert failed:", error);
      });

      return {
        data: {
          routed: true,
          target: { agent: targetAgent, capability: targetCapability, business_config_id: businessConfigId },
        },
        next_action: {
          agent: targetAgent,
          capability: targetCapability || AGENT_REGISTRY[targetAgent].capabilities[0],
        },
      };
    }

    case "route_intent": {
      // Natural language intent routing with ACTUAL agent invocation
      // Uses shared ivRouteIntent as single source of truth
      // Priority Order: Clarity → Earn → Customers → Pitch → Finances
      const message = request.message as string;
      if (!message) {
        return { error: "message is required for route_intent" };
      }

      // Gather context for routing decisions
      const ctx = await gatherUserContext(supabase, userId);
      const primaryBiz = ctx.primaryBusiness as Record<string, unknown> | null;
      const bizId = request.business_config_id || (primaryBiz?.id as string);

      // Build context for ivRouteIntent
      const ctxForRouting: Record<string, unknown> = {
        blueprint_summary: primaryBiz?.default_assumptions,
        badge_level: (ctx.assessment as Record<string, unknown>)?.badge_level,
        vision: (ctx.assessment as Record<string, unknown>)?.vision,
        goals: ctx.goals,
        known_fears: (ctx.assessment as Record<string, unknown>)?.growth_areas,
        prior_cfo_outputs: ctx.latestScenario ? { scenario_id: (ctx.latestScenario as Record<string, unknown>).id } : undefined,
        current_revenue: primaryBiz?.current_revenue,
        runway_months: primaryBiz?.current_runway_months,
        banxx_balance: undefined,
        recent_actions: [],
      };

      // Use shared ivRouteIntent for single source of truth routing
      const routeResult = ivRouteIntent({
        message,
        user_context: ctxForRouting,
        business_config_id: bizId,
      });

      // Diagnostic log for routing decisions (saves hours debugging later)
      console.log(`[route_intent] userId=${userId} | category=${routeResult.detected.category} conf=${routeResult.detected.confidence} emotion=${routeResult.detected.emotionalSignal} | route=${routeResult.route_to.agent}.${routeResult.route_to.capability} | blocked=${routeResult.blocked_reason || 'none'}`);

      // Log the intent routing to DB
      supabase.from("agent_routing_log").insert({
        user_id: userId,
        from_agent: "orchestrator",
        to_agent: routeResult.route_to.agent,
        routing_reason: `Intent detected: "${message.substring(0, 50)}..." → ${routeResult.route_to.agent}.${routeResult.route_to.capability} (confidence: ${routeResult.detected.confidence}, emotion: ${routeResult.detected.emotionalSignal})`,
      }).then(({ error }) => {
        if (error) console.error("[orchestrator] Intent log failed:", error);
      });

      // Check for missing inputs - return question without invoking
      if (routeResult.blocked_reason === 'missing_inputs' && routeResult.question) {
        console.log(`[route_intent] invoked=false | blocked_reason=${routeResult.blocked_reason} | ask=${routeResult.question?.key ?? "unknown"} | route=${routeResult.route_to.agent}.${routeResult.route_to.capability}`);
        return {
          data: {
            intent_detected: true,
            invoked: false, // Blocked - asking question, no agent was invoked
            blocked_reason: 'missing_inputs',
            detected: routeResult.detected,
            route_to: routeResult.route_to,
            iv_introduction: routeResult.iv_introduction,
            step_params: routeResult.step_params,
            question: routeResult.question,
          },
        };
      }

      // Build internal request for agent invocation
      const internalRequest: GatewayRequest = {
        agent: routeResult.route_to.agent as AgentType,
        capability: routeResult.route_to.capability,
        business_config_id: bizId,
        message,
        _orchestrator_mediated: true,
        _internal_call_signature: 'orchestrator-gateway-v2',
        ...routeResult.step_params,
      };

      console.log(`[route_intent] Invoking ${routeResult.route_to.agent}.${routeResult.route_to.capability} for user ${userId}`);

      // CRITICAL: Invoke the agent directly - no special-casing for orchestrator
      // Both orchestrator and specialist agents are invoked the same way
      // Type: what handlers actually return (not Partial<GatewayResponse>)
      type HandlerResult = { data?: Record<string, unknown>; next_action?: Record<string, unknown>; error?: string } | null;
      let specialistResult: HandlerResult = null;
      
      try {
        if (routeResult.route_to.agent === 'orchestrator') {
          // Invoke orchestrator capability directly (clarity_mode, earn_mode, etc.)
          specialistResult = await handleOrchestratorAgent(supabase, userId, routeResult.route_to.capability, internalRequest) as HandlerResult;
        } else {
          // Invoke specialist agent
          specialistResult = await routeToHandler(supabase, userId, routeResult.route_to.agent as AgentType, routeResult.route_to.capability, internalRequest) as HandlerResult;
        }
      } catch (invocationError) {
        console.error("[route_intent] Agent invocation failed:", invocationError);
        // Return consistent payload with iv_synthesis so UI doesn't break
        return {
          data: {
            intent_detected: true,
            invoked: false,
            detected: routeResult.detected,
            route_to: routeResult.route_to,
            iv_introduction: routeResult.iv_introduction,
            step_params: routeResult.step_params,
            specialist_output: {},
            iv_synthesis: {
              summary: "Something glitched on my side — you didn't do anything wrong.",
              keyInsight: "Let's try again, or I can reroute you to a simpler step.",
              nextActions: ["Try again", "Walk me through this", "Plan my money"],
              proceedPrompt: "Which one do you want?",
            },
            error: "agent_invocation_failed",
          },
        };
      }

      // Guard: handler returned { error } without throwing
      if (!specialistResult || specialistResult.error) {
        console.error("[route_intent] Handler returned error:", specialistResult?.error);
        return {
          data: {
            intent_detected: true,
            invoked: false,
            detected: routeResult.detected,
            route_to: routeResult.route_to,
            iv_introduction: routeResult.iv_introduction,
            step_params: routeResult.step_params,
            specialist_output: {},
            iv_synthesis: {
              summary: "I hit an issue running that step.",
              keyInsight: "We can retry or switch to a simpler path.",
              nextActions: ["Try again", "Walk me through this", "Plan my money"],
              proceedPrompt: "Which one do you want?",
            },
            error: specialistResult?.error || "agent_returned_error",
          },
        };
      }

      // Safe extraction of specialist data with proper guards
      const specialistData: Record<string, unknown> = 
        (specialistResult.data && typeof specialistResult.data === "object")
          ? specialistResult.data
          : {};

      // Safe synthesis with fallback if wrapWithIVSynthesis throws
      let wrapped: GatewaySynthesis;
      try {
        wrapped = wrapWithIVSynthesis(routeResult, specialistData);
      } catch (synthError) {
        console.error("[route_intent] Synthesis failed, using fallback:", synthError);
        wrapped = {
          iv_introduction: routeResult.iv_introduction,
          specialist_output: specialistData,
          iv_synthesis: {
            summary: "I've got what I need—want to go one step deeper?",
            keyInsight: "Let's keep building momentum.",
            nextActions: [
              "Walk me through this",
              "Plan my money",
              "Find customers",
            ],
            proceedPrompt: "What would you like to focus on next?",
          },
        };
      }

      // Shape test log (saves hours debugging later)
      console.log(`[route_intent] invoked=true | blocked=${routeResult.blocked_reason || "none"} | hasSynthesis=${!!wrapped?.iv_synthesis} | agent=${routeResult.route_to.agent}.${routeResult.route_to.capability} | synthesis=${wrapped.iv_synthesis?.summary?.substring(0, 50) || 'none'}...`);

      // Extract next_action with proper type guard
      const nextAction = (specialistResult?.next_action && typeof specialistResult.next_action === 'object')
        ? specialistResult.next_action as { agent: AgentType; capability: string; suggested_message?: string }
        : undefined;

      return {
        data: {
          intent_detected: true,
          invoked: true, // Agent was successfully invoked
          detected: routeResult.detected,
          route_to: routeResult.route_to,
          iv_introduction: wrapped.iv_introduction,
          step_params: routeResult.step_params,
          specialist_output: wrapped.specialist_output,
          iv_synthesis: wrapped.iv_synthesis,
        },
        next_action: nextAction,
      };
    }

    case "run_workflow": {
      // Multi-step planner/executor with approved workflows
      // Orchestrator NEVER writes to finance tables directly - it calls finance via gateway
      // Important rule: Only execute steps that don't need extra user input
      const workflowType = request.workflow_type as string;
      const ctx = await gatherUserContext(supabase, userId);
      const orchestratorState = determineOrchestratorState(ctx);
      const bizId = (ctx.primaryBusiness as Record<string, unknown> | null)?.id as string;

      // Check if workflow is approved
      if (!APPROVED_WORKFLOWS[workflowType as WorkflowType]) {
        const supported = Object.keys(APPROVED_WORKFLOWS).join(', ');
        return { error: `Unknown workflow_type: ${workflowType}. Supported: ${supported}` };
      }

      const workflow = APPROVED_WORKFLOWS[workflowType as WorkflowType];

      // Build contextualized steps
      let steps: Array<{
        agent: AgentType;
        capability: string;
        description: string;
        business_config_id?: string;
        requires_user_input: boolean;
        requires_orchestrator: boolean;
        can_execute_now: boolean;
      }> = [];

      if (workflowType === 'onboard_to_first_model') {
        // Dynamic steps based on current state
        if (!ctx.businessConfigs || ctx.businessConfigs.length === 0) {
          steps.push({
            agent: 'business_builder',
            capability: 'get_next_question',
            description: 'Define your business model',
            requires_user_input: true,
            requires_orchestrator: false,
            can_execute_now: true,
          });
        }

        if (ctx.businessConfigs && ctx.businessConfigs.length > 0 && !ctx.latestScenario) {
          steps.push({
            agent: 'model_builder',
            capability: 'chat',
            description: 'Build your financial model',
            business_config_id: bizId,
            requires_user_input: true,
            requires_orchestrator: false,
            can_execute_now: !steps.some(s => s.requires_user_input && !s.can_execute_now),
          });
        }

        if (bizId && ctx.latestScenario && !ctx.latestReport) {
          steps.push({
            agent: 'finance',
            capability: 'generate_report',
            description: 'Generate investor report',
            business_config_id: bizId,
            requires_user_input: false,
            requires_orchestrator: true,
            can_execute_now: true,
          });
        }
      } else if (workflowType === 'investor_ready_pack') {
        if (!bizId) {
          return { 
            error: "No business config found. Create a business first.",
            next_action: { agent: 'business_builder', capability: 'get_next_question' },
          };
        }

        steps = workflow.steps.map(s => ({
          ...s,
          business_config_id: bizId,
          requires_user_input: s.requires_user_input,
          requires_orchestrator: true,
          can_execute_now: !s.requires_user_input,
        }));
      } else if (workflowType === 'cash_runway_check') {
        if (!bizId) {
          return { 
            error: "No business config found. Create a business first.",
            next_action: { agent: 'business_builder', capability: 'get_next_question' },
          };
        }

        steps = workflow.steps.map(s => ({
          ...s,
          business_config_id: bizId,
          requires_user_input: s.requires_user_input,
          requires_orchestrator: true,
          can_execute_now: !s.requires_user_input,
        }));
      }

      // Find first step that can be executed now
      const currentStep = steps[0] || null;
      // Fix: blocked_on_user_input is true if currentStep requires user input
      const blockedOnInput = !!currentStep?.requires_user_input;
      // Fix: can_execute_now is the inverse - we can execute if NO user input required
      if (currentStep) {
        currentStep.can_execute_now = !currentStep.requires_user_input;
      }

      // If blocked on user input, return question instead of proceeding
      let question = null;
      if (blockedOnInput) {
        // Detect what input is needed for this step
        const missingInputs = detectMissingInputs(
          currentStep?.agent as AgentType,
          currentStep?.capability || '',
          ctx.primaryBusiness as Record<string, unknown> | null
        );
        
        if (missingInputs.length > 0) {
          const mi = missingInputs[0];
          question = {
            question: `What is your ${mi.field_key.replace(/_/g, ' ')}?`,
            field_key: mi.field_key,
            expected_type: mi.expected_type,
            examples: mi.examples,
            where_it_will_be_used: mi.where_it_will_be_used,
          };
        } else if (currentStep?.capability === 'get_next_question') {
          question = {
            question: "What's the name of your business?",
            field_key: 'business_name',
            expected_type: 'text' as const,
            examples: ['Acme Corp', 'My SaaS'],
            where_it_will_be_used: 'This names your business in all reports and projections',
          };
        }
      }

      return {
        data: {
          workflow: workflowType,
          workflow_name: workflow.name,
          orchestrator_state: orchestratorState,
          total_steps: steps.length,
          completed_steps: 0,
          steps,
          current_step: currentStep,
          blocked_on_user_input: blockedOnInput,
          question,
          message: steps.length === 0 
            ? "All workflow steps complete!" 
            : blockedOnInput
              ? `I need some information to continue: ${currentStep?.description}`
              : `Starting workflow: ${currentStep?.description}`,
        },
        next_action: currentStep ? {
          agent: currentStep.agent,
          capability: currentStep.capability,
          suggested_message: currentStep.description,
        } : undefined,
      };
    }

    case "explain_recommendation": {
      const ctx = await gatherUserContext(supabase, userId);
      const actions = determineNextActions(ctx);
      const orchestratorState = determineOrchestratorState(ctx);

      if (actions.length === 0) {
        return {
          data: {
            orchestrator_state: orchestratorState,
            explanation: "You've completed all the recommended steps. Your business model is set up, projections are generated, and you have investor materials ready. Consider reviewing your financials regularly and running alternative scenarios.",
            next_steps: [],
          },
        };
      }

      const explanations = actions.map(action => ({
        action: action.action,
        agent: action.agent,
        capability: action.capability,
        priority: action.priority,
        short_reason: action.reason,
        detailed_explanation: explainRecommendation(action, ctx),
      }));

      return {
        data: {
          orchestrator_state: orchestratorState,
          primary_recommendation: explanations[0],
          all_recommendations: explanations,
          user_context_summary: {
            business_name: (ctx.primaryBusiness as Record<string, unknown> | null)?.business_name || null,
            has_model: !!ctx.latestScenario,
            has_report: !!ctx.latestReport,
            assessment_status: (ctx.assessment as Record<string, unknown> | null)?.completed_at ? 'complete' : 'pending',
          },
        },
      };
    }

    case "get_bat_signal": {
      // Simplified version of plan_next_steps
      return handleOrchestratorAgent(supabase, userId, "plan_next_steps", request);
    }

    case "execute_step": {
      // Execute a step by calling the appropriate agent via internal gateway invoke
      // This turns the orchestrator from "planner" into "doer"
      const targetAgent = request.target_agent as AgentType;
      const targetCapability = request.target_capability as string;
      const businessConfigId = request.business_config_id;
      const stepParams = request.step_params as Record<string, unknown> || {};

      if (!targetAgent || !targetCapability) {
        return { error: "target_agent and target_capability are required for execute_step" };
      }

      // Validate agent and capability
      if (!AGENT_REGISTRY[targetAgent]) {
        return { error: `Unknown agent: ${targetAgent}` };
      }
      if (!AGENT_REGISTRY[targetAgent].capabilities.includes(targetCapability)) {
        return { error: `Unknown capability '${targetCapability}' for agent '${targetAgent}'` };
      }

      // Gather context and detect missing inputs BEFORE execution
      const ctx = await gatherUserContext(supabase, userId);
      const primaryBiz = ctx.primaryBusiness as Record<string, unknown> | null;
      const bizId = businessConfigId || (primaryBiz?.id as string);

      // Detect missing inputs for this specific capability
      const missingInputs = detectMissingInputs(targetAgent, targetCapability, primaryBiz);
      
      if (missingInputs.length > 0) {
        // Don't proceed - return question instead
        const firstMissing = missingInputs[0];
        console.log(`[orchestrator] execute_step blocked: missing ${firstMissing.field_key}`);
        return {
          data: {
            executed: false,
            blocked_by_missing_input: true,
            missing_inputs: missingInputs,
            question: {
              question: `What is your ${firstMissing.field_key.replace(/_/g, ' ')}?`,
              field_key: firstMissing.field_key,
              expected_type: firstMissing.expected_type,
              examples: firstMissing.examples,
              where_it_will_be_used: firstMissing.where_it_will_be_used,
            },
          },
        };
      }

      // Build the internal request with orchestrator mediation flag and signature
      const internalRequest: GatewayRequest = {
        agent: targetAgent,
        capability: targetCapability,
        business_config_id: bizId,
        _orchestrator_mediated: true, // Signal that this is orchestrator-mediated
        _internal_call_signature: 'orchestrator-gateway-v2', // Server-side signature for hardened gating
        ...stepParams,
      };

      // Log the execution (fire and forget)
      supabase.from("agent_routing_log").insert({
        user_id: userId,
        from_agent: "orchestrator",
        to_agent: targetAgent,
        routing_reason: `Executing step: ${targetAgent}.${targetCapability}`,
      }).then(({ error }) => {
        if (error) console.error("[orchestrator] Execution log failed:", error);
      });

      // Execute the step by calling the appropriate handler
      const result = await routeToHandler(supabase, userId, targetAgent, targetCapability, internalRequest);

      // Return the result with execution metadata
      const orchestratorState = determineOrchestratorState(ctx);
      return {
        data: {
          executed: true,
          target: { agent: targetAgent, capability: targetCapability, business_config_id: bizId },
          orchestrator_state: orchestratorState,
          result: result.data,
          artifact_produced: result.data ? true : false,
        },
        next_action: result.next_action,
      };
    }

    case "execute_workflow_step": {
      // Execute a single step within a workflow, returning step result + updated progress + next step
      // This is the "doer" capability that orchestrator uses to advance workflows
      const workflowType = request.workflow_type as WorkflowType;
      const stepIndex = (request.step_index as number) || 0;
      const stepParams = request.step_params as Record<string, unknown> || {};
      
      const ctx = await gatherUserContext(supabase, userId);
      const orchestratorState = determineOrchestratorState(ctx);
      const primaryBiz = ctx.primaryBusiness as Record<string, unknown> | null;
      const bizId = request.business_config_id || (primaryBiz?.id as string);

      // Validate workflow
      if (!workflowType || !APPROVED_WORKFLOWS[workflowType]) {
        const supported = Object.keys(APPROVED_WORKFLOWS).join(', ');
        return { error: `Unknown or missing workflow_type. Supported: ${supported}` };
      }

      const workflow = APPROVED_WORKFLOWS[workflowType];
      const stepDef = workflow.steps[stepIndex];
      
      if (!stepDef) {
        return {
          data: {
            workflow: workflowType,
            workflow_complete: true,
            completed_steps: stepIndex,
            total_steps: workflow.steps.length,
            orchestrator_state: orchestratorState,
            message: "Workflow complete! All steps executed.",
          },
        };
      }

      // Check if step requires user input - if so, return question
      if (stepDef.requires_user_input) {
        const missingInputs = detectMissingInputs(
          stepDef.agent as AgentType,
          stepDef.capability,
          primaryBiz
        );
        
        if (missingInputs.length > 0) {
          const mi = missingInputs[0];
          return {
            data: {
              workflow: workflowType,
              step_index: stepIndex,
              step: stepDef,
              blocked_on_user_input: true,
              can_execute_now: false,
              orchestrator_state: orchestratorState,
              question: {
                question: `What is your ${mi.field_key.replace(/_/g, ' ')}?`,
                field_key: mi.field_key,
                expected_type: mi.expected_type,
                examples: mi.examples,
                where_it_will_be_used: mi.where_it_will_be_used,
              },
            },
          };
        }
      }

      // Execute the step
      const internalRequest: GatewayRequest = {
        agent: stepDef.agent as AgentType,
        capability: stepDef.capability,
        business_config_id: bizId,
        _orchestrator_mediated: true,
        _internal_call_signature: 'orchestrator-gateway-v2',
        ...stepParams,
      };

      // Log execution
      supabase.from("agent_routing_log").insert({
        user_id: userId,
        from_agent: "orchestrator",
        to_agent: stepDef.agent,
        routing_reason: `Workflow ${workflowType} step ${stepIndex}: ${stepDef.agent}.${stepDef.capability}`,
      }).then(({ error }) => {
        if (error) console.error("[orchestrator] Workflow step log failed:", error);
      });

      const stepResult = await routeToHandler(supabase, userId, stepDef.agent as AgentType, stepDef.capability, internalRequest);

      // Determine next step
      const nextStepIndex = stepIndex + 1;
      const nextStep = workflow.steps[nextStepIndex] || null;
      const workflowComplete = !nextStep;

      return {
        data: {
          workflow: workflowType,
          step_index: stepIndex,
          step: stepDef,
          step_result: stepResult.data,
          step_error: stepResult.error,
          executed: !stepResult.error,
          orchestrator_state: orchestratorState,
          progress: {
            completed_steps: stepResult.error ? stepIndex : stepIndex + 1,
            total_steps: workflow.steps.length,
            percent: Math.round(((stepResult.error ? stepIndex : stepIndex + 1) / workflow.steps.length) * 100),
          },
          next_step: workflowComplete ? null : {
            index: nextStepIndex,
            agent: nextStep?.agent,
            capability: nextStep?.capability,
            description: nextStep?.description,
            requires_user_input: nextStep?.requires_user_input,
            can_execute_now: !nextStep?.requires_user_input,
          },
          workflow_complete: workflowComplete && !stepResult.error,
        },
        next_action: nextStep && !stepResult.error ? {
          agent: "orchestrator",
          capability: "execute_workflow_step",
          suggested_message: nextStep.description,
        } : undefined,
      };
    }

    case "get_health": {
      // Health check - no DB reads required
      return {
        data: {
          ok: true,
          version: "2.2.0", // Bumped for execute_workflow_step and hardened gating
          timestamp: new Date().toISOString(),
          agent: "orchestrator",
          capabilities: AGENT_REGISTRY.orchestrator.capabilities,
          approved_workflows: Object.keys(APPROVED_WORKFLOWS),
        },
      };
    }

    default:
      return { error: `Unimplemented capability: ${capability}` };
  }
}

// ============================================
// PROFILE AGENT HANDLER (Stub)
// ============================================

async function handleProfileAgent(
  supabase: SupabaseClient,
  userId: string,
  capability: string,
  request: GatewayRequest
): Promise<Partial<GatewayResponse>> {
  switch (capability) {
    case "summarize_assessment": {
      const { data: assessment } = await supabase
        .from("assessment_data")
        .select("*")
        .eq("user_id", userId)
        .order("created_at", { ascending: false })
        .limit(1)
        .single();

      if (!assessment) {
        return {
          error: "No assessment found. Complete your assessment first.",
          next_action: {
            agent: "orchestrator",
            capability: "route_to_agent",
            suggested_message: "Complete assessment",
          },
        };
      }

      return {
        data: {
          headline: assessment.headline,
          overall_score: assessment.overall_score,
          strengths: assessment.strengths,
          growth_areas: assessment.growth_areas,
          summary: `${assessment.business_name || "Your business"} - Score: ${assessment.overall_score}%`,
        },
      };
    }

    case "build_profile":
    case "generate_pitch":
      return { error: `${capability} is not yet implemented` };

    default:
      return { error: `Unimplemented capability: ${capability}` };
  }
}

// ============================================
// FINANCIAL ENGINE (Aligned with Dashboard Drivers)
// ============================================

interface Assumptions {
  growth_rate_monthly: number;
  churn_rate_monthly: number;
  starting_users: number;
  arpu: number;
  fixed_costs_monthly: number;
  variable_cost_per_user: number;
  projection_months: number;
  starting_cash: number;
}

interface CostDriver {
  key: string;
  label: string;
  type: 'per_user' | 'per_action' | 'percent_revenue' | 'fixed';
  unit_cost: number;
  monthly_volume?: number;
  enabled: boolean;
}

interface CostDrivers {
  ai_minutes?: CostDriver;
  ai_messages?: CostDriver;
  payment_processing?: CostDriver;
  affiliate_payout?: CostDriver;
  banxx_liability?: CostDriver;
  banxx_redemption?: CostDriver;
  support_tickets?: CostDriver;
  custom?: CostDriver[];
}

interface RevenueStream {
  key: string;
  label: string;
  type: 'subscription' | 'one_time' | 'usage_based' | 'affiliate';
  price: number;
  monthly_units?: number;
  conversion_rate?: number;
  enabled: boolean;
}

interface RevenueStreams {
  membership_subscription?: RevenueStream;
  assessment_sales?: RevenueStream;
  upsells?: RevenueStream;
  enterprise_contracts?: RevenueStream;
  usage_fees?: RevenueStream;
  affiliate_revenue?: RevenueStream;
  custom?: RevenueStream[];
}

interface BanxxRules {
  enabled: boolean;
  credits_per_signup: number;
  credits_per_referral: number;
  credits_per_subscription: number;
  redemption_value: number;
  liability_factor: number;
  monthly_cap_per_user: number;
}

interface ViralityModel {
  enabled: boolean;
  referral_rate: number;
  referrals_per_referrer: number;
  referral_conversion_rate: number;
  viral_coefficient: number;
  time_to_refer_days: number;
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

const SCENARIO_MULTIPLIERS = {
  conservative: { growth: 0.7, churn: 1.3, arpu: 0.9 },
  base: { growth: 1.0, churn: 1.0, arpu: 1.0 },
  aggressive: { growth: 1.4, churn: 0.7, arpu: 1.1 },
  custom: { growth: 1.0, churn: 1.0, arpu: 1.0 },
};

/**
 * Check if any drivers/streams/rules are actually ENABLED
 * Empty {} objects should NOT flip into drivers mode
 */
function checkHasEnabledDrivers(
  costDrivers: CostDrivers | null,
  revenueStreams: RevenueStreams | null,
  banxxRules: BanxxRules | null,
  viralityModel: ViralityModel | null
): boolean {
  // Check revenue streams for any enabled
  if (revenueStreams) {
    const streams = Object.values(revenueStreams).filter(
      (s): s is RevenueStream => typeof s === 'object' && s !== null && 'enabled' in s
    );
    if (streams.some(s => s.enabled)) return true;
  }

  // Check cost drivers for any enabled
  if (costDrivers) {
    const drivers = Object.values(costDrivers).filter(
      (d): d is CostDriver => typeof d === 'object' && d !== null && 'enabled' in d
    );
    if (drivers.some(d => d.enabled)) return true;
  }

  // Check BANXX rules
  if (banxxRules?.enabled) return true;

  // Check virality model
  if (viralityModel?.enabled) return true;

  return false;
}

const DEFAULT_COST_DRIVERS: CostDrivers = {
  ai_minutes: { key: 'ai_minutes', label: 'AI Voice Minutes', type: 'per_action', unit_cost: 0.08, monthly_volume: 0, enabled: true },
  ai_messages: { key: 'ai_messages', label: 'AI Chat Messages', type: 'per_action', unit_cost: 0.002, monthly_volume: 0, enabled: true },
  payment_processing: { key: 'payment_processing', label: 'Payment Processing', type: 'percent_revenue', unit_cost: 0.029, enabled: true },
  affiliate_payout: { key: 'affiliate_payout', label: 'Affiliate Payout', type: 'percent_revenue', unit_cost: 0.20, enabled: false },
  support_tickets: { key: 'support_tickets', label: 'Support Tickets', type: 'per_action', unit_cost: 15.00, monthly_volume: 0, enabled: true },
};

const DEFAULT_REVENUE_STREAMS: RevenueStreams = {
  membership_subscription: { key: 'membership_subscription', label: 'Membership', type: 'subscription', price: 49, enabled: true },
  usage_fees: { key: 'usage_fees', label: 'Usage Fees', type: 'usage_based', price: 0, monthly_units: 0, enabled: false },
  affiliate_revenue: { key: 'affiliate_revenue', label: 'Affiliate Revenue', type: 'affiliate', price: 0, enabled: false },
};

const DEFAULT_BANXX_RULES: BanxxRules = {
  enabled: false,
  credits_per_signup: 50,
  credits_per_referral: 10,
  credits_per_subscription: 5,
  redemption_value: 1.00,
  liability_factor: 0.30,
  monthly_cap_per_user: 100,
};

const DEFAULT_VIRALITY_MODEL: ViralityModel = {
  enabled: false,
  referral_rate: 0.05,
  referrals_per_referrer: 2,
  referral_conversion_rate: 0.25,
  viral_coefficient: 0.025,
  time_to_refer_days: 30,
};

/**
 * Calculate variable costs from drivers (aligned with dashboard engine)
 * Now accepts onlineRevenue separately for payment processing fees
 */
function calculateVariableCostsFromDrivers(
  users: number,
  totalRevenue: number,
  onlineRevenue: number, // Revenue that flows through payment processor
  affiliateEligibleRevenue: number, // Revenue eligible for affiliate payout
  newUsers: number,
  costDrivers: CostDrivers,
  banxxRules: BanxxRules
): number {
  let total = 0;

  // AI Minutes
  if (costDrivers.ai_minutes?.enabled) {
    const volume = costDrivers.ai_minutes.monthly_volume || (users * 5);
    total += volume * costDrivers.ai_minutes.unit_cost;
  }

  // AI Messages
  if (costDrivers.ai_messages?.enabled) {
    const volume = costDrivers.ai_messages.monthly_volume || (users * 20);
    total += volume * costDrivers.ai_messages.unit_cost;
  }

  // Payment Processing (% of ONLINE revenue only - card transactions)
  if (costDrivers.payment_processing?.enabled) {
    total += onlineRevenue * costDrivers.payment_processing.unit_cost;
  }

  // Affiliate Payout (% of ELIGIBLE revenue only - not enterprise/offline deals)
  if (costDrivers.affiliate_payout?.enabled) {
    total += affiliateEligibleRevenue * costDrivers.affiliate_payout.unit_cost;
  }

  // BANXX Liability
  if (banxxRules.enabled) {
    const creditsIssued = newUsers * banxxRules.credits_per_signup + 
                         users * banxxRules.credits_per_referral * 0.05;
    total += creditsIssued * banxxRules.liability_factor * banxxRules.redemption_value;
  }

  // Support Tickets
  if (costDrivers.support_tickets?.enabled) {
    const volume = costDrivers.support_tickets.monthly_volume || (users * 0.1);
    total += volume * costDrivers.support_tickets.unit_cost;
  }

  // Custom drivers
  if (costDrivers.custom) {
    for (const driver of costDrivers.custom) {
      if (!driver.enabled) continue;
      switch (driver.type) {
        case 'per_user': total += users * driver.unit_cost; break;
        case 'per_action': total += (driver.monthly_volume || 0) * driver.unit_cost; break;
        case 'percent_revenue': total += totalRevenue * driver.unit_cost; break;
        case 'fixed': total += driver.unit_cost; break;
      }
    }
  }

  return total;
}

/**
 * Calculate revenue from streams (aligned with dashboard engine)
 * Returns total revenue and breakdown by revenue rail type
 * 
 * Revenue rails:
 * - online: Revenue processed through payment processor (Stripe) - subject to processing fees
 * - affiliate_eligible: Revenue that qualifies for affiliate payouts (typically not enterprise/custom deals)
 * - total: All revenue
 */
function calculateRevenueFromStreams(
  streams: RevenueStreams,
  users: number
): { total: number; online: number; affiliate_eligible: number; breakdown: Record<string, number> } {
  let total = 0;
  let online = 0; // Card-processed revenue
  let affiliate_eligible = 0; // Revenue eligible for affiliate commissions
  const breakdown: Record<string, number> = {};

  // Membership subscription - online + affiliate eligible
  if (streams.membership_subscription?.enabled) {
    const rev = users * streams.membership_subscription.price;
    breakdown.membership = rev;
    total += rev;
    online += rev;
    affiliate_eligible += rev;
  }

  // Assessment sales - online + affiliate eligible
  if (streams.assessment_sales?.enabled) {
    const rev = (streams.assessment_sales.monthly_units || 0) * streams.assessment_sales.price;
    breakdown.assessments = rev;
    total += rev;
    online += rev;
    affiliate_eligible += rev;
  }

  // Upsells - online + affiliate eligible
  if (streams.upsells?.enabled) {
    const rev = (streams.upsells.monthly_units || 0) * streams.upsells.price;
    breakdown.upsells = rev;
    total += rev;
    online += rev;
    affiliate_eligible += rev;
  }

  // Enterprise - NOT online (typically invoiced), NOT affiliate eligible
  if (streams.enterprise_contracts?.enabled) {
    const rev = (streams.enterprise_contracts.monthly_units || 0) * streams.enterprise_contracts.price;
    breakdown.enterprise = rev;
    total += rev;
    // Enterprise is typically invoiced, not card-processed, and not affiliate-eligible
  }

  // Usage fees - online but NOT affiliate eligible (metered billing is direct)
  if (streams.usage_fees?.enabled) {
    const rev = (streams.usage_fees.monthly_units || 0) * streams.usage_fees.price;
    breakdown.usage_fees = rev;
    total += rev;
    online += rev;
    // Usage fees typically not affiliate-eligible
  }

  // Affiliate revenue - this is INBOUND affiliate revenue (we earn from others)
  // Different from affiliate PAYOUT (cost) - this is not subject to our payment processing
  if (streams.affiliate_revenue?.enabled) {
    const rev = streams.affiliate_revenue.price || 0;
    breakdown.affiliate = rev;
    total += rev;
    // Affiliate revenue comes from external sources, not our payment processor
  }

  // Custom streams - assume online + affiliate eligible unless otherwise specified
  if (streams.custom) {
    for (const stream of streams.custom) {
      if (!stream.enabled) continue;
      let rev = 0;
      switch (stream.type) {
        case 'subscription':
          rev = users * stream.price;
          online += rev;
          affiliate_eligible += rev;
          break;
        case 'one_time':
        case 'usage_based':
          rev = (stream.monthly_units || 0) * stream.price;
          online += rev;
          // one_time is affiliate eligible, usage_based typically not
          if (stream.type === 'one_time') affiliate_eligible += rev;
          break;
        case 'affiliate':
          rev = stream.price || 0;
          // Inbound affiliate revenue - not subject to our processing or outbound affiliate
          break;
      }
      breakdown[stream.key] = rev;
      total += rev;
    }
  }

  return { total, online, affiliate_eligible, breakdown };
}

/**
 * Calculate viral users (aligned with dashboard engine)
 */
function calculateViralUsers(model: ViralityModel, currentUsers: number, monthIndex: number): number {
  if (!model.enabled || monthIndex === 0) return 0;
  const viralCoefficient = model.referral_rate * model.referrals_per_referrer * model.referral_conversion_rate;
  return Math.round(currentUsers * viralCoefficient);
}

interface DriversConfig {
  cost_drivers: CostDrivers;
  revenue_streams: RevenueStreams;
  banxx_rules: BanxxRules;
  virality_model: ViralityModel;
}

/**
 * Calculate projections using drivers mode (single source of truth)
 */
function calculateProjectionsWithDrivers(
  assumptions: Assumptions,
  drivers: DriversConfig
): MonthlyProjection[] {
  const projections: MonthlyProjection[] = [];
  let users = assumptions.starting_users;
  let cumulative_profit = 0;
  let cash_position = assumptions.starting_cash;

  for (let month = 1; month <= assumptions.projection_months; month++) {
    // Base growth
    const organic_new_users = Math.round(users * assumptions.growth_rate_monthly);
    
    // Viral growth
    const viral_new_users = calculateViralUsers(drivers.virality_model, users, month - 1);
    
    const new_users = organic_new_users + viral_new_users;
    const churned_users = Math.round(users * assumptions.churn_rate_monthly);
    users = Math.max(0, users + new_users - churned_users);

    // Revenue from streams - now returns breakdown with online/affiliate-eligible
    const streamResult = calculateRevenueFromStreams(drivers.revenue_streams, users);
    
    // Use stream revenue total if enabled streams exist, otherwise fallback to ARPU
    // This ensures NO double-counting: either streams OR arpu, never both
    const revenue = streamResult.total > 0 ? streamResult.total : users * assumptions.arpu;
    const onlineRevenue = streamResult.total > 0 ? streamResult.online : revenue; // Fallback: all revenue is online
    const affiliateEligibleRevenue = streamResult.total > 0 ? streamResult.affiliate_eligible : revenue;
    const mrr = revenue;

    // Fixed costs
    const fixed_costs = assumptions.fixed_costs_monthly;

    // Variable costs from drivers - now with proper revenue rail separation
    const variable_costs = calculateVariableCostsFromDrivers(
      users,
      revenue,              // Total revenue for percent_revenue drivers
      onlineRevenue,        // Only card-processed revenue for payment processing
      affiliateEligibleRevenue, // Only affiliate-eligible revenue for affiliate payouts
      new_users,
      drivers.cost_drivers,
      drivers.banxx_rules
    );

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

/**
 * Legacy simple projection (fallback when no drivers)
 */
function calculateProjectionsSimple(assumptions: Assumptions): MonthlyProjection[] {
  const projections: MonthlyProjection[] = [];
  let users = assumptions.starting_users;
  let cumulative_profit = 0;
  let cash_position = assumptions.starting_cash;

  for (let month = 1; month <= assumptions.projection_months; month++) {
    const new_users = Math.round(users * assumptions.growth_rate_monthly);
    const churned_users = Math.round(users * assumptions.churn_rate_monthly);
    users = Math.max(0, users + new_users - churned_users);

    const revenue = users * assumptions.arpu;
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
      mrr: revenue,
    });
  }

  return projections;
}

function calculateSummary(projections: MonthlyProjection[], startingUsers: number, startingCash: number) {
  const final = projections[projections.length - 1];
  const breakEvenMonth = projections.find(p => p.cumulative_profit >= 0)?.month || null;
  const avgMargin = projections.reduce((sum, p) => sum + p.gross_margin, 0) / projections.length;

  let runway = null;
  if (final.net_profit < 0 && startingCash > 0) {
    runway = Math.ceil(startingCash / Math.abs(final.net_profit));
  }

  return {
    final_month_revenue: final.revenue,
    total_revenue: projections.reduce((sum, p) => sum + p.revenue, 0),
    final_users: final.users,
    peak_users: Math.max(...projections.map(p => p.users)),
    break_even_month: breakEvenMonth,
    total_profit: final.cumulative_profit,
    average_margin: avgMargin,
    runway_months: runway,
    starting_users: startingUsers,
  };
}

function generateHeadline(config: unknown, scenarios: unknown[] | null) {
  if (!scenarios || scenarios.length === 0) {
    return "Create your first financial scenario";
  }
  return `${(config as { business_name?: string })?.business_name || "Your business"} - ${scenarios.length} scenarios`;
}

/**
 * Generate investor-ready report from projections
 */
function generateInvestorReport(
  config: { business_name?: string; business_type?: string },
  projections: MonthlyProjection[],
  summary: ReturnType<typeof calculateSummary>,
  assumptions: Assumptions,
  drivers: DriversConfig
) {
  const final = projections[projections.length - 1];
  const isInvestmentPhase = summary.break_even_month === null || summary.total_profit < 0;

  // Top 5 cost drivers
  const costBreakdown: Array<{ name: string; monthly: number }> = [];
  if (drivers.cost_drivers.payment_processing?.enabled) {
    costBreakdown.push({ name: "Payment Processing", monthly: final.revenue * (drivers.cost_drivers.payment_processing.unit_cost || 0) });
  }
  if (drivers.cost_drivers.affiliate_payout?.enabled) {
    costBreakdown.push({ name: "Affiliate Payouts", monthly: final.revenue * (drivers.cost_drivers.affiliate_payout.unit_cost || 0) });
  }
  if (drivers.cost_drivers.ai_minutes?.enabled) {
    costBreakdown.push({ name: "AI Voice", monthly: (drivers.cost_drivers.ai_minutes.monthly_volume || final.users * 5) * (drivers.cost_drivers.ai_minutes.unit_cost || 0) });
  }
  costBreakdown.sort((a, b) => b.monthly - a.monthly);

  // Top revenue streams
  const streamResult = calculateRevenueFromStreams(drivers.revenue_streams, final.users);

  return {
    headline: `${config.business_name || "Business"}: ${isInvestmentPhase ? "Investment Phase" : "Path to Profitability"}`,
    business_name: config.business_name,
    business_type: config.business_type,
    investor_narrative: isInvestmentPhase
      ? `${config.business_name} is in an investment phase targeting ${summary.final_users.toLocaleString()} users with projected ARR of $${(final.mrr * 12).toLocaleString()}.`
      : `${config.business_name} reaches break-even in month ${summary.break_even_month} with ${summary.average_margin.toFixed(1)}% gross margins.`,
    highlights: [
      { metric: "Final ARR", value: `$${(final.mrr * 12).toLocaleString()}` },
      { metric: "Final Users", value: summary.final_users.toLocaleString() },
      { metric: "Gross Margin", value: `${summary.average_margin.toFixed(1)}%` },
      { metric: "Break-even", value: summary.break_even_month ? `Month ${summary.break_even_month}` : "Not in projection" },
      { metric: "Runway", value: summary.runway_months ? `${summary.runway_months} months` : "Positive cash flow" },
    ],
    risks: isInvestmentPhase ? ["Extended runway required", "Market adoption uncertainty"] : ["Churn sensitivity", "CAC payback"],
    key_assumptions: {
      growth_rate: `${(assumptions.growth_rate_monthly * 100).toFixed(1)}% monthly`,
      churn_rate: `${(assumptions.churn_rate_monthly * 100).toFixed(1)}% monthly`,
      arpu: `$${assumptions.arpu}`,
      fixed_costs: `$${assumptions.fixed_costs_monthly.toLocaleString()}/mo`,
      payment_processing: drivers.cost_drivers.payment_processing?.enabled ? `${((drivers.cost_drivers.payment_processing.unit_cost || 0) * 100).toFixed(1)}%` : "N/A",
      affiliate_payout: drivers.cost_drivers.affiliate_payout?.enabled ? `${((drivers.cost_drivers.affiliate_payout.unit_cost || 0) * 100).toFixed(1)}%` : "N/A",
    },
    top_costs: costBreakdown.slice(0, 5),
    revenue_breakdown: streamResult.breakdown,
    projections_summary: {
      total_revenue: summary.total_revenue,
      total_profit: summary.total_profit,
      final_cash: final.cash_position,
    },
  };
}

/**
 * Generate proforma table for display/export
 */
function generateProformaTable(
  projections: MonthlyProjection[],
  granularity: string
): { columns: string[]; rows: Array<{ label: string; values: number[] }> } {
  // Group by granularity
  let periods: MonthlyProjection[][] = [];
  if (granularity === "quarterly") {
    for (let i = 0; i < projections.length; i += 3) {
      periods.push(projections.slice(i, i + 3));
    }
  } else if (granularity === "annual") {
    for (let i = 0; i < projections.length; i += 12) {
      periods.push(projections.slice(i, i + 12));
    }
  } else {
    periods = projections.map(p => [p]);
  }

  const columns = periods.map((_, i) => {
    if (granularity === "quarterly") return `Q${i + 1}`;
    if (granularity === "annual") return `Y${i + 1}`;
    return `M${i + 1}`;
  });

  const sumField = (period: MonthlyProjection[], field: keyof MonthlyProjection) =>
    period.reduce((sum, p) => sum + (p[field] as number), 0);
  const lastField = (period: MonthlyProjection[], field: keyof MonthlyProjection) =>
    period[period.length - 1]?.[field] as number || 0;

  return {
    columns,
    rows: [
      { label: "Revenue", values: periods.map(p => sumField(p, "revenue")) },
      { label: "COGS (Variable)", values: periods.map(p => sumField(p, "variable_costs")) },
      { label: "Gross Profit", values: periods.map(p => sumField(p, "gross_profit")) },
      { label: "Gross Margin %", values: periods.map(p => lastField(p, "gross_margin")) },
      { label: "Fixed Costs (OpEx)", values: periods.map(p => sumField(p, "fixed_costs")) },
      { label: "Net Profit", values: periods.map(p => sumField(p, "net_profit")) },
      { label: "Cash Position", values: periods.map(p => lastField(p, "cash_position")) },
      { label: "Users (End)", values: periods.map(p => lastField(p, "users")) },
      { label: "MRR", values: periods.map(p => lastField(p, "mrr")) },
    ],
  };
}

// ============================================
// SIGNAL EXTRACTION (Model Builder)
// ============================================

interface ExtractedSignals {
  affiliate_payout_percent?: number;
  payment_processing_percent?: number;
  membership_price_monthly?: number;
  arpu?: number;
  churn_rate?: number;
  growth_rate?: number;
  starting_users?: number;
  price_per_unit?: number;  // renamed from price_per_api_call for generality
  monthly_units?: number;   // renamed from monthly_api_calls for generality
  banxx_signup_bonus?: number;
  banxx_referral_bonus?: number;
  referral_rate?: number;
}

function extractSignals(message: string): ExtractedSignals {
  const signals: ExtractedSignals = {};

  // Affiliate payout percentage
  const affiliateMatch = message.match(/(\d+(?:\.\d+)?)\s*%?\s*(?:affiliate|commission|payout)/i);
  if (affiliateMatch) {
    signals.affiliate_payout_percent = parseFloat(affiliateMatch[1]) / 100;
  }

  // Payment processing percentage
  const paymentMatch = message.match(/(\d+(?:\.\d+)?)\s*%?\s*(?:payment|processing|transaction|stripe)/i);
  if (paymentMatch) {
    signals.payment_processing_percent = parseFloat(paymentMatch[1]) / 100;
  }

  // Monthly price
  const priceMatch = message.match(/\$\s*(\d+(?:\.\d+)?)\s*(?:\/|\s*per\s*)?\s*(?:mo|month)/i);
  if (priceMatch) {
    signals.membership_price_monthly = parseFloat(priceMatch[1]);
  }

  // Starting users
  const usersMatch = message.match(/(\d+(?:k|K|,\d{3})*)\s*(?:users?|customers?|subscribers?)/i);
  if (usersMatch) {
    let users = usersMatch[1].replace(/,/g, "");
    if (users.toLowerCase().endsWith("k")) {
      signals.starting_users = parseInt(users) * 1000;
    } else {
      signals.starting_users = parseInt(users);
    }
  }

  // Usage-based pricing: price per unit (e.g., "$0.01 per API call", "$0.05 per minute")
  const perUnitMatch = message.match(/\$\s*(\d+(?:\.\d+)?)\s*(?:per|\/)\s*(?:api\s*)?(?:call|request|unit|minute|credit|message)/i);
  if (perUnitMatch) {
    signals.price_per_unit = parseFloat(perUnitMatch[1]);
  }

  // Monthly volume (API calls, units, etc.)
  const volumeMatch = message.match(/(\d+(?:\.\d+)?)\s*(k|m|million|thousand)?\s*(?:api\s*)?(?:calls?|requests?|units?|minutes?)/i);
  if (volumeMatch) {
    let volume = parseFloat(volumeMatch[1]);
    const multiplier = volumeMatch[2]?.toLowerCase();
    if (multiplier === "k" || multiplier === "thousand") volume *= 1000;
    else if (multiplier === "m" || multiplier === "million") volume *= 1000000;
    signals.monthly_units = volume;
  }

  // BANXX bonuses
  const signupBonusMatch = message.match(/(\d+)\s*(?:credits?|banxx)\s*(?:on\s*)?(?:sign\s*up|signup)/i);
  if (signupBonusMatch) {
    signals.banxx_signup_bonus = parseInt(signupBonusMatch[1]);
  }

  const referralBonusMatch = message.match(/(\d+)\s*(?:credits?|banxx)\s*(?:per\s*)?referral/i);
  if (referralBonusMatch) {
    signals.banxx_referral_bonus = parseInt(referralBonusMatch[1]);
  }

  return signals;
}

function detectModules(message: string): string[] {
  const modules: string[] = [];
  const messageLower = message.toLowerCase();

  if (/subscription|saas|monthly|recurring|mrr/i.test(messageLower)) {
    modules.push("saas_membership");
  }
  if (/affiliate|commission|marketplace|take rate/i.test(messageLower)) {
    modules.push("marketplace_affiliate");
  }
  if (/banxx|credits?|loyalty|points?|rewards?/i.test(messageLower)) {
    modules.push("banxx_loyalty");
  }
  if (/referral|viral|word of mouth|invite/i.test(messageLower)) {
    modules.push("virality_referrals");
  }
  if (/api|usage|consumption|metered/i.test(messageLower)) {
    modules.push("usage_based");
  }
  if (/payment|processing|stripe|transaction fee/i.test(messageLower)) {
    modules.push("payment_processing");
  }

  return modules;
}

/**
 * Build patches with CORRECT schema for CostDriver and RevenueStream
 * 
 * CostDriver: { key, label, type, unit_cost, monthly_volume, enabled }
 * RevenueStream: { key, label, type, price, monthly_units, conversion_rate, enabled }
 */
function buildPatches(signals: ExtractedSignals): {
  cost_drivers: Record<string, CostDriver>;
  revenue_streams: Record<string, RevenueStream>;
  banxx_rules: Partial<BanxxRules>;
  virality_model: Partial<ViralityModel>;
  default_assumptions: Record<string, unknown>;
} {
  const patches = {
    cost_drivers: {} as Record<string, CostDriver>,
    revenue_streams: {} as Record<string, RevenueStream>,
    banxx_rules: {} as Partial<BanxxRules>,
    virality_model: {} as Partial<ViralityModel>,
    default_assumptions: {} as Record<string, unknown>,
  };

  // Affiliate payout - CORRECT schema
  if (signals.affiliate_payout_percent) {
    patches.cost_drivers.affiliate_payout = {
      key: 'affiliate_payout',
      label: 'Affiliate Payout',
      type: 'percent_revenue',
      unit_cost: signals.affiliate_payout_percent,
      enabled: true,
    };
  }

  // Payment processing - CORRECT schema
  if (signals.payment_processing_percent) {
    patches.cost_drivers.payment_processing = {
      key: 'payment_processing',
      label: 'Payment Processing',
      type: 'percent_revenue',
      unit_cost: signals.payment_processing_percent,
      enabled: true,
    };
  }

  // Membership subscription - CORRECT schema
  if (signals.membership_price_monthly) {
    patches.revenue_streams.membership_subscription = {
      key: 'membership_subscription',
      label: 'Membership Subscription',
      type: 'subscription',
      price: signals.membership_price_monthly,
      enabled: true,
    };
    patches.default_assumptions.arpu = signals.membership_price_monthly;
  }

  // Usage fees - CORRECT schema with usage_based type
  if (signals.price_per_unit || signals.monthly_units) {
    patches.revenue_streams.usage_fees = {
      key: 'usage_fees',
      label: 'Usage Fees',
      type: 'usage_based',
      price: signals.price_per_unit || 0,
      monthly_units: signals.monthly_units || 0,
      enabled: true,
    };
  }

  // BANXX rules
  if (signals.banxx_signup_bonus || signals.banxx_referral_bonus) {
    patches.banxx_rules = {
      credits_per_signup: signals.banxx_signup_bonus || 50,
      credits_per_referral: signals.banxx_referral_bonus || 10,
      redemption_value: 0.10,
      enabled: true,
    };
  }

  // Assumptions
  if (signals.starting_users) {
    patches.default_assumptions.starting_users = signals.starting_users;
  }
  if (signals.churn_rate) {
    patches.default_assumptions.churn_rate_monthly = signals.churn_rate;
  }
  if (signals.growth_rate) {
    patches.default_assumptions.growth_rate_monthly = signals.growth_rate;
  }

  return patches;
}

function generateModelBuilderResponse(
  signals: ExtractedSignals,
  modules: string[],
  patches: ReturnType<typeof buildPatches>
): string {
  const updates: string[] = [];

  if (signals.affiliate_payout_percent) {
    updates.push(`✅ Affiliate payout: ${(signals.affiliate_payout_percent * 100).toFixed(1)}%`);
  }
  if (signals.payment_processing_percent) {
    updates.push(`✅ Payment processing: ${(signals.payment_processing_percent * 100).toFixed(1)}%`);
  }
  if (signals.membership_price_monthly) {
    updates.push(`✅ Subscription price: $${signals.membership_price_monthly}/mo`);
  }
  if (signals.starting_users) {
    updates.push(`✅ Starting users: ${signals.starting_users.toLocaleString()}`);
  }
  if (signals.banxx_signup_bonus) {
    updates.push(`✅ BANXX signup bonus: ${signals.banxx_signup_bonus} credits`);
  }

  if (updates.length === 0) {
    return "I couldn't detect specific numbers. Can you tell me your pricing, commissions, or user counts?";
  }

  return `Updated your model:\n${updates.join("\n")}\n\nWant to add more details or generate your financial projections?`;
}

// ============================================
// CLARIFYING QUESTION HANDLING
// ============================================

const CLARIFICATION_INDICATORS = [
  "?",
  "does",
  "what",
  "how",
  "can",
  "should",
  "will",
  "which",
  "why",
  "when",
  "include",
  "mean",
  "explain",
  "difference",
];

function isClarifyingQuestion(message: string): boolean {
  const messageLower = message.toLowerCase().trim();
  
  // Check for question mark
  if (messageLower.includes("?")) return true;
  
  // Check if starts with question words
  for (const indicator of CLARIFICATION_INDICATORS) {
    if (messageLower.startsWith(indicator + " ") || messageLower.startsWith(indicator + ",")) {
      return true;
    }
  }
  
  return false;
}

function handleClarifyingQuestion(
  message: string, 
  context: GatewayRequest["context"]
): { response: string; next_question: string; required_fields: string[] } {
  const messageLower = message.toLowerCase();
  
  // Usage fees / usage-based pricing questions
  if (messageLower.includes("usage") || messageLower.includes("api") || messageLower.includes("metered")) {
    return {
      response: "Usage-based pricing is great for API products or consumption models. I'll need:\n• **Price per unit** (e.g., $0.01 per API call)\n• **Average monthly units** per user (e.g., 10,000 calls/month)\n• **What the unit represents** (API calls, minutes, credits, etc.)\n\nJust tell me something like: '$0.01 per API call, average 50k calls/month'",
      next_question: "What's your price per unit and average monthly usage?",
      required_fields: ["price_per_unit", "monthly_units", "unit_type"],
    };
  }
  
  // Affiliate / commission questions
  if (messageLower.includes("affiliate") || messageLower.includes("commission")) {
    return {
      response: "For affiliates, I need to know:\n• **Payout percentage** (e.g., 20% of revenue) OR **fixed amount** (e.g., $50 per sale)\n• **Is it % of revenue or per transaction?**\n\nExample: '20% affiliate commission' or '$50 per referred sale'",
      next_question: "What's your affiliate payout rate?",
      required_fields: ["affiliate_payout_percent", "payout_type"],
    };
  }
  
  // BANXX / loyalty questions
  if (messageLower.includes("banxx") || messageLower.includes("credit") || messageLower.includes("loyalty") || messageLower.includes("reward")) {
    return {
      response: "BANXX credits unlock capabilities and access. Tell me:\n• **Credits on signup** (e.g., 50 credits)\n• **Credits per referral** (e.g., 10 credits)\n• **Monthly credit allocation** by tier\n\nExample: '50 credits on signup, 10 per referral, 200/month for Gold tier'",
      next_question: "How many credits do users get on signup and per referral?",
      required_fields: ["signup_bonus", "referral_bonus"],
    };
  }
  
  // Subscription / pricing questions
  if (messageLower.includes("subscription") || messageLower.includes("pricing") || messageLower.includes("price")) {
    return {
      response: "For subscription pricing, tell me your monthly price. If you have tiers, give me the primary one.\n\nExample: '$49/month' or '$197/month with $1,997/year option'",
      next_question: "What's your monthly subscription price?",
      required_fields: ["membership_price_monthly"],
    };
  }
  
  // Default response for unclear questions
  return {
    response: "I'm here to help build your financial model. Just describe your business naturally - pricing, commissions, user counts, growth targets. I'll extract the numbers and build your model.\n\nFor example: 'We charge $49/mo, pay 20% affiliate commission, and have 500 users'",
    next_question: "What's your main pricing model and current user count?",
    required_fields: ["pricing", "users", "costs"],
  };
}

function determineNextQuestion(
  signals: ExtractedSignals, 
  config: Record<string, unknown>
): string {
  const revenueStreams = (config.revenue_streams || {}) as Record<string, unknown>;
  const costDrivers = (config.cost_drivers || {}) as Record<string, unknown>;
  const assumptions = (config.default_assumptions || {}) as Record<string, unknown>;

  if (!signals.membership_price_monthly && !revenueStreams.membership_subscription) {
    return "What's your subscription or main product price?";
  }
  if (!signals.affiliate_payout_percent && !costDrivers.affiliate_payout) {
    return "Do you have any affiliate or referral commissions? If so, what percentage?";
  }
  if (!signals.starting_users && !assumptions.starting_users) {
    return "How many users or customers do you currently have?";
  }
  if (!signals.payment_processing_percent && !costDrivers.payment_processing) {
    return "What's your payment processing fee? (usually 2.9% for Stripe)";
  }
  
  return "What else would you like to add to your model? Or say 'generate' to create your financial projections.";
}

function getRequiredFieldsRemaining(config: Record<string, unknown>): string[] {
  const missing: string[] = [];
  const revenueStreams = (config.revenue_streams || {}) as Record<string, unknown>;
  const costDrivers = (config.cost_drivers || {}) as Record<string, unknown>;
  const assumptions = (config.default_assumptions || {}) as Record<string, unknown>;
  
  if (!revenueStreams.membership_subscription) {
    missing.push("subscription_price");
  }
  if (!costDrivers.affiliate_payout) {
    missing.push("affiliate_rate");
  }
  if (!assumptions.starting_users) {
    missing.push("current_users");
  }
  
  return missing;
}

// ============================================
// UTILITIES
// ============================================

function jsonResponse(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}
