/**
 * Orchestrator Shell Components
 * 
 * Export all orchestrator-related components
 */

export { AgentShell, AgentChatShell } from "./AgentShell";
export { OrchestratorProvider, useOrchestrator } from "./OrchestratorContext";
export { OrchestratorChatPanel } from "./OrchestratorChatPanel";
export { WorkspacePanel } from "./WorkspacePanel";
export { StatusStrip } from "./StatusStrip";
export * from "./types";

// IV Contract - Agent routing, intent detection, synthesis
export * from "./ivContract";
