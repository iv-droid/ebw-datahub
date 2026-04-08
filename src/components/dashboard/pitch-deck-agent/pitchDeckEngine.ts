/**
 * Pitch Deck Engine
 * 
 * Generates Airbnb-style pitch deck structure from user inputs
 * Integrates with CFO output when available
 * 
 * AIRBNB RULES ENFORCED:
 * - Max 3 bullets per slide (except Ask: 4-5)
 * - Each bullet < 12 words
 * - No paragraphs
 * - Every slide has 1-2 speaker notes
 */

import {
  PitchDeckInput,
  PitchDeckOutput,
  Slide,
  OnePager,
  InvestorEmail,
  SLIDE_STRUCTURE,
  UseOfFundsItem,
} from './types';
import { mapCFOToPitchDeck, formatCFOForSlide } from './cfoAdapter';

// Airbnb rules
const MAX_BULLETS = 3;
const MAX_BULLETS_ASK = 5;
const MAX_WORDS_PER_BULLET = 12;

/**
 * Enforce Airbnb-style bullet constraints
 * NO ellipses — clean truncation for deck clarity
 */
function enforceAirbnbRules(bullets: string[], isAskSlide = false): string[] {
  const maxBullets = isAskSlide ? MAX_BULLETS_ASK : MAX_BULLETS;
  
  return bullets
    .filter(b => b && b.trim()) // Remove empty
    .slice(0, maxBullets) // Limit count
    .map(bullet => {
      const words = bullet.split(' ');
      if (words.length > MAX_WORDS_PER_BULLET) {
        // Truncate to 12 words WITHOUT ellipses — decks should feel crisp
        return words.slice(0, MAX_WORDS_PER_BULLET).join(' ');
      }
      return bullet;
    });
}

/**
 * Generate complete pitch deck output from inputs
 */
export function generatePitchDeckOutput(input: PitchDeckInput): PitchDeckOutput {
  // Normalize CFO output using adapter
  const normalizedCFO = mapCFOToPitchDeck(input.cfo_output as any);
  const inputWithNormalizedCFO = {
    ...input,
    cfo_output: normalizedCFO,
  };

  const hasCFO = Boolean(normalizedCFO);
  const hasTraction = input.traction_points && input.traction_points.length > 0;
  const isVisionRoadmapMode = !hasTraction || input.template === 'vision';

  // Calculate confidence mix
  const confidenceMix = calculateConfidenceMix(inputWithNormalizedCFO);

  // Generate slides with Airbnb rules
  const slides = generateSlides(inputWithNormalizedCFO, isVisionRoadmapMode);

  // Generate one-pager
  const onePager = generateOnePager(inputWithNormalizedCFO);

  // Generate investor email
  const investorEmail = generateInvestorEmail(inputWithNormalizedCFO);

  // Generate investor questions
  const investorQuestions = generateInvestorQuestions(inputWithNormalizedCFO, hasCFO);

  // Generate recommendations
  const recommendations = generateRecommendations(inputWithNormalizedCFO, hasCFO, hasTraction);

  return {
    meta: {
      artifact_type: 'pitch_deck',
      artifact_title: `${isVisionRoadmapMode ? 'Vision' : 'Investor'} Pitch Deck — ${input.business_name}`,
      version: 'v1',
      created_at: new Date().toISOString(),
      created_by_agent: 'pitch_deck_agent_v1',
      confidence_mix: confidenceMix,
    },
    deck: {
      raise: {
        amount: input.raise_amount ? formatCurrency(input.raise_amount) : 'TBD',
        type: input.raise_type || 'equity',
        use_of_funds: input.use_of_funds || [],
      },
      investor_type: input.investor_type,
      slides,
      has_cfo_integration: hasCFO,
      is_vision_roadmap_mode: isVisionRoadmapMode,
    },
    one_pager: onePager,
    investor_email: investorEmail,
    investor_questions: investorQuestions,
    recommendations,
  };
}

function calculateConfidenceMix(input: PitchDeckInput) {
  let userProvided = 0.4; // Higher base with new questions
  let modeled = 0;
  let estimated = 0.6;

  if (input.cfo_output) {
    modeled = 0.25;
    estimated -= 0.25;
  }
  if (input.traction_points && input.traction_points.length > 0) {
    userProvided += 0.15;
    estimated -= 0.15;
  }
  if (input.problem_statement) {
    userProvided += 0.1;
    estimated -= 0.1;
  }
  if (input.solution_statement) {
    userProvided += 0.1;
    estimated -= 0.1;
  }

  return {
    user_provided: Math.max(0, Math.min(1, userProvided)),
    estimated: Math.max(0, Math.min(1, estimated)),
    modeled: Math.max(0, Math.min(1, modeled)),
  };
}

