/**
 * Onboarding Types
 * 
 * Defines the 3-state model for onboarding and Profile Health checklist structure.
 * Alexandra is the ONLY writer of onboarding records.
 * 
 * Updated with unified checklist: Clarity → Community → Growth
 */

// Explicit 3-state onboarding status
export type OnboardingStatus = 'new' | 'in_progress' | 'complete';

// Individual wizard steps
export type OnboardingStep = 'welcome' | 'profile' | 'persona' | 'complete';

// Progress tracking for each wizard step
export interface OnboardingProgress {
  welcome_seen?: boolean;
  profile_completed?: boolean;
  persona_selected?: boolean;
  ecosystem_provisioned?: boolean;
}

// Profile Health checklist structure (accordion-based, badge-driven)
// Organized by: Clarity → Community → Growth
export interface ProfileHealthChecklist {
  basic_profile: {
    name: boolean;
    lite_assessment: boolean;
    photo_bio: boolean;
    business_category: boolean;
    gift_card_redeemed: boolean; // Gift card redemption for all users
  };
  assessments: {
    lite_assessment_badge: boolean;
    full_assessment_badge: boolean;
    results_reviewed: boolean;
  };
  earnings_system: {
    session_rate: boolean; // Session rate setting (part of profile builder)
    stripe_setup: boolean;
    wise_connected: boolean;
    payout_preferences: boolean;
    fee_structure_reviewed: boolean;
  };
  opportunities: {
    oneboard_requested: boolean; // FREE = basic, PAID = priority SEO
    onetv_requested: boolean;
    events_rsvp: boolean;
  };
  invitations: {
    referral_link_shared: boolean; // Prominent referral link sharing
    list_uploaded: boolean;
    letter_confirmed: boolean;
    emails_sent: boolean;
  };
  maximize_profile: {
    landing_pages: boolean;
    campaigns: boolean;
    website_integration: boolean;
    affiliate_api: boolean;
    audience_connected: boolean;
    personal_ai_agent: boolean; // Personal AI agent creation
  };
  abridge_system: {
    overview_read: boolean;
    understanding_confirmed: boolean;
    university_progress: boolean; // University level tracking
  };
  growth_exploration: {
    discover_explored: boolean;
    dashboard_explored: boolean;
    agents_reviewed: boolean;
    growth_goal_set: boolean;
    mailbox_calculator: boolean; // Mailbox money calculator used
  };
  leadership: {
    ambassador_interest: boolean;
    chapter_interest: boolean;
    foundation_volunteer: boolean;
  };
}

// Default empty checklist
export const DEFAULT_PROFILE_HEALTH_CHECKLIST: ProfileHealthChecklist = {
  basic_profile: {
    name: false,
    lite_assessment: false,
    photo_bio: false,
    business_category: false,
    gift_card_redeemed: false
  },
  assessments: {
    lite_assessment_badge: false,
    full_assessment_badge: false,
    results_reviewed: false
  },
  earnings_system: {
    session_rate: false,
    stripe_setup: false,
    wise_connected: false,
    payout_preferences: false,
    fee_structure_reviewed: false
  },
  opportunities: {
    oneboard_requested: false,
    onetv_requested: false,
    events_rsvp: false
  },
  invitations: {
    referral_link_shared: false,
    list_uploaded: false,
    letter_confirmed: false,
    emails_sent: false
  },
  maximize_profile: {
    landing_pages: false,
    campaigns: false,
    website_integration: false,
    affiliate_api: false,
    audience_connected: false,
    personal_ai_agent: false
  },
  abridge_system: {
    overview_read: false,
    understanding_confirmed: false,
    university_progress: false
  },
  growth_exploration: {
    discover_explored: false,
    dashboard_explored: false,
    agents_reviewed: false,
    growth_goal_set: false,
    mailbox_calculator: false
  },
  leadership: {
    ambassador_interest: false,
    chapter_interest: false,
    foundation_volunteer: false
  }
};

// Agent attribution for onboarding writes
export type OnboardingAgent = 'alexandra' | 'command_center';

// Full onboarding state shape
export interface OnboardingState {
  status: OnboardingStatus;
  isCompleted: boolean;
  completedAt: Date | null;
  currentStep: OnboardingStep;
  progress: OnboardingProgress;
  profileHealth: ProfileHealthChecklist;
  isLoading: boolean;
  hasNetworkProfile: boolean;
  createdByAgent: OnboardingAgent;
}
