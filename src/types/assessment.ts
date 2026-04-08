export type BadgeLevel = 'emerging' | 'rising' | 'established' | 'leading' | 'visionary' | 'pioneer' | 'trailblazer' | 'growing' | 'owning' | 'deal_maker' | 'agency' | 'proven' | 'deal_making' | 'scaling';
export type BeltColor = 'white' | 'yellow' | 'orange' | 'green' | 'blue' | 'purple' | 'black';
export type PriorExperienceType = 'serial_entrepreneur_exit' | 'executive_pnl' | 'none';

export type NetworkUserType = 
  | 'entrepreneur_first_time'
  | 'entrepreneur_serial'
  | 'entrepreneur_proven'
  | 'entrepreneur_executive'
  | 'investor'
  | 'government'
  | 'corporate_leader'
  | 'mentor_advisor'
  | 'service_provider';

export interface AssessmentAnswer {
  questionId: string;
  value: number;
  optionLabel: string;
}

export interface PathSelection {
  journey: string;
  mindset: string;
  whyHere?: string[];
  focus: string;
}

export interface BadgeResult {
  badge: BadgeLevel;
  belt: BeltColor;
  score: number;
  priorExperience: PriorExperienceType;
  priorExperienceLevel: BeltColor;
  // Badge visual fields
  badgeColor?: BeltColor;       // Primary badge color
  beltColor?: BeltColor | null; // Belt/stripe color (null = solid)
  hasBelt?: boolean;            // Whether to show striped badge
}

export interface UserProfile {
  name: string;
  email: string;
  location: string;
  industry: string;
  company?: string;
  phone?: string;
  invitedByName?: string;
  inviterCode?: string;
  referralSource?: string;
}

export interface Question {
  id: string;
  category: 'business' | 'experience' | 'goals' | 'roadblocks' | 'superpowers' | 'gaps';
  question: string;
  mentorPrompt: string;
  options: {
    label: string;
    value: number;
    description?: string;
  }[];
}

export interface PathQuestion {
  question: string;
  mentorPrompt: string;
  multiSelect?: boolean;
  options: {
    id: string;
    label: string;
    description?: string;
  }[];
}
