import { useState, useCallback, useEffect } from 'react';
import { useConversation } from '@elevenlabs/react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { toast } from 'sonner';
import { 
  Phone, 
  PhoneOff, 
  Loader2, 
  Target,
  AlertCircle,
  Volume2,
  CheckCircle2
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { startEbwElevenSession, type AgentRole } from '@/lib/elevenlabs/startEbwSession';
import claireAvatar from '@/assets/claire-avatar.jpg';

// ============================================
// CLAIRE — Accountability Partner EBW.ONE Expert Agent
// ============================================
// ElevenLabs Agent ID: TODO - Replace with Claire's agent ID
// Voice configured in ElevenLabs dashboard
// 
// Lovable owns: agent role, permissions, tools, data
// ElevenLabs owns: voice, persona delivery, tone
// ============================================

interface AccountabilityPartnerAgentProps {
  userId: string;
  userName?: string;
  onCommitmentsUpdated?: () => void;
}

interface Transcript {
  role: 'user' | 'assistant';
  text: string;
  timestamp: Date;
}

interface StagedCommitment {
  description: string;
  dueDate: string;
}

interface ActiveCommitment {
  id: string;
  description: string;
  dueDate: string;
  status: string;
}

export function AccountabilityPartnerAgent({ 
  userId, 
  userName, 
  onCommitmentsUpdated 
}: AccountabilityPartnerAgentProps) {
  const [isConnecting, setIsConnecting] = useState(false);
  const [transcripts, setTranscripts] = useState<Transcript[]>([]);
  const [stagedCommitments, setStagedCommitments] = useState<StagedCommitment[]>([]);
  const [activeCommitments, setActiveCommitments] = useState<ActiveCommitment[]>([]);
  const [activeGoal, setActiveGoal] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // ElevenLabs Conversation Hook with client tools
  const conversation = useConversation({
    onConnect: () => {
      console.log('Connected to Claire (Accountability Partner)');
      toast.success('Connected to Claire! Let\'s focus on what matters.');
      setError(null);
    },
    onDisconnect: () => {
      console.log('Disconnected from Claire (Accountability Partner)');
    },
    onMessage: (message: any) => {
      console.log('Claire message:', message);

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
      console.error('Claire error:', error);
      setError('Voice connection error. Please try again.');
      toast.error('Voice connection error. Please try again.');
    },
    // Client tools that Claire can call
    clientTools: {
      get_active_goal: async () => {
        const { data, error } = await supabase.functions.invoke('elevenlabs-claire-tools', {
          body: { action: 'get_active_goal', user_id: userId }
        });
        if (error) throw new Error(error.message);
        if (data?.goal?.title) {
          setActiveGoal(data.goal.title);
        }
        return JSON.stringify(data);
      },
      create_goal: async (params: { title: string; description?: string; successMetric?: string; targetDate?: string }) => {
        const { data, error } = await supabase.functions.invoke('elevenlabs-claire-tools', {
          body: { action: 'create_goal', user_id: userId, ...params }
        });
        if (error) throw new Error(error.message);
        if (data?.goal?.title) {
          setActiveGoal(data.goal.title);
        }
        return JSON.stringify(data);
      },
      get_commitments: async () => {
        const { data, error } = await supabase.functions.invoke('elevenlabs-claire-tools', {
          body: { action: 'get_commitments', user_id: userId }
        });
        if (error) throw new Error(error.message);
        if (data?.commitments) {
          setActiveCommitments(data.commitments.map((c: any) => ({
            id: c.commitmentId,
            description: c.description,
            dueDate: c.dueDate,
            status: c.status,
          })));
        }
        return JSON.stringify(data);
      },
      stage_commitment_update: async (params: { commitments: Array<{ description: string; dueDate: string }> }) => {
        const { data, error } = await supabase.functions.invoke('elevenlabs-claire-tools', {
          body: { action: 'stage_commitment_update', user_id: userId, commitments: params.commitments }
        });
        if (error) throw new Error(error.message);
        if (data?.staged) {
          setStagedCommitments(data.staged);
        }
        return JSON.stringify(data);
      },
      commit_commitment_update: async () => {
        const { data, error } = await supabase.functions.invoke('elevenlabs-claire-tools', {
          body: { action: 'commit_commitment_update', user_id: userId, approved: true }
        });
        if (error) throw new Error(error.message);
        if (data?.success) {
          setStagedCommitments([]);
          toast.success('Commitments saved!');
          onCommitmentsUpdated?.();
          // Refresh active commitments
          const refreshResult = await supabase.functions.invoke('elevenlabs-claire-tools', {
            body: { action: 'get_commitments', user_id: userId }
          });
          if (refreshResult.data?.commitments) {
            setActiveCommitments(refreshResult.data.commitments.map((c: any) => ({
              id: c.commitmentId,
              description: c.description,
              dueDate: c.dueDate,
              status: c.status,
            })));
          }
        }
        return JSON.stringify(data);
      },
      log_progress: async (params: { commitmentId: string; statusUpdate: string }) => {
        const { data, error } = await supabase.functions.invoke('elevenlabs-claire-tools', {
          body: { action: 'log_progress', user_id: userId, ...params }
        });
        if (error) throw new Error(error.message);
        return JSON.stringify(data);
      },
      schedule_checkin: async (params: { datetime: string; type?: string }) => {
        const { data, error } = await supabase.functions.invoke('elevenlabs-claire-tools', {
          body: { action: 'schedule_checkin', user_id: userId, ...params }
        });
        if (error) throw new Error(error.message);
        if (data?.success) {
          toast.success('Check-in scheduled!');
        }
        return JSON.stringify(data);
      },
      mark_commitment_complete: async (params: { commitmentId: string; completionNotes?: string }) => {
        const { data, error } = await supabase.functions.invoke('elevenlabs-claire-tools', {
          body: { action: 'mark_commitment_complete', user_id: userId, ...params }
        });
        if (error) throw new Error(error.message);
        if (data?.success) {
          toast.success('Commitment completed! 🎉');
          onCommitmentsUpdated?.();
          // Refresh active commitments
          const refreshResult = await supabase.functions.invoke('elevenlabs-claire-tools', {
            body: { action: 'get_commitments', user_id: userId }
          });
          if (refreshResult.data?.commitments) {
            setActiveCommitments(refreshResult.data.commitments.map((c: any) => ({
              id: c.commitmentId,
              description: c.description,
              dueDate: c.dueDate,
              status: c.status,
            })));
          }
        }
        return JSON.stringify(data);
      },
      get_staged_commitments: async () => {
        const { data, error } = await supabase.functions.invoke('elevenlabs-claire-tools', {
          body: { action: 'get_staged_commitments', user_id: userId }
        });
        if (error) throw new Error(error.message);
        return JSON.stringify(data);
      },
      clear_staged_commitments: async () => {
        const { data, error } = await supabase.functions.invoke('elevenlabs-claire-tools', {
          body: { action: 'clear_staged_commitments', user_id: userId }
        });
        if (error) throw new Error(error.message);
        setStagedCommitments([]);
        return JSON.stringify(data);
      },
    },
  });

  // Fetch initial data
  useEffect(() => {
    const fetchInitialData = async () => {
      // Fetch active goal
      const goalResult = await supabase.functions.invoke('elevenlabs-claire-tools', {
        body: { action: 'get_active_goal', user_id: userId }
      });
      if (goalResult.data?.goal?.title) {
        setActiveGoal(goalResult.data.goal.title);
      }

      // Fetch commitments
      const commitmentsResult = await supabase.functions.invoke('elevenlabs-claire-tools', {
        body: { action: 'get_commitments', user_id: userId }
      });
      if (commitmentsResult.data?.commitments) {
        setActiveCommitments(commitmentsResult.data.commitments.map((c: any) => ({
          id: c.commitmentId,
          description: c.description,
          dueDate: c.dueDate,
          status: c.status,
        })));
      }
    };
    fetchInitialData();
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
        role: 'ACCOUNTABILITY' as AgentRole,
        tokenEndpoint: `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/elevenlabs-conversation-token`,
        tokenRequestHeaders: {
          'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
          'apikey': import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
        },
        userId,
      });

      // Add welcome message
      setTranscripts([{
        role: 'assistant',
        text: `Hi${userName ? ` ${userName}` : ''}! I'm Claire, your Accountability Partner. Let's focus on what you've committed to and how we can move forward.`,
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
    <Card className="border-2 border-[hsl(280,60%,50%)] bg-gradient-to-br from-[hsl(280,60%,50%)]/5 to-transparent">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center justify-between text-lg">
          <div className="flex items-center gap-3">
            <Avatar className="h-10 w-10 border-2 border-[hsl(280,60%,50%)]">
              <AvatarImage src={claireAvatar} alt="Claire" className="object-cover object-[center_20%] scale-125" />
              <AvatarFallback className="bg-[hsl(280,60%,50%)] text-white">C</AvatarFallback>
            </Avatar>
            <div className="flex items-center gap-2">
              <Target className="w-5 h-5 text-[hsl(280,60%,50%)]" />
              <span>Claire — Accountability Partner</span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="text-xs">
              {activeCommitments.length}/3 active
            </Badge>
          </div>
        </CardTitle>
      </CardHeader>
      
      <CardContent className="space-y-4">
        {/* Active Goal Display */}
        {activeGoal && (
          <div className="rounded-lg border border-[hsl(280,60%,50%)]/30 bg-[hsl(280,60%,50%)]/5 p-3">
            <div className="flex items-center gap-2 text-sm font-medium text-[hsl(280,60%,50%)]">
              <Target className="w-4 h-4" />
              Current Goal
            </div>
            <p className="text-sm mt-1">{activeGoal}</p>
          </div>
        )}

        {/* Active Commitments */}
        {activeCommitments.length > 0 && (
          <div className="space-y-2">
            <div className="text-sm font-medium text-muted-foreground">Active Commitments</div>
            <div className="space-y-2">
              {activeCommitments.slice(0, 3).map((commitment) => (
                <div 
                  key={commitment.id}
                  className="flex items-center gap-2 text-sm p-2 rounded-lg bg-muted/50"
                >
                  <CheckCircle2 className="w-4 h-4 text-muted-foreground" />
                  <span className="flex-1 truncate">{commitment.description}</span>
                  <span className="text-xs text-muted-foreground">{commitment.dueDate}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Transcripts */}
        <ScrollArea className="h-48 rounded-lg border bg-background/50 p-3">
          {transcripts.length === 0 ? (
            <div className="h-full flex items-center justify-center text-muted-foreground text-sm">
              <p>Start a voice session to review your commitments with Claire</p>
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
                      ? 'bg-[hsl(280,60%,50%)] text-white'
                      : 'bg-muted'
                  )}>
                    {t.text}
                  </span>
                </div>
              ))}
            </div>
          )}
        </ScrollArea>

        {/* Staged Commitments Preview */}
        {stagedCommitments.length > 0 && (
          <div className="rounded-lg border border-amber-500/50 bg-amber-50 dark:bg-amber-950/20 p-3">
            <div className="flex items-center gap-2 text-sm font-medium text-amber-700 dark:text-amber-400 mb-2">
              <AlertCircle className="w-4 h-4" />
              Pending Commitments (say "confirm" to save)
            </div>
            <div className="space-y-1">
              {stagedCommitments.map((commitment, i) => (
                <div key={i} className="text-xs bg-amber-200 dark:bg-amber-800 px-2 py-1 rounded">
                  {commitment.description} — {commitment.dueDate}
                </div>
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
              <div className="flex items-center gap-1 text-sm text-[hsl(280,60%,50%)]">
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
                className="gap-2 bg-[hsl(280,60%,50%)] hover:bg-[hsl(280,60%,45%)]"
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
            <p className="text-xs mt-1">Tell me what you've accomplished or what you're committed to next.</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
