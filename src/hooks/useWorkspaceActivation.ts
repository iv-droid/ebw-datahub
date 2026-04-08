/**
 * useWorkspaceActivation Hook
 * 
 * Manages the EBW AI Gateway workspace activation flow.
 * Detects when a user is ready for workspace activation and handles
 * the consent + enable flow.
 * 
 * This is an agency transfer moment, not a sales upsell.
 */

import { useState, useEffect, useCallback } from "react";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";

export interface WorkspaceState {
  isEnabled: boolean;
  enabledAt: Date | null;
  isLoading: boolean;
  creditsUsed: number;
}

export interface WorkspaceActivationTrigger {
  type: 'artifact_created' | 'storage_requested' | 'memory_requested' | 'continuity_requested';
  message?: string;
}

// Patterns that indicate user is ready for workspace activation
const WORKSPACE_ACTIVATION_PATTERNS = [
  // Storage/persistence requests
  /can\s*you\s*(remember|save|store|keep)/i,
  /save\s*(this|my)/i,
  /remember\s*(this|my|that)/i,
  /store\s*(this|my)/i,
  
  // Continuity requests
  /use\s*(my\s+)?(past|previous|historical)\s*data/i,
  /track\s*(this|my).*over\s*time/i,
  /keep\s*track\s*of/i,
  
  // Memory requests
  /next\s*time.*remember/i,
  /don't\s*forget/i,
  /remind\s*me/i,
];

export function useWorkspaceActivation() {
  const { user } = useAuth();
  const [workspaceState, setWorkspaceState] = useState<WorkspaceState>({
    isEnabled: false,
    enabledAt: null,
    isLoading: true,
    creditsUsed: 0,
  });
  const [showActivationPrompt, setShowActivationPrompt] = useState(false);
  const [activationTrigger, setActivationTrigger] = useState<WorkspaceActivationTrigger | null>(null);

  // Fetch workspace status
  const fetchWorkspaceStatus = useCallback(async () => {
    if (!user) {
      setWorkspaceState(prev => ({ ...prev, isLoading: false }));
      return;
    }

    try {
      const { data, error } = await supabase
        .from('network_profiles')
        .select('workspace_enabled, workspace_enabled_at, ai_usage_credits_used')
        .eq('user_id', user.id)
        .single();

      if (error && error.code !== 'PGRST116') {
        console.error('Error fetching workspace status:', error);
      }

      setWorkspaceState({
        isEnabled: data?.workspace_enabled ?? false,
        enabledAt: data?.workspace_enabled_at ? new Date(data.workspace_enabled_at) : null,
        isLoading: false,
        creditsUsed: data?.ai_usage_credits_used ?? 0,
      });
    } catch (err) {
      console.error('Failed to fetch workspace status:', err);
      setWorkspaceState(prev => ({ ...prev, isLoading: false }));
    }
  }, [user]);

  useEffect(() => {
    fetchWorkspaceStatus();
  }, [fetchWorkspaceStatus]);

  // Check if a message triggers workspace activation prompt
  const checkForActivationTrigger = useCallback((message: string): WorkspaceActivationTrigger | null => {
    // Don't trigger if already enabled
    if (workspaceState.isEnabled) return null;

    for (const pattern of WORKSPACE_ACTIVATION_PATTERNS) {
      if (pattern.test(message)) {
        return {
          type: 'memory_requested',
          message,
        };
      }
    }
    return null;
  }, [workspaceState.isEnabled]);

  // Trigger activation prompt from artifact creation
  const triggerFromArtifact = useCallback(() => {
    if (workspaceState.isEnabled) return;
    
    setActivationTrigger({ type: 'artifact_created' });
    setShowActivationPrompt(true);
  }, [workspaceState.isEnabled]);

  // Trigger activation prompt from message
  const triggerFromMessage = useCallback((message: string) => {
    const trigger = checkForActivationTrigger(message);
    if (trigger) {
      setActivationTrigger(trigger);
      setShowActivationPrompt(true);
    }
    return trigger;
  }, [checkForActivationTrigger]);

  // Enable workspace - IRREVERSIBLE
  const enableWorkspace = useCallback(async (): Promise<boolean> => {
    if (!user) return false;
    
    try {
      const { error } = await supabase
        .from('network_profiles')
        .update({
          workspace_enabled: true,
          workspace_enabled_at: new Date().toISOString(),
        })
        .eq('user_id', user.id);

      if (error) {
        console.error('Failed to enable workspace:', error);
        return false;
      }

      setWorkspaceState(prev => ({
        ...prev,
        isEnabled: true,
        enabledAt: new Date(),
      }));
      setShowActivationPrompt(false);
      setActivationTrigger(null);
      
      return true;
    } catch (err) {
      console.error('Error enabling workspace:', err);
      return false;
    }
  }, [user]);

  // Dismiss the prompt (keep exploring)
  const dismissPrompt = useCallback(() => {
    setShowActivationPrompt(false);
    setActivationTrigger(null);
  }, []);

  return {
    workspaceState,
    showActivationPrompt,
    activationTrigger,
    triggerFromArtifact,
    triggerFromMessage,
    enableWorkspace,
    dismissPrompt,
    refetch: fetchWorkspaceStatus,
  };
}
