import { useState, useRef, useEffect } from 'react';
import { Send, Sparkles, DollarSign, Building2, TrendingUp, Calendar, Heart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { BRANDING } from '@/config/branding';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  CFOAgentInput, 
  CFOMessage, 
  CFOAgentState, 
  BusinessType, 
  RevenueModel, 
  TimeHorizon,
  CFOAgentOutput,
  EditableAssumptions
} from './types';
import { CFOScenarioOutput } from './CFOScenarioOutput';
import { generateCFOOutput, DEFAULT_ASSUMPTIONS } from './cfoEngine';
import { useCFOOutputSafe } from '@/contexts/CFOOutputContext';

interface CFOAgentChatProps {
  userName: string;
  onRouteToContext: (context: string) => void;
}

// Quick input buttons for common business types
const BUSINESS_TYPE_OPTIONS: { value: BusinessType; label: string; icon: typeof Building2 }[] = [
  { value: 'services', label: 'Services', icon: Building2 },
  { value: 'retail_dtc', label: 'Retail / DTC', icon: Building2 },
  { value: 'saas_subscription', label: 'SaaS / Subscription', icon: TrendingUp },
  { value: 'real_estate', label: 'Real Estate', icon: Building2 },
];

const REVENUE_MODEL_OPTIONS: { value: RevenueModel; label: string }[] = [
  { value: 'subscription', label: 'Subscription' },
  { value: 'one_time', label: 'One-time sales' },
  { value: 'project_based', label: 'Project-based' },
  { value: 'membership', label: 'Membership' },
  { value: 'mixed', label: 'Mixed / Multiple' },
];

