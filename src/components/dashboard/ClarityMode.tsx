import { useState, useRef, useEffect } from 'react';
import { Send, Heart, DollarSign, Users, Compass, Sparkles, ArrowRight, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Card, CardContent } from '@/components/ui/card';
import { BRANDING } from '@/config/branding';
import { cn } from '@/lib/utils';
import { useBuildMode, BuildContext } from '@/hooks/useBuildMode';
import { motion, AnimatePresence } from 'framer-motion';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

interface ClaritySnapshot {
  feeling: string[];
  truth: string[];
  focus: string;
  nextStep: { label: string; context: BuildContext };
}

// Clarity categories for gentle prompting
const CLARITY_CATEGORIES = [
  { id: 'money', label: 'Money', icon: DollarSign, color: 'text-green-600 bg-green-100 dark:bg-green-900/30' },
  { id: 'customers', label: 'Customers', icon: Users, color: 'text-blue-600 bg-blue-100 dark:bg-blue-900/30' },
  { id: 'confidence', label: 'Confidence', icon: Heart, color: 'text-pink-600 bg-pink-100 dark:bg-pink-900/30' },
  { id: 'direction', label: 'Direction', icon: Compass, color: 'text-purple-600 bg-purple-100 dark:bg-purple-900/30' },
];

interface ClarityModeProps {
  userName: string;
  onRouteToContext: (context: BuildContext) => void;
}