function generateSlides(input: PitchDeckInput, isVisionRoadmapMode: boolean): Slide[] {
  return SLIDE_STRUCTURE.map((template) => {
    return generateSlideContent(template, input, isVisionRoadmapMode);
  });
}

function generateSlideContent(
  template: typeof SLIDE_STRUCTURE[number],
  input: PitchDeckInput,
  isVisionRoadmapMode: boolean
): Slide {
  const { number, title, goal } = template;

  switch (number) {
    case 1: // Title / Vision
      return {
        slide_number: number,
        title,
        goal,
        bullets: enforceAirbnbRules([
          input.business_name,
          input.product_service,
          `${getStageLabel(input.stage)} • ${getFundingGoalLabel(input.funding_goal_type)}`,
        ]),
        layout_hint: 'Title + tagline centered',
        speaker_notes: [
          'Open with confidence. Name + what you do in one breath.',
        ],
        visuals_needed: ['Logo', 'Clean background'],
        data_dependencies: [],
      };

    case 2: // Problem
      return {
        slide_number: number,
        title,
        goal,
        bullets: enforceAirbnbRules(
          input.problem_statement
            ? [input.problem_statement]
            : ['[Customer] struggles with [painful problem]']
        ),
        layout_hint: 'Title + 1-2 bullets + problem visual',
        speaker_notes: [
          'Make them feel the problem. Keep it human.',
        ],
        visuals_needed: ['Problem illustration or statistic'],
        data_dependencies: [],
      };

    case 3: // Solution
      return {
        slide_number: number,
        title,
        goal,
        bullets: enforceAirbnbRules(
          input.solution_statement
            ? [input.solution_statement]
            : [input.product_service]
        ),
        layout_hint: 'Title + 1 statement + product screenshot',
        speaker_notes: [
          'Direct mirror of slide 2. One clear statement.',
        ],
        visuals_needed: ['Product screenshot or diagram'],
        data_dependencies: [],
      };

    case 4: // Why Now
      return {
        slide_number: number,
        title,
        goal,
        bullets: enforceAirbnbRules(
          input.why_now
            ? [input.why_now]
            : [
                'Market shift or regulation change',
                'Technology enabler emerged',
                'Consumer behavior changed',
              ]
        ),
        layout_hint: 'Title + 3 bullets + timeline',
        speaker_notes: [
          'Show timing. Why wasn\'t this possible before?',
        ],
        visuals_needed: ['Timeline or trend chart'],
        data_dependencies: ['Market trend data'],
      };

    case 5: // Market
      return {
        slide_number: number,
        title: 'Market Opportunity',
        goal,
        bullets: enforceAirbnbRules(
          input.market_size
            ? [input.market_size]
            : ['$[X]B total addressable market', 'Your initial target segment']
        ),
        layout_hint: 'Title + TAM/SAM circles or metric tiles',
        speaker_notes: [
          'Big enough market. Don\'t overcomplicate.',
        ],
        visuals_needed: ['Market size visualization'],
        data_dependencies: ['Market research'],
      };

    case 6: // Product
      return {
        slide_number: number,
        title: 'How It Works',
        goal,
        bullets: enforceAirbnbRules([
          '1. [Customer does X]',
          '2. [Product does Y]',
          '3. [Outcome: Z achieved]',
        ]),
        layout_hint: 'Title + 3 numbered steps + flow diagram',
        speaker_notes: [
          'Ground the idea in 3 steps. Show the flow.',
        ],
        visuals_needed: ['Product screenshots', 'Flow diagram'],
        data_dependencies: [],
      };

    case 7: // Traction
      return generateTractionSlide(input, isVisionRoadmapMode);

    case 8: // Business Model
      return {
        slide_number: number,
        title,
        goal,
        bullets: enforceAirbnbRules(
          input.business_model
            ? [input.business_model]
            : ['[Revenue model]: How you make money', '[Price point]: $X/unit or subscription']
        ),
        layout_hint: 'Title + revenue flow diagram',
        speaker_notes: [
          'One sentence. One diagram. Keep it simple.',
        ],
        visuals_needed: ['Revenue flow diagram'],
        data_dependencies: input.cfo_output ? ['CFO model'] : [],
      };

    case 9: // Competition
      return {
        slide_number: number,
        title: 'Competitive Landscape',
        goal,
        bullets: enforceAirbnbRules(
          input.differentiation
            ? ['Existing alternatives exist', 'They fall short because [X]', input.differentiation]
            : ['Existing alternatives', 'Why they fall short', 'Your differentiation']
        ),
        layout_hint: 'Title + competitive matrix (2x2)',
        speaker_notes: [
          'Show you understand the landscape.',
        ],
        visuals_needed: ['Competitive matrix'],
        data_dependencies: [],
      };

    case 10: // Financials
      return generateFinancialsSlide(input);

    case 11: // The Ask
      return generateAskSlide(input);

    case 12: // Team & Close
      return {
        slide_number: number,
        title: 'Team & Next Steps',
        goal,
        bullets: enforceAirbnbRules([
          ...(input.team_highlights?.slice(0, 2) || ['Founder with [relevant experience]']),
          'Next step: Schedule follow-up call',
        ]),
        layout_hint: 'Title + team photos + CTA',
        speaker_notes: [
          'Why you? End with clear ask and contact.',
        ],
        visuals_needed: ['Team photos', 'Contact info'],
        data_dependencies: [],
      };

    default:
      return {
        slide_number: number,
        title,
        goal,
        bullets: [],
        layout_hint: 'Title + 3 bullets',
        speaker_notes: [],
        visuals_needed: [],
        data_dependencies: [],
      };
  }
}

