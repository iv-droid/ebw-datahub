import { LensType } from '@/components/pricing/LensToggle';

// Anna's Lens: Intelligence First - presents benefits with systems/AI emphasis
// Emra's Lens: Community First - presents benefits with community/support emphasis

export interface LensBenefit {
  label: string;
  annaOrder: number;
  emraOrder: number;
}

// These are the SAME benefits, just ordered differently based on lens
export const CAPACITY_BENEFITS: LensBenefit[] = [
  { label: 'AI Credits', annaOrder: 1, emraOrder: 9 },
  { label: 'Investor Searches', annaOrder: 2, emraOrder: 7 },
  { label: 'Contact Reveals', annaOrder: 3, emraOrder: 8 },
  { label: 'AI Chat Sessions', annaOrder: 4, emraOrder: 10 },
  { label: 'Voice Minutes', annaOrder: 5, emraOrder: 11 },
  { label: 'Connection Requests', annaOrder: 6, emraOrder: 1 },
  { label: 'ONETV Shows', annaOrder: 7, emraOrder: 2 },
  { label: 'University Levels', annaOrder: 9, emraOrder: 3 },
  { label: 'RSVPs', annaOrder: 10, emraOrder: 4 },
  { label: 'Virtual Community', annaOrder: 11, emraOrder: 5 },
  { label: 'Profile Storage', annaOrder: 8, emraOrder: 12 },
  { label: 'Investor Intros', annaOrder: 12, emraOrder: 6 },
];

// Compare Plans table row ordering
export interface CompareRow {
  feature: string;
  free: string;
  starter: string;
  gold: string;
  rose: string;
  black: string;
  annaOrder: number;
  emraOrder: number;
  category: 'intelligence' | 'community' | 'learning' | 'access';
}

export const COMPARE_ROWS: CompareRow[] = [
  // Intelligence / Platform rows
  { 
    feature: 'Monthly AI Credits', 
    free: '50', 
    starter: '75',
    gold: '200', 
    rose: '500', 
    black: '2,500',
    annaOrder: 1,
    emraOrder: 10,
    category: 'intelligence'
  },
  { 
    feature: 'Voice AI Minutes', 
    free: '10', 
    starter: '20',
    gold: '60', 
    rose: '180', 
    black: '∞',
    annaOrder: 2,
    emraOrder: 11,
    category: 'intelligence'
  },
  { 
    feature: 'AI Support', 
    free: 'Mentor IV', 
    starter: 'Mentor IV',
    gold: 'Mentor IV', 
    rose: 'Mentor IV', 
    black: 'Mentor IV',
    annaOrder: 3,
    emraOrder: 9,
    category: 'intelligence'
  },
  // Community / Connection rows
  { 
    feature: 'Connection Requests', 
    free: '5/mo', 
    starter: '10/mo',
    gold: '25/mo', 
    rose: '100/mo', 
    black: '∞',
    annaOrder: 4,
    emraOrder: 1,
    category: 'community'
  },
  { 
    feature: 'ONE Board Access', 
    free: 'Basic', 
    starter: 'Basic',
    gold: 'Member', 
    rose: 'Prioritized', 
    black: 'VIP',
    annaOrder: 5,
    emraOrder: 2,
    category: 'community'
  },
  { 
    feature: 'Virtual Community', 
    free: 'Public', 
    starter: 'Starter',
    gold: 'Gold', 
    rose: 'Rose', 
    black: 'Black',
    annaOrder: 6,
    emraOrder: 3,
    category: 'community'
  },
  // Learning / Education rows
  { 
    feature: 'University Access', 
    free: 'L1-2', 
    starter: 'L1-2',
    gold: 'L1-3', 
    rose: 'L1-5', 
    black: 'L1-7 + Grad',
    annaOrder: 7,
    emraOrder: 4,
    category: 'learning'
  },
  { 
    feature: 'ONE Blueprint', 
    free: '—', 
    starter: '—',
    gold: 'Included', 
    rose: 'Included', 
    black: 'Included',
    annaOrder: 8,
    emraOrder: 5,
    category: 'learning'
  },
  // Access / Opportunity rows (softened for pre-launch)
  { 
    feature: 'ONETV Access', 
    free: 'Mar 2026', 
    starter: 'Mar 2026',
    gold: 'Mar 2026', 
    rose: 'Mar 2026', 
    black: 'Mar 2026',
    annaOrder: 9,
    emraOrder: 6,
    category: 'access'
  },
  { 
    feature: 'Investor Access', 
    free: '—', 
    starter: '—',
    gold: 'By Tier', 
    rose: 'By Tier', 
    black: 'Priority',
    annaOrder: 10,
    emraOrder: 7,
    category: 'access'
  },
  { 
    feature: 'Storage', 
    free: '100 MB', 
    starter: '250 MB',
    gold: '1 GB', 
    rose: '10 GB', 
    black: '100 GB',
    annaOrder: 11,
    emraOrder: 8,
    category: 'access'
  },
];

// Get sorted benefits based on active lens
export function getSortedCapacityBenefits(lens: LensType): string[] {
  return [...CAPACITY_BENEFITS]
    .sort((a, b) => {
      const orderKey = lens === 'anna' ? 'annaOrder' : 'emraOrder';
      return a[orderKey] - b[orderKey];
    })
    .map(b => b.label);
}

// Get sorted compare rows based on active lens
export function getSortedCompareRows(lens: LensType): CompareRow[] {
  return [...COMPARE_ROWS].sort((a, b) => {
    const orderKey = lens === 'anna' ? 'annaOrder' : 'emraOrder';
    return a[orderKey] - b[orderKey];
  });
}

// Capacity meter labels with lens-specific emphasis
export const CAPACITY_LABELS: Record<LensType, Record<string, string>> = {
  anna: {
    'AI Credits': 'AI Credits',
    'Investor Searches': 'Investor Database Searches',
    'Contact Reveals': 'Contact Reveals (Email/Phone)',
    'AI Chat Sessions': 'AI Chat Sessions',
    'Voice Minutes': 'Voice AI Minutes',
    'Connection Requests': 'Network Requests',
    'ONETV Shows': 'Broadcasting Capacity',
    'University Levels': 'University Access',
    'RSVPs': 'Event RSVPs',
    'Virtual Community': 'Virtual Community',
    'Profile Storage': 'Data Storage',
    'Investor Intros': 'Investor Intro Requests',
  },
  emra: {
    'AI Credits': 'Support Credits',
    'Investor Searches': 'Investor Searches',
    'Contact Reveals': 'Contact Info Access',
    'AI Chat Sessions': 'Guidance Sessions',
    'Voice Minutes': 'Voice Support',
    'Connection Requests': 'New Connections',
    'ONETV Shows': 'ONETV Hosting',
    'University Levels': 'University Levels',
    'RSVPs': 'RSVPs',
    'Virtual Community': 'Virtual Community',
    'Profile Storage': 'Profile Storage',
    'Investor Intros': 'Warm Introductions',
  },
};

// Section header labels based on lens
// Anna: AI/Tech first (Monthly Capacity) → Community second (Platform Benefits)
// Emra: Community first (Your Monthly Support) → AI/Tech second (Platform Benefits)
export const SECTION_HEADERS: Record<LensType, { capacity: string; benefits: string }> = {
  anna: {
    capacity: 'Monthly Capacity',
    benefits: 'Platform Benefits',
  },
  emra: {
    capacity: 'Your Monthly Support',
    benefits: 'Platform Benefits',
  },
};
