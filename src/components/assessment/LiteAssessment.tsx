import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, ArrowRight, Check, Square, CheckSquare, Edit2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
import { BeltColor } from '@/types/assessment';
import { BusinessNeedsScreen, BusinessNeed } from './BusinessNeedsScreen';

interface Option {
  id: string;
  label: string;
  value?: number;
  requiresText?: boolean;
  placeholder?: string;
}

interface Question {
  id: string;
  question: string;
  mentorPrompt: string;
  options: Option[];
  multiSelect?: boolean;
  conditional?: {
    questionId: string;
    values: string[];
  };
}

/**
 * Maps simplified 5-option UI revenue selection to 7-level badge system.
 * UI Option → Internal Level:
 * 1 (Pre-revenue) → 1 (White)
 * 2 (Under $50K) → 2 (Yellow)
 * 3 ($50K-$250K) → 3 (Orange)
 * 4 ($250K-$1M) → 4 (Green)
 * 5 ($1M+) → 5 (Blue) - highest self-selectable; Purple/Black via elevation only
 */
export const mapRevenueToLevel = (uiValue: number): number => {
  // Direct 1:1 mapping for simplified UI
  // Values 1-5 map to levels 1-5 (White through Blue)
  // Purple (6) and Black (7) are achieved through elevation rules only
  return Math.min(Math.max(uiValue, 1), 5);
};