function generateTractionSlide(input: PitchDeckInput, isVisionRoadmapMode: boolean): Slide {
  if (isVisionRoadmapMode) {
    // Use proof_roadmap if provided, otherwise placeholder milestones
    const proofBullets = input.proof_roadmap
      ? [input.proof_roadmap] // Single narrative will be enforced
      : [
          'Month 3: [First proof milestone]',
          'Month 6: [Second proof milestone]',
          'Month 12: [Key outcome achieved]',
        ];
    
    return {
      slide_number: 7,
      title: 'Validation & Proof Roadmap',
      goal: 'Show early validation and milestone-based proof plan.',
      bullets: enforceAirbnbRules(proofBullets),
      layout_hint: 'Title + milestone timeline (3 points)',
      speaker_notes: [
        'Be honest about where you are. Show credible path.',
      ],
      visuals_needed: ['Milestone timeline'],
      data_dependencies: [],
    };
  }

  // Build traction bullets with growth rate if available
  const tractionBullets = input.traction_points
    ? input.traction_points.slice(0, 3).map((t) => 
        `${t.metric}: ${t.value}${t.context ? ` (${t.context})` : ''}`
      )
    : ['[# users]', '[Revenue/MRR]', '[Growth rate %]'];

  return {
    slide_number: 7,
    title: 'Traction',
    goal: 'Proof that this works.',
    bullets: enforceAirbnbRules(tractionBullets),
    layout_hint: 'Title + metric tiles (3) + growth chart',
    speaker_notes: [
      'Focus on growth rate, not just absolute numbers.',
    ],
    visuals_needed: ['Traction chart or metrics dashboard'],
    data_dependencies: [],
  };
}

function generateFinancialsSlide(input: PitchDeckInput): Slide {
  const cfoData = formatCFOForSlide(input.cfo_output);

  const bullets = input.cfo_output
    ? [
        cfoData.revenueDisplay,
        cfoData.runwayDisplay,
        cfoData.breakEvenDisplay,
      ]
    : [
        'Financial projections pending',
        '→ Run "Plan My Money" to finalize',
      ];

  return {
    slide_number: 10,
    title: 'Financial Story',
    goal: 'Key financial metrics and projections.',
    bullets: enforceAirbnbRules(bullets),
    layout_hint: 'Title + 3 metric tiles + projection chart',
    speaker_notes: [
      input.cfo_output 
        ? 'Numbers from your CFO model. Be ready for assumptions.'
        : 'Complete CFO Pro Forma for detailed projections.',
    ],
    visuals_needed: ['Revenue projection chart'],
    data_dependencies: input.cfo_output ? ['CFO Pro Forma'] : ['Complete CFO model first'],
  };
}

