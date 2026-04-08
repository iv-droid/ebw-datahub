/**
 * useFinanceWrite Hook
 * 
 * Unified wrapper for all financial_models writes.
 * Routes through TestModeContext when test mode is active,
 * otherwise writes directly to the user's own profile.
 * 
 * This ensures Test Mode consistency across all financial flows.
 */

import { useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { useTestModeContext } from "@/contexts/TestModeContext";
import type { Json } from "@/integrations/supabase/types";

// Strict agent name allowlist - no legacy booleans
export type FinanceAgentName = "amber" | "command_center" | "cfo_agent";

interface WriteFinanceArtifactParams {
  modelName: string;
  status?: "draft" | "confirmed" | "archived";
  scenarioType?: "base" | "upside" | "downside" | "custom" | null;
  createdByAgent: FinanceAgentName;
  assumptions?: Json;
  proformaData?: Json;
  businessConfigId?: string;
  startingCash?: number;
  breakEvenMonth?: number;
}

interface UpdateFinanceArtifactParams {
  artifactId: string;
  updates: {
    model_name?: string;
    status?: string;
    scenario_type?: string;
    assumptions?: Json;
    proforma_data?: Json;
  };
}

interface WriteResult {
  success: boolean;
  artifactId: string | null;
  targetUserId: string | null;
  isTestMode: boolean;
}

export function useFinanceWrite() {
  const testMode = useTestModeContext();

  /**
   * Write a new financial artifact.
   * Automatically routes through Test Mode RPC if active.
   */
  const writeArtifact = useCallback(async (
    params: WriteFinanceArtifactParams
  ): Promise<WriteResult> => {
    // Validate agent name against allowlist
    const validAgents: FinanceAgentName[] = ["amber", "command_center", "cfo_agent"];
    if (!validAgents.includes(params.createdByAgent)) {
      console.error("[FinanceWrite] Invalid agent name:", params.createdByAgent);
      toast.error("Invalid agent configuration");
      return { success: false, artifactId: null, targetUserId: null, isTestMode: false };
    }

    // Route through Test Mode if active
    if (testMode.isEnabled && testMode.targetUserId) {
      console.log("[FinanceWrite] Test Mode active - routing through RPC");
      const artifactId = await testMode.writeArtifact({
        modelName: params.modelName,
        status: params.status,
        scenarioType: params.scenarioType as "base" | "upside" | "downside" | null,
        createdByAgent: params.createdByAgent,
        assumptions: params.assumptions,
        proformaData: params.proformaData,
      });

      return {
        success: !!artifactId,
        artifactId,
        targetUserId: testMode.targetUserId,
        isTestMode: true,
      };
    }

    // Standard write - user's own profile
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        toast.error("You must be logged in to save");
        return { success: false, artifactId: null, targetUserId: null, isTestMode: false };
      }

      // Use the new created_by_agent_name column (TEXT with allowlist constraint)
      const { data, error } = await supabase
        .from("financial_models")
        .insert({
          user_id: user.id,
          model_name: params.modelName,
          status: params.status || "draft",
          scenario_type: params.scenarioType || null,
          created_by_agent_name: params.createdByAgent, // New TEXT column
          assumptions: params.assumptions || null,
          proforma_data: params.proformaData || null,
          business_config_id: params.businessConfigId || null,
          starting_cash: params.startingCash || null,
          break_even_month: params.breakEvenMonth || null,
        })
        .select("id")
        .single();

      if (error) {
        console.error("[FinanceWrite] Insert failed:", error);
        toast.error(`Save failed: ${error.message}`);
        return { success: false, artifactId: null, targetUserId: user.id, isTestMode: false };
      }

      console.log("[FinanceWrite] Artifact saved:", data.id);
      toast.success("Financial model saved");
      return {
        success: true,
        artifactId: data.id,
        targetUserId: user.id,
        isTestMode: false,
      };
    } catch (err) {
      console.error("[FinanceWrite] Error:", err);
      toast.error("Failed to save financial model");
      return { success: false, artifactId: null, targetUserId: null, isTestMode: false };
    }
  }, [testMode]);

  /**
   * Update an existing financial artifact.
   * Automatically routes through Test Mode RPC if active.
   */
  const updateArtifact = useCallback(async (
    params: UpdateFinanceArtifactParams
  ): Promise<boolean> => {
    // Route through Test Mode if active
    if (testMode.isEnabled && testMode.targetUserId) {
      console.log("[FinanceWrite] Test Mode active - routing update through RPC");
      return testMode.updateArtifact(params);
    }

    // Standard update - user's own artifact
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        toast.error("You must be logged in to update");
        return false;
      }

      const { error } = await supabase
        .from("financial_models")
        .update(params.updates)
        .eq("id", params.artifactId)
        .eq("user_id", user.id); // RLS enforcement

      if (error) {
        console.error("[FinanceWrite] Update failed:", error);
        toast.error(`Update failed: ${error.message}`);
        return false;
      }

      console.log("[FinanceWrite] Artifact updated:", params.artifactId);
      toast.success("Model updated");
      return true;
    } catch (err) {
      console.error("[FinanceWrite] Update error:", err);
      toast.error("Failed to update model");
      return false;
    }
  }, [testMode]);

  return {
    writeArtifact,
    updateArtifact,
    isTestMode: testMode.isEnabled,
    targetUserName: testMode.targetUserName,
  };
}