const LITE_QUESTIONS: Question[] = [
  {
    id: 'journey',
    question: "Where are you on your entrepreneurial/innovation journey?",
    mentorPrompt: "Tell me about where you are right now.",
    options: [
      { id: 'unclear', label: "I want to move ahead but not clear on my idea" },
      { id: 'starting', label: "Just getting started" },
      { id: 'growing', label: "Growing & building" },
      { id: 'scaling', label: "Preparing to Scale: Interested in bigger contracts and potentially raising money" },
      { id: 'exit', label: "I am exploring or am interested in an exit" },
      { id: 'pivoting', label: "Pivoting or reinventing" },
      { id: 'other', label: "Other", requiresText: true, placeholder: "Please describe where you are" },
    ]
  },
  {
    id: 'industry',
    question: "What industry or field are you in?",
    mentorPrompt: "This helps us connect you with the right people and resources.",
    options: [
      { id: 'technology', label: "Technology / Software" },
      { id: 'healthcare', label: "Healthcare / Wellness" },
      { id: 'finance', label: "Finance / Fintech" },
      { id: 'education', label: "Education / Training" },
      { id: 'retail', label: "Retail / E-commerce" },
      { id: 'food', label: "Food & Beverage / Hospitality" },
      { id: 'real_estate', label: "Real Estate / Construction" },
      { id: 'media', label: "Media / Entertainment / Creative" },
      { id: 'manufacturing', label: "Manufacturing / Logistics" },
      { id: 'professional_services', label: "Professional Services / Consulting" },
      { id: 'nonprofit', label: "Nonprofit / Social Impact" },
      { id: 'other', label: "Other", requiresText: true, placeholder: "Please describe your industry" },
    ]
  },
  {
    id: 'whyHere',
    question: "Why are you here?",
    mentorPrompt: "Select all that apply.",
    multiSelect: true,
    options: [
      { id: 'curious', label: "I am curious" },
      { id: 'support_movement', label: "I want to support and be part of the movement" },
      { id: 'learn', label: "I want to learn" },
      { id: 'connect', label: "I want to connect with others moving the needle" },
      { id: 'grow_together', label: "I want to grow together with a trusted community" },
      { id: 'capital_access', label: "I am interested in positioning for capital access" },
      { id: 'board_opportunities', label: "I am interested in board opportunities" },
      { id: 'proven_pathway', label: "I need a proven pathway to learn and find opportunities" },
      { id: 'grow_faster', label: "I need to grow faster than I am today" },
      { id: 'make_money', label: "I need to make money" },
      { id: 'need_help', label: "I just need help!" },
      { id: 'all_above', label: "All of the above" },
      { id: 'other', label: "Other", requiresText: true, placeholder: "Please describe" },
    ]
  },
  {
    id: 'focus',
    question: "What would move the needle most for you right now?",
    mentorPrompt: "Select all that apply — what would make the biggest difference?",
    multiSelect: true,
    options: [
      { id: 'funding', label: "Access to funding" },
      { id: 'sales_opportunities', label: "Sales opportunities" },
      { id: 'community', label: "Access to a like-minded community" },
      { id: 'operations', label: "Stronger operations" },
      { id: 'leadership', label: "Leadership growth" },
      { id: 'visibility', label: "Market visibility" },
      { id: 'partners', label: "Finding Partners" },
      { id: 'all', label: "All of the above" },
      { id: 'other', label: "Other", requiresText: true, placeholder: "Please describe" },
    ]
  },
  {
    id: 'duration',
    question: "How long has your business been operating?",
    mentorPrompt: "How long have you been building this dream?",
    options: [
      { id: '1', label: "Pre-launch / Idea stage", value: 1 },
      { id: '2', label: "Less than 1 year", value: 2 },
      { id: '3', label: "1-3 years", value: 3 },
      { id: '4', label: "3-5 years", value: 4 },
      { id: '5', label: "5+ years", value: 5 },
      { id: 'other', label: "Other", value: 3, requiresText: true, placeholder: "Please describe" },
    ]
  },
  {
    id: 'revenue',
    question: "What's your current annual revenue?",
    mentorPrompt: "Revenue tells part of the story and helps us know how and where to meet you where you are at and help you get where you really want to go across ALL aspects- including money. Where are you right now?",
    options: [
      { id: '1', label: "Pre-revenue", value: 1 },
      { id: '2', label: "Under $50K", value: 2 },
      { id: '3', label: "$50K - $250K", value: 3 },
      { id: '4', label: "$250K - $1M", value: 4 },
      { id: '5', label: "$1M+", value: 5 },
      { id: 'other', label: "Other", value: 3, requiresText: true, placeholder: "Please describe your revenue situation" },
    ]
  },
  {
    id: 'experience',
    question: "What best describes your prior professional experience?",
    mentorPrompt: "Your past experience shapes your future potential.",
    options: [
      { id: 'first_time', label: "This is my first venture", value: 1 },
      { id: 'founded_before', label: "I've founded businesses before (no major exit)", value: 3 },
      { id: 'serial_with_exit', label: "I'm a serial entrepreneur with a successful exit", value: 5 },
      { id: 'executive_pnl', label: "I was a corporate executive responsible for P&L over $10M", value: 5 },
      { id: 'other', label: "Other", value: 3, requiresText: true, placeholder: "Please describe your experience" },
    ]
  },
  {
    id: 'priorRevenue',
    question: "What was the highest revenue level of your prior venture/exit?",
    mentorPrompt: "This helps us understand the scale of your previous success.",
    conditional: {
      questionId: 'experience',
      values: ['serial_with_exit', 'founded_before']
    },
    options: [
      { id: '1', label: "Pre-revenue / Idea stage", value: 1 },
      { id: '2', label: "Under $50K", value: 2 },
      { id: '3', label: "$50K - $250K", value: 3 },
      { id: '4', label: "$250K - $1M", value: 4 },
      { id: '5', label: "$1M - $5M", value: 5 },
      { id: '6', label: "$5M - $10M", value: 6 },
      { id: '7', label: "$10M+", value: 7 },
      { id: 'other', label: "Other", value: 4, requiresText: true, placeholder: "Please describe" },
    ]
  },
  {
    id: 'funding',
    question: "Have you raised external funding before?",
    mentorPrompt: "The funding journey is unique for everyone.",
    options: [
      { id: '1', label: "No, and I'm not sure how", value: 1 },
      { id: '2', label: "No, but I understand the process", value: 2 },
      { id: '3', label: "Yes, from friends/family", value: 3 },
      { id: '4', label: "Yes, from angels/grants", value: 4 },
      { id: '5', label: "Yes, institutional funding (VC/PE)", value: 5 },
      { id: 'other', label: "Other", value: 3, requiresText: true, placeholder: "Please describe your funding history" },
    ]
  },
  {
    id: 'goal',
    question: "What is YOUR goal for the business?",
    mentorPrompt: "What's the dream? Select all that genuinely apply.",
    multiSelect: true,
    options: [
      { id: '1', label: "I'm not sure yet", value: 1 },
      { id: '2a', label: "Provide for myself and/or my family", value: 2 },
      { id: '2b', label: "Build a lifestyle business", value: 2 },
      { id: '3', label: "See how big I can get this", value: 3 },
      { id: '4a', label: "Fund and scale it", value: 4 },
      { id: '4b', label: "Sell it one day", value: 4 },
      { id: '5', label: "Creating legacy - plan to hold onto it", value: 5 },
      { id: 'other', label: "Other", value: 3, requiresText: true, placeholder: "Please describe your goal" },
    ]
  },
  {
    id: 'challenge',
    question: "What's your biggest challenge right now?",
    mentorPrompt: "Every founder faces obstacles. Select all that apply.",
    multiSelect: true,
    options: [
      { id: 'customers', label: "Finding the right customers", value: 2 },
      { id: 'cashflow', label: "Managing cash flow", value: 3 },
      { id: 'team', label: "Building the right team", value: 3 },
      { id: 'capital', label: "Accessing capital", value: 4 },
      { id: 'scaling', label: "Scaling operations", value: 4 },
      { id: 'confidence', label: "Confidence and clarity", value: 2 },
      { id: 'all', label: "All of the above", value: 3 },
      { id: 'other', label: "Other", value: 3, requiresText: true, placeholder: "Please describe your challenge" },
    ]
  },
  {
    id: 'superpower',
    question: "What do people most often praise you for?",
    mentorPrompt: "Let's talk about your strengths. What do people praise you for most often?",
    options: [
      { id: 'creative_vision', label: 'Creative vision' },
      { id: 'strategic_thinking', label: 'Strategic thinking' },
      { id: 'building_relationships', label: 'Building relationships' },
      { id: 'executing_excellence', label: 'Executing with excellence' },
      { id: 'inspiring_others', label: 'Inspiring others' },
      { id: 'technical_development', label: 'Technical development' },
      {
        id: 'subject_matter_expert',
        label: 'Subject matter expert',
        requiresText: true,
        placeholder: 'List your subject (e.g., healthcare, grants, compliance, marketing, etc.)',
      },
      {
        id: 'other',
        label: 'Other',
        requiresText: true,
        placeholder: 'Please describe',
      },
    ],
  },
  {
    id: 'pitchConfidence',
    question: "How confident are you pitching your business?",
    mentorPrompt: "You're given a last-minute opportunity to pitch. What's your instinct?",
    options: [
      { id: '1', label: "I avoid it when possible", value: 1 },
      { id: '2', label: "I'm nervous but can do it", value: 2 },
      { id: '3', label: "I'm comfortable with practice", value: 3 },
      { id: '4', label: "I'm confident and clear", value: 4 },
      { id: '5', label: "I thrive in the spotlight", value: 5 },
      { id: 'other', label: "Other", value: 3, requiresText: true, placeholder: "Please describe" },
    ]
  },
  {
    id: 'skillGap',
    question: "Which skill would accelerate your growth most?",
    mentorPrompt: "What skill, if you mastered it, would change everything?",
    options: [
      { id: 'financial', label: "Financial management", value: 3 },
      { id: 'sales', label: "Sales and negotiation", value: 3 },
      { id: 'marketing', label: "Marketing and branding", value: 3 },
      { id: 'leadership', label: "Leadership and management", value: 4 },
      { id: 'strategy', label: "Strategic planning", value: 4 },
      { id: 'closing', label: "Learning what to do when I get in front of a target investor or contracting opportunity to get the yes", value: 4 },
      { id: 'general', label: "General help as I am juggling everything myself", value: 2 },
      { id: 'other', label: "Other", value: 3, requiresText: true, placeholder: "Please describe the skill" },
    ]
  },
  {
    id: 'network',
    question: "Where would you consider your network to be today?",
    mentorPrompt: "Your network is your net worth. Let's understand where you're at.",
    options: [
      { id: '1', label: "I'm just starting to build it", value: 1 },
      { id: '2', label: "I have a small but growing network", value: 2 },
      { id: '3', label: "I have solid local connections", value: 3 },
      { id: '4', label: "I'm well-connected in my industry", value: 4 },
      { id: '5', label: "I have access to top-tier networks", value: 5 },
      { id: 'other', label: "Other", value: 3, requiresText: true, placeholder: "Please describe your network" },
    ]
  },
  {
    id: 'commitment',
    question: "If we could help you gain clarity and help on the reasons why you are here — how committed are you to taking the next steps? I am…",
    mentorPrompt: "Select all that apply.",
    multiSelect: true,
    options: [
      { id: '1', label: "Just exploring for now", value: 1 },
      { id: '2', label: "Interested but need more information", value: 2 },
      { id: 'depends_cost', label: "Depends on cost (Pro tip!: We have the FREE tier and you can earn BANXX credits in the system to use towards purchases)", value: 3 },
      { id: '3', label: "Ready to start when the time is right", value: 3 },
      { id: '4', label: "Committed and ready to act", value: 4 },
      { id: '5', label: "All in - let's go!", value: 5 },
      { id: 'other', label: "Other", value: 3, requiresText: true, placeholder: "Please describe" },
    ]
  },
  // ── Website / Presence Questions ──
  {
    id: 'siteHeadline',
    question: "What's your tagline or headline?",
    mentorPrompt: "In one line, how would you introduce yourself and your business to the world?",
    options: [
      { id: 'custom', label: "I'll type my own", requiresText: true, placeholder: "e.g., Helping founders build unforgettable brands" },
      { id: 'generate', label: "Generate one for me based on my answers" },
    ]
  },
  {
    id: 'idealCustomer',
    question: "Who is your ideal customer or audience?",
    mentorPrompt: "Who are the people you serve best?",
    options: [
      { id: 'custom', label: "I'll describe them", requiresText: true, placeholder: "e.g., Early-stage founders in tech who need branding help" },
      { id: 'entrepreneurs', label: "Entrepreneurs & small business owners" },
      { id: 'corporates', label: "Corporate teams & enterprises" },
      { id: 'consumers', label: "Everyday consumers" },
      { id: 'investors', label: "Investors & capital partners" },
      { id: 'other', label: "Other", requiresText: true, placeholder: "Please describe your ideal customer" },
    ]
  },
  {
    id: 'differentiator',
    question: "What makes you different from others in your space?",
    mentorPrompt: "What's your unfair advantage?",
    options: [
      { id: 'custom', label: "I'll describe it", requiresText: true, placeholder: "e.g., 15 years of experience + a proprietary method" },
      { id: 'experience', label: "Deep experience & track record" },
      { id: 'innovation', label: "Innovative approach or technology" },
      { id: 'relationships', label: "Strong relationships & network" },
      { id: 'price', label: "Better value for the price" },
      { id: 'other', label: "Other", requiresText: true, placeholder: "Please describe what makes you different" },
    ]
  },
  {
    id: 'primaryServices',
    question: "What are your primary services or offers?",
    mentorPrompt: "Select all that apply — what do you sell, deliver, or provide?",
    multiSelect: true,
    options: [
      { id: 'custom', label: "I'll list them", requiresText: true, placeholder: "e.g., Consulting, coaching, done-for-you branding" },
      { id: 'consulting', label: "Consulting & advisory" },
      { id: 'coaching', label: "Coaching & mentoring" },
      { id: 'products', label: "Physical or digital products" },
      { id: 'services', label: "Professional services" },
      { id: 'saas', label: "Software / SaaS" },
      { id: 'speaking', label: "Keynote Speaking" },
      { id: 'corporate_innovation', label: "Corporate Innovation Packages" },
      { id: 'other', label: "Other", requiresText: true, placeholder: "Please describe your services" },
    ]
  },
  {
    id: 'primaryCTA',
    question: "What's the #1 thing you want visitors to do?",
    mentorPrompt: "When someone lands on your page, what action matters most?",
    options: [
      { id: 'book_call', label: "Book a call with me" },
      { id: 'contact', label: "Send me a message" },
      { id: 'learn_more', label: "Learn more about my services" },
      { id: 'buy', label: "Buy my product / service" },
      { id: 'join', label: "Join my community or list" },
      { id: 'other', label: "Other", requiresText: true, placeholder: "Describe the action you want visitors to take" },
    ]
  },
  {
    id: 'toneStyle',
    question: "What tone best fits your brand?",
    mentorPrompt: "How should your page feel to visitors?",
    options: [
      { id: 'professional', label: "Professional & polished" },
      { id: 'bold', label: "Bold & confident" },
      { id: 'warm', label: "Warm & approachable" },
      { id: 'creative', label: "Creative & expressive" },
      { id: 'minimal', label: "Clean & minimal" },
      { id: 'other', label: "Other", requiresText: true, placeholder: "Describe your preferred tone" },
    ]
  },
  {
    id: 'hostingPreference',
    question: "Where do you want your page to live?",
    mentorPrompt: "We can set you up inside EBW.ONE, as a standalone site, or both.",
    options: [
      { id: 'ebw', label: "EBW.ONE ecosystem page (free)" },
      { id: 'standalone', label: "My own standalone website" },
      { id: 'both', label: "Both — EBW page + standalone site" },
      { id: 'other', label: "Other", requiresText: true, placeholder: "Please describe your preference" },
    ]
  },
  {
    id: 'hasMedia',
    question: "Do you have a logo or professional photos ready?",
    mentorPrompt: "No worries if not — we'll make it look great either way.",
    options: [
      { id: 'yes_both', label: "Yes — logo and photos" },
      { id: 'logo_only', label: "Just a logo" },
      { id: 'photos_only', label: "Just photos" },
      { id: 'none', label: "Not yet — use defaults for now" },
      { id: 'other', label: "Other", requiresText: true, placeholder: "Please describe" },
    ]
  },
];

