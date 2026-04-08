/**
 * useAgentGateway Hook
 * 
 * Unified hook for calling the Agent Gateway.
 * Standardized contract for all agents.
 */

import { useState, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";

export type AgentType = "finance" | "model_builder" | "business_builder" | "orchestrator" | "profile";

export interface AgentRequest {
  agent: AgentType;
  capability: string;
  business_config_id?: string;
  context?: {
    state?: string;
    memory?: Record<string, unknown>;
    session_state?: {
      current_step?: number;
      collected_data?: Record<string, string>;
    };
    [key: string]: unknown;
  };
  message?: string;
  [key: string]: unknown;
}

export interface AgentResponse<T = unknown> {
  success: boolean;
  agent: string;
  capability: string;
  data?: T;
  error?: string;
  next_action?: {
    agent: AgentType;
    capability: string;
    suggested_message?: string;
  };
}

export function useAgentGateway<T = unknown>() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastResponse, setLastResponse] = useState<AgentResponse<T> | null>(null);

  const invoke = useCallback(async (request: AgentRequest): Promise<AgentResponse<T>> => {
    setIsLoading(true);
    setError(null);

    try {
      const { data, error: functionError } = await supabase.functions.invoke("agent-gateway", {
        body: request,
      });

      if (functionError) {
        const errorMessage = functionError.message || "Failed to call agent gateway";
        setError(errorMessage);
        return { success: false, agent: request.agent, capability: request.capability, error: errorMessage };
      }

      const response = data as AgentResponse<T>;
      setLastResponse(response);

      if (!response.success && response.error) {
        setError(response.error);
      }

      return response;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Unknown error";
      setError(errorMessage);
      return { success: false, agent: request.agent, capability: request.capability, error: errorMessage };
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Convenience methods for common patterns
  const financeAgent = useCallback(
    (capability: string, businessConfigId: string, params?: Record<string, unknown>) =>
      invoke({
        agent: "finance",
        capability,
        business_config_id: businessConfigId,
        ...params,
      }),
    [invoke]
  );

  const modelBuilderChat = useCallback(
    (businessConfigId: string, message: string, context?: AgentRequest["context"]) =>
      invoke({
        agent: "model_builder",
        capability: "chat",
        business_config_id: businessConfigId,
        message,
        context,
      }),
    [invoke]
  );

  /**
   * businessBuilderAction - wrapper for business_builder agent
   * 
   * Accepts sessionState directly (not wrapped) and properly nests it
   * into { context: { session_state: ... } } for the gateway.
   */
  const businessBuilderAction = useCallback(
    (
      capability: string, 
      sessionState?: { current_step?: number; collected_data?: Record<string, string> },
      message?: string
    ) =>
      invoke({
        agent: "business_builder",
        capability,
        context: sessionState ? { session_state: sessionState } : undefined,
        message,
      }),
    [invoke]
  );

  const orchestratorPlanNextSteps = useCallback(
    () => invoke({ agent: "orchestrator", capability: "plan_next_steps" }),
    [invoke]
  );

  const orchestratorExecuteStep = useCallback(
    (targetAgent: AgentType, targetCapability: string, businessConfigId?: string, stepParams?: Record<string, unknown>) =>
      invoke({
        agent: "orchestrator",
        capability: "execute_step",
        target_agent: targetAgent,
        target_capability: targetCapability,
        business_config_id: businessConfigId,
        step_params: stepParams,
      }),
    [invoke]
  );

  const orchestratorExecuteWorkflowStep = useCallback(
    (workflowType: string, stepIndex: number, businessConfigId?: string, stepParams?: Record<string, unknown>) =>
      invoke({
        agent: "orchestrator",
        capability: "execute_workflow_step",
        workflow_type: workflowType,
        step_index: stepIndex,
        business_config_id: businessConfigId,
        step_params: stepParams,
      }),
    [invoke]
  );

  return {
    invoke,
    isLoading,
    error,
    lastResponse,
    // Convenience methods
    financeAgent,
    modelBuilderChat,
    businessBuilderAction,
    orchestratorPlanNextSteps,
    orchestratorExecuteStep,
    orchestratorExecuteWorkflowStep,
  };
}

// Type helpers for specific agent responses
export interface FinanceScenarioData {
  id: string;
  name: string;
  type: string;
  assumptions: Record<string, number>;
  projections: Array<{
    month: number;
    users: number;
    revenue: number;
    net_profit: number;
    cash_position: number;
  }>;
  summary: {
    final_month_revenue: number;
    final_users: number;
    break_even_month: number | null;
    total_profit: number;
    runway_months: number | null;
  };
}

export interface ModelBuilderChatData {
  signals_detected: Record<string, unknown>;
  modules_detected: string[];
  patches_applied?: Record<string, unknown>;
  response: string;
  context: {
    state: string;
    detected_modules: string[];
  };
}

export interface OrchestratorPlanData {
  orchestrator_state: 'ONBOARDING' | 'MODEL_BUILDING' | 'FINANCE_READY' | 'INVESTOR_READY' | 'GROWTH_MODE' | 'BLOCKED';
  user_context: {
    has_profile: boolean;
    has_assessment: boolean;
    business_count: number;
    active_goals: number;
    has_scenario?: boolean;
    has_report?: boolean;
    primary_business_id?: string | null;
  };
  freshness_trust: {
    freshness_days: number | null;
    confidence_mix: { modeled: number; estimated: number; user_provided: number } | null;
    risk_flags: string[];
  };
  bat_signal: Array<{
    id: string;
    title: string;
    why: string;
    agent: AgentType;
    capability: string;
    payload_preview: Record<string, unknown>;
    requires_user_input: boolean;
    missing_inputs: Array<{ field_key: string; expected_type: string; examples?: string[]; where_it_will_be_used: string }>;
    cta_label: string;
    expected_output_artifact_type: string | null;
    priority: number;
    business_config_id?: string;
  }>;
  next_action: {
    agent: AgentType;
    capability: string;
    suggested_message?: string;
    business_config_id?: string;
    cta_label?: string;
  } | null;
  alternates?: Array<{
    id: string;
    agent: AgentType;
    capability: string;
    action: string;
    business_config_id?: string;
    cta_label?: string;
  }>;
  question?: {
    question: string;
    field_key: string;
    expected_type: string;
    examples?: string[];
    where_it_will_be_used: string;
  } | null;
}

export interface OrchestratorWorkflowData {
  workflow: string;
  workflow_name?: string;
  total_steps: number;
  completed_steps?: number;
  steps: Array<{
    agent: AgentType;
    capability: string;
    description: string;
    business_config_id?: string;
    requires_user_input: boolean;
    requires_orchestrator?: boolean;
    can_execute_now: boolean;
  }>;
  current_step: {
    agent: AgentType;
    capability: string;
    description: string;
    requires_user_input: boolean;
    can_execute_now: boolean;
  } | null;
  blocked_on_user_input: boolean;
  question?: {
    question: string;
    field_key: string;
    expected_type: string;
    examples?: string[];
    where_it_will_be_used: string;
  } | null;
  orchestrator_state?: 'ONBOARDING' | 'MODEL_BUILDING' | 'FINANCE_READY' | 'INVESTOR_READY' | 'GROWTH_MODE' | 'BLOCKED';
  message: string;
}

export interface OrchestratorWorkflowStepData {
  workflow: string;
  step_index: number;
  step: {
    agent: AgentType;
    capability: string;
    description: string;
    requires_user_input: boolean;
  };
  step_result?: unknown;
  step_error?: string;
  executed: boolean;
  blocked_on_user_input?: boolean;
  can_execute_now?: boolean;
  orchestrator_state?: 'ONBOARDING' | 'MODEL_BUILDING' | 'FINANCE_READY' | 'INVESTOR_READY' | 'GROWTH_MODE' | 'BLOCKED';
  progress: {
    completed_steps: number;
    total_steps: number;
    percent: number;
  };
  next_step: {
    index: number;
    agent: AgentType;
    capability: string;
    description: string;
    requires_user_input: boolean;
    can_execute_now: boolean;
  } | null;
  workflow_complete: boolean;
  question?: {
    question: string;
    field_key: string;
    expected_type: string;
    examples?: string[];
    where_it_will_be_used: string;
  };
}

export interface OrchestratorExecuteStepData {
  executed: boolean;
  blocked_by_missing_input?: boolean;
  missing_inputs?: Array<{
    field_key: string;
    expected_type: string;
    examples?: string[];
    where_it_will_be_used: string;
  }>;
  question?: {
    question: string;
    field_key: string;
    expected_type: string;
    examples?: string[];
    where_it_will_be_used: string;
  };
  target?: {
    agent: AgentType;
    capability: string;
    business_config_id?: string;
  };
  orchestrator_state?: 'ONBOARDING' | 'MODEL_BUILDING' | 'FINANCE_READY' | 'INVESTOR_READY' | 'GROWTH_MODE' | 'BLOCKED';
  result?: unknown;
  artifact_produced?: boolean;
}

export interface OrchestratorExplainData {
  primary_recommendation?: {
    action: string;
    agent: AgentType;
    capability: string;
    priority: number;
    short_reason: string;
    detailed_explanation: string;
  };
  all_recommendations: Array<{
    action: string;
    agent: AgentType;
    capability: string;
    priority: number;
    short_reason: string;
    detailed_explanation: string;
  }>;
  user_context_summary?: {
    business_name: string | null;
    has_model: boolean;
    has_report: boolean;
    assessment_status: string;
  };
  explanation?: string;
  next_steps?: unknown[];
}
