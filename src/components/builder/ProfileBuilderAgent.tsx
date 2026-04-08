import { useState, useCallback, useEffect } from 'react';
import { useConversation } from '@elevenlabs/react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { toast } from 'sonner';
import { 
  Phone, 
  PhoneOff, 
  Loader2, 
  Sparkles,
  AlertCircle,
  Volume2
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { startEbwElevenSession, type AgentRole } from '@/lib/elevenlabs/startEbwSession';
import alexandraAvatar from '@/assets/alexandra-avatar.jpg';

// ============================================
// ALEXANDRA — Profile Builder EBW.ONE Expert Agent
// ============================================
// ElevenLabs Agent ID: agent_4001ken37v3cepbvthpv0q21j3ey
// Voice ID (reference only): eYxHOLcOa7pIqTGNCTzh
// 
// Lovable owns: agent role, permissions, tools, data
// ElevenLabs owns: voice, persona delivery, tone
// ============================================

interface ProfileBuilderAgentProps {
  userId: string;
  userName?: string;
  onProfileUpdated?: () => void;
}

interface Transcript {
  role: 'user' | 'assistant';
  text: string;
  timestamp: Date;
}

interface StagedChange {
  field: string;
  value: any;
}

export function ProfileBuilderAgent({ 
  userId, 
  userName, 
  onProfileUpdated 
}: ProfileBuilderAgentProps) {
  const [isConnecting, setIsConnecting] = useState(false);
  const [transcripts, setTranscripts] = useState<Transcript[]>([]);
  const [stagedChanges, setStagedChanges] = useState<StagedChange[]>([]);
  const [interviewProgress, setInterviewProgress] = useState<number>(0);
  const [error, setError] = useState<string | null>(null);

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

      // Handle user transcription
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

      // Handle agent response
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
    // ============================================
    // Alexandra's 17 Client Tools (Profile Builder Pack)
    // See src/constants/toolPacks.ts for the full list
    // Each tool must be configured in ElevenLabs dashboard
    // ============================================
    clientTools: {
      // ==================== CORE PROFILE TOOLS ====================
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
        return JSON.stringify(data);
      },
      stage_profile_update: async (params: { updates: Record<string, any> }) => {
        const { data, error } = await supabase.functions.invoke('elevenlabs-profile-builder-tools', {
          body: { action: 'stage_profile_update', user_id: userId, updates: params.updates }
        });
        if (error) throw new Error(error.message);
        if (data?.staged_fields) {
          setStagedChanges(prev => [
            ...prev,
            ...data.staged_fields.map((field: string) => ({ 
              field, 
              value: params.updates[field] 
            }))
          ]);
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

      // ==================== PRICING & PACKAGES TOOLS ====================
      stage_pricing_config: async (params: { 
        hourly_rate?: number; 
        session_durations?: number[]; 
        default_session_duration?: number; 
        rate_currency?: string;
        // BANXX acceptance fields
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

      // ==================== STRIPE INTEGRATION TOOLS ====================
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
          toast.info('Open the Profile Builder page to complete Stripe setup.');
        }
        return JSON.stringify(data);
      },

      // ==================== HOSTED PAYMENT LINK TOOLS ====================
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

      // ==================== ONEBOARD & ONETV LISTING TOOLS ====================
      stage_listing_preference: async (params: { wants_to_list_oneboard?: boolean; wants_to_host_onetv?: boolean }) => {
        const { data, error } = await supabase.functions.invoke('elevenlabs-profile-builder-tools', {
          body: { action: 'stage_listing_preference', user_id: userId, ...params }
        });
        if (error) throw new Error(error.message);
        // If hosting requires scheduler handoff, show a toast
        if (data?.scheduler_handoff_required) {
          toast.info('After saving, you\'ll be connected to our Scheduler agent.');
        }
        return JSON.stringify(data);
      },

      // ==================== CLIENT REMINDER TOOLS ====================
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

  // Fetch initial interview progress
  useEffect(() => {
    const fetchProgress = async () => {
      const { data } = await supabase.functions.invoke('elevenlabs-profile-builder-tools', {
        body: { action: 'get_interview_progress', user_id: userId }
      });
      if (data?.completion_percent) {
        setInterviewProgress(data.completion_percent);
      }
    };
    fetchProgress();
  }, [userId]);

  const startConversation = useCallback(async () => {
    if (conversation.status === 'connected') {
      return;
    }

    setIsConnecting(true);
    setError(null);

    try {
      // Request microphone permission
      await navigator.mediaDevices.getUserMedia({ audio: true });

      // Use startEbwElevenSession - context comes from sessionContext in edge function response
      await startEbwElevenSession({
        conversation,
        role: 'PROFILE_BUILDER' as AgentRole,
        tokenEndpoint: `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/elevenlabs-conversation-token`,
        tokenRequestHeaders: {
          'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
          'apikey': import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
        },
        userId, // Passed to endpoint for sessionContext lookup
      });

      // Add welcome message (agent will provide personalized greeting based on sessionContext)
      setTranscripts([{
        role: 'assistant',
        text: `Hi${userName ? ` ${userName}` : ''}! I'm Alexandra, your Profile Builder. Let's create a compelling profile for the ONE Board marketplace.`,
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

  const isConnected = conversation.status === 'connected';
  const isSpeaking = conversation.isSpeaking;

  return (
    <Card className="border-2 border-[hsl(174,42%,51%)] bg-gradient-to-br from-[hsl(174,42%,51%)]/5 to-transparent">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center justify-between text-lg">
          <div className="flex items-center gap-3">
            <Avatar className="h-10 w-10 border-2 border-[hsl(174,42%,51%)]">
              <AvatarImage src={alexandraAvatar} alt="Alexandra" className="object-cover object-[center_20%] scale-125" />
              <AvatarFallback className="bg-[hsl(174,42%,51%)] text-white">A</AvatarFallback>
            </Avatar>
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-[hsl(174,42%,51%)]" />
              <span>Alexandra — Profile Builder</span>
            </div>
          </div>
          <div className="flex items-center gap-2 text-sm font-normal">
            <div className="w-24 h-2 bg-muted rounded-full overflow-hidden">
              <div 
                className="h-full bg-[hsl(174,42%,51%)] transition-all duration-500"
                style={{ width: `${interviewProgress}%` }}
              />
            </div>
            <span className="text-muted-foreground">{interviewProgress}%</span>
          </div>
        </CardTitle>
      </CardHeader>
      
      <CardContent className="space-y-4">
        {/* Transcripts */}
        <ScrollArea className="h-48 rounded-lg border bg-background/50 p-3">
          {transcripts.length === 0 ? (
            <div className="h-full flex items-center justify-center text-muted-foreground text-sm">
              <p>Start a voice session to build your profile with AI guidance</p>
            </div>
          ) : (
            <div className="space-y-3">
              {transcripts.map((t, i) => (
                <div key={i} className={cn(
                  "text-sm",
                  t.role === 'user' ? 'text-right' : 'text-left'
                )}>
                  <span className={cn(
                    "inline-block px-3 py-2 rounded-lg max-w-[85%]",
                    t.role === 'user' 
                      ? 'bg-[hsl(174,42%,51%)] text-white'
                      : 'bg-muted'
                  )}>
                    {t.text}
                  </span>
                </div>
              ))}
            </div>
          )}
        </ScrollArea>

        {/* Staged Changes Preview */}
        {stagedChanges.length > 0 && (
          <div className="rounded-lg border border-amber-500/50 bg-amber-50 dark:bg-amber-950/20 p-3">
            <div className="flex items-center gap-2 text-sm font-medium text-amber-700 dark:text-amber-400 mb-2">
              <AlertCircle className="w-4 h-4" />
              Pending Changes (say "confirm" to save)
            </div>
            <div className="flex flex-wrap gap-2">
              {stagedChanges.map((change, i) => (
                <span key={i} className="text-xs bg-amber-200 dark:bg-amber-800 px-2 py-1 rounded">
                  {change.field}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Error Display */}
        {error && (
          <div className="rounded-lg border border-destructive/50 bg-destructive/10 p-3 text-sm text-destructive">
            {error}
          </div>
        )}

        {/* Controls */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            {isSpeaking && (
              <div className="flex items-center gap-1 text-sm text-[hsl(174,42%,51%)]">
                <Volume2 className="w-4 h-4 animate-pulse" />
                <span>Speaking...</span>
              </div>
            )}
          </div>

          <div className="flex items-center gap-2">
            {!isConnected ? (
              <Button
                onClick={startConversation}
                disabled={isConnecting}
                className="gap-2 bg-[hsl(174,42%,51%)] hover:bg-[hsl(174,42%,45%)]"
              >
                {isConnecting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Connecting...
                  </>
                ) : (
                  <>
                    <Phone className="w-4 h-4" />
                    Start Voice Session
                  </>
                )}
              </Button>
            ) : (
              <Button
                onClick={endConversation}
                variant="destructive"
                className="gap-2"
              >
                <PhoneOff className="w-4 h-4" />
                End Session
              </Button>
            )}
          </div>
        </div>

        {/* Voice Status Indicator */}
        {isConnected && (
          <div className="text-center text-sm text-muted-foreground">
            <p>🎙️ Speak naturally — I'm listening!</p>
            <p className="text-xs mt-1">You can interrupt me anytime. Say "confirm" to save changes.</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