export interface LiteAssessmentResult {
  journey_stage: string;
  industry?: string;
  readiness: string;
  motivations: string[];
  focus_area: string;
  business_duration: number;
  revenue_level: number;
  prior_experience: string;
  prior_revenue_level?: number;
  funding_history: number;
  business_goal: number;
  biggest_challenge?: string;
  superpower?: string;
  pitch_confidence?: number;
  skill_to_develop?: string;
  network_strength?: number;
  commitment_level?: number;
  // Website / Presence fields
  site_headline?: string;
  ideal_customer?: string;
  differentiator?: string;
  primary_services?: string;
  primary_cta?: string;
  tone_style?: string;
  hosting_preference?: string;
  has_media?: string;
  // Business needs (give/get)
  business_needs?: BusinessNeed[];
  // Other text answers keyed by question id
  other_answers?: Record<string, string>;
}

interface LiteAssessmentProps {
  onComplete: (result: LiteAssessmentResult) => void;
  onBack: () => void;
}

export const LiteAssessment = ({ onComplete, onBack }: LiteAssessmentProps) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [multiAnswers, setMultiAnswers] = useState<Record<string, string[]>>({});
  const [textAnswers, setTextAnswers] = useState<Record<string, string>>({});
  const [showSummary, setShowSummary] = useState(false);
  const [showBusinessNeeds, setShowBusinessNeeds] = useState(false);
  const [businessNeeds, setBusinessNeeds] = useState<BusinessNeed[]>([]);
  const [editingFromSummary, setEditingFromSummary] = useState(false);

  // Filter questions based on conditional logic
  const getActiveQuestions = (): Question[] => {
    return LITE_QUESTIONS.filter(q => {
      if (!q.conditional) return true;
      const dependsOn = answers[q.conditional.questionId];
      return q.conditional.values.includes(dependsOn);
    });
  };

  const activeQuestions = getActiveQuestions();
  const currentQuestion = activeQuestions[currentStep];
  const totalSteps = activeQuestions.length + 1; // +1 for business needs page
  const progress = ((currentStep + 1) / totalSteps) * 100;
  const isLastQuestion = currentStep === activeQuestions.length - 1;

  const selectedOption = currentQuestion
    ? currentQuestion.options.find((o) => o.id === answers[currentQuestion.id])
    : undefined;
  const needsText = !!selectedOption?.requiresText;
  const currentTextValue = currentQuestion ? (textAnswers[currentQuestion.id] || '') : '';

  const handleSingleSelect = (optionId: string) => {
    const selected = currentQuestion?.options.find((o) => o.id === optionId);

    setAnswers((prev) => ({ ...prev, [currentQuestion.id]: optionId }));

    // If option requires text, wait for user input + Continue
    if (selected?.requiresText) return;

    // Clear any previous text for this question when selecting a non-text option
    setTextAnswers((prev) => {
      if (!prev[currentQuestion.id]) return prev;
      const next = { ...prev };
      delete next[currentQuestion.id];
      return next;
    });

    // Auto-advance after short delay for visual feedback
    setTimeout(() => {
      if (editingFromSummary) {
        // Return to summary after editing
        setShowSummary(true);
        setEditingFromSummary(false);
      } else if (isLastQuestion) {
        setShowBusinessNeeds(true);
      } else {
        setCurrentStep((prev) => prev + 1);
      }
    }, 200);
  };

  const handleMultiSelect = (optionId: string) => {
    setMultiAnswers(prev => {
      const current = prev[currentQuestion.id] || [];
      if (current.includes(optionId)) {
        return { ...prev, [currentQuestion.id]: current.filter(id => id !== optionId) };
      } else {
        if (optionId === 'all_above') {
          return { ...prev, [currentQuestion.id]: ['all_above'] };
        }
        const withoutAll = current.filter(id => id !== 'all_above');
        return { ...prev, [currentQuestion.id]: [...withoutAll, optionId] };
      }
    });
  };

  const getNumericValue = (questionId: string): number => {
    const question = LITE_QUESTIONS.find(q => q.id === questionId);
    if (question?.multiSelect) {
      const selectedIds = multiAnswers[questionId] || [];
      const values = selectedIds
        .map(id => question.options.find(o => o.id === id)?.value)
        .filter((v): v is number => typeof v === 'number');
      return values.length > 0 ? Math.max(...values) : 1;
    }
    const selectedOption = question?.options.find(o => o.id === answers[questionId]);
    return selectedOption?.value || 1;
  };

  const getAnswerLabel = (questionId: string): string => {
    const question = LITE_QUESTIONS.find((q) => q.id === questionId);
    if (!question) return 'Not answered';

    if (question.multiSelect) {
      const selected = multiAnswers[questionId] || [];
      if (selected.length === 0) return 'Not answered';
      return (
        selected
          .map((id) => {
            const opt = question.options.find((o) => o.id === id);
            if (opt?.requiresText) {
              const detail = textAnswers[questionId]?.trim();
              return detail ? `${opt.label}: ${detail}` : opt.label;
            }
            return opt?.label;
          })
          .filter(Boolean)
          .join(', ')
      );
    }
    const selectedOption = question.options.find((o) => o.id === answers[questionId]);
    if (!selectedOption) return 'Not answered';

    if (selectedOption.requiresText) {
      const detail = textAnswers[questionId]?.trim();
      return detail ? `${selectedOption.label}: ${detail}` : `${selectedOption.label}`;
    }

    return selectedOption.label;
  };

  const getTextOrLabel = (questionId: string): string | undefined => {
    const text = textAnswers[questionId]?.trim();
    if (text) return text;
    const q = LITE_QUESTIONS.find(q => q.id === questionId);
    const opt = q?.options.find(o => o.id === answers[questionId]);
    return opt?.label;
  };

  const submitResults = () => {
    const superpowerDetail = textAnswers.superpower?.trim();
    const superpowerValue = answers.superpower
      ? (superpowerDetail ? `${answers.superpower}:${superpowerDetail}` : answers.superpower)
      : undefined;

    const result: LiteAssessmentResult = {
      journey_stage: answers.journey || 'starting',
      industry: textAnswers.industry?.trim() || answers.industry || undefined,
      readiness: answers.readiness || 'exploring',
      motivations: multiAnswers.whyHere || [],
      focus_area: (multiAnswers.focus || [])[0] || answers.focus || 'all',
      business_duration: getNumericValue('duration'),
      revenue_level: mapRevenueToLevel(getNumericValue('revenue')),
      prior_experience: answers.experience || 'first_time',
      prior_revenue_level: answers.priorRevenue
        ? mapRevenueToLevel(getNumericValue('priorRevenue'))
        : undefined,
      funding_history: getNumericValue('funding'),
      business_goal: getNumericValue('goal'),
      biggest_challenge: answers.challenge,
      superpower: superpowerValue,
      pitch_confidence: getNumericValue('pitchConfidence'),
      skill_to_develop: answers.skillGap,
      network_strength: getNumericValue('network'),
      commitment_level: getNumericValue('commitment'),
      // Website / Presence
      site_headline: getTextOrLabel('siteHeadline'),
      ideal_customer: getTextOrLabel('idealCustomer'),
      differentiator: getTextOrLabel('differentiator'),
      primary_services: getTextOrLabel('primaryServices'),
      primary_cta: answers.primaryCTA,
      tone_style: answers.toneStyle,
      hosting_preference: answers.hostingPreference,
      has_media: answers.hasMedia,
      business_needs: businessNeeds.length > 0 ? businessNeeds : undefined,
      other_answers: Object.keys(textAnswers).length > 0 ? textAnswers : undefined,
    };
    onComplete(result);
  };

  const handleNext = () => {
    if (editingFromSummary) {
      // Return to summary after editing multi-select
      setShowSummary(true);
      setEditingFromSummary(false);
    } else if (isLastQuestion) {
      setShowBusinessNeeds(true);
    } else {
      setCurrentStep(prev => prev + 1);
    }
  };

  const handleBack = () => {
    if (editingFromSummary) {
      // Cancel edit and return to summary
      setShowSummary(true);
      setEditingFromSummary(false);
    } else if (showSummary) {
      setShowBusinessNeeds(true);
      setShowSummary(false);
    } else if (showBusinessNeeds) {
      setShowBusinessNeeds(false);
      setCurrentStep(activeQuestions.length - 1);
    } else if (currentStep === 0) {
      onBack();
    } else {
      setCurrentStep(prev => prev - 1);
    }
  };

  const goToQuestion = (index: number) => {
    setEditingFromSummary(true);
    setShowSummary(false);
    setCurrentStep(index);
  };

  const isSelected = (optionId: string) => {
    if (currentQuestion?.multiSelect) {
      return (multiAnswers[currentQuestion.id] || []).includes(optionId);
    }
    return answers[currentQuestion?.id] === optionId;
  };

  const canContinue = () => {
    if (currentQuestion?.multiSelect) {
      return (multiAnswers[currentQuestion.id] || []).length > 0;
    }

    const selectedId = currentQuestion?.id ? answers[currentQuestion.id] : undefined;
    if (!selectedId || !currentQuestion) return false;

    const opt = currentQuestion.options.find((o) => o.id === selectedId);
    if (opt?.requiresText) {
      return !!textAnswers[currentQuestion.id]?.trim();
    }

    return true;
  };

  // Business Needs Screen
  if (showBusinessNeeds && !showSummary) {
    return (
      <BusinessNeedsScreen
        onComplete={(needs) => {
          setBusinessNeeds(needs);
          setShowBusinessNeeds(false);
          setShowSummary(true);
        }}
        onBack={() => {
          setShowBusinessNeeds(false);
          setCurrentStep(activeQuestions.length - 1);
        }}
        currentStep={activeQuestions.length}
        totalSteps={totalSteps}
      />
    );
  }

  // Summary Screen
  if (showSummary) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex flex-col">
        <header className="sticky top-0 z-10 bg-white/90 backdrop-blur-sm border-b border-slate-200">
          <div className="max-w-2xl mx-auto px-4 py-4">
            <div className="flex items-center justify-between mb-3">
              <Button
                variant="ghost"
                size="icon"
                onClick={handleBack}
                className="shrink-0 text-slate-600 hover:text-slate-900"
              >
                <ArrowLeft className="h-5 w-5" />
              </Button>
              <span className="text-sm font-medium text-slate-500">Review Your Answers</span>
            </div>
            <Progress value={100} className="h-1" />
          </div>
        </header>

        <main className="flex-1 px-4 py-8">
          <div className="max-w-2xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center mb-8"
            >
              <h2 className="text-2xl md:text-3xl font-serif font-medium text-slate-900 mb-2">
                Review Your Answers
              </h2>
              <p className="text-slate-500">
                Please review your answers and edit anything you need to before seeing your results.
              </p>
            </motion.div>

            <div className="space-y-3">
              {activeQuestions.map((question, index) => (
                <motion.button
                  key={question.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  onClick={() => goToQuestion(index)}
                  className="w-full text-left px-5 py-4 rounded-lg border border-slate-200 bg-white hover:border-slate-400 transition-all group"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-slate-500 mb-1">{question.question}</p>
                      <p className="font-medium text-slate-900 truncate">
                        {getAnswerLabel(question.id)}
                      </p>
                    </div>
                    <Edit2 className="h-4 w-4 text-slate-400 group-hover:text-slate-600 shrink-0 mt-1" />
                  </div>
                </motion.button>
              ))}

              {/* Business Needs Summary */}
              {businessNeeds.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: activeQuestions.length * 0.05 }}
                  className="w-full text-left px-5 py-4 rounded-lg border border-slate-200 bg-white"
                >
                  <p className="text-sm text-slate-500 mb-2">Your Top Business Needs</p>
                  {businessNeeds.map((need, i) => (
                    <div key={i} className="mb-2 last:mb-0">
                      <p className="font-medium text-slate-900 text-sm">
                        {i + 1}. {need.description}
                      </p>
                      <p className="text-xs text-slate-500">
                        {need.budgetType === 'banxx' ? 'BANXX' : need.budgetType === 'both' ? 'Cash + BANXX' : 'Cash'}
                        {need.budgetAmount ? ` • ${need.budgetAmount}` : ''}
                        {need.timeline ? ` • ${need.timeline.replace(/_/g, ' ')}` : ''}
                      </p>
                    </div>
                  ))}
                </motion.div>
              )}
            </div>

            <div className="mt-8 text-center">
              <Button
                onClick={submitResults}
                className="bg-slate-900 hover:bg-slate-800 text-white px-8 py-3 rounded-lg text-lg"
              >
                See My Results
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-white/90 backdrop-blur-sm border-b border-slate-200">
        <div className="max-w-2xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between mb-3">
            <Button
              variant="ghost"
              size="icon"
              onClick={handleBack}
              className="shrink-0 text-slate-600 hover:text-slate-900"
            >
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <span className="text-sm font-medium text-slate-500">
              {currentStep + 1}/{totalSteps}
            </span>
          </div>
          <Progress value={progress} className="h-1" />
        </div>
      </header>

      {/* Question */}
      <main className="flex-1 flex items-center justify-center px-4 py-8">
        <div className="max-w-xl w-full">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentStep}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.25 }}
              className="text-center"
            >
              {/* Mentor prompt */}
              <p className="text-slate-400 text-sm mb-3">
                {currentQuestion?.mentorPrompt}
              </p>
              
              {/* Question */}
              <h2 className="text-2xl md:text-3xl font-serif font-medium text-slate-900 mb-8">
                {currentQuestion?.question}
              </h2>

              {currentQuestion?.multiSelect && (
                <p className="text-xs font-semibold uppercase tracking-widest text-primary mb-5">
                  Multiple choice allowed — select all that apply
                </p>
              )}

              {/* Options */}
              <div className="space-y-3">
                {currentQuestion?.options.map((option) => (
                  <motion.button
                    key={option.id}
                    onClick={() =>
                      currentQuestion.multiSelect
                        ? handleMultiSelect(option.id)
                        : handleSingleSelect(option.id)
                    }
                    className={`w-full text-left px-5 py-4 rounded-lg border transition-all ${
                      isSelected(option.id)
                        ? 'border-slate-900 bg-slate-900 text-white'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-slate-400'
                    }`}
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.99 }}
                  >
                    <div className="flex items-center gap-3">
                      {currentQuestion.multiSelect && (
                        <div className="shrink-0">
                          {isSelected(option.id) ? (
                            <CheckSquare className="h-5 w-5" />
                          ) : (
                            <Square className="h-5 w-5 text-slate-300" />
                          )}
                        </div>
                      )}
                      <span className="font-medium">{option.label}</span>
                    </div>
                  </motion.button>
                ))}
              </div>

              {/* Detail input for options that require it */}
              {!currentQuestion?.multiSelect && needsText && (
                <div className="mt-5 space-y-4 text-left">
                  <Input
                    value={currentTextValue}
                    onChange={(e) =>
                      setTextAnswers((prev) => ({
                        ...prev,
                        [currentQuestion.id]: e.target.value,
                      }))
                    }
                    placeholder={selectedOption?.placeholder || 'Please specify'}
                  />

                  <div className="text-center">
                    <Button
                      onClick={handleNext}
                      disabled={!canContinue()}
                      className="bg-slate-900 hover:bg-slate-800 text-white px-8 py-3 rounded-lg"
                    >
                      Continue
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                  </div>
                </div>
              )}

              {/* Text input for "Other" in multi-select */}
              {currentQuestion?.multiSelect && (multiAnswers[currentQuestion.id] || []).includes('other') && (
                <div className="mt-4 text-left">
                  <Input
                    value={textAnswers[currentQuestion.id] || ''}
                    onChange={(e) =>
                      setTextAnswers((prev) => ({
                        ...prev,
                        [currentQuestion.id]: e.target.value,
                      }))
                    }
                    placeholder={currentQuestion.options.find(o => o.id === 'other')?.placeholder || 'Please describe'}
                  />
                </div>
              )}

              {/* Continue button for multi-select */}
              {currentQuestion?.multiSelect && (
                <div className="mt-8">
                  <Button
                    onClick={handleNext}
                    disabled={!canContinue()}
                    className="bg-slate-900 hover:bg-slate-800 text-white px-8 py-3 rounded-lg"
                  >
                    Continue
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
};
