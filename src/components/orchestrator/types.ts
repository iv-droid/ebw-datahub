/**
 * Orchestrator Shell Types
 * 
 * Shared types for the Orchestrator two-pane layout
 * ONE Signal = The single most important thing a woman should focus on next
 */

import type { ConversationMode, ElevenLabsAgentConfig } from '@/config/elevenLabsAgents';

export type OrchestratorMode = "sales" | "mentor" | "operator";

// Voice/Conversation mode state
export type VoiceConversationMode = ConversationMode;

export type OrchestratorState = 
  | "ONBOARDING" 
  | "MODEL_BUILDING" 
  | "FINANCE_READY" 
  | "INVESTOR_READY" 
  | "GROWTH_MODE" 
  | "BLOCKED";

// ONE Signal Action - surfacing the single most important thing
export interface OneSignalAction {
  id: string;
  title: string;
  why: string;
  agent: string;
  capability: string;
  payload_preview?: Record<string, unknown>;
  requires_user_input?: boolean;
  missing_inputs?: string[];
  cta_label: string;
  expected_output_artifact_type?: string;
  priority?: "high" | "medium" | "low";
}

// Alias for backwards compatibility during migration
export type BatSignalAction = OneSignalAction;

export interface MissingInputQuestion {
  field_key: string;
  expected_type: string;
  examples?: string[];
  question: string;
  where_it_will_be_used?: string;
}

export interface ArtifactMeta {
  artifact_id: string;
  artifact_type: "report" | "scenario" | "proforma" | "dashboard" | "profile" | "pitch";
  business_config_id?: string;
  created_by_agent: string;
  capability: string;
  version: number;
  confidence: "modeled" | "estimated" | "user_provided";
  last_updated_at: string;
  requires_orchestrator: boolean;
}

export interface Artifact {
  meta: ArtifactMeta;
  data: Record<string, unknown>;
  pinned?: boolean;
  name?: string;
}

export interface OrchestratorPlanResponse {
  orchestrator_state: OrchestratorState;
  freshness_days: number;
  confidence_mix: { modeled: number; estimated: number; user_provided: number } | null;
  risk_flags: string[];
  bat_signal: OneSignalAction[]; // API still uses bat_signal key
  one_signal?: OneSignalAction[]; // New preferred key
  question?: MissingInputQuestion;
  user_context?: {
    has_business_config: boolean;
    has_assessment: boolean;
    has_scenario: boolean;
    primary_business_config_id?: string;
  };
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant" | "system";
  content: string;
  timestamp: Date;
  artifact?: Artifact;
  actions?: OneSignalAction[];
  question?: MissingInputQuestion;
}

export interface OrchestratorContextType {
  // State
  mode: OrchestratorMode;
  orchestratorState: OrchestratorState | null;
  freshnessInfo: {
    days: number;
    confidenceMix: { modeled: number; estimated: number; user_provided: number } | null;
    riskFlags: string[];
  } | null;
  isLoading: boolean;
  
  // Voice state
  voiceMode: VoiceConversationMode;
  currentVoiceAgent: ElevenLabsAgentConfig | null;
  isVoiceConnected: boolean;
  isVoiceConnecting: boolean;
  isSpeaking: boolean;
  
  // Chat
  messages: ChatMessage[];
  pendingQuestion: MissingInputQuestion | null;
  oneSignalActions: OneSignalAction[];
  
  // Artifacts
  artifacts: Artifact[];
  activeArtifact: Artifact | null;
  
  // Actions
  sendMessage: (content: string) => Promise<void>;
  executeAction: (action: OneSignalAction) => Promise<void>;
  answerQuestion: (fieldKey: string, value: string) => Promise<void>;
  refreshPlan: () => Promise<void>;
  setActiveArtifact: (artifact: Artifact | null) => void;
  pinArtifact: (artifactId: string) => void;
  renameArtifact: (artifactId: string, name: string) => void;
  
  // Voice actions
  startVoice: () => Promise<void>;
  endVoice: () => Promise<void>;
}
