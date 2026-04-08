/**
 * ElevenLabs Agent Directory
 * 
 * Maps gateway route_intent outputs to ElevenLabs agent IDs.
 * This is the single source of truth for which voice agent handles each mode.
 * 
 * Route key format: `${agent}.${capability}`
 * Example: "orchestrator.clarity_mode"
 */

export interface ElevenLabsAgentConfig {
  agentId: string;
  agentKey: 'mentor_iv' | 'julia' | 'profile_builder' | 'accountability' | 'money_mentor' | 'cash_machine' | 'iv_translator' | 'clarity_mode' | 'earn_mode' | 'customer_mode' | 'pitch_mode';
  displayName: string;
  description: string;
  usePublicAgent?: boolean;
}

// Agent IDs from elevenlabs-conversation-token edge function
const AGENT_IDS = {
  MENTOR_IV: 'agent_0301kewrmdnaet393ccdtw06zcwb',
  JULIA: 'agent_1001kemcs420fq6vg542df2h8xev',
  PROFILE_BUILDER: 'agent_4001ken37v3cepbvthpv0q21j3ey',
  ACCOUNTABILITY: 'agent_6401ken69sjmewqahrx97feswabx',
  IV_TRANSLATOR: 'agent_8101ket6tt2rf4tb1hz3dpk9gs56',
  // TODO: Replace with actual agent IDs when created in ElevenLabs
  CLARITY_MODE: 'agent_0301kewrmdnaet393ccdtw06zcwb', // Uses Mentor IV for now
  EARN_MODE: 'agent_0301kewrmdnaet393ccdtw06zcwb', // Uses Mentor IV for now
  CUSTOMER_MODE: 'agent_0301kewrmdnaet393ccdtw06zcwb', // Uses Mentor IV for now
  PITCH_MODE: 'agent_0301kewrmdnaet393ccdtw06zcwb', // Uses Mentor IV for now
} as const;

/**
 * Agent directory mapping route keys to ElevenLabs configurations.
 * 
 * Priority Order (from IV Master Orchestrator Contract):
 * 1️⃣ Clarity Mode - "Walk me through this"
 * 2️⃣ Earn Mode - "Help me earn"
 * 3️⃣ Customer Mode - "Help me find customers"
 * 4️⃣ Pitch Mode - "Help me pitch"
 * 5️⃣ Finances - "Plan my money"
 */
export const ELEVENLABS_AGENT_DIRECTORY: Record<string, ElevenLabsAgentConfig> = {
  // Orchestrator modes
  'orchestrator.clarity_mode': {
    agentId: AGENT_IDS.CLARITY_MODE,
    agentKey: 'clarity_mode',
    displayName: 'IV — Clarity Mode',
    description: 'Helps you move from confusion to clarity through guided conversation',
  },
  'orchestrator.earn_mode': {
    agentId: AGENT_IDS.EARN_MODE,
    agentKey: 'earn_mode',
    displayName: 'IV — Earn Mode',
    description: 'Focuses on immediate revenue opportunities and earnings strategy',
  },
  'orchestrator.customer_mode': {
    agentId: AGENT_IDS.CUSTOMER_MODE,
    agentKey: 'customer_mode',
    displayName: 'IV — Customers Mode',
    description: 'Guides customer acquisition and relationship building',
  },
  'orchestrator.pitch_mode': {
    agentId: AGENT_IDS.PITCH_MODE,
    agentKey: 'pitch_mode',
    displayName: 'IV — Pitch Mode',
    description: 'Helps craft and refine your investor pitch',
  },
  
  // Finance agent (text-first, but can have voice)
  'finance.build_scenario': {
    agentId: AGENT_IDS.MENTOR_IV,
    agentKey: 'mentor_iv',
    displayName: 'IV — Plan My Money',
    description: 'Builds financial scenarios and projections',
  },
  'finance.generate_proforma_table': {
    agentId: AGENT_IDS.MENTOR_IV,
    agentKey: 'mentor_iv',
    displayName: 'IV — Financial Projections',
    description: 'Generates pro forma financial tables',
  },
  
  // Profile agent
  'profile.update_profile': {
    agentId: AGENT_IDS.PROFILE_BUILDER,
    agentKey: 'profile_builder',
    displayName: 'Alexandra — Profile Builder',
    description: 'Helps build and update your profile',
  },
  
  // Default fallback
  'default': {
    agentId: AGENT_IDS.MENTOR_IV,
    agentKey: 'mentor_iv',
    displayName: 'IV — Your Partner',
    description: 'Your always-on business partner',
  },
};

/**
 * Get the ElevenLabs agent configuration for a given route.
 * Falls back to default if route not found.
 */
export function getAgentForRoute(agent: string, capability: string): ElevenLabsAgentConfig {
  const routeKey = `${agent}.${capability}`;
  return ELEVENLABS_AGENT_DIRECTORY[routeKey] || ELEVENLABS_AGENT_DIRECTORY['default'];
}

/**
 * Conversation mode types for client state
 */
export type ConversationMode = 
  | 'clarity'
  | 'earn' 
  | 'customers' 
  | 'pitch' 
  | 'finance'
  | 'profile'
  | 'default';

/**
 * Map route to conversation mode
 */
export function getConversationModeFromRoute(agent: string, capability: string): ConversationMode {
  if (agent === 'orchestrator') {
    if (capability === 'clarity_mode') return 'clarity';
    if (capability === 'earn_mode') return 'earn';
    if (capability === 'customer_mode') return 'customers';
    if (capability === 'pitch_mode') return 'pitch';
  }
  if (agent === 'finance') return 'finance';
  if (agent === 'profile') return 'profile';
  return 'default';
}
