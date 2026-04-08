/**
 * TestModeContext
 * 
 * Global context for Test Mode state, allowing any component to access
 * test mode status and write artifacts to target user profiles.
 */

import { createContext, useContext, ReactNode } from "react";
import { useTestMode, AgentName, CASSIE_USER_ID } from "@/hooks/useTestMode";
import type { Json } from "@/integrations/supabase/types";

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

interface TestModeContextType {
  isEnabled: boolean;
  isLoading: boolean;
  targetUserId: string | null;
  targetUserName: string | null;
  enableTestMode: (targetUserId?: string) => Promise<boolean>;
  enableCassieMode: () => Promise<boolean>;
  disableTestMode: () => void;
  writeArtifact: (params: WriteArtifactParams) => Promise<string | null>;
  updateArtifact: (params: UpdateArtifactParams) => Promise<boolean>;
}

const TestModeContext = createContext<TestModeContextType | null>(null);

export function TestModeProvider({ children }: { children: ReactNode }) {
  const testMode = useTestMode();

  return (
    <TestModeContext.Provider value={testMode}>
      {children}
    </TestModeContext.Provider>
  );
}

export function useTestModeContext() {
  const context = useContext(TestModeContext);
  if (!context) {
    throw new Error("useTestModeContext must be used within a TestModeProvider");
  }
  return context;
}

// Re-export for convenience
export { CASSIE_USER_ID };
export type { AgentName };