export function CFOAgentChat({ userName, onRouteToContext }: CFOAgentChatProps) {
  const [messages, setMessages] = useState<CFOMessage[]>([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [agentState, setAgentState] = useState<CFOAgentState>('collecting_basics');
  const [collectedData, setCollectedData] = useState<Partial<CFOAgentInput>>({});
  const [currentQuestion, setCurrentQuestion] = useState<string>('business_name');
  const [output, setOutput] = useState<CFOAgentOutput | null>(null);
  const [customAssumptions, setCustomAssumptions] = useState<EditableAssumptions>(DEFAULT_ASSUMPTIONS);
  const inputRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  
  // Push output to global context for Documents panel
  const cfoOutputContext = useCFOOutputSafe();

  // Core question flow
  const coreQuestionFlow: { key: keyof CFOAgentInput; question: string; type: 'text' | 'select' | 'number' }[] = [
    { key: 'business_name', question: "Let's start with the basics. What's the name of your business or project?", type: 'text' },
    { key: 'business_type', question: "What type of business is this?", type: 'select' },
    { key: 'revenue_model', question: "How do you primarily make money?", type: 'select' },
    { key: 'current_monthly_revenue', question: "What's your current monthly revenue? (It's okay if it's $0 — we'll work with that.)", type: 'number' },
    { key: 'current_monthly_expenses', question: "What are your current monthly operating expenses?", type: 'number' },
    { key: 'time_horizon', question: "How far out should we project? (3, 6, or 12 months)", type: 'select' },
    { key: 'cash_on_hand', question: "Roughly how much cash do you have on hand right now?", type: 'number' },
  ];

  // Optional questions based on revenue model
  const getOptionalQuestions = (revenueModel?: RevenueModel): { key: keyof CFOAgentInput; question: string; type: 'text' | 'select' | 'number' }[] => {
    const optional: { key: keyof CFOAgentInput; question: string; type: 'text' | 'select' | 'number' }[] = [
      { key: 'margin_percent', question: "(Optional) What's your rough gross margin percentage? Skip if unsure.", type: 'number' },
    ];

    if (revenueModel === 'subscription' || revenueModel === 'membership') {
      optional.push(
        { key: 'monthly_churn_rate', question: "(Optional) What's your average monthly churn rate? Skip if unsure.", type: 'number' }
      );
    } else if (revenueModel === 'one_time' || revenueModel === 'project_based') {
      optional.push(
        { key: 'avg_order_value', question: "(Optional) What's your average order/project value? Skip if unsure.", type: 'number' }
      );
    }

    return optional;
  };

  // Build dynamic question flow
  const [questionFlow, setQuestionFlow] = useState(coreQuestionFlow);

  // Initialize with opening message - IV branded
  useEffect(() => {
    const initialMessage: CFOMessage = {
      id: 'opening',
      role: 'assistant',
      content: `Hi ${userName}! I'm here to help you understand your numbers and build a clear financial picture.\n\nThe goal is simple: replace uncertainty with visibility. We'll create scenarios that show you exactly where you stand and what moves matter most.\n\nNo shame if numbers are rough — we'll work with what you have.`,
      timestamp: new Date(),
    };
    setMessages([initialMessage]);

    // Ask first question after a brief delay
    setTimeout(() => {
      askQuestion('business_name');
    }, 1000);
  }, [userName]);

  // Auto-scroll
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  // Update question flow when revenue model is selected
  useEffect(() => {
    if (collectedData.revenue_model) {
      const optionalQuestions = getOptionalQuestions(collectedData.revenue_model);
      setQuestionFlow([...coreQuestionFlow, ...optionalQuestions]);
    }
  }, [collectedData.revenue_model]);

  const askQuestion = (questionKey: string) => {
    const questionConfig = questionFlow.find(q => q.key === questionKey);
    if (!questionConfig) return;

    setIsTyping(true);
    setTimeout(() => {
      const msg: CFOMessage = {
        id: `q-${questionKey}`,
        role: 'assistant',
        content: questionConfig.question,
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, msg]);
      setCurrentQuestion(questionKey);
      setIsTyping(false);
    }, 500);
  };

  const processAnswer = (answer: string, questionKey: string) => {
    const questionConfig = questionFlow.find(q => q.key === questionKey);
    if (!questionConfig) return;

    // Handle skip for optional questions
    if (answer.toLowerCase() === 'skip' || answer.trim() === '') {
      const currentIndex = questionFlow.findIndex(q => q.key === questionKey);
      const nextQuestion = questionFlow[currentIndex + 1];
      
      if (nextQuestion) {
        askQuestion(nextQuestion.key);
      } else {
        generateScenarios(collectedData as CFOAgentInput);
      }
      return;
    }

    // Parse and validate the answer
    let parsedValue: any = answer;
    if (questionConfig.type === 'number') {
      // Extract numbers from text like "$50,000" or "50k"
      const cleanedInput = answer.replace(/[$,]/g, '').toLowerCase();
      if (cleanedInput.includes('k')) {
        parsedValue = parseFloat(cleanedInput.replace('k', '')) * 1000;
      } else if (cleanedInput.includes('m')) {
        parsedValue = parseFloat(cleanedInput.replace('m', '')) * 1000000;
      } else {
        parsedValue = parseFloat(cleanedInput) || 0;
      }
    }

    // Update collected data
    const newData = { ...collectedData, [questionKey]: parsedValue };
    setCollectedData(newData);

    // Find next question
    const currentIndex = questionFlow.findIndex(q => q.key === questionKey);
    
    // If we just answered revenue_model, we need to add optional questions
    if (questionKey === 'revenue_model') {
      const optionalQuestions = getOptionalQuestions(parsedValue as RevenueModel);
      const updatedFlow = [...coreQuestionFlow, ...optionalQuestions];
      setQuestionFlow(updatedFlow);
      
      const nextQuestion = updatedFlow[currentIndex + 1];
      if (nextQuestion) {
        askQuestion(nextQuestion.key);
      } else {
        generateScenarios(newData as CFOAgentInput);
      }
      return;
    }

    const nextQuestion = questionFlow[currentIndex + 1];
    if (nextQuestion) {
      askQuestion(nextQuestion.key);
    } else {
      // All questions answered - generate output
      generateScenarios(newData as CFOAgentInput);
    }
  };

  const generateScenarios = async (data: CFOAgentInput) => {
    setAgentState('generating');
    setIsTyping(true);

    // Add generating message
    const generatingMsg: CFOMessage = {
      id: 'generating',
      role: 'assistant',
      content: "Perfect! I have everything I need. Let me build your financial scenarios...\n\nI'm creating three views: Conservative (playing it safe), Base Case (realistic expectations), and Growth (if things go well).",
      timestamp: new Date(),
    };
    setMessages(prev => [...prev, generatingMsg]);

    // Simulate generation time
    setTimeout(() => {
      const generatedOutput = generateCFOOutput(data, customAssumptions);
      setOutput(generatedOutput);
      // Push to global context for Documents panel to pick up
      if (cfoOutputContext) {
        cfoOutputContext.setLastOutput(generatedOutput);
      }
      setAgentState('presenting');
      setIsTyping(false);

      // Add completion message
      const completeMsg: CFOMessage = {
        id: 'complete',
        role: 'assistant',
        content: "Here's your financial scenario report. Take a look at the summary and scenarios. I've highlighted the key insights and what investors will likely ask about.\n\nRemember: these are modeled projections based on your inputs and standard assumptions. You can adjust the assumptions anytime to refine the model.",
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, completeMsg]);

      // Add the routing question after a brief pause
      setTimeout(() => {
        const targetRevenue = data.current_monthly_revenue > 0 
          ? Math.ceil(data.current_monthly_revenue * 2 / 1000) * 1000 
          : 10000;
        
        const routingMsg: CFOMessage = {
          id: 'routing-question',
          role: 'assistant',
          content: `If I were sitting next to you as your CFO, here's what I'd suggest we do next:\n\n• Improve your runway\n• Map a path to $${targetRevenue.toLocaleString()}/month\n• Turn this into investor-ready materials\n\nWhere do you want to start?`,
          timestamp: new Date(),
        };
        setMessages(prev => [...prev, routingMsg]);
      }, 1500);
    }, 2000);
  };

  // Next step routing options
  const NEXT_STEP_OPTIONS = [
    { label: "Improve my runway", context: 'MONEY_SCENARIO', icon: TrendingUp },
    { label: "Path to more revenue", context: 'FIND_CUSTOMERS', icon: DollarSign },
    { label: "Investor-ready deck", context: 'PITCH_DECK', icon: Sparkles },
  ];

  const handleSend = () => {
    if (!input.trim()) return;

    const userMessage: CFOMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: input.trim(),
      timestamp: new Date(),
    };
    setMessages(prev => [...prev, userMessage]);
    const answer = input.trim();
    setInput('');

    processAnswer(answer, currentQuestion);
  };

  const handleQuickSelect = (value: string) => {
    const userMessage: CFOMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: value,
      timestamp: new Date(),
    };
    setMessages(prev => [...prev, userMessage]);
    processAnswer(value, currentQuestion);
  };

  const handleAction = (action: string) => {
    onRouteToContext(action);
  };

  const handleAssumptionsChange = (newAssumptions: EditableAssumptions) => {
    setCustomAssumptions(newAssumptions);
    // Regenerate output with new assumptions
    if (collectedData.business_name) {
      const regeneratedOutput = generateCFOOutput(collectedData as CFOAgentInput, newAssumptions);
      setOutput(regeneratedOutput);
      // Push to global context for Documents panel
      if (cfoOutputContext) {
        cfoOutputContext.setLastOutput(regeneratedOutput);
      }
    }
  };

  // Render quick select buttons based on current question
  const renderQuickSelects = () => {
    // Skip button for optional questions
    const isOptionalQuestion = currentQuestion === 'margin_percent' || 
                               currentQuestion === 'monthly_churn_rate' || 
                               currentQuestion === 'avg_order_value';

    if (currentQuestion === 'business_type') {
      return (
        <div className="flex flex-wrap gap-2 mt-3">
          {BUSINESS_TYPE_OPTIONS.map(opt => (
            <button
              key={opt.value}
              onClick={() => handleQuickSelect(opt.value)}
              className="flex items-center gap-2 px-3 py-2 rounded-lg border bg-card hover:bg-muted transition-colors text-sm"
            >
              <opt.icon className="h-4 w-4" />
              {opt.label}
            </button>
          ))}
        </div>
      );
    }

    if (currentQuestion === 'revenue_model') {
      return (
        <div className="flex flex-wrap gap-2 mt-3">
          {REVENUE_MODEL_OPTIONS.map(opt => (
            <button
              key={opt.value}
              onClick={() => handleQuickSelect(opt.value)}
              className="px-3 py-2 rounded-lg border bg-card hover:bg-muted transition-colors text-sm"
            >
              {opt.label}
            </button>
          ))}
        </div>
      );
    }

    if (currentQuestion === 'time_horizon') {
      return (
        <div className="flex gap-2 mt-3">
          {[3, 6, 12].map(months => (
            <button
              key={months}
              onClick={() => handleQuickSelect(months.toString())}
              className="flex items-center gap-2 px-4 py-2 rounded-lg border bg-card hover:bg-muted transition-colors text-sm"
            >
              <Calendar className="h-4 w-4" />
              {months} months
            </button>
          ))}
        </div>
      );
    }

    if (isOptionalQuestion) {
      return (
        <div className="flex gap-2 mt-3">
          <button
            onClick={() => handleQuickSelect('skip')}
            className="px-4 py-2 rounded-lg border bg-muted/50 hover:bg-muted transition-colors text-sm text-muted-foreground"
          >
            Skip this question
          </button>
        </div>
      );
    }

    return null;
  };

  return (
    <div className="flex-1 flex flex-col lg:flex-row gap-6 p-6 overflow-hidden">
      {/* Chat Area */}
      <div className="flex-1 flex flex-col min-h-0 lg:max-w-xl">
        <ScrollArea className="flex-1" ref={scrollRef}>
          <div className="space-y-4 pb-4">
            <AnimatePresence mode="popLayout">
              {messages.map((message) => (
                <motion.div
                  key={message.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className={cn(
                    "flex",
                    message.role === 'user' ? 'justify-end' : 'justify-start'
                  )}
                >
                  <div className={cn(
                    "max-w-[85%] rounded-2xl px-4 py-3",
                    message.role === 'user' 
                      ? 'bg-primary text-primary-foreground' 
                      : 'bg-muted'
                  )}>
                    {message.role === 'assistant' && (
                      <div className="flex items-center gap-2 mb-2">
                        <Heart className="h-4 w-4 text-primary" />
                        <span className="text-sm font-medium text-primary">{BRANDING.agent.name} — Plan My Money</span>
                      </div>
                    )}
                    <p className="whitespace-pre-wrap text-sm leading-relaxed">
                      {message.content}
                    </p>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>

            {/* Typing indicator */}
            {isTyping && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex justify-start"
              >
                <div className="bg-muted rounded-2xl px-4 py-3">
                  <div className="flex items-center gap-2">
                    <Heart className="h-4 w-4 text-primary" />
                    <div className="flex gap-1">
                      <span className="w-2 h-2 bg-primary/60 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                      <span className="w-2 h-2 bg-primary/60 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                      <span className="w-2 h-2 bg-primary/60 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Quick select buttons */}
            {!isTyping && agentState === 'collecting_basics' && renderQuickSelects()}

            {/* Post-report routing buttons */}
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

        {/* Input area */}
        {agentState !== 'presenting' && (
          <div className="pt-4 border-t bg-background">
            <div className="flex items-center gap-3">
              <Input
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && handleSend()}
                placeholder={
                  currentQuestion.includes('revenue') || currentQuestion.includes('expense') || currentQuestion.includes('cash') || currentQuestion.includes('margin') || currentQuestion.includes('order') || currentQuestion.includes('churn')
                    ? "Enter amount (e.g., $50,000 or 50k)"
                    : "Type your answer..."
                }
                className="flex-1"
                disabled={isTyping}
              />
              <Button onClick={handleSend} disabled={!input.trim() || isTyping}>
                <Send className="h-4 w-4" />
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Output Panel */}
      <div className="flex-1 min-h-0 lg:border-l lg:pl-6">
        {output ? (
          <CFOScenarioOutput 
            output={output} 
            onAction={handleAction}
            assumptions={customAssumptions}
            onAssumptionsChange={handleAssumptionsChange}
          />
        ) : (
          <div className="h-full flex items-center justify-center text-center">
            <div className="space-y-4">
              <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mx-auto">
                <DollarSign className="h-10 w-10 text-primary/50" />
              </div>
              <div>
                <h3 className="font-medium text-muted-foreground">Your Financial Scenario Report</h3>
                <p className="text-sm text-muted-foreground/70">
                  Answer a few questions and I'll generate your financial scenarios here.
                </p>
              </div>

              {/* Progress indicator */}
              <div className="flex justify-center gap-1 pt-4">
                {coreQuestionFlow.map((q, i) => (
                  <div
                    key={q.key}
                    className={cn(
                      "w-2 h-2 rounded-full transition-colors",
                      collectedData[q.key] !== undefined 
                        ? "bg-primary" 
                        : currentQuestion === q.key 
                          ? "bg-primary/50" 
                          : "bg-muted"
                    )}
                  />
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
