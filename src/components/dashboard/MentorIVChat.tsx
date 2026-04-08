import { useState, useRef, useEffect } from 'react';
import { Send, MessageCircle, Loader2, X, Minimize2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

interface MentorIVChatProps {
  userName?: string;
}

export const MentorIVChat = ({ userName }: MentorIVChatProps) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const sendMessage = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage: Message = { role: 'user', content: input.trim() };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);
    setIsExpanded(true);

    try {
      const response = await supabase.functions.invoke('mentor-iv-chat', {
        body: { 
          messages: [...messages, userMessage].map(m => ({
            role: m.role,
            content: m.content
          })),
          userName
        }
      });

      if (response.error) {
        throw new Error(response.error.message || 'Failed to get response');
      }

      const data = response.data;
      if (data?.response) {
        setMessages(prev => [...prev, { role: 'assistant', content: data.response }]);
      } else if (data?.error) {
        throw new Error(data.error);
      }
    } catch (error) {
      console.error('Mentor IV error:', error);
      toast.error('Failed to get response from Mentor IV');
      // Remove the user message if we couldn't get a response
      setMessages(prev => prev.slice(0, -1));
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div className={cn(
      "bg-white/80 backdrop-blur-sm border border-gray-200 rounded-xl overflow-hidden transition-all shadow-sm",
      isExpanded ? "h-[400px]" : "h-auto"
    )}>
      {/* Header */}
      <div className="px-4 py-3 border-b border-gray-200 flex items-center justify-between bg-gradient-to-r from-[hsl(173,80%,45%)]/10 to-transparent">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-full bg-[hsl(173,80%,45%)]/20">
            <MessageCircle className="w-5 h-5 text-[hsl(173,80%,45%)]" />
          </div>
          <div>
            <h3 className="font-semibold text-sm text-gray-900">Mentor IV</h3>
            <p className="text-xs text-gray-500">Your 24/7 AI Business Advisor</p>
          </div>
        </div>
        {isExpanded && (
          <Button 
            variant="ghost" 
            size="icon" 
            className="h-8 w-8 hover:bg-gray-100"
            onClick={() => setIsExpanded(false)}
          >
            <Minimize2 className="w-4 h-4 text-gray-600" />
          </Button>
        )}
      </div>

      {/* Messages Area */}
      {isExpanded && (
        <div className="h-[260px] overflow-y-auto p-4 space-y-3 bg-gray-50/50">
          {messages.length === 0 && (
            <div className="text-center text-gray-500 text-sm py-8">
              <p>Hi{userName ? ` ${userName}` : ''}! I'm Mentor IV.</p>
              <p className="mt-1">Ask me anything about building your business.</p>
            </div>
          )}
          {messages.map((msg, i) => (
            <div
              key={i}
              className={cn(
                "max-w-[85%] rounded-xl p-3 text-sm",
                msg.role === 'user' 
                  ? "ml-auto bg-[hsl(173,80%,45%)] text-white" 
                  : "bg-white text-gray-700 border border-gray-200"
              )}
            >
              {msg.content}
            </div>
          ))}
          {isLoading && (
            <div className="flex items-center gap-2 text-gray-500 text-sm">
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Thinking...</span>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>
      )}

      {/* Input Area */}
      <div className="p-4 border-t border-gray-200 bg-white">
        <div className="flex items-center gap-2">
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="What can I help you build today?"
            className="flex-1 bg-gray-50 border-gray-200 focus:border-[hsl(173,80%,45%)]"
            disabled={isLoading}
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="off"
            spellCheck="false"
            name="mentor-iv-chat-input"
            id="mentor-iv-chat-input"
          />
          <Button 
            size="icon" 
            onClick={sendMessage} 
            disabled={!input.trim() || isLoading}
            className="bg-[hsl(173,80%,45%)] hover:bg-[hsl(173,80%,40%)]"
          >
            {isLoading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Send className="w-4 h-4" />
            )}
          </Button>
        </div>
        <p className="text-xs text-gray-500 mt-2">
          See below for what Mentor IV has for you today
        </p>
      </div>
    </div>
  );
};
