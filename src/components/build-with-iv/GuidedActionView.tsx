/**
 * GuidedActionView — Conversational guided experience for each Build with IV action.
 * Opens with IV's contextual first message, then streams a real conversation.
 * IV can update the user's profile via tool calling on the backend.
 */

import { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import ReactMarkdown from 'react-markdown';
import {
  ArrowLeft, Bot, Send, Loader2, ExternalLink,
  Megaphone, FileText, DollarSign, Target
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface GuidedActionViewProps {
  actionId: string;
  userId: string;
  onBack: () => void;
}

type Msg = { role: 'user' | 'assistant'; content: string };

const ACTION_META: Record<string, {
  icon: React.ElementType;
  title: string;
  openingMessage: string;
}> = {
  'refine-profile': {
    icon: Megaphone,
    title: 'Refine Headline & Bio',
    openingMessage: `I've pulled up your profile — let's make it magnetic. ✨\n\nWhat do you do, and who do you do it for? Tell me in your own words and I'll help you craft a headline that stops the scroll.`,
  },
  'offer': {
    icon: FileText,
    title: 'Build Your Offer',
    openingMessage: `Let's define what you're selling so your page does the work for you. 💼\n\nWhat's the main thing you help people with? Don't overthink it — just tell me like you'd tell a friend.`,
  },
  'pricing': {
    icon: DollarSign,
    title: 'Set Up Pricing',
    openingMessage: `Let's get your rates set so people can actually book you. 💰\n\nWhat are you currently charging — or what do you *want* to charge? Let's talk through it.`,
  },
  'page-quality': {
    icon: Target,
    title: 'Improve Public Page',
    openingMessage: `I'm looking at your ONEprint right now. Let's make it something you're proud to share. 🎯\n\nWhat feels off about your page, or what would you love it to say about you?`,
  },
};

const CHAT_URL = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/mentor-iv-chat`;

export function GuidedActionView({ actionId, userId, onBack }: GuidedActionViewProps) {
  const navigate = useNavigate();
  const meta = ACTION_META[actionId];
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [userContext, setUserContext] = useState<Record<string, any> | null>(null);
  const [displayName, setDisplayName] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Load user context for IV
  useEffect(() => {
    (async () => {
      const { data } = await supabase
        .from('network_profiles')
        .select('display_name, bio, business_name, badge_level, belt_color, expertise, industry, location, assessment_score, onboarding_status')
        .eq('user_id', userId)
        .maybeSingle();
      if (data) {
        setUserContext(data);
        setDisplayName(data.display_name);
      }
    })();
  }, [userId]);

  // Set opening message once context loads
  useEffect(() => {
    if (meta && userContext && messages.length === 0) {
      setMessages([{ role: 'assistant', content: meta.openingMessage }]);
    }
  }, [meta, userContext]);

  // Auto-scroll
  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages]);

  const sendMessage = useCallback(async () => {
    const text = input.trim();
    if (!text || isStreaming) return;

    const userMsg: Msg = { role: 'user', content: text };
    const updatedMessages = [...messages, userMsg];
    setMessages(updatedMessages);
    setInput('');
    setIsStreaming(true);

    let assistantContent = '';

    try {
      const resp = await fetch(CHAT_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
        },
        body: JSON.stringify({
          messages: updatedMessages,
          userName: userContext?.display_name?.replace(/-/g, ' '),
          userContext,
          userId,
        }),
      });

      if (!resp.ok || !resp.body) {
        throw new Error(`Error ${resp.status}`);
      }

      const reader = resp.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      const upsertAssistant = (content: string) => {
        assistantContent = content;
        setMessages(prev => {
          const last = prev[prev.length - 1];
          if (last?.role === 'assistant' && prev.length > updatedMessages.length) {
            return prev.map((m, i) => i === prev.length - 1 ? { ...m, content } : m);
          }
          return [...prev, { role: 'assistant', content }];
        });
      };

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });

        let newlineIdx: number;
        while ((newlineIdx = buffer.indexOf('\n')) !== -1) {
          let line = buffer.slice(0, newlineIdx);
          buffer = buffer.slice(newlineIdx + 1);
          if (line.endsWith('\r')) line = line.slice(0, -1);
          if (!line.startsWith('data: ')) continue;
          const jsonStr = line.slice(6).trim();
          if (jsonStr === '[DONE]') break;
          try {
            const parsed = JSON.parse(jsonStr);
            const delta = parsed.choices?.[0]?.delta?.content;
            if (delta) {
              assistantContent += delta;
              upsertAssistant(assistantContent);
            }
          } catch { /* partial JSON, wait for more */ }
        }
      }

      // Flush remaining buffer
      if (buffer.trim()) {
        for (let raw of buffer.split('\n')) {
          if (!raw.startsWith('data: ')) continue;
          const jsonStr = raw.slice(6).trim();
          if (jsonStr === '[DONE]') continue;
          try {
            const parsed = JSON.parse(jsonStr);
            const delta = parsed.choices?.[0]?.delta?.content;
            if (delta) {
              assistantContent += delta;
              upsertAssistant(assistantContent);
            }
          } catch { /* ignore */ }
        }
      }
    } catch (e) {
      console.error('Chat error:', e);
      setMessages(prev => [...prev, { role: 'assistant', content: 'Sorry, I hit a snag. Try again in a moment.' }]);
    }

    setIsStreaming(false);
    inputRef.current?.focus();
  }, [input, isStreaming, messages, userContext, userId]);

  if (!meta) {
    return (
      <div className="text-center py-20">
        <p className="text-muted-foreground">This action is coming soon.</p>
        <Button variant="ghost" onClick={onBack} className="mt-4 gap-2">
          <ArrowLeft className="w-4 h-4" /> Back
        </Button>
      </div>
    );
  }

  const IconComponent = meta.icon;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col h-[calc(100vh-80px)] max-w-2xl mx-auto"
    >
      {/* Header */}
      <div className="flex items-center gap-3 pb-4 border-b border-border flex-shrink-0">
        <button onClick={onBack} className="p-2 rounded-lg hover:bg-muted/50 transition-colors text-muted-foreground hover:text-foreground">
          <ArrowLeft className="w-4 h-4" />
        </button>
        <div className="p-2 rounded-xl bg-primary/10 text-primary">
          <IconComponent className="w-5 h-5" />
        </div>
        <div className="flex-1">
          <h2 className="text-sm font-semibold text-foreground">{meta.title}</h2>
          <p className="text-xs text-muted-foreground">IV • AI Chief of Staff</p>
        </div>
        {displayName && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate(`/u/${displayName}`)}
            className="gap-1.5 text-xs text-muted-foreground"
          >
            <ExternalLink className="w-3 h-3" />
            Preview Page
          </Button>
        )}
      </div>

      {/* Messages */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto py-4 space-y-4 min-h-0">
        {messages.map((msg, i) => (
          <div
            key={i}
            className={cn(
              'flex gap-3 max-w-[90%]',
              msg.role === 'user' ? 'ml-auto flex-row-reverse' : ''
            )}
          >
            {msg.role === 'assistant' && (
              <div className="p-1.5 rounded-full bg-primary/10 h-fit flex-shrink-0 mt-1">
                <Bot className="w-4 h-4 text-primary" />
              </div>
            )}
            <div
              className={cn(
                'rounded-2xl px-4 py-3 text-sm leading-relaxed',
                msg.role === 'user'
                  ? 'bg-primary text-primary-foreground rounded-br-md'
                  : 'bg-muted/50 text-foreground rounded-bl-md'
              )}
            >
              {msg.role === 'assistant' ? (
                <div className="prose prose-sm dark:prose-invert max-w-none [&>p]:mb-2 [&>p:last-child]:mb-0">
                  <ReactMarkdown>{msg.content}</ReactMarkdown>
                </div>
              ) : (
                msg.content
              )}
            </div>
          </div>
        ))}
        {isStreaming && messages[messages.length - 1]?.role !== 'assistant' && (
          <div className="flex gap-3">
            <div className="p-1.5 rounded-full bg-primary/10 h-fit flex-shrink-0">
              <Bot className="w-4 h-4 text-primary" />
            </div>
            <div className="rounded-2xl px-4 py-3 bg-muted/50 rounded-bl-md">
              <Loader2 className="w-4 h-4 animate-spin text-muted-foreground" />
            </div>
          </div>
        )}
      </div>

      {/* Input */}
      <div className="border-t border-border pt-3 pb-2 flex-shrink-0">
        <form
          onSubmit={(e) => { e.preventDefault(); sendMessage(); }}
          className="flex items-center gap-2"
        >
          <Input
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Tell IV what you need..."
            disabled={isStreaming}
            className="flex-1 rounded-xl bg-muted/30 border-border focus-visible:ring-primary/20"
            autoFocus
          />
          <Button
            type="submit"
            size="icon"
            disabled={!input.trim() || isStreaming}
            className="rounded-xl h-10 w-10 flex-shrink-0"
          >
            {isStreaming ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Send className="w-4 h-4" />
            )}
          </Button>
        </form>
        <p className="text-[10px] text-muted-foreground/60 text-center mt-2">
          IV can update your profile during this conversation
        </p>
      </div>
    </motion.div>
  );
}