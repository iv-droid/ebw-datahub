import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Send, 
  Loader2, 
  Wrench, 
  Wallet, 
  GraduationCap, 
  Calendar, 
  ShoppingBag, 
  Map,
  TrendingUp,
  Users,
  Sparkles,
  Phone,
  PhoneOff
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { MentorIVVoiceAgent } from './MentorIVVoiceAgent';
import { useAuth } from '@/hooks/useAuth';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

interface SuggestionTile {
  icon: React.ElementType;
  label: string;
  prompt: string;
  color: string;
  route?: string;
}

const suggestionTiles: SuggestionTile[] = [
  {
    icon: Wrench,
    label: 'Start building',
    prompt: 'Help me start building my project. What should I focus on first?',
    color: 'bg-card-orange',
    route: '/builder'
  },
  {
    icon: Wallet,
    label: 'Check My Wallet',
    prompt: 'Show me my BANXX account summary and how I can grow my balance.',
    color: 'bg-card-navy',
    route: '/wallet'
  },
  {
    icon: GraduationCap,
    label: 'Learn something',
    prompt: 'What courses or learning paths do you recommend for me in ONE University?',
    color: 'bg-gradient-to-br from-[hsl(30,90%,65%)] to-[hsl(25,85%,55%)]',
    route: '/university'
  },
  {
    icon: Calendar,
    label: 'Daily Check In!',
    prompt: 'What meetings or deadlines do I have coming up?',
    color: 'bg-card-pink',
    route: '/accountability'
  },
  {
    icon: TrendingUp,
    label: 'Ways to earn',
    prompt: 'What are all the ways I can earn more through the platform?',
    color: 'bg-gradient-to-br from-[hsl(45,90%,50%)] to-[hsl(24,95%,53%)]',
    route: '/earn'
  },
  {
    icon: Users,
    label: 'Find matches',
    prompt: 'Who are my best matches for networking and collaboration today?',
    color: 'bg-card-teal',
    route: '/network'
  },
  {
    icon: ShoppingBag,
    label: 'Host or list',
    prompt: 'How can I host a show or list my offerings on The ONEBoard?',
    color: 'bg-card-teal',
    route: '/osn'
  },
  {
    icon: Map,
    label: 'ONEBlueprint',
    prompt: 'Help me review my ONE Blueprint and next steps for my 12-month plan.',
    color: 'bg-card-orange',
    route: '/blueprint'
  }
];

interface ChatFirstMentorIVProps {
  userName?: string;
}

