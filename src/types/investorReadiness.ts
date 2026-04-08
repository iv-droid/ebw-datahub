/**
 * Investor Readiness Checklist Types
 * 
 * Defines the structure for tracking investment readiness across 9 sections (A-I).
 * Used by Warren (Investment Readiness Guide) and IV (Orchestrator).
 */

// Section A: Executive & Investor Overview
export interface SectionA {
  pitch_deck: boolean;
  executive_summary: boolean;
  investment_ask: boolean;
  ownership_summary: boolean;
  prior_raises: boolean;
}

// Section B: Corporate & Capitalization
export interface SectionB {
  articles_of_incorporation: boolean;
  operating_agreement: boolean;
  jurisdictions: boolean;
  cap_table: boolean;
  vesting_schedules: boolean;
  stock_safes_notes: boolean;
  investor_rights: boolean;
  board_structure: boolean;
}

// Section C: Team & Employment
export interface SectionC {
  org_chart: boolean;
  team_bios: boolean;
  employment_agreements: boolean;
  advisory_agreements: boolean;
  ndas: boolean;
  compensation_summary: boolean;
  debt_obligations: boolean;
  ip_assignments: boolean;
}

// Section D: Product, Technology & IP
export interface SectionD {
  product_overview: boolean;
  tech_architecture: boolean;
  ip_strategy: boolean;
  patents: boolean;
  trademarks: boolean;
  domains: boolean;
  licenses: boolean;
  open_source: boolean;
}

// Section E: Market, Sales & GTM
export interface SectionE {
  market_opportunity: boolean;
  customer_segments: boolean;
  sales_strategy: boolean;
  key_customers: boolean;
  revenue_model: boolean;
  marketing_strategy: boolean;
  competitive_landscape: boolean;
}

// Section F: Financials & Projections
export interface SectionF {
  historical_financials: boolean;
  projections_36_48: boolean;
  unit_economics: boolean;
  pro_forma: boolean;
  assumptions_scenarios: boolean;
  tax_returns: boolean;
  audited_financials: boolean;
  debt_schedules: boolean;
  grants_credits: boolean;
}

// Section G: Legal & Risk
export interface SectionG {
  litigation_summary: boolean;
  regulatory: boolean;
  compliance: boolean;
  material_contracts: boolean;
  leases: boolean;
  supplier_contracts: boolean;
}

// Section H: Data, Security & Privacy
export interface SectionH {
  data_security: boolean;
  privacy_policy: boolean;
  security_controls: boolean;
  incident_response: boolean;
}

// Section I: Investment Readiness Status
export interface SectionI {
  documents_uploaded: boolean;
  gaps_identified: boolean;
  priorities_flagged: boolean;
  timeline_confirmed: boolean;
}

export type ReadinessLevel = 'not_started' | 'early' | 'in_progress' | 'nearly_ready' | 'investor_ready';

export interface InvestorReadinessChecklist {
  id: string;
  user_id: string;
  section_a: SectionA;
  section_b: SectionB;
  section_c: SectionC;
  section_d: SectionD;
  section_e: SectionE;
  section_f: SectionF;
  section_g: SectionG;
  section_h: SectionH;
  section_i: SectionI;
  overall_progress: number;
  readiness_level: ReadinessLevel;
  last_section_viewed: string | null;
  last_item_completed: string | null;
  notes: Record<string, string>;
  created_at: string;
  updated_at: string;
}

// Section metadata for UI rendering
export interface SectionMeta {
  id: string;
  title: string;
  outcome: string;
  items: { key: string; label: string }[];
}

