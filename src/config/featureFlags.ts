/**
 * Feature Flags Configuration
 * 
 * Controls visibility of features that are in development or not ready for production.
 * Set flags to true to enable features, false to hide them from users.
 */

export const FEATURE_FLAGS = {
  // Build mode and creator tools - redirected to guided Build with IV
  buildMode: false,
  
  // Financial dashboard and CFO agent tools - disabled until stable
  financialBuilders: false,
  
  // Right panel document viewer - disabled for clean UX
  documentPanel: false,
  
  // Profile health panel - keep enabled
  profileHealth: true,
  
  // Onboarding wizard - keep enabled
  onboardingWizard: true,
  
  // Video transcription upload - disabled
  videoTranscription: false,
  
  // Overnight finds and recommendations - disabled
  overnightFinds: false,
  
  // AgentShell orchestrator chat - disabled for simpler view
  orchestratorChat: false,
  
  // Floating chat widgets - disabled for clean launch (using Crisp instead)
  floatingChat: false,
  
  // Weekly spark floating button - disabled for clean launch
  weeklySpark: false,
} as const;

/**
 * Check if a feature is enabled
 */
export function isFeatureEnabled(feature: keyof typeof FEATURE_FLAGS): boolean {
  return FEATURE_FLAGS[feature] === true;
}