function generateAskSlide(input: PitchDeckInput): Slide {
  const useOfFunds = input.use_of_funds || [];
  
  // Parse ask narrative into clean components
  const { useOfFundsSummary, outcome12mo } = parseAskNarrative(input.use_of_funds_narrative || input.outcome_12mo || '');
  
  // Build ask bullets
  const askBullets: string[] = [];
  
  // Raise amount
  if (input.raise_amount) {
    askBullets.push(`Raising ${formatCurrency(input.raise_amount)} (${input.raise_type || 'equity'})`);
  } else {
    askBullets.push('Raise amount: [TBD]');
  }
  
  // Use of funds (summarized)
  if (useOfFunds.length > 0) {
    const fundsSummary = useOfFunds.slice(0, 3).map(u => u.category).join(' + ');
    askBullets.push(`Funds: ${fundsSummary}`);
  } else if (useOfFundsSummary) {
    askBullets.push(`Funds: ${useOfFundsSummary}`);
  }
  
  // 12-month outcome (the ONE thing) — clean, no truncation with ellipses
  if (outcome12mo) {
    askBullets.push(`12mo outcome: ${outcome12mo}`);
  } else if (input.outcome_12mo) {
    // Fallback to first 12 words of raw outcome, no ellipses
    const words = input.outcome_12mo.split(' ');
    const cleanOutcome = words.slice(0, 10).join(' ');
    askBullets.push(`12mo outcome: ${cleanOutcome}`);
  } else {
    askBullets.push('12mo outcome: [Key milestone unlocked]');
  }

  return {
    slide_number: 11,
    title: 'The Ask',
    goal: 'How much, what it unlocks, milestones.',
    bullets: enforceAirbnbRules(askBullets, true), // Allow up to 5 for Ask
    layout_hint: 'Title + 3 bullets + milestone timeline',
    speaker_notes: [
      'Be specific about what the money unlocks.',
    ],
    visuals_needed: ['Use of funds pie chart', 'Milestone timeline'],
    data_dependencies: input.cfo_output ? ['CFO funding logic'] : [],
  };
}

/**
 * Parse ask narrative into structured components
 * Extracts use of funds categories and 12-month outcome
 */
function parseAskNarrative(narrative: string): { useOfFundsSummary: string; outcome12mo: string } {
  if (!narrative) {
    return { useOfFundsSummary: '', outcome12mo: '' };
  }

  // Keywords indicating use of funds
  const fundsKeywords = ['hire', 'hiring', 'build', 'develop', 'launch', 'marketing', 'sales', 'manufacturing', 'production', 'expand', 'team', 'engineer', 'product'];
  
  // Keywords indicating outcomes
  const outcomeKeywords = ['arr', 'mrr', 'revenue', 'users', 'customers', 'contracts', 'locations', 'production', 'profitab', 'break-even', 'milestone'];

  const lowerNarrative = narrative.toLowerCase();
  const sentences = narrative.split(/[.!?]+/).filter(s => s.trim());

  // Extract use of funds summary
  let useOfFundsSummary = '';
  const fundMatches: string[] = [];
  fundsKeywords.forEach(keyword => {
    if (lowerNarrative.includes(keyword)) {
      // Map to clean category names — 'team' only counts when near hiring context
      const isHiringContext = ['hire', 'hiring', 'engineer'].some(k => lowerNarrative.includes(k));
      if (['hire', 'hiring', 'engineer'].includes(keyword) || (keyword === 'team' && isHiringContext)) {
        if (!fundMatches.includes('Hiring')) fundMatches.push('Hiring');
      } else if (['build', 'develop', 'product'].some(k => keyword.includes(k) || k.includes(keyword))) {
        if (!fundMatches.includes('Product')) fundMatches.push('Product');
      } else if (['marketing', 'sales'].some(k => keyword.includes(k) || k.includes(keyword))) {
        if (!fundMatches.includes('GTM')) fundMatches.push('GTM');
      } else if (['launch', 'expand'].some(k => keyword.includes(k) || k.includes(keyword))) {
        if (!fundMatches.includes('Expansion')) fundMatches.push('Expansion');
      } else if (['manufacturing', 'production'].some(k => keyword.includes(k) || k.includes(keyword))) {
        if (!fundMatches.includes('Operations')) fundMatches.push('Operations');
      }
    }
  });
  useOfFundsSummary = fundMatches.slice(0, 3).join(' + ');

  // Extract 12-month outcome
  let outcome12mo = '';
  for (const sentence of sentences) {
    const lowerSentence = sentence.toLowerCase();
    if (outcomeKeywords.some(k => lowerSentence.includes(k))) {
      // Clean up and limit to 10 words
      const words = sentence.trim().split(' ');
      outcome12mo = words.slice(0, 10).join(' ');
      break;
    }
  }

  // If no specific outcome found, try to extract from "outcome:" pattern
  if (!outcome12mo) {
    const outcomeMatch = narrative.match(/outcome[:\s]+(.+?)(?:\.|$)/i);
    if (outcomeMatch) {
      const words = outcomeMatch[1].trim().split(' ');
      outcome12mo = words.slice(0, 10).join(' ');
    }
  }

  return { useOfFundsSummary, outcome12mo };
}

