/**
 * ConversationalShell
 * 
 * A conversation-first dashboard where Mentor IV asks questions,
 * listens, and responds naturally — like texting a smart friend.
 */

import { useState, useRef, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Send, Loader2, Sparkles, Phone, PhoneOff,
  Award, Wallet, GraduationCap, Calendar,
  TrendingUp, Users, Map, Wrench, LogOut,
  User, ChevronDown, ChevronUp
} from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { useAuth } from '@/hooks/useAuth';
import { useQuery } from '@tanstack/react-query';
import { MentorIVVoiceAgent } from './MentorIVVoiceAgent';
import { CommandCenterPanels } from './CommandCenterPanels';
import { BadgeDisplay } from '@/components/BadgeDisplay';
import type { BeltColor } from '@/types/assessment';
import type { EntrepreneurType } from '@/lib/badgeUtils';

function mapUserType(
  priorExpType: string | null | undefined,
  userType: string | null | undefined
): EntrepreneurType {
  switch (userType) {
    case 'entrepreneur_proven': return 'Proven';
    case 'entrepreneur_serial': return 'Serial';
    case 'entrepreneur_executive':
    case 'corporate_leader': return 'Executive Turned';
  }
  switch (priorExpType) {
    case 'serial_entrepreneur_exit': return 'Proven';
    case 'executive_pnl': return 'Executive Turned';
    default: return 'First Time';
  }
}

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

interface QuickAction {
  icon: React.ElementType;
  label: string;
  prompt?: string;
  route?: string;
  color: string;
}

const QUICK_ACTIONS: QuickAction[] = [
  { icon: Wrench, label: 'Build My Profile', route: '/builder', color: 'from-primary to-primary/80' },
  { icon: Wallet, label: 'My Wallet', route: '/wallet', color: 'from-amber-500 to-orange-500' },
  { icon: GraduationCap, label: 'ONE University', route: '/university', color: 'from-blue-500 to-indigo-500' },
  { icon: Calendar, label: 'Daily Check-In', route: '/accountability', color: 'from-pink-500 to-rose-500' },
  { icon: TrendingUp, label: 'Ways to Earn', route: '/earn', color: 'from-emerald-500 to-teal-500' },
  { icon: Users, label: 'Find Matches', prompt: 'Who are my best matches for networking today?', color: 'from-violet-500 to-purple-500' },
  { icon: Award, label: 'A BRIDGE Journey', route: '/a-bridge', color: 'from-cyan-500 to-sky-500' },
  { icon: Map, label: 'My Blueprint', route: '/blueprint', color: 'from-orange-500 to-red-500' },
];

