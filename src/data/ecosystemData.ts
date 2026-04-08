export interface EcosystemNode {
  id: string;
  label: string;
  description: string;
  color: string;
  ring: 'center' | 'inner' | 'middle' | 'outer';
  link?: string;
}

export interface WedgeCategory {
  id: string;
  label: string;
  shortLabel: string;
  color: string;
  icon: string;
  nodes: EcosystemNode[];
}

export const centerNode: EcosystemNode = {
  id: 'you',
  label: 'Your ONE Signal',
  description:
    'You are the nucleus of the entire EBW ecosystem. Your ONE Signal broadcasts your vision, credibility, and growth to every layer — connecting you to guidance, tools, capital, and opportunity.',
  color: 'ebw-pink',
  ring: 'center',
  link: '/signals',
};

export const wedgeCategories: WedgeCategory[] = [
  {
    id: 'learn',
    label: 'Learn — Your Always-On Guidance System',
    shortLabel: 'LEARN',
    color: 'ebw-teal',
    icon: '📚',
    nodes: [
      { id: 'mentor-iv', label: 'Mentor IV', description: 'AI-powered mentorship and personal executive assistant — contextual guidance drawn from the collective wisdom of the ecosystem. Available 24/7.', color: 'ebw-teal', ring: 'inner', link: '/dashboard' },
      { id: 'ai-agents', label: 'AI Agents', description: 'Autonomous AI workers handling research, outreach, analysis, and operations.', color: 'ebw-teal', ring: 'inner' },
      { id: 'university', label: 'ONE University', description: 'The A BRIDGE 7-Colleges curriculum — structured learning pathways.', color: 'ebw-teal', ring: 'middle' },
      { id: 'blueprint', label: 'My Blueprint', description: '12-month personalized strategy and tools — your roadmap.', color: 'ebw-teal', ring: 'middle', link: '/blueprint' },
      { id: 'daily-recs', label: 'Daily Finds', description: 'Overnight recommendations surfaced by your AI Chief of Staff.', color: 'ebw-teal', ring: 'outer' },
    ],
  },
  {
    id: 'earn',
    label: 'Earn — Your Personalized Money Tools',
    shortLabel: 'EARN',
    color: 'secondary',
    icon: '💰',
    nodes: [
      { id: 'banxx', label: 'BANXX Wallet', description: 'Credits, earnings, and transactions.', color: 'secondary', ring: 'inner', link: '/wallet' },
      { id: 'dashboard', label: 'Dashboard', description: 'Your AI Chief of Staff — the command center.', color: 'secondary', ring: 'inner', link: '/dashboard' },
      { id: 'capital', label: 'Capital Access', description: 'Shop for funding, grants, and capital opportunities.', color: 'secondary', ring: 'middle' },
      { id: 'contracts', label: 'Contracts', description: 'Government tenders, corporate contracts, and procurement.', color: 'secondary', ring: 'middle' },
      { id: 'earn-ways', label: 'Ways to Earn', description: 'Referral commissions, marketplace sales, affiliate programs.', color: 'secondary', ring: 'middle' },
      { id: 'matching', label: 'Matching Opps', description: 'AI-matched opportunities tailored to your signal.', color: 'secondary', ring: 'middle' },
      { id: 'in-network-sales', label: 'In-Network Sales', description: 'Sell your products and services directly to ecosystem members.', color: 'secondary', ring: 'outer' },
      { id: 'channel-partner', label: 'EBW Channel', description: 'EBW as your channel partner.', color: 'secondary', ring: 'outer' },
      { id: 'payments', label: 'Payment Links', description: 'Generate payment links, manage Stripe Connect.', color: 'secondary', ring: 'outer' },
      { id: 'healthcare-partners', label: 'Healthcare', description: 'Access quality healthcare plans at preferred rates.', color: 'secondary', ring: 'outer' },
      { id: 'travel-partners', label: 'Travel', description: 'Exclusive travel discounts and curated experiences.', color: 'secondary', ring: 'outer' },
      { id: 'accounting-partners', label: 'Accounting', description: 'Professional bookkeeping and tax preparation.', color: 'secondary', ring: 'outer' },
      { id: 'legal-partners', label: 'Legal', description: 'Business formation, contracts, IP protection.', color: 'secondary', ring: 'outer' },
      { id: 'tech-partners', label: 'Technology', description: 'Preferred pricing on software, hardware, and digital tools.', color: 'secondary', ring: 'outer' },
      { id: 'insurance-partners', label: 'Insurance', description: 'Business liability, professional indemnity, and personal coverage.', color: 'secondary', ring: 'outer' },
      { id: 'hr-partners', label: 'HR & Talent', description: 'Recruiting platforms, payroll services, and HR tools.', color: 'secondary', ring: 'outer' },
      { id: 'childcare-partners', label: 'Childcare', description: 'Vetted childcare solutions and family support.', color: 'secondary', ring: 'outer' },
      { id: 'media-partners', label: 'Media', description: 'PR firms, media outlets, and world-class training.', color: 'secondary', ring: 'outer' },
      { id: 'finance-partners', label: 'Financial Svc', description: 'Business banking, payment processing.', color: 'secondary', ring: 'outer' },
      { id: 'education-partners', label: 'Education', description: 'Professional development and certifications.', color: 'secondary', ring: 'outer' },
      { id: 'office-partners', label: 'Office Space', description: 'Co-working spaces, virtual offices.', color: 'secondary', ring: 'outer' },
      { id: 'transport-partners', label: 'Transport', description: 'Fleet discounts, car rentals, rideshare credits.', color: 'secondary', ring: 'outer' },
      { id: 'security-partners', label: 'Security', description: 'Protect you, your family, and your most valuable assets.', color: 'secondary', ring: 'outer' },
    ],
  },
  {
    id: 'grow',
    label: 'Grow — Introductions & Deal Making',
    shortLabel: 'GROW',
    color: 'ebw-pink',
    icon: '🚀',
    nodes: [
      { id: 'investor-suite', label: 'Investor Suite', description: 'Readiness checklists, pitch tools, and preparation.', color: 'ebw-pink', ring: 'inner' },
      { id: 'introductions', label: 'Introductions', description: 'AI-matched warm introductions to investors, enterprise buyers, and contacts.', color: 'ebw-pink', ring: 'inner' },
      { id: 'investors', label: 'Investors', description: 'Angel investors, VCs, and institutional capital partners.', color: 'ebw-pink', ring: 'middle', link: '/solutions/investors' },
      { id: 'enterprises', label: 'Enterprises', description: 'Fortune 2000 corporations seeking innovation partnerships.', color: 'ebw-pink', ring: 'middle', link: '/solutions/enterprises' },
      { id: 'governments', label: 'Governments', description: 'Federal, state, and local agencies with procurement opportunities.', color: 'ebw-pink', ring: 'outer', link: '/solutions/governments' },
      { id: 'openfoundhers', label: 'OpenFoundHers', description: 'Community-driven funding and support networks.', color: 'ebw-pink', ring: 'outer' },
    ],
  },
  {
    id: 'community',
    label: 'Community — Builder & Growth Tools',
    shortLabel: 'COMMUNITY',
    color: 'ebw-orange',
    icon: '🤝',
    nodes: [
      { id: 'oneprint', label: 'ONEprint', description: 'Your Signal Badge — a dynamic digital identity.', color: 'ebw-orange', ring: 'inner', link: '/signals' },
      { id: 'builder-tools', label: 'Builder Tools', description: 'Technical infrastructure and no-code/low-code tools.', color: 'ebw-orange', ring: 'inner', link: '/build' },
      { id: 'events', label: 'Events', description: 'Conferences, masterminds, workshops, and networking events.', color: 'ebw-orange', ring: 'middle', link: '/events' },
      { id: 'onetv', label: 'ONE TV / OSN', description: 'Live shows, expert sessions, and founder spotlights.', color: 'ebw-orange', ring: 'middle' },
      { id: 'online-community', label: 'Online Community', description: 'Your always-on digital community.', color: 'ebw-orange', ring: 'middle', link: '/network' },
      { id: 'one-board', label: 'ONE Board', description: 'Marketplace and discovery platform.', color: 'ebw-orange', ring: 'outer' },
      { id: 'gov-leaders', label: 'Gov Leaders', description: 'Government officials engaged in economic development.', color: 'ebw-orange', ring: 'outer' },
      { id: 'investor-community', label: 'Investors', description: 'Angel investors, VCs, and capital partners active in the community.', color: 'ebw-orange', ring: 'outer' },
      { id: 'enterprise-leaders', label: 'Enterprise Leaders', description: 'Fortune 2000 executives driving supplier diversity.', color: 'ebw-orange', ring: 'outer' },
      { id: 'innovators', label: 'Innovators', description: 'Fellow founders, creators, and builders.', color: 'ebw-orange', ring: 'outer', link: '/solutions/entrepreneurs' },
    ],
  },
  {
    id: 'trust',
    label: 'Trust & Safety — Your Protection Layer',
    shortLabel: 'TRUST & SAFETY',
    color: 'foreground',
    icon: '🛡️',
    nodes: [
      { id: 'data-privacy', label: 'Data Privacy', description: 'Your data is yours. Full control over what you share.', color: 'foreground', ring: 'inner', link: '/data-privacy' },
      { id: 'data-security', label: 'Data Security', description: 'Enterprise-grade encryption and continuous monitoring.', color: 'foreground', ring: 'inner', link: '/data-security' },
      { id: 'verified-members', label: 'Verified Members', description: 'Every member is vetted through onboarding.', color: 'foreground', ring: 'middle', link: '/promise' },
      { id: 'safe-spaces', label: 'Safe Spaces', description: 'Moderated community environments with clear codes of conduct.', color: 'foreground', ring: 'middle', link: '/promise' },
      { id: 'ip-protection', label: 'IP Protection', description: 'Tools to protect your intellectual property.', color: 'foreground', ring: 'outer', link: '/promise' },
      { id: 'compliance', label: 'Compliance', description: 'Built-in compliance frameworks.', color: 'foreground', ring: 'outer', link: '/promise' },
    ],
  },
];

