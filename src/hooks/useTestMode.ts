/**
 * useTestMode Hook
 * 
 * Provides test mode functionality for writing artifacts to a target user's profile
 * while maintaining the actor's auth for permissions.
 * 
 * Security: Requires hub_admin role + whitelisted target user
 */

import { useState, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import type { Json } from "@/integrations/supabase/types";

// Cassie's user ID - primary test target
export const CASSIE_USER_ID = "1785e940-40ac-49a3-9b21-c3ea6c68f723";

export type AgentName = "amber" | "command_center" | "cfo_agent";

interface WriteArtifactParams {
  modelName: string;
  status?: "draft" | "confirmed" | "archived";
  scenarioType?: "base" | "upside" | "downside" | null;
  createdByAgent?: AgentName;
  assumptions?: Json;
  proformaData?: Json;
}

interface UpdateArtifactParams {
  artifactId: string;
  updates: {
    model_name?: string;
    status?: string;
    scenario_type?: string;
    assumptions?: Json;
    proforma_data?: Json;
  };
}

interface TestModeState {
  isEnabled: boolean;
  targetUserId: string | null;
  targetUserName: string | null;
}

export function useTestMode() {
  const [state, setState] = useState<TestModeState>({
    isEnabled: false,
    targetUserId: null,
    targetUserName: null,
  });
  const [isLoading, setIsLoading] = useState(false);

  /**
   * Enable test mode for a specific target user
   */
  const enableTestMode = useCallback(async (targetUserId: string = CASSIE_USER_ID) => {
    setIsLoading(true);
    try {
      // Verify user has hub_admin role by checking test_mode_config access
      const { data: config, error } = await supabase
        .from("test_mode_config")
        .select("target_user_id, target_user_name")
        .eq("target_user_id", targetUserId)
        .eq("is_active", true)
        .maybeSingle();

      if (error) {
        console.error("[TestMode] Access denied:", error);
        toast.error("Test mode requires hub_admin role");
        return false;
      }

      if (!config) {
        toast.error("Target user not whitelisted for test mode");
        return false;
      }

      setState({
        isEnabled: true,
        targetUserId: config.target_user_id,
        targetUserName: config.target_user_name,
      });

      toast.success(`Test mode enabled for ${config.target_user_name || targetUserId}`);
      console.log("[TestMode] Enabled for target:", config);
      return true;
    } catch (err) {
      console.error("[TestMode] Error enabling:", err);
      toast.error("Failed to enable test mode");
      return false;
    } finally {
      setIsLoading(false);
    }
  }, []);

  /**
   * Disable test mode
   */
  const disableTestMode = useCallback(() => {
    setState({
      isEnabled: false,
      targetUserId: null,
      targetUserName: null,
    });
    toast.info("Test mode disabled");
    console.log("[TestMode] Disabled");
  }, []);

  /**
   * Write an artifact to the target user's profile
   */
  const writeArtifact = useCallback(async (params: WriteArtifactParams): Promise<string | null> => {
    if (!state.isEnabled || !state.targetUserId) {
      toast.error("Test mode not enabled");
      return null;
    }

    setIsLoading(true);
    try {
      const { data, error } = await supabase.rpc("write_artifact_test_mode", {
        p_target_user_id: state.targetUserId,
        p_model_name: params.modelName,
        p_status: params.status || "draft",
        p_scenario_type: params.scenarioType || null,
        p_created_by_agent: params.createdByAgent || "command_center",
        p_assumptions: params.assumptions || null,
        p_proforma_data: params.proformaData || null,
      });

      if (error) {
        console.error("[TestMode] Write failed:", error);
        toast.error(`Write failed: ${error.message}`);
        return null;
      }

      console.log("[TestMode] Artifact created:", data);
      toast.success(`Artifact saved to ${state.targetUserName}'s profile`);
      return data as string;
    } catch (err) {
      console.error("[TestMode] Write error:", err);
      toast.error("Failed to write artifact");
      return null;
    } finally {
      setIsLoading(false);
    }
  }, [state]);

  /**
   * Update an existing artifact in test mode
   */
  const updateArtifact = useCallback(async (params: UpdateArtifactParams): Promise<boolean> => {
    if (!state.isEnabled || !state.targetUserId) {
      toast.error("Test mode not enabled");
      return false;
    }

    setIsLoading(true);
    try {
      const { data, error } = await supabase.rpc("update_artifact_test_mode", {
        p_artifact_id: params.artifactId,
        p_target_user_id: state.targetUserId,
        p_updates: params.updates,
      });

      if (error) {
        console.error("[TestMode] Update failed:", error);
        toast.error(`Update failed: ${error.message}`);
        return false;
      }

      console.log("[TestMode] Artifact updated:", data);
      toast.success("Artifact updated");
      return true;
    } catch (err) {
      console.error("[TestMode] Update error:", err);
      toast.error("Failed to update artifact");
      return false;
    } finally {
      setIsLoading(false);
    }
  }, [state]);

  return {
    ...state,
    isLoading,
    enableTestMode,
    disableTestMode,
    writeArtifact,
    updateArtifact,
    // Convenience for Cassie testing
    enableCassieMode: () => enableTestMode(CASSIE_USER_ID),
  };
}
