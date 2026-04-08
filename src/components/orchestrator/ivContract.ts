/**
 * IV Master Orchestrator — Agent Contract (V1)
 * 
 * ⚠️ RE-EXPORT FROM SHARED SOURCE
 * 
 * This file now re-exports from the shared IV contract to ensure
 * a single source of truth between frontend and backend.
 * 
 * For the complete contract, see: src/shared/iv/ivContract.ts
 */

// Re-export everything from the shared contract
export * from "@/shared/iv/ivContract";

// Re-export routing utilities for convenience
export { routeIntent, wrapWithIVSynthesis } from "@/shared/iv/ivRouting";
export type { RouteIntentInput, RouteIntentResult, GatewaySynthesis } from "@/shared/iv/ivRouting";

// Import branding for backwards compatibility with existing code
import { BRANDING } from "@/config/branding";
import { getIVGreeting as sharedGetIVGreeting, getSpecialistIntroduction as sharedGetSpecialistIntroduction } from "@/shared/iv/ivContract";

/**
 * Wrapper for getIVGreeting that injects BRANDING.agent.name
 */
export function getIVGreetingWithBranding(
  orchestratorState: string,
  userName?: string,
  riskFlags?: string[]
): string {
  return sharedGetIVGreeting(orchestratorState, userName, riskFlags, BRANDING.agent.name);
}
