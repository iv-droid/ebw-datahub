/**
 * Centralized Branding Configuration
 * 
 * All UI copy and branding strings should be defined here
 * so they can be changed without refactoring component logic.
 * 
 * "IV" is the internal orchestration agent name - the single
 * conversational interface across Dashboard and Build modes.
 */

export const AGENT_NAME = "IV";
export const IVONE_NAME = "IVONE";

export const BRANDING = {
  // Agent identity
  agent: {
    name: AGENT_NAME,
    fullName: "Mentor IV",
    email: "iv@ingridvanderveldt.com",
  },
  
  // Navigation & Mode Labels
  nav: {
    dashboardLabel: "View My Daily Dashboard",
    createLabel: "Let's Create Today!",
    oneSignal: "ONE Command Center",
    commandCenter: "ONE Command Center",
  },
  
  // Page Titles (configurable UI copy)
  titles: {
    overnightFinds: "Overnight Finds",
    todaysRecommendations: "Today's Recommendations",
    letsCreate: "Let's Create Today!",
    clarityGuidance: "Walk Me Through This",
    moneyScenario: "Plan My Finances",
    findCustomers: "Find Me New Customers",
    pitchDeck: "Build My Pitch Deck",
    earnMoney: "Help Me Make More Money",
  },
  
  // Agent Messaging Templates
  // All outputs should be framed as coming from IV
  messages: {
    overnightFindsSubtitle: `Here's what ${AGENT_NAME} found for you while you were away.`,
    recommendationsSubtitle: "The 2–3 moves that matter most today.",
    createSubtitle: "What are we building today?",
    claritySubtitle: "Let's get you clear so you can move forward.",
    moneySubtitle: "Let's make the numbers visible and reduce uncertainty.",
    customersSubtitle: "Let's find and reach the right customers for your business.",
    pitchSubtitle: "Let's tell your story in a way that resonates.",
    earnSubtitle: "Let's activate your earnings and create momentum.",
    
    // Dynamic templates (use with template literals)
    foundOpportunities: (count: number) => 
      `"I found ${count} new ${count === 1 ? 'opportunity' : 'opportunities'} for you. Take a look and let me know which ones you'd like to pursue."`,
    scanning: `"I'm actively scanning for opportunities that match your profile. Set your focus areas so I know what to prioritize."`,
    
    // Welcome messaging
    createWelcome: (userName: string) => `Let's Create Something Amazing, ${userName}!`,
    createHelper: "Just tell me what you want to build. I'll help you make it happen.",
    
    // Clarity Mode messaging
    clarityWelcome: "I'm here with you.",
    clarityOpener: "What feels unclear or heavy today?",
    clarityHelperChoices: "Is it more about money, customers, confidence, or direction?",
    
    // Card headers
    ivSays: `${AGENT_NAME} says...`,
    whatIVFound: (count: number) => `What ${AGENT_NAME} Found (${count})`,
  },
  
  // Platform Branding
  platform: {
    networkName: "The ONE Network",
    productName: "EBW.ONE",
    ivoneName: "IVONE",
    ivoneTagline: "Built by IV. Powered by ONE. You've Won.",
  },
  
  // EBW AI Gateway (Federated AI Layer)
  // Externally branded - never mention Lovable, Gemini, GPT-5 to users
  aiGateway: {
    name: "EBW AI Gateway",
    workspaceName: "Your AI Workspace",
    activationTitle: "Activate Your EBW AI Gateway",
    activationDescription: "Your private backend, database, storage, and AI—starting free and scaling when you're ready.",
    features: {
      database: "Private Database",
      storage: "Secure Storage",
      memory: "AI Memory",
      models: "Dedicated Models",
    },
    // Workspace activation messaging
    activationPrompt: `You're at the point where it makes sense to activate your own EBW AI Gateway.

This gives you a private backend, secure storage, and AI models dedicated to your business—so everything we build together stays with you and gets smarter over time.

You can start free. Once enabled, this becomes your foundation.`,
    enableButton: "Enable My Workspace",
    dismissButton: "Not Yet — Keep Exploring",
    irreversibilityWarning: "This becomes your foundation. Once enabled, your workspace is permanent and can't be undone. Your data will belong to you.",
  },
} as const;

// Type for branding keys
export type BrandingConfig = typeof BRANDING;