export const SECTION_METADATA: Record<string, SectionMeta> = {
  section_a: {
    id: 'section_a',
    title: 'Executive & Investor Overview',
    outcome: 'Investor can understand what this is, why it matters, and why now in under 10 minutes.',
    items: [
      { key: 'pitch_deck', label: 'Investor Pitch Deck (current, clean version)' },
      { key: 'executive_summary', label: 'One-page Executive Summary' },
      { key: 'investment_ask', label: 'Investment Ask (amount, use of funds, timeline)' },
      { key: 'ownership_summary', label: 'Ownership & Capitalization Summary' },
      { key: 'prior_raises', label: 'Prior Raises (amounts, dates, investors)' },
    ],
  },
  section_b: {
    id: 'section_b',
    title: 'Corporate & Capitalization',
    outcome: 'Clean ownership, no surprises, no structural red flags.',
    items: [
      { key: 'articles_of_incorporation', label: 'Articles of Incorporation / Formation' },
      { key: 'operating_agreement', label: 'Operating Agreement / Bylaws' },
      { key: 'jurisdictions', label: 'Jurisdictions of Operation' },
      { key: 'cap_table', label: 'Capitalization Table (fully diluted)' },
      { key: 'vesting_schedules', label: 'Vesting Schedules (founders, key employees)' },
      { key: 'stock_safes_notes', label: 'Stock Purchase / SAFEs / Convertible Notes' },
      { key: 'investor_rights', label: 'Investor Rights, ROFRs, Side Letters' },
      { key: 'board_structure', label: 'Board Structure & Governance Overview' },
    ],
  },
  section_c: {
    id: 'section_c',
    title: 'Team & Employment',
    outcome: 'Right people, aligned incentives, protected IP.',
    items: [
      { key: 'org_chart', label: 'Organizational Chart' },
      { key: 'team_bios', label: 'Founder & Key Team Bios' },
      { key: 'employment_agreements', label: 'Employment Agreements' },
      { key: 'advisory_agreements', label: 'Advisory Agreements' },
      { key: 'ndas', label: 'NDAs & Confidentiality Agreements' },
      { key: 'compensation_summary', label: 'Compensation Summary (salary, equity, incentives)' },
      { key: 'debt_obligations', label: 'Debt or Compensation Obligations' },
      { key: 'ip_assignments', label: 'IP Assignment Agreements' },
    ],
  },
  section_d: {
    id: 'section_d',
    title: 'Product, Technology & IP',
    outcome: 'Defensible value and clarity on what is actually owned.',
    items: [
      { key: 'product_overview', label: 'Product Overview & Roadmap' },
      { key: 'tech_architecture', label: 'Core Technology Architecture Summary' },
      { key: 'ip_strategy', label: 'IP Strategy Overview' },
      { key: 'patents', label: 'Patents (filed / granted)' },
      { key: 'trademarks', label: 'Trademarks & Copyrights' },
      { key: 'domains', label: 'Domain Names' },
      { key: 'licenses', label: 'Licensing Agreements (if any)' },
      { key: 'open_source', label: 'Open Source Usage Disclosure' },
    ],
  },
  section_e: {
    id: 'section_e',
    title: 'Market, Sales & Go-to-Market',
    outcome: 'Clear path to revenue and scale, not just vision.',
    items: [
      { key: 'market_opportunity', label: 'Market Opportunity Overview (TAM/SAM/SOM)' },
      { key: 'customer_segments', label: 'Customer Segments & Use Cases' },
      { key: 'sales_strategy', label: 'Sales Strategy & Pipeline Summary' },
      { key: 'key_customers', label: 'Key Customers / Contracts' },
      { key: 'revenue_model', label: 'Revenue Model & Pricing' },
      { key: 'marketing_strategy', label: 'Marketing Strategy aligned to projections' },
      { key: 'competitive_landscape', label: 'Competitive Landscape' },
    ],
  },
  section_f: {
    id: 'section_f',
    title: 'Financials & Projections',
    outcome: 'Numbers tell a credible, defensible story.',
    items: [
      { key: 'historical_financials', label: 'Historical Financials (P&L, Balance Sheet, Cash Flow)' },
      { key: 'projections_36_48', label: '36–48 Month Financial Projections' },
      { key: 'unit_economics', label: 'Unit Economics' },
      { key: 'pro_forma', label: 'Pro Forma Statements' },
      { key: 'assumptions_scenarios', label: 'Assumptions & Sensitivity Scenarios' },
      { key: 'tax_returns', label: 'Tax Returns (Federal / State, if applicable)' },
      { key: 'audited_financials', label: 'Audited or Reviewed Financials (if available)' },
      { key: 'debt_schedules', label: 'Debt & Repayment Schedules' },
      { key: 'grants_credits', label: 'Grants, Incentives, or Tax Credit Agreements' },
    ],
  },
  section_g: {
    id: 'section_g',
    title: 'Legal & Risk',
    outcome: 'Known risks are documented, not hidden.',
    items: [
      { key: 'litigation_summary', label: 'Summary of Material Litigation (if any)' },
      { key: 'regulatory', label: 'Regulatory Considerations' },
      { key: 'compliance', label: 'Compliance Requirements' },
      { key: 'material_contracts', label: 'Material Contracts' },
      { key: 'leases', label: 'Lease Agreements' },
      { key: 'supplier_contracts', label: 'Supplier & Procurement Contracts' },
    ],
  },
  section_h: {
    id: 'section_h',
    title: 'Data, Security & Privacy',
    outcome: 'Trustworthiness for enterprise and institutional capital.',
    items: [
      { key: 'data_security', label: 'Data Security Strategy' },
      { key: 'privacy_policy', label: 'Privacy Policy & Compliance (GDPR, etc.)' },
      { key: 'security_controls', label: 'Security Controls Overview' },
      { key: 'incident_response', label: 'Incident Response Plan' },
    ],
  },
  section_i: {
    id: 'section_i',
    title: 'Investment Readiness Status',
    outcome: 'Founder knows exactly where they stand.',
    items: [
      { key: 'documents_uploaded', label: 'All core documents uploaded' },
      { key: 'gaps_identified', label: 'Gaps identified' },
      { key: 'priorities_flagged', label: 'Priority items flagged' },
      { key: 'timeline_confirmed', label: 'Timeline to "Investor Ready" confirmed' },
    ],
  },
};

