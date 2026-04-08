/**
 * DashboardChat
 * 
 * Compact, elegantly designed chat widget that sits at the top of the dashboard.
 * Uses the same SSE streaming as ConversationalShell but in a contained, scrollable window.
 */

import { useState, useRef, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Send, Loader2, Phone, PhoneOff, Paperclip } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { useAuth } from '@/hooks/useAuth';
import { useQuery } from '@tanstack/react-query';
import { MentorIVVoiceAgent } from './MentorIVVoiceAgent';
import type { BeltColor } from '@/types/assessment';
import type { EntrepreneurType } from '@/lib/badgeUtils';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

const CHAT_URL = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/mentor-iv-chat`;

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

interface DashboardChatProps {
  userId: string;
  userName: string;
  networkProfile: any;
}

export function DashboardChat({ userId, userName, networkProfile }: DashboardChatProps) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showVoiceMode, setShowVoiceMode] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const chatContainerRef = useRef<HTMLDivElement>(null);

  const isNewUser = !networkProfile || networkProfile.onboarding_status === 'new';
  const hasBadge = !!networkProfile?.display_badge_level;

  // Fetch overnight recommendations
  const { data: overnightFinds } = useQuery({
    queryKey: ['dashboard-overnight-finds', userId],
    queryFn: async () => {
      const { data } = await supabase
        .from('daily_recommendations')
        .select('id, title, why, recommendation_type, match_score, status')
        .eq('user_id', userId)
        .in('status', ['pending', 'new'])
        .order('priority', { ascending: true })
        .limit(5);
      return data || [];
    },
    enabled: !!userId,
    staleTime: 5 * 60 * 1000,
  });

  // Fetch upcoming RSVPs
  const { data: upcomingRsvps } = useQuery({
    queryKey: ['dashboard-rsvps', userId],
    queryFn: async () => {
      const { data } = await supabase
        .from('show_rsvps')
        .select('id, show_id, rsvp_type, created_at')
        .eq('user_id', userId)
        .limit(5);
      return data || [];
    },
    enabled: !!userId,
    staleTime: 5 * 60 * 1000,
  });

  // Generate proactive greeting — render immediately, don't wait for overnight finds
  const [greetingGenerated, setGreetingGenerated] = useState(false);

  useEffect(() => {
    if (messages.length > 0 || greetingGenerated || userName === 'there') return;

    setGreetingGenerated(true);

    const hour = new Date().getHours();
    const timeGreeting = hour < 12 ? 'morning' : hour < 17 ? 'afternoon' : 'evening';

    // Show greeting immediately — don't block on overnightFinds loading
    const greeting = isNewUser
      ? `Hey ${userName}! Welcome — I'm IV, your AI Chief of Staff.\n\nWhat brings you here today — are you exploring, or do you have something specific you're working on?`
      : `Good ${timeGreeting}, ${userName}! What are you focused on today?`;

    setMessages([{ role: 'assistant', content: greeting }]);
    console.log('[DashboardChat] Greeting rendered for', userName, '— isNewUser:', isNewUser);
  }, [userName, isNewUser, greetingGenerated]);

  // Update greeting with overnight finds data once loaded (only if no user messages yet)
  useEffect(() => {
    if (!greetingGenerated || isNewUser || messages.length !== 1) return;
    if (overnightFinds === undefined) return; // still loading

    const matchCount = overnightFinds?.filter(r => r.recommendation_type === 'match').length || 0;
    const opportunityCount = overnightFinds?.filter(r => r.recommendation_type === 'opportunity').length || 0;
    const nextMoveCount = overnightFinds?.filter(r => r.recommendation_type === 'next_move').length || 0;
    const totalFinds = overnightFinds?.length || 0;
    const rsvpCount = upcomingRsvps?.length || 0;

    if (totalFinds > 0 || rsvpCount > 0) {
      const hour = new Date().getHours();
      const timeGreeting = hour < 12 ? 'morning' : hour < 17 ? 'afternoon' : 'evening';
      const parts: string[] = [];
      if (matchCount > 0) parts.push(`${matchCount} match${matchCount > 1 ? 'es' : ''}`);
      if (opportunityCount > 0) parts.push(`${opportunityCount} opportunit${opportunityCount > 1 ? 'ies' : 'y'}`);
      if (nextMoveCount > 0) parts.push(`${nextMoveCount} next move${nextMoveCount > 1 ? 's' : ''}`);

      let updatedGreeting = parts.length > 0
        ? `Good ${timeGreeting}, ${userName}! Found some things overnight — ${parts.join(', ')} waiting for you.`
        : `Good ${timeGreeting}, ${userName}!`;

      if (rsvpCount > 0) {
        updatedGreeting += ` You also have ${rsvpCount} upcoming RSVP${rsvpCount > 1 ? 's' : ''}.`;
      }
      updatedGreeting += `\n\nWant to dig into your daily updates, or prefer to hop straight into building?`;

      setMessages([{ role: 'assistant', content: updatedGreeting }]);
    }
  }, [overnightFinds, upcomingRsvps, greetingGenerated, isNewUser, userName, messages.length]);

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
      overnight_finds: overnightFinds?.map(r => ({
        title: r.title,
        type: r.recommendation_type,
        why: r.why,
        score: r.match_score,
      })) || [],
      upcoming_rsvps: upcomingRsvps?.length || 0,
    };
  }, [networkProfile, overnightFinds, upcomingRsvps]);

  const sendMessage = useCallback(async (messageText?: string) => {
    const text = messageText || input.trim();
    if (!text || isLoading) return;

    const userMessage: Message = { role: 'user', content: text };
    const allMessages = [...messages, userMessage];
    setMessages(allMessages);
    setInput('');
    setIsLoading(true);

    // Reset textarea height
    if (inputRef.current) inputRef.current.style.height = 'auto';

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
      const { data: profileData } = await supabase.from('profiles').select('full_name').eq('id', userId).maybeSingle();
      await streamChat({
        messages: allMessages.map(m => ({ role: m.role, content: m.content })),
        userName: profileData?.full_name,
        userContext: getUserContext(),
        userId,
        onDelta: upsertAssistant,
        onDone: () => setIsLoading(false),
      });
    } catch (error: any) {
      console.error('Mentor IV error:', error);
      if (error.message?.includes('Rate limit')) {
        toast.error('Too many messages — give me a sec and try again!');
      } else {
        toast.error("Couldn't reach IV. Try again in a moment.");
      }
      setMessages(prev => prev.slice(0, allMessages.length - 1));
      setIsLoading(false);
    }
  }, [input, isLoading, messages, networkProfile, getUserContext, userId]);

  const handleVoiceTranscript = (text: string, role: 'user' | 'assistant') => {
    setMessages(prev => [...prev, { role, content: text }]);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const handleTextareaInput = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInput(e.target.value);
    // Auto-resize
    const el = e.target;
    el.style.height = 'auto';
    el.style.height = Math.min(el.scrollHeight, 120) + 'px';
  };

  return (
    <div className="bg-card/80 backdrop-blur-sm border border-border/60 rounded-2xl shadow-sm overflow-hidden">
      {/* Chat Header */}
      <div className="px-5 py-3 border-b border-border/40 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span className="font-montserrat text-sm font-semibold tracking-wide text-foreground uppercase">
            IV • AI Chief of Staff
          </span>
        </div>
        <span className="text-[10px] text-muted-foreground font-medium tracking-wide uppercase">
          Always On
        </span>
      </div>

      {/* Messages Area */}
      <div
        ref={chatContainerRef}
        className="overflow-y-auto px-5 py-4 space-y-3"
        style={{ maxHeight: '320px', minHeight: '160px' }}
      >
        {showVoiceMode ? (
          <div className="flex flex-col items-center justify-center py-8">
            <p className="text-sm text-muted-foreground mb-4">Talk with IV</p>
            <MentorIVVoiceAgent
              userName={userName}
              userId={userId}
              onTranscript={handleVoiceTranscript}
            />
          </div>
        ) : (
          <>
            {messages.map((msg, i) => (
              <div key={i} className={cn(
                "flex",
                msg.role === 'user' ? 'justify-end' : 'justify-start'
              )}>
                <div className={cn(
                  "max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed",
                  msg.role === 'user'
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted/60 border border-border/40"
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
                <div className="bg-muted/60 border border-border/40 rounded-2xl px-4 py-3">
                  <div className="flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 bg-muted-foreground/40 rounded-full animate-bounce [animation-delay:0ms]" />
                    <span className="w-1.5 h-1.5 bg-muted-foreground/40 rounded-full animate-bounce [animation-delay:150ms]" />
                    <span className="w-1.5 h-1.5 bg-muted-foreground/40 rounded-full animate-bounce [animation-delay:300ms]" />
                  </div>
                </div>
              </div>
            )}
          </>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="px-4 py-3 border-t border-border/40 bg-muted/20">
        <div className="flex items-end gap-2">
          <Button
            onClick={() => setShowVoiceMode(!showVoiceMode)}
            size="icon"
            variant="ghost"
            className={cn(
              "rounded-xl h-10 w-10 shrink-0",
              showVoiceMode ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-primary"
            )}
          >
            {showVoiceMode ? <PhoneOff className="w-4 h-4" /> : <Phone className="w-4 h-4" />}
          </Button>

          <textarea
            ref={inputRef}
            value={input}
            onChange={handleTextareaInput}
            onKeyDown={handleKeyDown}
            placeholder="Ask IV anything — strategy, profile updates, next steps..."
            className="flex-1 bg-background border border-border/50 rounded-xl px-4 py-2.5 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary/50 transition-all font-sans"
            rows={1}
            disabled={isLoading || showVoiceMode}
            style={{ minHeight: '40px', maxHeight: '120px' }}
          />

          <Button
            onClick={() => sendMessage()}
            disabled={!input.trim() || isLoading}
            size="icon"
            className="bg-primary hover:bg-primary/90 text-primary-foreground rounded-xl h-10 w-10 shrink-0"
          >
            <Send className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
