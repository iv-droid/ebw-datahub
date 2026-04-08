/**
 * Pitch Deck Agent Chat Component
 * 
 * IV-branded conversational interface for building investor pitch decks
 * Optimized 5-question flow + quick toggles for stage/investor type
 */

import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { 
  Send, 
  Heart, 
  Loader2, 
  Target, 
  Users, 
  Rocket,
  DollarSign,
  TrendingUp,
  Sparkles,
  Lightbulb,
  Zap,
  CheckCircle2,
} from 'lucide-react';
import { PitchDeckOutput } from './PitchDeckOutput';
import { generatePitchDeckOutput } from './pitchDeckEngine';
import {
  PitchDeckMessage,
  PitchDeckAgentState,
  PitchDeckInput,
  PitchDeckOutput as PitchDeckOutputType,
  FundingGoalType,
  InvestorType,
  BusinessStage,
  DeckTemplate,
} from './types';

// IV Branding
const BRANDING = {
  agent: {
    name: 'IV',
    tagline: 'Your Investor-Ready Partner',
  },
};

interface PitchDeckAgentChatProps {
  onAction?: (action: string, data?: unknown) => void;
  initialData?: Partial<PitchDeckInput>;
}

export function PitchDeckAgentChat({ onAction, initialData }: PitchDeckAgentChatProps) {
  const [messages, setMessages] = useState<PitchDeckMessage[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [agentState, setAgentState] = useState<PitchDeckAgentState>('clarifying');
  const [collectedData, setCollectedData] = useState<Partial<PitchDeckInput>>(initialData || {});
  const [output, setOutput] = useState<PitchDeckOutputType | null>(null);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedTemplate, setSelectedTemplate] = useState<DeckTemplate>('investor');
  const scrollRef = useRef<HTMLDivElement>(null);

  // Quick toggles (not part of core 5 questions)
  const [investorType, setInvestorType] = useState<InvestorType>(initialData?.investor_type || 'angels');
  const [businessStage, setBusinessStage] = useState<BusinessStage>(initialData?.stage || 'pre_revenue');

  // Optimized 5 Questions (high-signal, deck-ready)
  // NOTE: Dynamic question text for proof_or_roadmap is handled in showNextQuestion()
  // using businessStage toggle, NOT collectedData.stage
  const CLARIFY_QUESTIONS = [
    {
      id: 'one_liner',
      question: "What do you do? In one sentence: what do you sell or what outcome do you deliver?",
      type: 'input',
      placeholder: 'e.g., "We help small businesses automate their bookkeeping in 10 minutes"',
      icon: Lightbulb,
    },
    {
      id: 'problem_and_customer',
      question: "Who is it for and what hurts? Describe your customer and their painful problem.",
      type: 'textarea',
      placeholder: 'e.g., "Small business owners waste 10+ hours/month on manual bookkeeping, leading to errors and tax penalties"',
      icon: Target,
    },
    {
      id: 'solution_and_differentiation',
      question: "How do you solve it? What's your solution and why are you meaningfully different?",
      type: 'textarea',
      placeholder: 'e.g., "AI-powered bookkeeping that syncs with their bank and completes in 10 min. Unlike competitors, we handle tax prep automatically."',
      icon: Zap,
    },
    {
      id: 'proof_or_roadmap',
      // Default question text - dynamically updated in showNextQuestion() based on businessStage toggle
      question: "Give me 3 traction datapoints. What proves this works?",
      type: 'textarea',
      placeholder: 'e.g., "500 users, $25K MRR, 40% month-over-month growth"',
      icon: TrendingUp,
    },
    {
      id: 'the_ask',
      question: "How much are you raising, what will it fund, and what ONE outcome does it unlock in 12 months?",
      type: 'textarea',
      placeholder: 'e.g., "Raising $500K to hire 2 engineers and launch enterprise tier. Outcome: $1M ARR by month 12."',
      icon: DollarSign,
    },
  ];

  // Initialize with welcome message and quick toggles
  useEffect(() => {
    const welcomeMsg: PitchDeckMessage = {
      id: 'welcome',
      role: 'assistant',
      content: `I'm ${BRANDING.agent.name}, and I'm here to help you create an investor-ready pitch deck.\n\nFirst, set your stage and target investors above. Then I'll ask you 5 focused questions to build your deck.`,
      timestamp: new Date(),
    };
    setMessages([welcomeMsg]);

    // Show first question after delay
    setTimeout(() => {
      showNextQuestion(0);
    }, 1500);
  }, []);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  // Update collected data when toggles change
  useEffect(() => {
    setCollectedData(prev => ({
      ...prev,
      investor_type: investorType,
      stage: businessStage,
    }));
  }, [investorType, businessStage]);

  const showNextQuestion = (questionIndex: number) => {
    if (questionIndex >= CLARIFY_QUESTIONS.length) {
      generateDeck();
      return;
    }

    setIsTyping(true);
    setTimeout(() => {
      // Dynamically update the proof question based on stage
      const q = { ...CLARIFY_QUESTIONS[questionIndex] };
      if (q.id === 'proof_or_roadmap') {
        const isEarlyStage = businessStage === 'idea' || businessStage === 'pre_revenue';
        q.question = isEarlyStage
          ? "Give me your 3 proof milestones for months 3 / 6 / 12. What will you achieve?"
          : "Give me 3 traction datapoints. What proves this works?";
        q.placeholder = isEarlyStage
          ? 'e.g., "Month 3: 50 beta users. Month 6: $10K MRR. Month 12: 500 paying customers"'
          : 'e.g., "500 users, $25K MRR, 40% month-over-month growth"';
      }

      const questionMsg: PitchDeckMessage = {
        id: `question-${q.id}`,
        role: 'assistant',
        content: q.question,
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, questionMsg]);
      setCurrentQuestion(questionIndex);
      setIsTyping(false);
    }, 800);
  };

  const handleInputSubmit = (questionId: string) => {
    if (!inputValue.trim()) return;

    const value = inputValue.trim();

    // Add user message
    const userMsg: PitchDeckMessage = {
      id: `user-${questionId}`,
      role: 'user',
      content: value,
      timestamp: new Date(),
    };
    setMessages(prev => [...prev, userMsg]);

    // Parse and store the response
    const parsedData = parseQuestionResponse(questionId, value);
    setCollectedData(prev => ({
      ...prev,
      ...parsedData,
    }));

    setInputValue('');

    // Show next question
    setTimeout(() => {
      showNextQuestion(currentQuestion + 1);
    }, 500);
  };

  const parseQuestionResponse = (questionId: string, value: string): Partial<PitchDeckInput> => {
    switch (questionId) {
      case 'one_liner':
        return { 
          product_service: value,
          business_name: collectedData.business_name || extractBusinessName(value),
        };
      case 'problem_and_customer':
        return { problem_statement: value };
      case 'solution_and_differentiation':
        return { 
          solution_statement: value,
          differentiation: value, // Store for competition slide
        };
      case 'proof_or_roadmap':
        return parseTractionOrProof(value, businessStage);
      case 'the_ask':
        return parseAskResponse(value);
      default:
        return {};
    }
  };

  const extractBusinessName = (oneLiner: string): string => {
    // Try to extract a business name from the one-liner, fallback to generic
    const words = oneLiner.split(' ').slice(0, 3);
    return words.join(' ') || 'Your Company';
  };

  const parseTractionOrProof = (value: string, stage: BusinessStage): Partial<PitchDeckInput> => {
    const isEarlyStage = stage === 'idea' || stage === 'pre_revenue';
    
    if (isEarlyStage) {
      // Parse as proof roadmap
      return {
        proof_roadmap: value,
        traction_points: [], // Empty means vision/roadmap mode
      };
    }

    // Parse as traction points
    const lines = value.split(/[,\n]/).filter(l => l.trim());
    const tractionPoints = lines.map(line => ({
      metric: 'Traction',
      value: line.trim(),
      context: '',
      verified: false,
    }));

    return { traction_points: tractionPoints };
  };

  const parseAskResponse = (value: string): Partial<PitchDeckInput> => {
    // Try to extract amount
    const amountMatch = value.match(/\$?([\d,.]+)\s*(k|m|b|thousand|million|billion)?/i);
    let raiseAmount: number | undefined;

    if (amountMatch) {
      const num = parseFloat(amountMatch[1].replace(/,/g, ''));
      const suffix = (amountMatch[2] || '').toLowerCase();
      const multipliers: Record<string, number> = {
        k: 1_000,
        thousand: 1_000,
        m: 1_000_000,
        million: 1_000_000,
        b: 1_000_000_000,
        billion: 1_000_000_000,
      };
      raiseAmount = num * (multipliers[suffix] || 1);
    }

    return {
      raise_amount: raiseAmount,
      funding_goal_type: 'raise' as FundingGoalType,
      outcome_12mo: value,
      use_of_funds_narrative: value, // Store full narrative for extraction
    };
  };

  const generateDeck = async () => {
    setAgentState('drafting');
    setIsTyping(true);

    const draftingMsg: PitchDeckMessage = {
      id: 'drafting',
      role: 'assistant',
      content: "Perfect. I have what I need to build your first draft.\n\nCreating your pitch deck, one-pager, and investor email now...",
      timestamp: new Date(),
    };
    setMessages(prev => [...prev, draftingMsg]);

    await new Promise(resolve => setTimeout(resolve, 2500));

    // Build complete input
    const input: PitchDeckInput = {
      business_name: collectedData.business_name || 'Your Company',
      funding_goal_type: (collectedData.funding_goal_type as FundingGoalType) || 'raise',
      investor_type: investorType,
      stage: businessStage,
      product_service: collectedData.product_service || 'Your product or service',
      problem_statement: collectedData.problem_statement,
      solution_statement: collectedData.solution_statement,
      differentiation: collectedData.differentiation,
      traction_points: collectedData.traction_points,
      proof_roadmap: collectedData.proof_roadmap,
      raise_amount: collectedData.raise_amount,
      outcome_12mo: collectedData.outcome_12mo,
      use_of_funds_narrative: collectedData.use_of_funds_narrative,
      template: selectedTemplate,
      ...collectedData,
    };

    const deckOutput = generatePitchDeckOutput(input);
    setOutput(deckOutput);
    setAgentState('presenting');

    const completeMsg: PitchDeckMessage = {
      id: 'complete',
      role: 'assistant',
      content: `Your investor materials are ready.\n\nI've created a ${deckOutput.deck.slides.length}-slide pitch deck following the Airbnb-style narrative, plus a one-pager and email templates.\n\n${deckOutput.deck.is_vision_roadmap_mode ? "Since we're early on traction, I've framed this as a Vision + Proof Roadmap deck — highly effective with the right investors." : ""}`,
      timestamp: new Date(),
    };
    setMessages(prev => [...prev, completeMsg]);
    setIsTyping(false);

    setTimeout(() => {
      const routingMsg: PitchDeckMessage = {
        id: 'routing-question',
        role: 'assistant',
        content: `What would you like to do next?`,
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, routingMsg]);
    }, 1500);
  };

  const handleAction = (action: string) => {
    onAction?.(action, { output, collectedData });
  };

  const currentQ = CLARIFY_QUESTIONS[currentQuestion];

  const NEXT_STEP_OPTIONS = [
    { label: "Practice my pitch", context: 'PITCH_PRACTICE', icon: Sparkles },
    { label: "Find investors", context: 'FIND_INVESTORS', icon: Users },
    { label: "Plan my finances", context: 'PLAN_FINANCES', icon: TrendingUp },
  ];

  const STAGE_OPTIONS: { label: string; value: BusinessStage; icon: typeof Sparkles }[] = [
    { label: 'Idea', value: 'idea', icon: Sparkles },
    { label: 'Pre-revenue', value: 'pre_revenue', icon: Lightbulb },
    { label: 'Revenue', value: 'revenue', icon: DollarSign },
    { label: 'Growth', value: 'growth', icon: Rocket },
  ];

  const INVESTOR_OPTIONS: { label: string; value: InvestorType; icon: typeof Heart }[] = [
    { label: 'Angels', value: 'angels', icon: Heart },
    { label: 'Seed/VC', value: 'seed_funds', icon: Rocket },
    { label: 'Strategic', value: 'strategic', icon: Target },
    { label: 'Family Office', value: 'family_office', icon: Users },
  ];

  const TEMPLATE_OPTIONS: { label: string; value: DeckTemplate; description: string }[] = [
    { label: 'Investor Deck', value: 'investor', description: 'Data-focused, professional' },
    { label: 'Vision Deck', value: 'vision', description: 'Story-driven, milestone-based' },
  ];

  return (
    <div className="flex flex-col h-full">
      {/* Header with Quick Toggles */}
      <div className="p-4 border-b bg-gradient-to-r from-primary/5 to-transparent space-y-3">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-full bg-primary/10">
            <Heart className="h-5 w-5 text-primary" />
          </div>
          <div>
            <h2 className="font-semibold text-foreground">
              {BRANDING.agent.name} — Investor-Ready Deck
            </h2>
            <p className="text-xs text-muted-foreground">
              {BRANDING.agent.tagline}
            </p>
          </div>
        </div>

        {/* Quick Toggles Row */}
        {agentState === 'clarifying' && (
          <div className="flex flex-wrap gap-4 pt-2">
            {/* Stage Toggle */}
            <div className="flex items-center gap-2">
              <span className="text-xs text-muted-foreground">Stage:</span>
              <div className="flex gap-1">
                {STAGE_OPTIONS.map(opt => (
                  <button
                    key={opt.value}
                    onClick={() => setBusinessStage(opt.value)}
                    className={`px-2 py-1 text-xs rounded-md transition-all ${
                      businessStage === opt.value
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-muted hover:bg-muted/80'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Investor Toggle */}
            <div className="flex items-center gap-2">
              <span className="text-xs text-muted-foreground">Investors:</span>
              <div className="flex gap-1">
                {INVESTOR_OPTIONS.map(opt => (
                  <button
                    key={opt.value}
                    onClick={() => setInvestorType(opt.value)}
                    className={`px-2 py-1 text-xs rounded-md transition-all ${
                      investorType === opt.value
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-muted hover:bg-muted/80'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Template Toggle */}
            <div className="flex items-center gap-2">
              <span className="text-xs text-muted-foreground">Template:</span>
              <div className="flex gap-1">
                {TEMPLATE_OPTIONS.map(opt => (
                  <button
                    key={opt.value}
                    onClick={() => setSelectedTemplate(opt.value)}
                    className={`px-2 py-1 text-xs rounded-md transition-all ${
                      selectedTemplate === opt.value
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-muted hover:bg-muted/80'
                    }`}
                    title={opt.description}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Chat Area */}
      <div className="flex-1 flex">
        {/* Left: Chat */}
        <div className={`flex-1 flex flex-col ${output ? 'max-w-md border-r' : ''}`}>
          <ScrollArea className="flex-1 p-4" ref={scrollRef}>
            <div className="space-y-4">
              <AnimatePresence mode="popLayout">
                {messages.map((msg) => (
                  <motion.div
                    key={msg.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[85%] rounded-2xl px-4 py-3 ${
                        msg.role === 'user'
                          ? 'bg-primary text-primary-foreground'
                          : 'bg-muted'
                      }`}
                    >
                      <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>

              {/* Typing indicator */}
              {isTyping && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex items-center gap-2 text-muted-foreground"
                >
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span className="text-sm">
                    {agentState === 'drafting' ? 'Creating your materials...' : 'Thinking...'}
                  </span>
                </motion.div>
              )}

              {/* Post-deck routing buttons */}
              {!isTyping && agentState === 'presenting' && messages.some(m => m.id === 'routing-question') && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex flex-wrap gap-2 mt-3"
                >
                  {NEXT_STEP_OPTIONS.map(opt => (
                    <button
                      key={opt.context}
                      onClick={() => handleAction(opt.context)}
                      className="flex items-center gap-2 px-4 py-3 rounded-lg border-2 border-primary/20 bg-primary/5 hover:bg-primary/10 hover:border-primary/40 transition-all text-sm font-medium"
                    >
                      <opt.icon className="h-4 w-4 text-primary" />
                      {opt.label}
                    </button>
                  ))}
                </motion.div>
              )}
            </div>
          </ScrollArea>

          {/* Input for text/textarea questions */}
          {!isTyping && agentState === 'clarifying' && currentQ && (
            <div className="p-4 border-t">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleInputSubmit(currentQ.id);
                }}
                className="space-y-2"
              >
                {currentQ.type === 'textarea' ? (
                  <Textarea
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    placeholder={currentQ.placeholder}
                    className="min-h-[80px] resize-none"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        handleInputSubmit(currentQ.id);
                      }
                    }}
                  />
                ) : (
                  <Input
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    placeholder={currentQ.placeholder}
                    className="flex-1"
                  />
                )}
                <div className="flex justify-between items-center">
                  <span className="text-xs text-muted-foreground">
                    Question {currentQuestion + 1} of {CLARIFY_QUESTIONS.length}
                  </span>
                  <Button type="submit" size="sm" disabled={!inputValue.trim()}>
                    <Send className="h-4 w-4 mr-1" />
                    Continue
                  </Button>
                </div>
              </form>
            </div>
          )}
        </div>

        {/* Right: Output Panel */}
        {output && (
          <div className="flex-1 min-w-0">
            <PitchDeckOutput 
              output={output} 
              onAction={handleAction}
              template={selectedTemplate}
            />
          </div>
        )}
      </div>
    </div>
  );
}