const CHAT_URL = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/mentor-iv-chat`;

// SSE streaming helper
async function streamChat({
  messages,
  userName,
  userContext,
  userId,
  onDelta,
  onDone,
}: {
  messages: { role: string; content: string }[];
  userName?: string;
  userContext?: any;
  userId?: string;
  onDelta: (text: string) => void;
  onDone: () => void;
}) {
  const resp = await fetch(CHAT_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
    },
    body: JSON.stringify({ messages, userName, userContext, userId }),
  });

  if (!resp.ok || !resp.body) {
    // Try to parse error
    const errData = await resp.json().catch(() => ({ error: 'Connection failed' }));
    throw new Error(errData.error || `Error ${resp.status}`);
  }

  const reader = resp.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });

    let newlineIdx: number;
    while ((newlineIdx = buffer.indexOf('\n')) !== -1) {
      let line = buffer.slice(0, newlineIdx);
      buffer = buffer.slice(newlineIdx + 1);

      if (line.endsWith('\r')) line = line.slice(0, -1);
      if (line.startsWith(':') || line.trim() === '') continue;
      if (!line.startsWith('data: ')) continue;

      const jsonStr = line.slice(6).trim();
      if (jsonStr === '[DONE]') { onDone(); return; }

      try {
        const parsed = JSON.parse(jsonStr);
        const content = parsed.choices?.[0]?.delta?.content;
        if (content) onDelta(content);
      } catch {
        buffer = line + '\n' + buffer;
        break;
      }
    }
  }

  // Flush remaining
  if (buffer.trim()) {
    for (let raw of buffer.split('\n')) {
      if (!raw || !raw.startsWith('data: ')) continue;
      const jsonStr = raw.slice(6).trim();
      if (jsonStr === '[DONE]') continue;
      try {
        const parsed = JSON.parse(jsonStr);
        const content = parsed.choices?.[0]?.delta?.content;
        if (content) onDelta(content);
      } catch { /* ignore */ }
    }
  }

  onDone();
}

export function ConversationalShell({ viewAsUserId, hideHeader }: { viewAsUserId?: string; hideHeader?: boolean }) {
  const navigate = useNavigate();
  const { user, signOut } = useAuth();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showVoiceMode, setShowVoiceMode] = useState(false);
  const [showQuickActions, setShowQuickActions] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Use viewAsUserId if provided (admin impersonation), otherwise use logged-in user
  const effectiveUserId = viewAsUserId || user?.id;

  const { data: profile } = useQuery({
    queryKey: ['shell-profile', effectiveUserId],
    queryFn: async () => {
      if (!effectiveUserId) return null;
      const { data } = await supabase.from('profiles').select('full_name, email').eq('id', effectiveUserId).maybeSingle();
      return data;
    },
    enabled: !!effectiveUserId,
  });

  const { data: networkProfile } = useQuery({
    queryKey: ['shell-network-profile', effectiveUserId],
    queryFn: async () => {
      if (!effectiveUserId) return null;
      const { data } = await supabase
        .from('network_profiles')
        .select('display_badge_level, display_belt_color, prior_experience_level, prior_experience_type, user_type, assessment_score, display_name, business_name, onboarding_status')
        .eq('user_id', effectiveUserId)
        .maybeSingle();
      return data;
    },
    enabled: !!effectiveUserId,
  });

  const userName = profile?.full_name?.split(' ')[0] || 'there';
  const isNewUser = !networkProfile || networkProfile.onboarding_status === 'new';
  const hasBadge = !!networkProfile?.display_badge_level;

  // Conversational greeting that ASKS a question
  useEffect(() => {
    if (messages.length === 0 && userName !== 'there') {
      const hour = new Date().getHours();
      const timeGreeting = hour < 12 ? 'morning' : hour < 17 ? 'afternoon' : 'evening';

      let greeting: string;
      if (isNewUser) {
        greeting = `Hey ${userName}! 👋 Welcome to EBW.ONE — I'm Mentor IV, your AI business advisor.\n\nI'd love to get to know you. What brings you here today — are you exploring, or do you have something specific you're working on?`;
      } else if (hasBadge) {
        greeting = `Good ${timeGreeting}, ${userName}! 👋 What's on your mind today — working on something specific, or just checking in?`;
      } else {
        greeting = `Hey ${userName}, welcome back! What are you focused on today?`;
      }

      setMessages([{ role: 'assistant', content: greeting }]);
    }
  }, [userName, isNewUser, hasBadge]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };
  useEffect(() => { scrollToBottom(); }, [messages]);

  const getUserContext = useCallback(() => {
    if (!networkProfile) return null;
    return {
      badge_level: networkProfile.display_badge_level,
      belt_color: networkProfile.display_belt_color,
      business_name: networkProfile.business_name,
      onboarding_status: networkProfile.onboarding_status,
      assessment_score: networkProfile.assessment_score,
      display_name: networkProfile.display_name,
    };
  }, [networkProfile]);

  const sendMessage = useCallback(async (messageText?: string) => {
    const text = messageText || input.trim();
    if (!text || isLoading) return;

    const userMessage: Message = { role: 'user', content: text };
    const allMessages = [...messages, userMessage];
    setMessages(allMessages);
    setInput('');
    setIsLoading(true);

    let assistantContent = '';

    const upsertAssistant = (chunk: string) => {
      assistantContent += chunk;
      setMessages(prev => {
        const last = prev[prev.length - 1];
        if (last?.role === 'assistant' && prev.length > allMessages.length) {
          return prev.map((m, i) => i === prev.length - 1 ? { ...m, content: assistantContent } : m);
        }
        return [...prev.slice(0, allMessages.length), { role: 'assistant', content: assistantContent }];
      });
    };

    try {
      await streamChat({
        messages: allMessages.map(m => ({ role: m.role, content: m.content })),
        userName: profile?.full_name,
        userContext: getUserContext(),
        userId: user?.id,
        onDelta: upsertAssistant,
        onDone: () => setIsLoading(false),
      });
    } catch (error: any) {
      console.error('Mentor IV error:', error);
      if (error.message?.includes('Rate limit')) {
        toast.error('Too many messages — give me a sec and try again!');
      } else {
        toast.error('Couldn\'t reach Mentor IV. Try again in a moment.');
      }
      setMessages(prev => prev.slice(0, allMessages.length - 1));
      setIsLoading(false);
    }
  }, [input, isLoading, messages, networkProfile, profile, getUserContext]);

  const handleVoiceTranscript = (text: string, role: 'user' | 'assistant') => {
    setMessages(prev => [...prev, { role, content: text }]);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const handleQuickAction = (action: QuickAction) => {
    if (action.route) navigate(action.route);
    else if (action.prompt) sendMessage(action.prompt);
  };

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  const isFirstMessage = messages.length <= 1;

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Ambient Background */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -right-40 top-0 w-[600px] h-[600px] bg-primary/5 rounded-full blur-[120px]" />
        <div className="absolute -bottom-20 left-0 w-[400px] h-[400px] bg-accent/10 rounded-full blur-[100px]" />
      </div>

      {/* Top Bar */}
      {!hideHeader && (
      <header className="relative z-20 border-b border-border/50 bg-background/80 backdrop-blur-xl">
        <div className="container mx-auto px-4 py-3 flex items-center justify-between max-w-5xl">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-primary/10">
              <Sparkles className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h1 className="font-semibold text-foreground text-sm">IV • AI Chief of Staff</h1>
              <p className="text-xs text-muted-foreground">Your Command Center</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {hasBadge && networkProfile && (
              <button
                onClick={() => navigate('/profile')}
                className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-muted/50 hover:bg-muted transition-colors"
              >
                <BadgeDisplay
                  entrepreneurType={mapUserType(networkProfile.prior_experience_type, networkProfile.user_type)}
                  currentLevel={(networkProfile.display_belt_color as BeltColor) || 'white'}
                  pastHighestLevel={networkProfile.prior_experience_level as BeltColor | null}
                  size="sm"
                />
                <span className="text-xs font-medium text-foreground capitalize">
                  {networkProfile.display_badge_level?.replace('_', ' ')}
                </span>
              </button>
            )}
            <Button variant="ghost" size="icon" onClick={() => navigate('/profile')} className="text-muted-foreground">
              <User className="w-5 h-5" />
            </Button>
            <Button variant="ghost" size="icon" onClick={handleSignOut} className="text-muted-foreground">
              <LogOut className="w-5 h-5" />
            </Button>
          </div>
        </div>
      </header>
      )}

      {/* Chat Area */}
      <main className="relative z-10 flex-1 overflow-y-auto">
        <div className="container mx-auto px-4 max-w-5xl py-6 space-y-4">
          {/* Command Center Panels */}
          {!showVoiceMode && effectiveUserId && (
            <CommandCenterPanels
              userId={effectiveUserId}
              userName={userName}
              networkProfile={networkProfile}
            />
          )}
          {showVoiceMode ? (
            <div className="flex flex-col items-center justify-center min-h-[60vh]">
              <h2 className="text-xl font-semibold text-foreground mb-1">Talk with Mentor IV</h2>
              <p className="text-sm text-muted-foreground mb-6">Have a real conversation with your AI business advisor</p>
              <MentorIVVoiceAgent
                userName={userName}
                userId={user?.id}
                onTranscript={handleVoiceTranscript}
              />
            </div>
          ) : (
            <>
              {/* Messages */}
              {messages.map((msg, i) => (
                <div key={i} className={cn(
                  "flex",
                  msg.role === 'user' ? 'justify-end' : 'justify-start'
                )}>
                  <div className={cn(
                    "max-w-[85%] rounded-2xl px-5 py-4 text-sm leading-relaxed",
                    msg.role === 'user'
                      ? "bg-primary text-primary-foreground"
                      : "bg-card border border-border shadow-sm"
                  )}>
                    {msg.role === 'assistant' ? (
                      <div className="prose prose-sm dark:prose-invert max-w-none [&_p]:mb-2 [&_ol]:mb-2 [&_ul]:mb-2 [&_li]:mb-1">
                        <ReactMarkdown>{msg.content}</ReactMarkdown>
                      </div>
                    ) : (
                      msg.content
                    )}
                  </div>
                </div>
              ))}

              {/* Typing indicator */}
              {isLoading && messages[messages.length - 1]?.role !== 'assistant' && (
                <div className="flex justify-start">
                  <div className="bg-card border border-border rounded-2xl px-5 py-4 shadow-sm">
                    <div className="flex items-center gap-1.5">
                      <span className="w-2 h-2 bg-muted-foreground/40 rounded-full animate-bounce [animation-delay:0ms]" />
                      <span className="w-2 h-2 bg-muted-foreground/40 rounded-full animate-bounce [animation-delay:150ms]" />
                      <span className="w-2 h-2 bg-muted-foreground/40 rounded-full animate-bounce [animation-delay:300ms]" />
                    </div>
                  </div>
                </div>
              )}

              {/* Collapsible Quick Actions — secondary to conversation */}
              {isFirstMessage && (
                <div className="pt-4">
                  <button
                    onClick={() => setShowQuickActions(!showQuickActions)}
                    className="flex items-center gap-2 mx-auto text-xs text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {showQuickActions ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                    {showQuickActions ? 'Hide shortcuts' : 'Or jump to something specific'}
                  </button>
                  {showQuickActions && (
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-3 animate-in fade-in slide-in-from-top-2 duration-200">
                      {QUICK_ACTIONS.map((action) => (
                        <button
                          key={action.label}
                          onClick={() => handleQuickAction(action)}
                          className={cn(
                            "p-4 rounded-xl text-left transition-all hover:scale-[1.02] hover:shadow-md active:scale-[0.98]",
                            `bg-gradient-to-br ${action.color}`
                          )}
                        >
                          <action.icon className="w-5 h-5 text-white/90 mb-2" />
                          <p className="text-xs font-semibold text-white leading-tight">{action.label}</p>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}

              <div ref={messagesEndRef} />
            </>
          )}
        </div>
      </main>

      {/* Input Bar */}
      <footer className="relative z-20 border-t border-border/50 bg-background/80 backdrop-blur-xl">
        <div className="container mx-auto px-4 py-3 max-w-5xl">
          <div className="flex items-center gap-2">
            <Button
              onClick={() => setShowVoiceMode(!showVoiceMode)}
              size="icon"
              variant={showVoiceMode ? "default" : "ghost"}
              className={cn(
                "rounded-xl h-11 w-11 shrink-0",
                showVoiceMode ? "bg-primary" : "text-muted-foreground hover:text-primary"
              )}
            >
              {showVoiceMode ? <PhoneOff className="w-5 h-5" /> : <Phone className="w-5 h-5" />}
            </Button>

            <Input
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={showVoiceMode ? "Voice mode active..." : "Type your reply..."}
              className="flex-1 bg-muted/50 border-border/50 focus:bg-background transition-colors text-sm h-11"
              disabled={isLoading || showVoiceMode}
            />

            <Button
              onClick={() => sendMessage()}
              disabled={!input.trim() || isLoading}
              size="icon"
              className="bg-primary hover:bg-primary/90 text-primary-foreground rounded-xl h-11 w-11 shrink-0"
            >
              <Send className="w-5 h-5" />
            </Button>
          </div>
        </div>
      </footer>
    </div>
  );
}