// Default checklist state
export const DEFAULT_INVESTOR_CHECKLIST: Omit<InvestorReadinessChecklist, 'id' | 'user_id' | 'created_at' | 'updated_at'> = {
  section_a: { pitch_deck: false, executive_summary: false, investment_ask: false, ownership_summary: false, prior_raises: false },
  section_b: { articles_of_incorporation: false, operating_agreement: false, jurisdictions: false, cap_table: false, vesting_schedules: false, stock_safes_notes: false, investor_rights: false, board_structure: false },
  section_c: { org_chart: false, team_bios: false, employment_agreements: false, advisory_agreements: false, ndas: false, compensation_summary: false, debt_obligations: false, ip_assignments: false },
  section_d: { product_overview: false, tech_architecture: false, ip_strategy: false, patents: false, trademarks: false, domains: false, licenses: false, open_source: false },
  section_e: { market_opportunity: false, customer_segments: false, sales_strategy: false, key_customers: false, revenue_model: false, marketing_strategy: false, competitive_landscape: false },
  section_f: { historical_financials: false, projections_36_48: false, unit_economics: false, pro_forma: false, assumptions_scenarios: false, tax_returns: false, audited_financials: false, debt_schedules: false, grants_credits: false },
  section_g: { litigation_summary: false, regulatory: false, compliance: false, material_contracts: false, leases: false, supplier_contracts: false },
  section_h: { data_security: false, privacy_policy: false, security_controls: false, incident_response: false },
  section_i: { documents_uploaded: false, gaps_identified: false, priorities_flagged: false, timeline_confirmed: false },
  overall_progress: 0,
  readiness_level: 'not_started',
  last_section_viewed: null,
  last_item_completed: null,
  notes: {},
};

// Helper to calculate progress
export function calculateProgress(checklist: InvestorReadinessChecklist): { total: number; completed: number; percentage: number } {
  let total = 0;
  let completed = 0;

  Object.values(SECTION_METADATA).forEach((section) => {
    const sectionData = checklist[section.id as keyof InvestorReadinessChecklist] as unknown as Record<string, boolean>;
    section.items.forEach((item) => {
      total++;
      if (sectionData?.[item.key]) completed++;
    });
  });

  return { total, completed, percentage: total > 0 ? Math.round((completed / total) * 100) : 0 };
}

// Helper to determine readiness level
export function determineReadinessLevel(percentage: number): ReadinessLevel {
  if (percentage === 0) return 'not_started';
  if (percentage < 25) return 'early';
  if (percentage < 60) return 'in_progress';
  if (percentage < 90) return 'nearly_ready';
  return 'investor_ready';
}

// Helper to get gaps (incomplete items)
export function getGaps(checklist: InvestorReadinessChecklist): { section: string; sectionTitle: string; item: string; label: string }[] {
  const gaps: { section: string; sectionTitle: string; item: string; label: string }[] = [];

  Object.entries(SECTION_METADATA).forEach(([sectionId, section]) => {
    const sectionData = checklist[sectionId as keyof InvestorReadinessChecklist] as unknown as Record<string, boolean>;
    section.items.forEach((item) => {
      if (!sectionData?.[item.key]) {
        gaps.push({
          section: sectionId,
          sectionTitle: section.title,
          item: item.key,
          label: item.label,
        });
      }
    });
  });

  return gaps;
}