function generateOnePager(input: PitchDeckInput): OnePager {
  return {
    headline: input.business_name,
    one_liner: input.product_service,
    problem: input.problem_statement || '[Problem statement]',
    solution: input.solution_statement || input.product_service,
    traction_proof: input.traction_points
      ? input.traction_points.map((t) => `${t.metric}: ${t.value}`)
      : ['Early stage — validation in progress'],
    market_snapshot: input.market_size || '[Market size]',
    business_model: input.business_model || '[Revenue model]',
    raise_amount: input.raise_amount ? formatCurrency(input.raise_amount) : 'TBD',
    use_of_funds: input.use_of_funds
      ? input.use_of_funds.map((u) => u.description || u.category)
      : [],
    contact: {
      name: '',
      email: '',
      website: '',
      linkedin: '',
    },
  };
}

function generateInvestorEmail(input: PitchDeckInput): InvestorEmail {
  const raiseAmount = input.raise_amount ? formatCurrency(input.raise_amount) : '[amount]';
  const stage = getStageLabel(input.stage);

  return {
    subject_lines: [
      `${input.business_name} — ${stage} ${input.funding_goal_type === 'raise' ? 'Opportunity' : 'Partnership'}`,
      `Quick intro: ${input.business_name} (${input.product_service.slice(0, 30)}...)`,
      `${stage} company solving [problem] — ${raiseAmount} round`,
    ],
    short_email: `Hi [Name],

I'm reaching out because ${input.business_name} is [relevant connection to investor thesis].

We're raising ${raiseAmount} to [primary use of funds].

Would you have 15 minutes this week to discuss?

Best,
[Your Name]`,
    medium_email: `Hi [Name],

I'm the founder of ${input.business_name}. ${input.product_service}

The Problem: ${input.problem_statement || '[Problem statement]'}

Our Solution: ${input.solution_statement || input.product_service}

Traction: ${input.traction_points?.map((t) => t.value).join(', ') || '[Early validation]'}

We're raising ${raiseAmount} to ${input.use_of_funds?.map((u) => u.category.toLowerCase()).join(', ') || '[key initiatives]'}.

I'd love to share our deck and discuss how this fits your thesis.

Would you have 20 minutes this week?

Best,
[Your Name]`,
    cta_placeholder: '[Insert Calendly/scheduling link]',
  };
}

function generateInvestorQuestions(input: PitchDeckInput, hasCFO: boolean): string[] {
  const questions = [
    'What are your unit economics?',
    'What is your customer acquisition cost?',
    'How did you arrive at this valuation?',
    'What happens if you don\'t raise this round?',
    'Who are your competitors and why will you win?',
    'What is your unfair advantage?',
    'How do you plan to use these funds specifically?',
  ];

  if (!hasCFO) {
    questions.push('Can you walk me through your financial projections?');
  }

  if (!input.traction_points || input.traction_points.length === 0) {
    questions.push('What validation do you have that customers want this?');
  }

  return questions;
}

function generateRecommendations(
  input: PitchDeckInput,
  hasCFO: boolean,
  hasTraction: boolean
): string[] {
  const recs: string[] = [];

  if (!hasCFO) {
    recs.push('Complete "Plan My Money" to strengthen your financial slide');
  }

  if (!hasTraction) {
    recs.push('Add traction points to move from Vision Deck to Proof Deck');
  }

  if (!input.use_of_funds || input.use_of_funds.length === 0) {
    recs.push('Define specific use of funds to build investor confidence');
  }

  if (!input.team_highlights || input.team_highlights.length === 0) {
    recs.push('Add team highlights to strengthen the Team slide');
  }

  return recs;
}

// =========================================
// Utility Functions
// =========================================

function formatCurrency(amount: number): string {
  if (amount >= 1_000_000) {
    return `$${(amount / 1_000_000).toFixed(1)}M`;
  }
  if (amount >= 1_000) {
    return `$${(amount / 1_000).toFixed(0)}K`;
  }
  return `$${amount.toLocaleString()}`;
}

function getStageLabel(stage: string): string {
  const labels: Record<string, string> = {
    idea: 'Idea Stage',
    pre_revenue: 'Pre-Revenue',
    revenue: 'Revenue Stage',
    growth: 'Growth Stage',
    expansion: 'Expansion Stage',
  };
  return labels[stage] || stage;
}

function getFundingGoalLabel(goal: string): string {
  const labels: Record<string, string> = {
    raise: 'Raising Capital',
    contract: 'Seeking Contracts',
    partnership: 'Seeking Partners',
  };
  return labels[goal] || goal;
}

export { formatCurrency, getStageLabel, getFundingGoalLabel };
