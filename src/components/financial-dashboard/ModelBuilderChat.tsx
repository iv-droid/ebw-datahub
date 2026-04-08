/**
 * Model Builder Chat
 * AI-powered chat interface for building financial model blueprints
 */

import { useState, useRef, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { useAgentGateway, type ModelBuilderChatData } from '@/hooks/useAgentGateway';
import { supabase } from '@/integrations/supabase/client';
import { 
  Sparkles, 
  Send, 
  Loader2, 
  CheckCircle2, 
  Wand2,
  ChevronRight,
} from 'lucide-react';

interface Message {
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

interface ModelBuilderChatProps {
  businessConfigId: string;
  onComplete: (blueprintId: string) => void;
  onCancel?: () => void;
}

export function ModelBuilderChat({ businessConfigId, onComplete, onCancel }: ModelBuilderChatProps) {
  const { toast } = useToast();
  const { modelBuilderChat, invoke } = useAgentGateway<ModelBuilderChatData>();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [context, setContext] = useState<any>(null);
  const [blueprint, setBlueprint] = useState<any>(null);
  const [isSaving, setIsSaving] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Auto-start conversation
  useEffect(() => {
    if (messages.length === 0) {
      sendMessage("Let's build my financial model", true);
    }
  }, []);

  // Auto-scroll to bottom
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const sendMessage = async (text: string, isInitial = false) => {
    if (!text.trim() && !isInitial) return;

    const userMessage: Message = {
      role: 'user',
      content: text,
      timestamp: new Date(),
    };

    if (!isInitial) {
      setMessages(prev => [...prev, userMessage]);
    }
    setInput('');
    setIsLoading(true);

    try {
      // Use agent gateway instead of direct function call
      const response = await modelBuilderChat(businessConfigId, text, context);

      if (!response.success) {
        throw new Error(response.error || 'Failed to get response');
      }

      const data = response.data as ModelBuilderChatData & { 
        blueprint?: any; 
        next_question?: string;
        required_fields_remaining?: string[];
      };
      
      // Update context for conversation continuity
      if (data?.context) {
        setContext(data.context);
      }
      
      // Check for blueprint in response
      if (data?.blueprint) {
        setBlueprint(data.blueprint);
      }

      // Build response message - include next_question if available
      let responseText = data?.response || 'Tell me about your business model.';
      if (data?.next_question && !responseText.includes(data.next_question)) {
        responseText += `\n\n${data.next_question}`;
      }

      const assistantMessage: Message = {
        role: 'assistant',
        content: responseText,
        timestamp: new Date(),
      };

      setMessages(prev => [...prev, assistantMessage]);
    } catch (error) {
      console.error('Chat error:', error);
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to send message',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveBlueprint = async () => {
    if (!blueprint) return;

    setIsSaving(true);
    try {
      // Use agent gateway for saving blueprint
      const response = await invoke({
        agent: 'model_builder',
        capability: 'generate_blueprint',
        business_config_id: businessConfigId,
      });

      if (!response.success) {
        throw new Error(response.error || 'Failed to save blueprint');
      }

      const data = response.data as { blueprint_id?: string; blueprint?: any };
      
      toast({
        title: 'Blueprint Saved!',
        description: 'Your financial model is ready with Advanced mode enabled.',
      });

      onComplete(data?.blueprint_id || businessConfigId);
    } catch (error) {
      console.error('Save error:', error);
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to save blueprint',
        variant: 'destructive',
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey && !isLoading) {
      e.preventDefault();
      sendMessage(input);
    }
  };

  return (
    <Card className="max-w-2xl mx-auto">
      <CardHeader className="pb-3">
        <div className="flex items-center gap-2">
          <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
            <Wand2 className="h-5 w-5 text-primary" />
          </div>
          <div>
            <CardTitle className="text-lg">AI Model Builder</CardTitle>
            <CardDescription>
              Building your personalized financial model blueprint
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-4">
        {/* Messages */}
        <ScrollArea 
          ref={scrollRef}
          className="h-[400px] pr-4"
        >
          <div className="space-y-4">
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
                  <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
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
          </div>
        </ScrollArea>

        {/* Blueprint Preview */}
        {blueprint && (
          <div className="border rounded-lg p-4 bg-primary/5 space-y-3">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 text-green-600" />
              <span className="font-medium">Model Blueprint Ready</span>
            </div>
            
            <div className="flex flex-wrap gap-2">
              {Object.entries(blueprint.modules || {})
                .filter(([_, enabled]) => enabled)
                .map(([key]) => (
                  <Badge key={key} variant="secondary">
                    {key.replace(/_/g, ' ')}
                  </Badge>
                ))
              }
            </div>

            <Button 
              onClick={handleSaveBlueprint} 
              disabled={isSaving}
              className="w-full gap-2"
            >
              {isSaving ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Sparkles className="h-4 w-4" />
              )}
              Activate Model Blueprint
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        )}

        {/* Input */}
        {!blueprint && (
          <div className="flex gap-2">
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Type your response..."
              disabled={isLoading}
            />
            <Button 
              onClick={() => sendMessage(input)} 
              disabled={isLoading || !input.trim()}
              size="icon"
            >
              {isLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4" />
              )}
            </Button>
          </div>
        )}

        {/* Cancel */}
        {onCancel && !blueprint && (
          <Button variant="ghost" size="sm" onClick={onCancel} className="w-full">
            Cancel
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
