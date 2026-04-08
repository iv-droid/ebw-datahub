/**
 * Journey Checklist Context for IV Orchestration
 * 
 * Server-side copy of the checklist schema for agent routing.
 * This is synchronized with src/constants/journeyChecklist.ts
 * 
 * Used by:
 * - agent-gateway for context injection
 * - IV orchestrator for routing decisions
 * - Specialist agents for capability awareness
 */

export type JourneyCategory = 'clarity' | 'community' | 'growth';
export type UserTier = 'free' | 'paid';
export type ItemStatus = 'live' | 'coming_soon' | 'q2_2026';

export interface JourneyChecklistItem {
  id: string;
  label: string;
  description: string;
  category: JourneyCategory;
  availableTo: UserTier[];
  status: ItemStatus;
  handledBy: 'alexandra' | 'iv' | 'claire' | 'system';
  capability?: string;
  earnsCredits?: boolean;
  creditAmount?: number;
  earningPotential?: boolean;
  whyItMatters: string;
  requires?: string;
  priority: number;
}

export interface ActivationStep {
  step: number;
  id: string;
  label: string;
  action: string;
  trigger: string;
}

// 3-Step Activation Flow
export const ACTIVATION_STEPS: ActivationStep[] = [
  {
    step: 1,
    id: 'create',
    label: 'CREATE',
    action: 'Take Lite Assessment → ONE Signal created',
    trigger: 'Any entry point (invite, website, gift card)',
  },
  {
    step: 2,
    id: 'turn_on',
    label: 'TURN ON',
    action: 'Submit invitation code',
    trigger: 'At end of Lite Assessment → Signal activated',
  },
  {
    step: 3,
    id: 'grow',
    label: 'GROW',
    action: 'IV orchestration takes over',
    trigger: 'Always-on with agent handoffs',
  },
];

