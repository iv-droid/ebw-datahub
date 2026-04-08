import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, ArrowLeft, Loader2, Play, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

interface Message {
  role: 'user' | 'assistant';
  content: string;
  videoEmbed?: {
    videoId: string;
    title: string;
    embedUrl: string;
  };
}

interface AssessmentData {
  journey_stage: string;
  readiness: string;
  motivations?: string[];
  focus_area: string;
  business_duration: number;
  revenue_level: number;
  prior_experience: string;
  prior_revenue_level?: number;
  business_goal: number;
  biggest_challenge?: string;
  superpower?: string;
  pitch_confidence?: number;
  skill_to_develop?: string;
  network_strength?: number;
}

interface FounderScores {
  vision: number;
  financial_goals: number;
  game_plan: number;
  deal_maker_mindset: number;
  coachability: number;
  execution: number;
  leadership_growth: number;
  determination: number;
  networking: number;
  confidence: number;
  accountability: number;
  pitching: number;
  sales: number;
  team_building: number;
  delegating: number;
  financial_fluency: number;
}

interface BusinessScores {
  revenue: number;
  profitability: number;
  recurring_revenue: number;
  marketing_lift: number;
  customer_satisfaction: number;
  sales_conversion: number;
  team_capacity: number;
  ops_efficiency: number;
  market_position: number;
  scalability: number;
}

export interface AssessmentResult {
  data: AssessmentData;
  founderScores?: FounderScores;
  businessScores?: BusinessScores;
  assessmentType: 'lite' | 'full';
}

interface ConversationalAssessmentProps {
  assessmentType?: 'lite' | 'full';
  onComplete: (result: AssessmentResult) => void;
  onBack: () => void;
}

const INITIAL_MESSAGE = `Hey there! I'm so glad you're here. 

I'm going to walk you through a conversation that will help us understand where you are, what you're building, and how we can best support your journey. Think of this as chatting with a friend who's been in the trenches and genuinely wants to help you succeed.

There are no wrong answers here — just honest ones. Ready to dive in?

**So tell me, where are you on your entrepreneurial journey right now?** Are you still exploring ideas, just getting started, actively growing, preparing to scale, looking to raise capital, or maybe pivoting into something new?`;