export const journeySteps = [
  { letter: 'A', label: 'Assess', name: 'ASK', description: 'Welcome! Ready to unlock your fullest potential?! Start by getting registered, active & listed.' },
  { letter: 'B', label: 'Build', name: 'BELIEVE', description: 'You got this! CORE Foundational Lessons to bring CLARITY, CONFIDENCE & KNOW-HOW to grow.' },
  { letter: 'R', label: 'Ready', name: 'RECEIVE', description: 'Less than 12% of women get over $100K USD in annual revenue. This 12 week Accelerator shows you how.' },
  { letter: 'I', label: 'Invest', name: 'I AM', description: 'Are you ready to say YES to your million-dollar idea?! Get your mindset, story & your plan ready.' },
  { letter: 'D', label: 'Deploy', name: 'DO', description: 'Deep dive into The Deal Maker Mindset as you prep to and/or already are over that $1M annual mark.' },
  { letter: 'G', label: 'Grow', name: 'GIVE', description: 'The Billion Dollar Funders Circle Accelerator and investor pitch sessions happen here.' },
  { letter: 'E', label: 'Expand', name: 'EVERMORE', description: 'Reserved for leaders/investors who are over $10M AND/OR had a successful exit & now giving back.' },
];

export const ecosystemNodes: EcosystemNode[] = [
  centerNode,
  ...wedgeCategories.flatMap((wc) => wc.nodes),
];