// Master Checklist - organized by Clarity → Community → Growth
export const JOURNEY_CHECKLIST: JourneyChecklistItem[] = [
  // CLARITY
  {
    id: 'lite_assessment',
    label: 'Create Your ONE Signal',
    description: 'Take the Lite Assessment to create your personalized signal',
    category: 'clarity',
    availableTo: ['free', 'paid'],
    status: 'live',
    handledBy: 'system',
    capability: 'lite_assessment',
    earnsCredits: true,
    creditAmount: 50,
    whyItMatters: 'This is how we start to understand you and customize your experience.',
    priority: 1,
  },
  {
    id: 'invitation_code',
    label: 'Submit Invitation Code',
    description: 'Turn on your signal by submitting who invited you',
    category: 'clarity',
    availableTo: ['free', 'paid'],
    status: 'live',
    handledBy: 'system',
    capability: 'submit_invitation',
    earnsCredits: true,
    creditAmount: 10,
    whyItMatters: 'This activates your profile and connects you to your referrer.',
    requires: 'lite_assessment',
    priority: 2,
  },
  {
    id: 'gift_card_redemption',
    label: 'Redeem BANXX Gift Card',
    description: 'Redeem any BANXX gift cards you received',
    category: 'clarity',
    availableTo: ['free', 'paid'],
    status: 'live',
    handledBy: 'system',
    capability: 'redeem_gift_card',
    earnsCredits: true,
    whyItMatters: 'Get bonus credits to explore the platform.',
    priority: 3,
  },
  {
    id: 'full_assessment',
    label: 'Complete Full Assessment / ONE Blueprint',
    description: 'Deep dive assessment for personalized growth path',
    category: 'clarity',
    availableTo: ['paid'],
    status: 'live',
    handledBy: 'alexandra',
    capability: 'full_assessment',
    earnsCredits: true,
    creditAmount: 200,
    whyItMatters: 'The more we know, the faster you grow. This unlocks deeper curation.',
    requires: 'lite_assessment',
    priority: 4,
  },
  {
    id: 'review_results',
    label: 'Review Results & Recommendations',
    description: 'Understand your assessment results and next steps',
    category: 'clarity',
    availableTo: ['free', 'paid'],
    status: 'live',
    handledBy: 'iv',
    capability: 'review_assessment',
    whyItMatters: 'This is your roadmap. Understanding it accelerates progress.',
    requires: 'lite_assessment',
    priority: 5,
  },

  // COMMUNITY
  {
    id: 'profile_setup',
    label: 'Build Your Profile',
    description: 'Work with Alexandra to complete your professional profile',
    category: 'community',
    availableTo: ['free', 'paid'],
    status: 'live',
    handledBy: 'alexandra',
    capability: 'build_profile',
    whyItMatters: 'Your profile is how others find and connect with you.',
    priority: 1,
  },
  {
    id: 'session_rate',
    label: 'Set Your Session Rate',
    description: 'Choose what you charge per 15-minute session',
    category: 'community',
    availableTo: ['free', 'paid'],
    status: 'live',
    handledBy: 'alexandra',
    capability: 'stage_pricing_config',
    earningPotential: true,
    whyItMatters: 'This enables you to earn from your expertise.',
    requires: 'profile_setup',
    priority: 2,
  },
  {
    id: 'oneboard_listing',
    label: 'List on The ONE Board',
    description: 'Get discovered in our expert marketplace',
    category: 'community',
    availableTo: ['free', 'paid'],
    status: 'live',
    handledBy: 'alexandra',
    capability: 'stage_listing_preference',
    earningPotential: true,
    whyItMatters: 'Free users get basic listing. Paid users get priority SEO and visibility.',
    requires: 'lite_assessment',
    priority: 3,
  },
  {
    id: 'onetv_hosting',
    label: 'Request to Host ONE TV Show',
    description: 'Apply to host your own show (30+ days recommended)',
    category: 'community',
    availableTo: ['paid'],
    status: 'live',
    handledBy: 'alexandra',
    capability: 'stage_listing_preference',
    earningPotential: true,
    whyItMatters: 'Amplify your voice and build authority through video.',
    requires: 'oneboard_listing',
    priority: 4,
  },
  {
    id: 'university_free',
    label: 'University Levels 1-2',
    description: 'Free access to foundational learning',
    category: 'community',
    availableTo: ['free', 'paid'],
    status: 'live',
    handledBy: 'system',
    capability: 'university_access',
    whyItMatters: 'Start learning and connecting with the community.',
    priority: 5,
  },
  {
    id: 'university_paid',
    label: 'University Levels 3-7 + Graduate',
    description: 'Advanced learning with test gates',
    category: 'community',
    availableTo: ['paid'],
    status: 'q2_2026',
    handledBy: 'system',
    capability: 'university_access',
    whyItMatters: 'Progress through the 7-step A BRIDGE system.',
    requires: 'university_free',
    priority: 6,
  },
  {
    id: 'events_rsvp',
    label: 'RSVP to Events',
    description: 'Attend gatherings, workshops, and community events',
    category: 'community',
    availableTo: ['free', 'paid'],
    status: 'coming_soon',
    handledBy: 'system',
    capability: 'events_rsvp',
    whyItMatters: 'Connect with other members in real-time.',
    priority: 7,
  },
  {
    id: 'upload_invitations',
    label: 'Upload Invitation List',
    description: 'Invite others and earn referral credits',
    category: 'community',
    availableTo: ['paid'],
    status: 'live',
    handledBy: 'alexandra',
    capability: 'upload_invitations',
    earnsCredits: true,
    earningPotential: true,
    whyItMatters: 'Grow your network while earning credits for each signup.',
    priority: 8,
  },
  {
    id: 'connection_recommendations',
    label: 'Connection Recommendations',
    description: 'AI-curated introductions based on your profile',
    category: 'community',
    availableTo: ['paid'],
    status: 'live',
    handledBy: 'iv',
    capability: 'recommend_connections',
    whyItMatters: 'We match you with people who can help you grow.',
    requires: 'full_assessment',
    priority: 9,
  },
  {
    id: 'investor_intros',
    label: 'Investor Introductions',
    description: 'Warm intros based on your badge level',
    category: 'community',
    availableTo: ['paid'],
    status: 'live',
    handledBy: 'iv',
    capability: 'investor_intro',
    whyItMatters: 'Access capital through trusted connections.',
    requires: 'full_assessment',
    priority: 10,
  },

  // GROWTH
  {
    id: 'stripe_connect',
    label: 'Connect Stripe',
    description: 'Enable payment collection for your services',
    category: 'growth',
    availableTo: ['free', 'paid'],
    status: 'live',
    handledBy: 'alexandra',
    capability: 'get_stripe_connect_status',
    earningPotential: true,
    whyItMatters: 'This is how you get paid. 80% to you, 20% platform fee.',
    requires: 'lite_assessment',
    priority: 1,
  },
  {
    id: 'wise_connect',
    label: 'Connect Wise',
    description: 'Enable global payments in 50+ currencies',
    category: 'growth',
    availableTo: ['paid'],
    status: 'live',
    handledBy: 'system',
    capability: 'wise_setup',
    earningPotential: true,
    whyItMatters: 'Accept payments globally with low fees.',
    priority: 2,
  },
  {
    id: 'referral_link',
    label: 'Share Your Referral Link',
    description: 'Earn 20% commission (year 1) + 2% lifetime',
    category: 'growth',
    availableTo: ['free', 'paid'],
    status: 'live',
    handledBy: 'system',
    capability: 'referral_share',
    earnsCredits: true,
    creditAmount: 10,
    earningPotential: true,
    whyItMatters: 'This is your "mailbox money" - passive income from referrals.',
    priority: 3,
  },
  {
    id: 'mailbox_calculator',
    label: 'Calculate Your Mailbox Money',
    description: 'Project your passive income from referrals',
    category: 'growth',
    availableTo: ['free', 'paid'],
    status: 'live',
    handledBy: 'system',
    capability: 'earnings_calculator',
    whyItMatters: 'See how much you could earn from your network.',
    priority: 4,
  },
  {
    id: 'affiliate_api',
    label: 'Enable Affiliate API',
    description: 'Track external referrals from your website',
    category: 'growth',
    availableTo: ['paid'],
    status: 'live',
    handledBy: 'system',
    capability: 'affiliate_api',
    earningPotential: true,
    whyItMatters: 'Extend your earning potential beyond the platform.',
    priority: 5,
  },
  {
    id: 'landing_pages',
    label: 'Build Landing Pages',
    description: 'Create marketing pages with EBW.ONE builder',
    category: 'growth',
    availableTo: ['paid'],
    status: 'coming_soon',
    handledBy: 'alexandra',
    capability: 'landing_page_builder',
    whyItMatters: 'More usage = more visibility = more earnings.',
    priority: 6,
  },
  {
    id: 'website_builder',
    label: 'Create or Upgrade Website',
    description: 'Full website creation with AI assistance',
    category: 'growth',
    availableTo: ['paid'],
    status: 'coming_soon',
    handledBy: 'alexandra',
    capability: 'website_builder',
    whyItMatters: 'Your professional presence, powered by AI.',
    priority: 7,
  },
  {
    id: 'personal_ai_agent',
    label: 'Create Your Personal AI Agent',
    description: 'An AI agent that works for you while you sleep',
    category: 'growth',
    availableTo: ['paid'],
    status: 'coming_soon',
    handledBy: 'iv',
    capability: 'create_personal_agent',
    whyItMatters: 'Automate your follow-ups, scheduling, and outreach.',
    priority: 8,
  },
  {
    id: 'always_on_agents',
    label: 'Use Always-On AI Agents',
    description: 'Alexandra, Claire, IV and more helping you build',
    category: 'growth',
    availableTo: ['paid'],
    status: 'live',
    handledBy: 'iv',
    capability: 'agent_access',
    whyItMatters: 'You have a team. Use them.',
    priority: 9,
  },
  {
    id: 'ambassador_program',
    label: 'Become an EBW Ambassador',
    description: 'Lead and represent the community',
    category: 'growth',
    availableTo: ['paid'],
    status: 'coming_soon',
    handledBy: 'system',
    capability: 'ambassador_application',
    earningPotential: true,
    whyItMatters: "Leadership isn't just about growth — it's about impact.",
    priority: 10,
  },
  {
    id: 'chapter_leadership',
    label: 'Chapter Leadership',
    description: 'Lead a local EBW chapter',
    category: 'growth',
    availableTo: ['paid'],
    status: 'coming_soon',
    handledBy: 'system',
    capability: 'chapter_application',
    whyItMatters: 'Build community in your region.',
    priority: 11,
  },
  {
    id: 'foundation_volunteer',
    label: 'EBW Foundation Volunteer',
    description: 'Give back through our 501(c)(3)',
    category: 'growth',
    availableTo: ['paid'],
    status: 'coming_soon',
    handledBy: 'system',
    capability: 'foundation_volunteer',
    whyItMatters: 'Impact beyond business.',
    priority: 12,
  },
];