export function ClarityMode({ userName, onRouteToContext }: ClarityModeProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [showCategories, setShowCategories] = useState(false);
  const [claritySnapshot, setClaritySnapshot] = useState<ClaritySnapshot | null>(null);
  const [conversationStep, setConversationStep] = useState<'opening' | 'listening' | 'reflecting' | 'routing'>('opening');
  const inputRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Initialize with IV's opening message
  useEffect(() => {
    const initialMessage: Message = {
      id: 'opening',
      role: 'assistant',
      content: `I'm really glad you came here, ${userName}.\n\nBefore we do anything tactical — tell me what feels unclear or heavy right now.`,
      timestamp: new Date(),
    };
    setMessages([initialMessage]);
    
    // Show category helpers after a brief delay
    const timer = setTimeout(() => setShowCategories(true), 2000);
    return () => clearTimeout(timer);
  }, [userName]);

  // Auto-scroll to bottom
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  // Focus input
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const handleCategoryClick = (categoryId: string) => {
    const categoryMap: Record<string, string> = {
      money: "I'm feeling uncertain about money and finances",
      customers: "I'm struggling to find or reach customers",
      confidence: "I'm feeling overwhelmed or lacking confidence",
      direction: "I'm not sure what direction to take next",
    };
    setInput(categoryMap[categoryId] || '');
    inputRef.current?.focus();
  };

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMessage: Message = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: input.trim(),
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsTyping(true);
    setShowCategories(false);

    // Simulate IV's response based on conversation step
    setTimeout(() => {
      let response: Message;
      
      if (conversationStep === 'opening') {
        // Step 2: Clarify the real issue
        response = {
          id: `assistant-${Date.now()}`,
          role: 'assistant',
          content: `Thank you for sharing that. What you're feeling makes sense — especially given how much you're carrying.\n\nLet me ask you one thing: if we could solve just one thing today, what would bring the most relief?`,
          timestamp: new Date(),
        };
        setConversationStep('listening');
      } else if (conversationStep === 'listening') {
        // Step 3 & 4: Mirror + Anchor to Blueprint
        response = {
          id: `assistant-${Date.now()}`,
          role: 'assistant',
          content: `I hear you. That's a real challenge, and anyone in your position would feel that way.\n\nThe good news is this is solvable — and we can turn it into a simple plan.\n\nBased on what you've shared and your goals, here's what I'm seeing: the fastest way to restore confidence and momentum is to make progress visible.\n\nWould you like to focus on **stability first** (getting your numbers clear), or **growth first** (finding customers and revenue)?`,
          timestamp: new Date(),
        };
        setConversationStep('reflecting');
      } else {
        // Step 5 & 6: Narrow + Route
        const isGrowthFocused = userMessage.content.toLowerCase().includes('growth') || 
                                userMessage.content.toLowerCase().includes('customer') ||
                                userMessage.content.toLowerCase().includes('revenue');
        
        const recommendedContext: BuildContext = isGrowthFocused ? 'FIND_CUSTOMERS' : 'PLAN_FINANCES';
        const recommendedLabel = isGrowthFocused ? 'Find customers' : 'Plan finances';
        
        response = {
          id: `assistant-${Date.now()}`,
          role: 'assistant',
          content: `Perfect. Here's what I recommend we do right now:\n\n**${isGrowthFocused ? 'Let\'s find you new customers' : 'Let\'s make your numbers visible'}**\n\nIt will take about 10-15 minutes and it will create immediate momentum.\n\nReady to start?`,
          timestamp: new Date(),
        };
        
        // Generate Clarity Snapshot
        setClaritySnapshot({
          feeling: ['Uncertainty about next steps', 'Need for clearer direction'],
          truth: ['You have a solid foundation', 'Progress is closer than it feels', 'One focused action can shift everything'],
          focus: isGrowthFocused ? 'Building customer momentum' : 'Creating financial visibility',
          nextStep: { label: recommendedLabel, context: recommendedContext },
        });
        
        setConversationStep('routing');
      }
      
      setMessages(prev => [...prev, response]);
      setIsTyping(false);
    }, 1500);
  };

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <div className="flex-1 flex flex-col lg:flex-row gap-6 p-6 overflow-hidden">
        {/* Chat Area */}
        <div className="flex-1 flex flex-col min-h-0">
          <ScrollArea className="flex-1" ref={scrollRef}>
            <div className="max-w-2xl mx-auto space-y-4 pb-4">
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
                          <Sparkles className="h-4 w-4 text-primary" />
                          <span className="text-sm font-medium text-primary">{BRANDING.agent.name}</span>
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
                      <Sparkles className="h-4 w-4 text-primary" />
                      <div className="flex gap-1">
                        <span className="w-2 h-2 bg-primary/60 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                        <span className="w-2 h-2 bg-primary/60 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                        <span className="w-2 h-2 bg-primary/60 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* Category helper buttons */}
              <AnimatePresence>
                {showCategories && messages.length === 1 && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="pt-4"
                  >
                    <p className="text-sm text-muted-foreground text-center mb-3">
                      Or if it helps, is it more about:
                    </p>
                    <div className="flex flex-wrap justify-center gap-2">
                      {CLARITY_CATEGORIES.map((cat) => (
                        <button
                          key={cat.id}
                          onClick={() => handleCategoryClick(cat.id)}
                          className={cn(
                            "flex items-center gap-2 px-4 py-2 rounded-full border transition-all hover:scale-105",
                            cat.color
                          )}
                        >
                          <cat.icon className="h-4 w-4" />
                          <span className="text-sm font-medium">{cat.label}</span>
                        </button>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </ScrollArea>

          {/* Input area */}
          <div className="pt-4 border-t bg-background">
            <div className="max-w-2xl mx-auto">
              <div className="flex items-center gap-3">
                <Input
                  ref={inputRef}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && handleSend()}
                  placeholder="Share what's on your mind..."
                  className="flex-1"
                  disabled={isTyping}
                />
                <Button onClick={handleSend} disabled={!input.trim() || isTyping}>
                  <Send className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Clarity Snapshot (right panel) */}
        <AnimatePresence>
          {claritySnapshot && (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="w-full lg:w-80 shrink-0"
            >
              <Card className="border-primary/20 bg-gradient-to-br from-primary/5 to-transparent">
                <CardContent className="p-5">
                  <div className="flex items-center gap-2 mb-4">
                    <CheckCircle2 className="h-5 w-5 text-primary" />
                    <h3 className="font-semibold">Clarity Snapshot</h3>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-2">
                        What you're feeling
                      </p>
                      <ul className="space-y-1">
                        {claritySnapshot.feeling.map((item, i) => (
                          <li key={i} className="text-sm flex items-start gap-2">
                            <span className="text-muted-foreground">•</span>
                            {item}
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div>
                      <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-2">
                        What's true
                      </p>
                      <ul className="space-y-1">
                        {claritySnapshot.truth.map((item, i) => (
                          <li key={i} className="text-sm flex items-start gap-2">
                            <span className="text-primary">✓</span>
                            {item}
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div>
                      <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-2">
                        Today's focus
                      </p>
                      <p className="text-sm font-medium">{claritySnapshot.focus}</p>
                    </div>

                    <Button 
                      className="w-full mt-2" 
                      onClick={() => onRouteToContext(claritySnapshot.nextStep.context)}
                    >
                      {claritySnapshot.nextStep.label}
                      <ArrowRight className="h-4 w-4 ml-2" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}