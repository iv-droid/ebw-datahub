/**
 * useAgentHandoff Hook
 * 
 * Provides handoff UX between ONE Command Center and specialist agents.
 * Implements the pattern: Command Center sets intent → "Handing to Amber" →
 * Amber executes → "Amber delivered" → artifact saved.
 */

import { useState, useCallback } from "react";
import { useFinanceWrite, FinanceAgentName } from "./useFinanceWrite";
import type { Json } from "@/integrations/supabase/types";

export type HandoffAgent = "amber" | "cfo_agent";

export type HandoffStatus = 
  | "idle"
  | "handing_off"
  | "agent_working"
  | "agent_delivered"
  | "saving"
  | "complete"
  | "error";

interface HandoffState {
  status: HandoffStatus;
  fromAgent: string;
  toAgent: HandoffAgent | null;
  intent: string | null;
  deliveryMessage: string | null;
  artifactId: string | null;
  error: string | null;
}

interface StartHandoffParams {
  intent: string;
  toAgent: HandoffAgent;
}

interface DeliverArtifactParams {
  modelName: string;
  scenarioType?: "base" | "upside" | "downside" | "custom" | null;
  assumptions?: Json;
  proformaData?: Json;
  businessConfigId?: string;
}

export function useAgentHandoff() {
  const [state, setState] = useState<HandoffState>({
    status: "idle",
    fromAgent: "command_center",
    toAgent: null,
    intent: null,
    deliveryMessage: null,
    artifactId: null,
    error: null,
  });

  const financeWrite = useFinanceWrite();

  /**
   * Command Center initiates handoff to specialist agent.
   * Returns the handoff message for UI display.
   */
  const startHandoff = useCallback((params: StartHandoffParams): string => {
    setState({
      status: "handing_off",
      fromAgent: "command_center",
      toAgent: params.toAgent,
      intent: params.intent,
      deliveryMessage: null,
      artifactId: null,
      error: null,
    });

    const agentDisplayName = params.toAgent === "amber" ? "Amber" : "CFO Agent";
    const handoffMessage = `I'm handing this to ${agentDisplayName} — she'll build your ${params.intent} and save it to your profile.`;
    
    console.log(`[Handoff] Command Center → ${agentDisplayName}: ${params.intent}`);
    return handoffMessage;
  }, []);

  /**
   * Specialist agent signals it's actively working.
   */
  const agentWorking = useCallback((message?: string): string => {
    setState(prev => ({
      ...prev,
      status: "agent_working",
    }));

    const agentName = state.toAgent === "amber" ? "Amber" : "CFO Agent";
    return message || `${agentName} is building your financial model...`;
  }, [state.toAgent]);

  /**
   * Specialist agent delivers the artifact and saves it.
   * This is the critical path that uses TestModeContext.
   */
  const deliverArtifact = useCallback(async (
    params: DeliverArtifactParams
  ): Promise<{ success: boolean; message: string }> => {
    if (!state.toAgent) {
      setState(prev => ({ ...prev, status: "error", error: "No handoff in progress" }));
      return { success: false, message: "No handoff in progress" };
    }

    setState(prev => ({ ...prev, status: "saving" }));

    const result = await financeWrite.writeArtifact({
      modelName: params.modelName,
      status: "draft",
      scenarioType: params.scenarioType,
      createdByAgent: state.toAgent as FinanceAgentName,
      assumptions: params.assumptions,
      proformaData: params.proformaData,
      businessConfigId: params.businessConfigId,
    });

    if (result.success) {
      const agentName = state.toAgent === "amber" ? "Amber" : "CFO Agent";
      const targetInfo = result.isTestMode ? ` (saved to ${financeWrite.targetUserName}'s profile)` : "";
      const deliveryMessage = `${agentName} delivered your ${params.modelName}${targetInfo}. It's saved and ready for you to review.`;

      setState(prev => ({
        ...prev,
        status: "complete",
        deliveryMessage,
        artifactId: result.artifactId,
      }));

      console.log(`[Handoff] ${agentName} delivered artifact:`, result.artifactId);
      return { success: true, message: deliveryMessage };
    } else {
      const errorMessage = "Something went wrong while saving. Let me try again.";
      setState(prev => ({
        ...prev,
        status: "error",
        error: errorMessage,
      }));
      return { success: false, message: errorMessage };
    }
  }, [state.toAgent, financeWrite]);

  /**
   * Reset handoff state for next interaction.
   */
  const reset = useCallback(() => {
    setState({
      status: "idle",
      fromAgent: "command_center",
      toAgent: null,
      intent: null,
      deliveryMessage: null,
      artifactId: null,
      error: null,
    });
  }, []);

  /**
   * Get the current handoff status message for UI.
   */
  const getStatusMessage = useCallback((): string | null => {
    switch (state.status) {
      case "handing_off":
        return `Handing to ${state.toAgent === "amber" ? "Amber" : "CFO Agent"}...`;
      case "agent_working":
        return `${state.toAgent === "amber" ? "Amber" : "CFO Agent"} is working...`;
      case "saving":
        return "Saving to your profile...";
      case "complete":
        return state.deliveryMessage;
      case "error":
        return state.error;
      default:
        return null;
    }
  }, [state]);

  return {
    ...state,
    isActive: state.status !== "idle",
    startHandoff,
    agentWorking,
    deliverArtifact,
    reset,
    getStatusMessage,
    isTestMode: financeWrite.isTestMode,
    targetUserName: financeWrite.targetUserName,
  };
}