// ═══════════════════════════════════════════════════════════════
// Helper Functions for Agent Consumption
// ═══════════════════════════════════════════════════════════════

export function getChecklistByCategory(category: JourneyCategory): JourneyChecklistItem[] {
  return JOURNEY_CHECKLIST
    .filter(item => item.category === category)
    .sort((a, b) => a.priority - b.priority);
}

export function getChecklistByTier(tier: UserTier): JourneyChecklistItem[] {
  return JOURNEY_CHECKLIST
    .filter(item => item.availableTo.includes(tier))
    .sort((a, b) => a.priority - b.priority);
}

export function getLiveItems(): JourneyChecklistItem[] {
  return JOURNEY_CHECKLIST.filter(item => item.status === 'live');
}

export function getEarningItems(): JourneyChecklistItem[] {
  return JOURNEY_CHECKLIST.filter(item => item.earningPotential);
}

export function getItemById(id: string): JourneyChecklistItem | undefined {
  return JOURNEY_CHECKLIST.find(item => item.id === id);
}

export function getItemByCapability(capability: string): JourneyChecklistItem | undefined {
  return JOURNEY_CHECKLIST.find(item => item.capability === capability);
}

/**
 * Build agent-consumable context for IV routing decisions.
 * This is injected into the orchestrator's context to inform recommendations.
 */