export const ChatFirstMentorIV = ({ userName }: ChatFirstMentorIVProps) => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showVoiceMode, setShowVoiceMode] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Handle transcripts from voice agent
  const handleVoiceTranscript = (text: string, role: 'user' | 'assistant') => {
    setMessages(prev => [...prev, { role, content: text }]);
  };

  const sendMessage = async (messageText?: string) => {
    const text = messageText || input.trim();
    if (!text || isLoading) return;

    const userMessage: Message = { role: 'user', content: text };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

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
      setMessages(prev => prev.slice(0, -1));
    } finally {
      setIsLoading(false);
    }
  };

  const handleTileClick = (tile: SuggestionTile) => {
    if (tile.route) {
      navigate(tile.route);
    } else {
      sendMessage(tile.prompt);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const showSuggestions = messages.length === 0 && !showVoiceMode;

  return (
    <div className="flex flex-col h-full bg-white/60 backdrop-blur-sm rounded-2xl border border-gray-200/60 overflow-hidden shadow-sm">
      {/* Header */}
      <div className="px-5 py-4 border-b border-gray-100 bg-gradient-to-r from-[hsl(173,80%,45%)]/5 to-transparent">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-[hsl(173,80%,45%)]/15">
              <Sparkles className="w-5 h-5 text-[hsl(173,80%,45%)]" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">Mentor IV</h3>
              <p className="text-xs text-gray-500">Your 24/7 AI Business Advisor</p>
            </div>
          </div>
          
          {/* Voice Mode Toggle */}
          <Button
            onClick={() => setShowVoiceMode(!showVoiceMode)}
            variant={showVoiceMode ? "default" : "outline"}
            size="sm"
            className={cn(
              "gap-2",
              showVoiceMode && "bg-[hsl(173,80%,45%)] hover:bg-[hsl(173,80%,40%)]"
            )}
          >
            {showVoiceMode ? (
              <>
                <PhoneOff className="w-4 h-4" />
                Exit Voice
              </>
            ) : (
              <>
                <Phone className="w-4 h-4" />
                Voice Call
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 overflow-y-auto p-5 space-y-4 flex flex-col">
        {showVoiceMode ? (
          /* Voice Agent Mode */
          <div className="flex-1 flex flex-col items-center justify-center">
            <div className="text-center mb-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-1">
                Talk with Mentor IV
              </h2>
              <p className="text-sm text-gray-500">
                Have a real conversation with your AI business advisor
              </p>
            </div>
            <MentorIVVoiceAgent 
              userName={userName}
              userId={user?.id}
              onTranscript={handleVoiceTranscript}
            />
          </div>
        ) : showSuggestions ? (
          <div className="flex-1 flex flex-col">
            {/* Welcome Message */}
            <div className="text-center pt-2 pb-2">
              <h2 className="text-xl md:text-2xl font-display font-bold text-gray-900 mb-1">
                Hi{userName ? `, ${userName}` : ''}! How can I help you today?
              </h2>
            </div>

            {/* Chat Input - Right Under Greeting */}
            <div className="max-w-2xl mx-auto w-full px-2 mb-4">
              <div className="flex items-center gap-2 bg-white rounded-2xl shadow-lg border border-gray-200 p-2">
                {/* Voice Call Button */}
                <Button
                  onClick={() => setShowVoiceMode(true)}
                  size="icon"
                  variant="ghost"
                  className="rounded-xl h-12 w-12 shrink-0 hover:bg-[hsl(173,80%,45%)]/10 text-[hsl(173,80%,45%)]"
                  title="Start voice call"
                >
                  <Phone className="w-5 h-5" />
                </Button>
                
                <Input
                  ref={inputRef}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Type your question or tap the phone to talk..."
                  className="flex-1 bg-transparent border-0 focus-visible:ring-0 text-base md:text-lg h-12 placeholder:text-gray-400"
                  disabled={isLoading}
                />
                
                <Button
                  onClick={() => sendMessage()}
                  disabled={!input.trim() || isLoading}
                  size="icon"
                  className="bg-[hsl(173,80%,45%)] hover:bg-[hsl(173,80%,40%)] text-white rounded-xl h-12 w-12 shrink-0"
                >
                  <Send className="w-5 h-5" />
                </Button>
              </div>
            </div>

            {/* Quick Actions Label */}
            <div className="text-center mb-3">
              <p className="text-gray-600 text-sm font-medium">
                👇 Or tap one of these quick actions:
              </p>
            </div>

            {/* Suggestion Tiles Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 max-w-4xl mx-auto w-full px-2">
              {suggestionTiles.map((tile) => (
                <button
                  key={tile.label}
                  onClick={() => handleTileClick(tile)}
                  className={cn(
                    "p-5 rounded-2xl text-left transition-all hover:scale-[1.03] hover:shadow-lg active:scale-[0.98] group shadow-md",
                    tile.color
                  )}
                >
                  <tile.icon className="w-6 h-6 text-white mb-2" />
                  <p className="text-sm md:text-base font-semibold text-white leading-tight">{tile.label}</p>
                </button>
              ))}
            </div>
          </div>
        ) : (
          /* Chat Messages */
          <>
            {messages.map((msg, i) => (
              <div
                key={i}
                className={cn(
                  "max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed",
                  msg.role === 'user' 
                    ? "ml-auto bg-[hsl(173,80%,45%)] text-white" 
                    : "bg-gray-100 text-gray-800"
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
          </>
        )}
      </div>

      {/* Quick Actions (shown when in conversation) */}
      {!showVoiceMode && !showSuggestions && messages.length > 0 && (
        <div className="px-5 py-2 border-t border-gray-100 bg-gray-50/50">
          <div className="flex gap-2 overflow-x-auto pb-1">
            {suggestionTiles.map((tile) => (
              <button
                key={tile.label}
                onClick={() => tile.route && navigate(tile.route)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-gray-200 text-xs text-gray-600 hover:bg-gray-50 whitespace-nowrap transition-colors"
              >
                <tile.icon className="w-3.5 h-3.5" />
                {tile.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Input Area - Only shown when in text conversation mode */}
      {!showVoiceMode && !showSuggestions && (
        <div className="p-4 border-t border-gray-100 bg-white">
          <div className="flex items-center gap-2">
            {/* Voice Call Button */}
            <Button
              onClick={() => setShowVoiceMode(true)}
              size="icon"
              variant="ghost"
              className="rounded-xl h-12 w-12 shrink-0 hover:bg-[hsl(173,80%,45%)]/10 text-[hsl(173,80%,45%)]"
              title="Start voice call"
            >
              <Phone className="w-5 h-5" />
            </Button>
            
            <Input
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask Mentor IV anything..."
              className="flex-1 bg-gray-50 border-gray-200 focus:bg-white transition-colors text-base h-12"
              disabled={isLoading}
            />
            
            <Button
              onClick={() => sendMessage()}
              disabled={!input.trim() || isLoading}
              size="icon"
              className="bg-[hsl(173,80%,45%)] hover:bg-[hsl(173,80%,40%)] text-white rounded-xl h-12 w-12"
            >
              <Send className="w-5 h-5" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};