/**
 * Get human-readable label for a last_item_completed value (e.g., "section_f.pro_forma")
 */
export function getItemLabel(lastItemCompleted: string | null): string | null {
  if (!lastItemCompleted) return null;
  
  const [sectionId, itemKey] = lastItemCompleted.split('.');
  if (!sectionId || !itemKey) return null;
  
  const section = SECTION_METADATA[sectionId];
  if (!section) return null;
  
  const item = section.items.find(i => i.key === itemKey);
  if (!item) return null;
  
  return `${item.label} (${section.title})`;
}

/**
 * Critical blockers are items that MUST be completed before raising
 * Returns array of missing critical items
 */
export const CRITICAL_ITEMS = [
  { section: 'section_a', key: 'pitch_deck', label: 'Investor Pitch Deck' },
  { section: 'section_a', key: 'executive_summary', label: 'Executive Summary' },
  { section: 'section_a', key: 'investment_ask', label: 'Investment Ask' },
  { section: 'section_b', key: 'cap_table', label: 'Capitalization Table' },
  { section: 'section_f', key: 'pro_forma', label: 'Pro Forma Statements' },
  { section: 'section_f', key: 'historical_financials', label: 'Historical Financials' },
  { section: 'section_g', key: 'material_contracts', label: 'Material Contracts' },
  { section: 'section_d', key: 'patents', label: 'Patents' },
  { section: 'section_d', key: 'trademarks', label: 'Trademarks & Copyrights' },
  { section: 'section_h', key: 'data_security', label: 'Data Security Strategy' },
  { section: 'section_h', key: 'privacy_policy', label: 'Privacy Policy & Compliance' },
] as const;

export function getCriticalBlockers(checklist: InvestorReadinessChecklist): { section: string; key: string; label: string }[] {
  const blockers: { section: string; key: string; label: string }[] = [];
  
  CRITICAL_ITEMS.forEach(item => {
    const sectionData = checklist[item.section as keyof InvestorReadinessChecklist] as unknown as Record<string, boolean>;
    if (!sectionData?.[item.key]) {
      blockers.push(item);
    }
  });
  
  return blockers;
}

/**
 * Priority order for next actions (investor-grade importance)
 */
const PRIORITY_ORDER = [
  'pitch_deck',
  'executive_summary', 
  'investment_ask',
  'cap_table',
  'pro_forma',
  'historical_financials',
  'material_contracts',
  'patents',
  'trademarks',
  'data_security',
  'privacy_policy',
  'projections_36_48',
  'unit_economics',
  'market_opportunity',
  'revenue_model',
];

export interface PrioritizedAction {
  priority: number;
  section: string;
  sectionTitle: string;
  item: string;
  label: string;
  whyItMatters: string;
}

const WHY_IT_MATTERS: Record<string, string> = {
  pitch_deck: "First thing investors ask for — your story at a glance.",
  executive_summary: "One-pager that gets you in the door.",
  investment_ask: "Investors need to know how much and why.",
  cap_table: "Clean ownership = no red flags.",
  pro_forma: "Your financial roadmap for the next 3-5 years.",
  historical_financials: "Proof of where you've been.",
  material_contracts: "Investors check for hidden liabilities.",
  patents: "Defensible IP = investable moat.",
  trademarks: "Brand protection signals professionalism.",
  data_security: "Enterprise deals require this.",
  privacy_policy: "GDPR/compliance is table stakes now.",
  projections_36_48: "Long-term vision with numbers.",
  unit_economics: "Shows you understand your business model.",
  market_opportunity: "TAM/SAM/SOM — sizing the prize.",
  revenue_model: "How you make money matters.",
};

export function getPrioritizedNextActions(
  gaps: { section: string; sectionTitle: string; item: string; label: string }[],
  limit: number = 3
): PrioritizedAction[] {
  // Score gaps by priority order
  const scored = gaps.map(gap => {
    const priorityIndex = PRIORITY_ORDER.indexOf(gap.item);
    return {
      ...gap,
      priority: priorityIndex >= 0 ? priorityIndex + 1 : 100, // Low priority if not in list
      whyItMatters: WHY_IT_MATTERS[gap.item] || "Required for complete investor diligence.",
    };
  });

  // Sort by priority (lower = higher priority)
  scored.sort((a, b) => a.priority - b.priority);

  return scored.slice(0, limit);
}

/**
 * Readiness level labels
 */