export interface JourneyChecklistContext {
  activation: ActivationStep[];
  clarity: JourneyChecklistItem[];
  community: JourneyChecklistItem[];
  growth: JourneyChecklistItem[];
  totalItems: number;
  liveItems: number;
  earningOpportunities: number;
  nextSteps: JourneyChecklistItem[];
}

export function buildJourneyContext(
  tier: UserTier, 
  completedItemIds: string[] = []
): JourneyChecklistContext {
  const items = getChecklistByTier(tier);
  const liveItems = items.filter(i => i.status === 'live');
  
  // Find next uncompleted items (max 3) by priority
  const nextSteps = liveItems
    .filter(i => !completedItemIds.includes(i.id))
    .slice(0, 3);
  
  return {
    activation: ACTIVATION_STEPS,
    clarity: items.filter(i => i.category === 'clarity'),
    community: items.filter(i => i.category === 'community'),
    growth: items.filter(i => i.category === 'growth'),
    totalItems: items.length,
    liveItems: liveItems.length,
    earningOpportunities: items.filter(i => i.earningPotential).length,
    nextSteps,
  };
}

/**
 * Get capability routing info for a specific checklist item.
 * Used by IV to determine which agent handles a user's request.
 */
export function getCapabilityRouting(itemId: string): {
  agent: 'alexandra' | 'iv' | 'claire' | 'system';
  capability: string;
  item: JourneyChecklistItem;
} | null {
  const item = getItemById(itemId);
  if (!item || !item.capability) return null;
  
  return {
    agent: item.handledBy,
    capability: item.capability,
    item,
  };
}