export const ConversationalAssessment = ({ assessmentType = 'full', onComplete, onBack }: ConversationalAssessmentProps) => {
  const [messages, setMessages] = useState<Message[]>([
    { role: 'assistant', content: INITIAL_MESSAGE }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [activeVideo, setActiveVideo] = useState<{ videoId: string; title: string; embedUrl: string } | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const sendMessage = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage = input.trim();
    setInput('');
    
    const newMessages: Message[] = [...messages, { role: 'user', content: userMessage }];
    setMessages(newMessages);
    setIsLoading(true);

    try {
      const { data, error } = await supabase.functions.invoke('assessment-chat', {
        body: { 
          messages: newMessages.map(m => ({ role: m.role, content: m.content })),
          assessmentType
        }
      });

      if (error) throw error;

      if (data.error) {
        toast({
          title: "Oops!",
          description: data.error,
          variant: "destructive"
        });
        setIsLoading(false);
        return;
      }

      if (data.type === 'assessment_complete') {
        // Show final message then complete
        setMessages(prev => [...prev, { 
          role: 'assistant', 
          content: data.message || "Perfect! I have everything I need. Let me calculate your results..." 
        }]);
        
        setTimeout(() => {
          onComplete({
            data: data.data,
            founderScores: data.founderScores,
            businessScores: data.businessScores,
            assessmentType: data.assessmentType || assessmentType
          });
        }, 2000);
      } else if (data.type === 'learning_video') {
        // Show video inline with message
        setMessages(prev => [...prev, { 
          role: 'assistant', 
          content: data.message,
          videoEmbed: {
            videoId: data.videoId,
            title: data.videoTitle,
            embedUrl: data.embedUrl
          }
        }]);
      } else {
        setMessages(prev => [...prev, { role: 'assistant', content: data.content }]);
      }
    } catch (error) {
      console.error('Chat error:', error);
      toast({
        title: "Connection issue",
        description: "Let me try that again...",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
      inputRef.current?.focus();
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div className="min-h-screen bg-white flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-white/90 backdrop-blur-sm border-b border-slate-200">
        <div className="max-w-3xl mx-auto px-4 py-4 flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={onBack}
            className="shrink-0 text-slate-600 hover:text-slate-900 hover:bg-slate-100"
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div className="flex-1">
            <h1 className="font-display text-lg font-semibold text-slate-900">
              Your Journey Assessment
            </h1>
            <p className="text-sm text-slate-500">
              A conversation to understand where you are and where you're going
            </p>
          </div>
        </div>
      </header>

      {/* Messages */}
      <main className="flex-1 overflow-y-auto px-4 py-6">
        <div className="max-w-3xl mx-auto space-y-6">
          <AnimatePresence mode="popLayout">
            {messages.map((message, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.3 }}
                className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-5 py-4 ${
                    message.role === 'user'
                      ? 'bg-indigo-600 text-white rounded-br-md'
                      : 'bg-slate-50 border border-slate-200 rounded-bl-md'
                  }`}
                >
                  <div className="prose prose-sm max-w-none">
                    {message.content.split('\n').map((line, i) => {
                      const parts = line.split(/(\*\*.*?\*\*)/g);
                      return (
                        <p key={i} className={`${i > 0 ? 'mt-2' : ''} ${message.role === 'user' ? 'text-white' : 'text-slate-700'}`}>
                          {parts.map((part, j) => {
                            if (part.startsWith('**') && part.endsWith('**')) {
                              return <strong key={j} className={message.role === 'user' ? 'text-white' : 'text-slate-900'}>{part.slice(2, -2)}</strong>;
                            }
                            return part;
                          })}
                        </p>
                      );
                    })}
                  </div>
                  
                  {/* Video Embed */}
                  {message.videoEmbed && (
                    <div className="mt-4">
                      <div className="rounded-lg overflow-hidden border border-slate-200 bg-black">
                        <div className="aspect-video relative">
                          {activeVideo?.videoId === message.videoEmbed.videoId ? (
                            <>
                              <iframe
                                src={`${message.videoEmbed.embedUrl}?autoplay=1`}
                                className="absolute inset-0 w-full h-full"
                                allow="autoplay; fullscreen"
                                allowFullScreen
                              />
                              <button
                                onClick={() => setActiveVideo(null)}
                                className="absolute top-2 right-2 p-2 bg-black/50 rounded-full text-white hover:bg-black/70 transition-colors z-10"
                              >
                                <X className="h-4 w-4" />
                              </button>
                            </>
                          ) : (
                            <button
                              onClick={() => setActiveVideo(message.videoEmbed!)}
                              className="absolute inset-0 w-full h-full flex flex-col items-center justify-center bg-slate-900 hover:bg-slate-800 transition-colors group"
                            >
                              <div className="w-16 h-16 rounded-full bg-indigo-600 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                                <Play className="h-8 w-8 text-white ml-1" />
                              </div>
                              <span className="text-white font-medium">{message.videoEmbed.title}</span>
                              <span className="text-slate-400 text-sm mt-1">Click to watch</span>
                            </button>
                          )}
                        </div>
                      </div>
                      <p className="text-xs text-slate-500 mt-2 text-center">
                        Take your time watching. When you're ready, just respond below to continue.
                      </p>
                    </div>
                  )}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
          
          {isLoading && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex justify-start"
            >
              <div className="bg-slate-50 border border-slate-200 rounded-2xl rounded-bl-md px-5 py-4">
                <div className="flex items-center gap-2 text-slate-500">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span className="text-sm">Thinking...</span>
                </div>
              </div>
            </motion.div>
          )}
          
          <div ref={messagesEndRef} />
        </div>
      </main>

      {/* Input */}
      <footer className="sticky bottom-0 bg-white/90 backdrop-blur-sm border-t border-slate-200 px-4 py-4">
        <div className="max-w-3xl mx-auto flex gap-3">
          <Input
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Type your response..."
            disabled={isLoading}
            className="flex-1 bg-white border-slate-300 text-slate-900 placeholder:text-slate-400 focus-visible:ring-indigo-500"
          />
          <Button
            onClick={sendMessage}
            disabled={!input.trim() || isLoading}
            size="icon"
            className="shrink-0 bg-indigo-600 hover:bg-indigo-700 text-white"
          >
            <Send className="h-4 w-4" />
          </Button>
        </div>
      </footer>
    </div>
  );
};