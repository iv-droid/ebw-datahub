import { useState, useCallback, useEffect, useRef } from 'react';
import { useConversation } from '@elevenlabs/react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { toast } from 'sonner';
import { Input } from '@/components/ui/input';
import { 
  Phone, 
  PhoneOff, 
  Loader2, 
  Sparkles,
  AlertCircle,
  Volume2,
  CheckCircle2,
  X,
  Send,
  MessageSquare,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { startEbwElevenSession, type AgentRole } from '@/lib/elevenlabs/startEbwSession';
import alexandraAvatar from '@/assets/alexandra-avatar.jpg';
import { ProfileChecklist } from './ProfileChecklist';

interface AlexandraSidebarProps {
  userId: string;
  userName?: string;
  onProfileUpdated?: () => void;
  onStagedChangesUpdate?: (changes: StagedChange[]) => void;
}

interface Transcript {
  role: 'user' | 'assistant';
  text: string;
  timestamp: Date;
}

export interface StagedChange {
  field: string;
  value: any;
}

export function AlexandraSidebar({ 
  userId, 
  userName, 
  onProfileUpdated,
  onStagedChangesUpdate 
}: AlexandraSidebarProps) {
  const [isConnecting, setIsConnecting] = useState(false);
  const [transcripts, setTranscripts] = useState<Transcript[]>([]);
  const [stagedChanges, setStagedChanges] = useState<StagedChange[]>([]);
  const [interviewProgress, setInterviewProgress] = useState<number>(0);
  const [completedProfileFields, setCompletedProfileFields] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [textInput, setTextInput] = useState('');
  const [isSendingText, setIsSendingText] = useState(false);
  const [showChecklist, setShowChecklist] = useState(true);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [transcripts]);

  // Notify parent of staged changes
  useEffect(() => {
    onStagedChangesUpdate?.(stagedChanges);
  }, [stagedChanges, onStagedChangesUpdate]);

  // ElevenLabs Conversation Hook with client tools
  const conversation = useConversation({
    onConnect: () => {
      console.log('Connected to Alexandra (Profile Builder)');
      toast.success('Connected to Alexandra! Let\'s build your profile.');
      setError(null);
    },
    onDisconnect: () => {
      console.log('Disconnected from Alexandra (Profile Builder)');
    },
    onMessage: (message: any) => {
      console.log('Profile Builder message:', message);

      if (message?.type === 'user_transcript') {
        const userText = message?.user_transcription_event?.user_transcript;
        if (userText) {
          setTranscripts(prev => [...prev, { 
            role: 'user', 
            text: userText, 
            timestamp: new Date() 
          }]);
        }
      }

      if (message?.type === 'agent_response') {
        const agentText = message?.agent_response_event?.agent_response;
        if (agentText) {
          setTranscripts(prev => [...prev, { 
            role: 'assistant', 
            text: agentText, 
            timestamp: new Date() 
          }]);
        }
      }
    },
    onError: (error) => {
      console.error('Profile Builder error:', error);
      setError('Voice connection error. Please try again.');
      toast.error('Voice connection error. Please try again.');
    },
    clientTools: {
      get_current_profile: async () => {
        const { data, error } = await supabase.functions.invoke('elevenlabs-profile-builder-tools', {
          body: { action: 'get_current_profile', user_id: userId }
        });
        if (error) throw new Error(error.message);
        return JSON.stringify(data);
      },
      get_interview_progress: async () => {
        const { data, error } = await supabase.functions.invoke('elevenlabs-profile-builder-tools', {
          body: { action: 'get_interview_progress', user_id: userId }
        });
        if (error) throw new Error(error.message);
        if (data?.completion_percent) {
          setInterviewProgress(data.completion_percent);
        }
        if (data?.completed_fields) {
          setCompletedProfileFields(data.completed_fields);
        }
        return JSON.stringify(data);
      },
      stage_profile_update: async (params: { updates: Record<string, any> }) => {
        const { data, error } = await supabase.functions.invoke('elevenlabs-profile-builder-tools', {
          body: { action: 'stage_profile_update', user_id: userId, updates: params.updates }
        });
        if (error) throw new Error(error.message);
        if (data?.staged_fields) {
          const newFields = data.staged_fields as string[];
          setStagedChanges(prev => [
            ...prev,
            ...newFields.map((field: string) => ({ 
              field, 
              value: params.updates[field] 
            }))
          ]);
          // Update completed fields list for live checklist update
          setCompletedProfileFields(prev => {
            const newCompleted = [...new Set([...prev, ...newFields])];
            return newCompleted;
          });
        }
        return JSON.stringify(data);
      },
      commit_profile_update: async () => {
        const { data, error } = await supabase.functions.invoke('elevenlabs-profile-builder-tools', {
          body: { action: 'commit_profile_update', user_id: userId }
        });
        if (error) throw new Error(error.message);
        if (data?.success) {
          setStagedChanges([]);
          toast.success('Profile saved successfully!');
          onProfileUpdated?.();
        }
        return JSON.stringify(data);
      },
      get_staged_changes: async () => {
        const { data, error } = await supabase.functions.invoke('elevenlabs-profile-builder-tools', {
          body: { action: 'get_staged_changes', user_id: userId }
        });
        if (error) throw new Error(error.message);
        return JSON.stringify(data);
      },
      clear_staged_changes: async () => {
        const { data, error } = await supabase.functions.invoke('elevenlabs-profile-builder-tools', {
          body: { action: 'clear_staged_changes', user_id: userId }
        });
        if (error) throw new Error(error.message);
        setStagedChanges([]);
        return JSON.stringify(data);
      },
      stage_pricing_config: async (params: { 
        hourly_rate?: number; 
        session_durations?: number[]; 
        default_session_duration?: number; 
        rate_currency?: string;
        accepts_banxx?: boolean;
        max_banxx_credits?: number;
        banxx_only_rate?: number;
      }) => {
        const { data, error } = await supabase.functions.invoke('elevenlabs-profile-builder-tools', {
          body: { action: 'stage_pricing_config', user_id: userId, ...params }
        });
        if (error) throw new Error(error.message);
        return JSON.stringify(data);
      },
      stage_package: async (params: { package_name: string; package_description?: string; package_price: number; session_count?: number; session_duration_minutes?: number }) => {
        const { data, error } = await supabase.functions.invoke('elevenlabs-profile-builder-tools', {
          body: { action: 'stage_package', user_id: userId, ...params }
        });
        if (error) throw new Error(error.message);
        return JSON.stringify(data);
      },
      commit_packages: async () => {
        const { data, error } = await supabase.functions.invoke('elevenlabs-profile-builder-tools', {
          body: { action: 'commit_packages', user_id: userId }
        });
        if (error) throw new Error(error.message);
        if (data?.success) {
          toast.success(`${data.packages_saved} package(s) saved!`);
        }
        return JSON.stringify(data);
      },
      get_stripe_connect_status: async () => {
        const { data, error } = await supabase.functions.invoke('elevenlabs-profile-builder-tools', {
          body: { action: 'get_stripe_connect_status', user_id: userId }
        });
        if (error) throw new Error(error.message);
        return JSON.stringify(data);
      },
      initiate_stripe_onboarding: async () => {
        const { data, error } = await supabase.functions.invoke('elevenlabs-profile-builder-tools', {
          body: { action: 'initiate_stripe_onboarding', user_id: userId }
        });
        if (error) throw new Error(error.message);
        if (data?.action_required === 'stripe_onboarding') {
          toast.info('Opening Stripe Connect setup...');
        }
        return JSON.stringify(data);
      },
      list_payment_links: async () => {
        const { data, error } = await supabase.functions.invoke('generate-payment-link', {
          body: { action: 'list' }
        });
        if (error) throw new Error(error.message);
        return JSON.stringify({ success: true, links: data?.paymentLinks || [] });
      },
      create_payment_link: async (params: { product_name: string; product_description?: string; amount: number; currency?: string; product_type?: string }) => {
        const { data, error } = await supabase.functions.invoke('generate-payment-link', {
          body: { 
            action: 'create', 
            productName: params.product_name,
            productDescription: params.product_description,
            amount: params.amount,
            currency: params.currency || 'USD',
            productType: params.product_type || 'service'
          }
        });
        if (error) throw new Error(error.message);
        if (data?.paymentLink) {
          toast.success('Payment link created! 🎉', {
            description: `${params.product_name} - $${params.amount}`
          });
        }
        return JSON.stringify({ success: true, paymentLink: data?.paymentLink });
      },
      deactivate_payment_link: async (params: { link_id: string }) => {
        const { data, error } = await supabase.functions.invoke('generate-payment-link', {
          body: { action: 'deactivate', linkId: params.link_id }
        });
        if (error) throw new Error(error.message);
        if (data?.success) {
          toast.info('Payment link deactivated');
        }
        return JSON.stringify(data);
      },
      stage_website_preference: async (params: { has_existing_website?: boolean; existing_website_url?: string; wants_new_website?: boolean }) => {
        const { data, error } = await supabase.functions.invoke('elevenlabs-profile-builder-tools', {
          body: { action: 'stage_website_preference', user_id: userId, ...params }
        });
        if (error) throw new Error(error.message);
        return JSON.stringify(data);
      },
      stage_listing_preference: async (params: { wants_to_list_oneboard?: boolean; wants_to_host_onetv?: boolean }) => {
        const { data, error } = await supabase.functions.invoke('elevenlabs-profile-builder-tools', {
          body: { action: 'stage_listing_preference', user_id: userId, ...params }
        });
        if (error) throw new Error(error.message);
        if (data?.scheduler_handoff_required) {
          toast.info('After saving, you\'ll be connected to our Scheduler agent.');
        }
        return JSON.stringify(data);
      },
      get_client_list: async () => {
        const { data, error } = await supabase.functions.invoke('elevenlabs-profile-builder-tools', {
          body: { action: 'get_client_list', user_id: userId }
        });
        if (error) throw new Error(error.message);
        return JSON.stringify(data);
      },
      stage_reminder_config: async (params: { reminder_frequency?: string; days_before_due?: number; custom_message?: string; auto_send?: boolean }) => {
        const { data, error } = await supabase.functions.invoke('elevenlabs-profile-builder-tools', {
          body: { action: 'stage_reminder_config', user_id: userId, ...params }
        });
        if (error) throw new Error(error.message);
        return JSON.stringify(data);
      },
      commit_reminder_config: async () => {
        const { data, error } = await supabase.functions.invoke('elevenlabs-profile-builder-tools', {
          body: { action: 'commit_reminder_config', user_id: userId }
        });
        if (error) throw new Error(error.message);
        if (data?.success) {
          toast.success('Reminder settings saved!');
        }
        return JSON.stringify(data);
      },
      send_payment_reminder: async (params: { client_id?: string; client_email?: string }) => {
        const { data, error } = await supabase.functions.invoke('elevenlabs-profile-builder-tools', {
          body: { action: 'send_payment_reminder', user_id: userId, ...params }
        });
        if (error) throw new Error(error.message);
        if (data?.success) {
          toast.success(`Reminder sent to ${data.client_name || data.client_email}!`);
        }
        return JSON.stringify(data);
      },
    },
  });

  // Fetch initial interview progress and completed fields
  useEffect(() => {
    const fetchProgressAndFields = async () => {
      const { data } = await supabase.functions.invoke('elevenlabs-profile-builder-tools', {
        body: { action: 'get_interview_progress', user_id: userId }
      });
      if (data?.completion_percent) {
        setInterviewProgress(data.completion_percent);
      }
      if (data?.completed_fields) {
        setCompletedProfileFields(data.completed_fields);
      }
    };
    fetchProgressAndFields();
  }, [userId]);

  const startConversation = useCallback(async () => {
    if (conversation.status === 'connected') {
      return;
    }

    setIsConnecting(true);
    setError(null);

    try {
      await navigator.mediaDevices.getUserMedia({ audio: true });

      await startEbwElevenSession({
        conversation,
        role: 'PROFILE_BUILDER' as AgentRole,
        tokenEndpoint: `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/elevenlabs-conversation-token`,
        tokenRequestHeaders: {
          'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
          'apikey': import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
        },
        userId,
      });

      setTranscripts([{
        role: 'assistant',
        text: `Hi${userName ? ` ${userName}` : ''}! I'm Alexandra, your Profile Builder. Let's create a compelling profile for the ONE Board marketplace. Just talk to me naturally — I'll help you craft your bio, set your rates, and get you ready to be discovered.`,
        timestamp: new Date()
      }]);

    } catch (error: any) {
      console.error('Failed to start conversation:', error);
      setError(error.message || 'Failed to start voice conversation');

      if (error.name === 'NotAllowedError') {
        toast.error('Microphone access denied. Please allow microphone access.');
      } else {
        toast.error(error.message || 'Failed to start voice conversation');
      }
    } finally {
      setIsConnecting(false);
    }
  }, [conversation, userName, userId]);

  const endConversation = useCallback(async () => {
    try {
      await conversation.endSession();
    } catch (error) {
      console.error('Error ending conversation:', error);
    }
  }, [conversation]);

  // Send text message to Alexandra
  const sendTextMessage = useCallback(async () => {
    const message = textInput.trim();
    if (!message) return;
    
    setTextInput('');
    setTranscripts(prev => [...prev, { 
      role: 'user', 
      text: message, 
      timestamp: new Date() 
    }]);

    // If voice session is active, send via ElevenLabs
    if (conversation.status === 'connected') {
      try {
        // ElevenLabs supports sending text messages during voice sessions
        await (conversation as any).sendUserMessage(message);
      } catch (error) {
        console.error('Error sending text message via voice session:', error);
        toast.error('Failed to send message');
      }
      return;
    }

    // Fallback to edge function for text-only mode
    setIsSendingText(true);
    try {
      // Pass conversation history for context continuity
      const conversationHistory = transcripts.map(t => ({
        role: t.role,
        text: t.text
      }));
      
      const { data, error: fnError } = await supabase.functions.invoke('elevenlabs-profile-builder-tools', {
        body: { 
          action: 'text_chat', 
          user_id: userId, 
          message,
          user_name: userName,
          conversation_history: conversationHistory
        }
      });

      if (fnError) throw new Error(fnError.message);
      
      if (data?.response) {
        setTranscripts(prev => [...prev, { 
          role: 'assistant', 
          text: data.response, 
          timestamp: new Date() 
        }]);
      }
    } catch (error: any) {
      console.error('Error in text chat:', error);
      toast.error('Failed to get response');
    } finally {
      setIsSendingText(false);
    }
  }, [textInput, conversation, userId, userName]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendTextMessage();
    }
  };

  const isConnected = conversation.status === 'connected';
  const isSpeaking = conversation.isSpeaking;

  return (
    <div className="flex flex-col h-full bg-white border-r border-border">
      {/* Header */}
      <div className="flex-shrink-0 p-4 border-b bg-gradient-to-r from-[hsl(174,42%,51%)]/10 to-transparent">
        <div className="flex items-center gap-3">
          <Avatar className="h-12 w-12 border-2 border-[hsl(174,42%,51%)] ring-2 ring-[hsl(174,42%,51%)]/20">
            <AvatarImage src={alexandraAvatar} alt="Alexandra" className="object-cover object-[center_20%] scale-125" />
            <AvatarFallback className="bg-[hsl(174,42%,51%)] text-white font-bold">A</AvatarFallback>
          </Avatar>
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[hsl(174,42%,51%)]" />
              <h2 className="font-display font-semibold text-gray-900">Alexandra</h2>
            </div>
            <p className="text-xs text-muted-foreground">Profile Builder</p>
          </div>
          <div className="text-right">
            <div className="w-16 h-2 bg-muted rounded-full overflow-hidden">
              <div 
                className="h-full bg-[hsl(174,42%,51%)] transition-all duration-500"
                style={{ width: `${interviewProgress}%` }}
              />
            </div>
            <span className="text-xs text-muted-foreground">{interviewProgress}% complete</span>
          </div>
        </div>
      </div>

      {/* Connection Status */}
      {isConnected && (
        <div className="flex-shrink-0 px-4 py-2 bg-[hsl(174,42%,51%)]/10 border-b flex items-center justify-between">
          <div className="flex items-center gap-2">
            {isSpeaking ? (
              <>
                <Volume2 className="w-4 h-4 text-[hsl(174,42%,51%)] animate-pulse" />
                <span className="text-sm text-[hsl(174,42%,41%)] font-medium">Alexandra is speaking...</span>
              </>
            ) : (
              <>
                <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                <span className="text-sm text-muted-foreground">Listening...</span>
              </>
            )}
          </div>
        </div>
      )}

      {/* Staged Changes Banner */}
      {stagedChanges.length > 0 && (
        <div className="flex-shrink-0 px-4 py-3 bg-amber-50 border-b border-amber-200">
          <div className="flex items-center gap-2 text-amber-800 text-sm font-medium mb-2">
            <AlertCircle className="w-4 h-4" />
            <span>Pending changes ({stagedChanges.length})</span>
          </div>
          <div className="space-y-1">
            {stagedChanges.slice(0, 3).map((change, i) => (
              <div key={i} className="text-xs text-amber-700 flex items-center gap-2">
                <CheckCircle2 className="w-3 h-3" />
                <span className="font-medium">{change.field}:</span>
                <span className="truncate">{String(change.value).slice(0, 30)}{String(change.value).length > 30 ? '...' : ''}</span>
              </div>
            ))}
            {stagedChanges.length > 3 && (
              <span className="text-xs text-amber-600">+{stagedChanges.length - 3} more</span>
            )}
          </div>
          <p className="text-xs text-amber-600 mt-2">Say "save my profile" to commit these changes</p>
        </div>
      )}

      {/* Chat Area */}
      <ScrollArea className="flex-1 p-4" ref={scrollRef}>
        {!isConnected && transcripts.length === 0 ? (
          <div className="space-y-4">
            {/* Introduction & Guidelines */}
            <div className="bg-gradient-to-br from-[hsl(174,42%,51%)]/5 to-[hsl(174,42%,51%)]/10 rounded-xl p-4 border border-[hsl(174,42%,51%)]/20">
              <div className="flex items-start gap-3 mb-3">
                <div className="w-10 h-10 rounded-full bg-[hsl(174,42%,51%)]/20 flex items-center justify-center flex-shrink-0">
                  <Sparkles className="w-5 h-5 text-[hsl(174,42%,51%)]" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 text-sm">Welcome! Let's Build Your Profile Together</h3>
                  <p className="text-xs text-muted-foreground mt-1">
                    I'm Alexandra, and I'm here to help you create a compelling profile that gets results.
                  </p>
                </div>
              </div>
              
              <div className="space-y-2 text-xs text-gray-600 bg-white/60 rounded-lg p-3">
                <p className="font-medium text-gray-800">Here's how this works:</p>
                <ul className="space-y-1.5 ml-1">
                  <li className="flex items-start gap-2">
                    <span className="text-[hsl(174,42%,51%)] font-bold">•</span>
                    <span>I'll use your assessment data and what I know about you to craft a profile that stands out.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-[hsl(174,42%,51%)] font-bold">•</span>
                    <span>As we talk, I'll make updates <strong>live</strong> — you'll see changes happen in real-time.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-[hsl(174,42%,51%)] font-bold">•</span>
                    <span>We can adjust anything together until you're happy with it.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-[hsl(174,42%,51%)] font-bold">•</span>
                    <span>Once we've covered everything, you can <strong>"Lock This Version"</strong> and <strong>Publish</strong>.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-[hsl(174,42%,51%)] font-bold">•</span>
                    <span>Your profile will go live on the ONE Board and anywhere else you've chosen to be featured!</span>
                  </li>
                </ul>
              </div>
            </div>

            {/* Collapsible Checklist */}
            <div className="border rounded-lg overflow-hidden">
              <button
                onClick={() => setShowChecklist(!showChecklist)}
                className="w-full flex items-center justify-between p-3 bg-muted/50 hover:bg-muted/70 transition-colors"
              >
                <span className="text-sm font-medium text-gray-900">What We'll Cover Together</span>
                {showChecklist ? (
                  <ChevronUp className="w-4 h-4 text-muted-foreground" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-muted-foreground" />
                )}
              </button>
              {showChecklist && (
                <div className="p-3 border-t">
                  <ProfileChecklist completedItems={completedProfileFields} />
                </div>
              )}
            </div>
            
            {/* Quick Start Hint */}
            <div className="text-center py-3">
              <p className="text-sm text-muted-foreground">
                Ready? Type a message or tap <span className="font-medium text-[hsl(174,42%,41%)]">Start Voice</span> to begin!
              </p>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {transcripts.map((t, i) => (
              <div key={i} className={cn(
                "flex gap-3",
                t.role === 'user' ? 'flex-row-reverse' : 'flex-row'
              )}>
                {t.role === 'assistant' && (
                  <Avatar className="h-8 w-8 flex-shrink-0">
                    <AvatarImage src={alexandraAvatar} alt="Alexandra" className="object-cover object-[center_20%] scale-125" />
                    <AvatarFallback className="bg-[hsl(174,42%,51%)] text-white text-xs">A</AvatarFallback>
                  </Avatar>
                )}
                <div className={cn(
                  "px-4 py-3 rounded-2xl max-w-[85%] text-sm",
                  t.role === 'user' 
                    ? 'bg-primary text-primary-foreground rounded-tr-md' 
                    : 'bg-muted rounded-tl-md'
                )}>
                  {t.text}
                </div>
              </div>
            ))}
          </div>
        )}
      </ScrollArea>

      {/* Error Message */}
      {error && (
        <div className="flex-shrink-0 mx-4 mb-4 p-3 bg-destructive/10 border border-destructive/20 rounded-lg">
          <div className="flex items-center gap-2 text-destructive text-sm">
            <AlertCircle className="w-4 h-4" />
            <span>{error}</span>
          </div>
        </div>
      )}

      {/* Text Input + Voice Controls */}
      <div className="flex-shrink-0 p-4 border-t bg-white space-y-3">
        {/* Text Input */}
        <div className="flex gap-2">
          <Input
            value={textInput}
            onChange={(e) => setTextInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={isConnected ? "Type or speak to Alexandra..." : "Type a message to Alexandra..."}
            className="flex-1"
            disabled={isSendingText}
          />
          <Button
            onClick={sendTextMessage}
            disabled={!textInput.trim() || isSendingText}
            size="icon"
            className="bg-[hsl(174,42%,41%)] hover:bg-[hsl(174,42%,35%)] text-white"
          >
            {isSendingText ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Send className="w-4 h-4" />
            )}
          </Button>
        </div>
        
        {/* Voice Controls */}
        <div className="flex gap-2">
          {!isConnected ? (
            <Button 
              onClick={startConversation} 
              disabled={isConnecting}
              variant="outline"
              className="flex-1 gap-2 border-[hsl(174,42%,51%)] text-[hsl(174,42%,41%)] hover:bg-[hsl(174,42%,51%)]/10"
            >
              {isConnecting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Connecting...
                </>
              ) : (
                <>
                  <Phone className="w-4 h-4" />
                  Start Voice
                </>
              )}
            </Button>
          ) : (
            <Button 
              onClick={endConversation}
              variant="outline"
              className="flex-1 gap-2 border-destructive text-destructive hover:bg-destructive/10"
            >
              <PhoneOff className="w-4 h-4" />
              End Voice
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
