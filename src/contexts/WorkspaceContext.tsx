/**
 * WorkspaceContext
 * 
 * Global context for EBW AI Gateway workspace state.
 * Provides workspace activation status and trigger functions
 * to any component that needs them.
 */

import React, { createContext, useContext, ReactNode } from "react";
import { useWorkspaceActivation, WorkspaceState, WorkspaceActivationTrigger } from "@/hooks/useWorkspaceActivation";
import { WorkspaceActivationDialog } from "@/components/orchestrator/WorkspaceActivationDialog";

interface WorkspaceContextType {
  workspaceState: WorkspaceState;
  showActivationPrompt: boolean;
  activationTrigger: WorkspaceActivationTrigger | null;
  triggerFromArtifact: () => void;
  triggerFromMessage: (message: string) => WorkspaceActivationTrigger | null;
  enableWorkspace: () => Promise<boolean>;
  dismissPrompt: () => void;
  refetch: () => Promise<void>;
}

const WorkspaceContext = createContext<WorkspaceContextType | null>(null);

export function WorkspaceProvider({ children }: { children: ReactNode }) {
  const workspace = useWorkspaceActivation();

  return (
    <WorkspaceContext.Provider value={workspace}>
      {children}
      <WorkspaceActivationDialog
        open={workspace.showActivationPrompt}
        onClose={workspace.dismissPrompt}
        onEnable={workspace.enableWorkspace}
        triggerType={workspace.activationTrigger?.type}
      />
    </WorkspaceContext.Provider>
  );
}

export function useWorkspace() {
  const context = useContext(WorkspaceContext);
  if (!context) {
    throw new Error("useWorkspace must be used within a WorkspaceProvider");
  }
  return context;
}

// Re-export types
export type { WorkspaceState, WorkspaceActivationTrigger };