export const READINESS_LEVEL_LABELS: Record<ReadinessLevel, string> = {
  not_started: "Not yet started",
  early: "Early stage",
  in_progress: "In progress",
  nearly_ready: "Nearly investor ready",
  investor_ready: "Investor ready",
};

/**
 * Ground Me Response Structure
 */
export interface GroundMeResponse {
  whereYouAre: {
    percentage: number;
    readinessLabel: string;
    completed: number;
    total: number;
    lastSectionWorked: string | null;
    lastItemCompleted: string | null;
  };
  howFarFromReady: {
    hasCriticalBlockers: boolean;
    criticalBlockers: { section: string; key: string; label: string }[];
    gapCount: number;
  };
  nextActions: PrioritizedAction[];
  whoHelps: {
    warren: string;
    amber: string;
    iv: string;
    julia: string;
  };
  confirmation: string;
  nextPrompt: string;
}

export function generateGroundMeResponse(
  checklist: InvestorReadinessChecklist,
  progress: { total: number; completed: number; percentage: number },
  readinessLevel: ReadinessLevel,
  gaps: { section: string; sectionTitle: string; item: string; label: string }[]
): GroundMeResponse {
  const criticalBlockers = getCriticalBlockers(checklist);
  const nextActions = getPrioritizedNextActions(gaps, 3);
  
  const lastSectionWorked = checklist.last_section_viewed 
    ? SECTION_METADATA[checklist.last_section_viewed]?.title || null
    : null;
    
  const lastItemCompletedLabel = getItemLabel(checklist.last_item_completed);

  return {
    whereYouAre: {
      percentage: progress.percentage,
      readinessLabel: READINESS_LEVEL_LABELS[readinessLevel],
      completed: progress.completed,
      total: progress.total,
      lastSectionWorked,
      lastItemCompleted: lastItemCompletedLabel,
    },
    howFarFromReady: {
      hasCriticalBlockers: criticalBlockers.length > 0,
      criticalBlockers,
      gapCount: gaps.length,
    },
    nextActions,
    whoHelps: {
      warren: "Checklist walkthrough & investor diligence",
      amber: "Financials, pro formas & projections",
      iv: "Narrative & deck alignment + keeping you on track",
      julia: "Pricing & packages (if asked)",
    },
    confirmation: "You're on track. Nothing is broken. We're building this intentionally.",
    nextPrompt: "Do you want to tackle Priority 1 now, or review gaps with Warren?",
  };
}

/**
 * Format Ground Me response as readable text for IV
 */
export function formatGroundMeAsText(response: GroundMeResponse): string {
  let text = `**📍 Where You Are Right Now**\n`;
  text += `Investment Readiness: ${response.whereYouAre.percentage}% (${response.whereYouAre.readinessLabel})\n`;
  text += `Completed: ${response.whereYouAre.completed}/${response.whereYouAre.total}\n`;
  
  if (response.whereYouAre.lastSectionWorked) {
    text += `Last worked on: ${response.whereYouAre.lastSectionWorked}\n`;
  }
  if (response.whereYouAre.lastItemCompleted) {
    text += `Last item completed: ${response.whereYouAre.lastItemCompleted}\n`;
  }
  
  text += `\n**🎯 How Far from Investor-Ready**\n`;
  text += `Critical blockers: ${response.howFarFromReady.hasCriticalBlockers ? 'Yes' : 'No'}\n`;
  text += `Gap count: ${response.howFarFromReady.gapCount}\n`;
  
  if (response.howFarFromReady.hasCriticalBlockers && response.howFarFromReady.criticalBlockers.length > 0) {
    text += `Missing critical items: ${response.howFarFromReady.criticalBlockers.slice(0, 3).map(b => b.label).join(', ')}\n`;
  }
  
  text += `\n**⚡ What Needs to Happen Next**\n`;
  response.nextActions.forEach((action, i) => {
    text += `${i + 1}. [ ] ${action.label} — ${action.whyItMatters}\n`;
  });
  
  text += `\n**🤝 Who Helps**\n`;
  text += `• Checklist walkthrough → Warren\n`;
  text += `• Financials/pro formas/projections → Amber\n`;
  text += `• Narrative & deck alignment → IV\n`;
  text += `• Pricing/packages (if asked) → Julia\n`;
  
  text += `\n**✅ ${response.confirmation}**\n\n`;
  text += `${response.nextPrompt}`;
  
  return text;
}
