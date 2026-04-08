/**
 * Business Builder Chat Component
 * Conversational onboarding flow to create business_config
 */

import { useState, useRef, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { useAgentGateway } from '@/hooks/useAgentGateway';
import { 
  Bot, 
  Send, 
  Loader2, 
  Sparkles, 
  Building2, 
  Target, 
  TrendingUp,
  CheckCircle2
} from 'lucide-react';

interface Message {
  role: 'agent' | 'user';
  content: string;
  options?: string[];
  multiSelect?: boolean;
}

interface SessionState {
  current_step: number;
  collected_data: Record<string, string>;
}

interface BusinessBuilderChatProps {
  onComplete?: (businessConfigId: string) => void;
}

export function BusinessBuilderChat({ onComplete }: BusinessBuilderChatProps) {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { businessBuilderAction, isLoading: agentLoading } = useAgentGateway();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [selectedOptions, setSelectedOptions] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [sessionState, setSessionState] = useState<SessionState>({
    current_step: 0,
    collected_data: {},
  });
  const [isComplete, setIsComplete] = useState(false);
  const [createdConfig, setCreatedConfig] = useState<{
    id: string;
    name: string;
    summary: string;
  } | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  // Check if current question allows multi-select (business type step)
  const currentMessage = messages[messages.length - 1];
  const isMultiSelectQuestion = currentMessage?.multiSelect;

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Start the conversation
  useEffect(() => {
    const startConversation = async () => {
      setIsLoading(true);
      try {
        // Add welcome message
        setMessages([{
          role: 'agent',
          content: "Hi! I'm Amber, your Financial Agent. I'll help you set up your financial model in just a few minutes. Let's start by getting to know your business.",
        }]);

        // Get first question via agent gateway
        // Note: businessBuilderAction now properly wraps sessionState into context.session_state
        const response = await businessBuilderAction('get_next_question', sessionState);

        if (!response.success) throw new Error(response.error);

        const data = response.data as { done?: boolean; question?: string; options?: string[]; field?: string };
        if (!data?.done) {
          // Mark business_type as multi-select
          const isMultiSelect = data?.options && data?.question?.toLowerCase().includes('type of business');
          setMessages(prev => [...prev, {
            role: 'agent',
            content: data?.question || 'What is the name of your business?',
            options: data?.options,
            multiSelect: isMultiSelect,
          }]);
        }
      } catch (error) {
        console.error('Start conversation error:', error);
        toast({
          title: 'Error',
          description: 'Failed to start conversation',
          variant: 'destructive',
        });
      } finally {
        setIsLoading(false);
      }
    };

    startConversation();
  }, []);

  const handleSend = async () => {
    // For multi-select, use selectedOptions; otherwise use input
    const messageToSend = isMultiSelectQuestion && selectedOptions.length > 0
      ? selectedOptions.join(', ')
      : input.trim();
    
    if (!messageToSend || isLoading) return;

    setInput('');
    setSelectedOptions([]);
    setMessages(prev => [...prev, { role: 'user', content: messageToSend }]);
    setIsLoading(true);

    try {
      // Process response via agent gateway
      // Note: businessBuilderAction now properly wraps sessionState into context.session_state
      const processResponse = await businessBuilderAction('process_response', sessionState, messageToSend);

      if (!processResponse.success) throw new Error(processResponse.error);

      const processData = processResponse.data as {
        new_state?: SessionState;
        acknowledgment?: string;
        done?: boolean;
      };

      // Update session state
      if (processData?.new_state) {
        setSessionState(processData.new_state);
      }

      // Add acknowledgment
      setMessages(prev => [...prev, {
        role: 'agent',
        content: processData?.acknowledgment || 'Got it!',
      }]);

      // Check if done collecting data
      if (processData?.done) {
        // Build the business config
        setMessages(prev => [...prev, {
          role: 'agent',
          content: "Perfect! Let me set up your financial model...",
        }]);

        const buildResponse = await businessBuilderAction('build_business_config', processData.new_state);

        if (!buildResponse.success) throw new Error(buildResponse.error);

        const buildData = buildResponse.data as {
          business_config_id?: string;
          business_name?: string;
          founder_summary?: string;
          message?: string;
        };

        setIsComplete(true);
        setCreatedConfig({
          id: buildData?.business_config_id || '',
          name: buildData?.business_name || 'Your Business',
          summary: buildData?.founder_summary || buildData?.message || '',
        });

        setMessages(prev => [...prev, {
          role: 'agent',
          content: `🎉 Done! I've created your financial model for ${buildData?.business_name || 'your business'}.\n\n${buildData?.message || ''}`,
        }]);

        toast({
          title: 'Your financial model is ready!',
          description: 'Redirecting to your dashboard...',
        });

        // Notify parent
        if (onComplete && buildData?.business_config_id) {
          onComplete(buildData.business_config_id);
        }
      } else {
        // Get next question
        const nextResponse = await businessBuilderAction('get_next_question', processData?.new_state);

        if (!nextResponse.success) throw new Error(nextResponse.error);

        const nextData = nextResponse.data as {
          done?: boolean;
          question?: string;
          options?: string[];
        };

        if (!nextData?.done) {
          // Small delay for natural feel
          await new Promise(resolve => setTimeout(resolve, 500));
          
          // Mark business_type as multi-select
          const isMultiSelect = nextData?.options && nextData?.question?.toLowerCase().includes('type of business');
          setMessages(prev => [...prev, {
            role: 'agent',
            content: nextData?.question || '',
            options: nextData?.options,
            multiSelect: isMultiSelect,
          }]);
        }
      }
    } catch (error) {
      console.error('Send error:', error);
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to process response',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleOptionClick = (option: string) => {
    if (isMultiSelectQuestion) {
      // Toggle selection for multi-select
      setSelectedOptions(prev => 
        prev.includes(option)
          ? prev.filter(o => o !== option)
          : [...prev, option]
      );
    } else {
      // Single select - put in input field
      setInput(option);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleGoToDashboard = () => {
    if (createdConfig) {
      navigate('/financial-dashboard');
    }
  };

  const progress = Math.round((sessionState.current_step / 7) * 100);

  return (
    <Card className="max-w-2xl mx-auto">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
              <Sparkles className="h-5 w-5 text-primary" />
            </div>
            <div>
              <CardTitle className="text-lg">Amber</CardTitle>
              <CardDescription>
                Your Financial Agent
              </CardDescription>
            </div>
          </div>
          {!isComplete && (
            <Badge variant="outline" className="text-xs">
              {progress}% complete
            </Badge>
          )}
        </div>

        {/* Progress indicators */}
        {!isComplete && (
          <div className="flex items-center gap-2 mt-4">
            <div className={`flex items-center gap-1 text-xs ${sessionState.current_step >= 0 ? 'text-primary' : 'text-muted-foreground'}`}>
              <Building2 className="h-3 w-3" />
              <span>Business</span>
            </div>
            <div className="h-px flex-1 bg-border" />
            <div className={`flex items-center gap-1 text-xs ${sessionState.current_step >= 4 ? 'text-primary' : 'text-muted-foreground'}`}>
              <Target className="h-3 w-3" />
              <span>Goals</span>
            </div>
            <div className="h-px flex-1 bg-border" />
            <div className={`flex items-center gap-1 text-xs ${sessionState.current_step >= 6 ? 'text-primary' : 'text-muted-foreground'}`}>
              <TrendingUp className="h-3 w-3" />
              <span>Target</span>
            </div>
          </div>
        )}
      </CardHeader>

      <CardContent className="p-0">
        {/* Messages */}
        <ScrollArea className="h-[400px] px-4">
          <div className="space-y-4 py-4">
            {messages.map((msg, i) => (
              <div
                key={i}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-lg px-4 py-2 ${
                    msg.role === 'user'
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-muted'
                  }`}
                >
                  {msg.role === 'agent' && (
                    <div className="flex items-center gap-2 mb-1">
                      <Sparkles className="h-3 w-3 text-primary" />
                      <span className="text-xs font-medium text-primary">Amber</span>
                    </div>
                  )}
                  <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
                  
                  {/* Multi-select hint */}
                  {msg.multiSelect && (
                    <p className="text-xs text-muted-foreground mt-1 italic">
                      Select all that apply, then tap send
                    </p>
                  )}
                  
                  {/* Quick options */}
                  {msg.options && (
                    <div className="flex flex-wrap gap-2 mt-3">
                      {msg.options.map((opt) => {
                        const isSelected = selectedOptions.includes(opt);
                        return (
                          <Button
                            key={opt}
                            variant={isSelected ? "default" : "outline"}
                            size="sm"
                            className={`text-xs h-7 ${isSelected ? 'ring-2 ring-primary ring-offset-1' : ''}`}
                            onClick={() => handleOptionClick(opt)}
                          >
                            {opt.replace(/_/g, ' ')}
                          </Button>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            ))}

            {isLoading && (
              <div className="flex justify-start">
                <div className="bg-muted rounded-lg px-4 py-2">
                  <Loader2 className="h-4 w-4 animate-spin" />
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
        </ScrollArea>

        {/* Input or Complete */}
        <div className="p-4 border-t">
          {isComplete ? (
            <Button 
              className="w-full gap-2" 
              onClick={handleGoToDashboard}
            >
              <CheckCircle2 className="h-4 w-4" />
              Go to My Dashboard
            </Button>
          ) : (
            <div className="flex gap-2">
              <Input
                value={isMultiSelectQuestion ? selectedOptions.join(', ') : input}
                onChange={(e) => !isMultiSelectQuestion && setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={isMultiSelectQuestion ? "Select options above..." : "Type your answer..."}
                disabled={isLoading}
                className="flex-1"
                readOnly={isMultiSelectQuestion}
              />
              <Button onClick={handleSend} disabled={isLoading || (!input.trim() && selectedOptions.length === 0)}>
                {isLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Send className="h-4 w-4" />
                )}
              </Button>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
