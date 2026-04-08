import { useConversation } from '@elevenlabs/react';
import { useState, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

// Session context structure passed to ElevenLabs agents
export interface SessionContext {
  session: {
    sessionId: string;
    agentRole: string;
    createdAt: string;
  };
  user: {
    userId: string;
    displayName: string | null;
    timezone: string | null;
    permissions: string[];
  };
  ebw: {
    level: number;
    badge: string | null;
    currentFocus: string | null;
    nextMilestone: string | null;
    lastAction: string | null;
  };
  safety: {
    requireExplicitSaveConfirmation: boolean;
    neverInventMetrics: boolean;
    previewThenCommit: boolean;
  };
  routingHints: {
    firstToolCall: string;
    draftTool: string;
    saveTool: string;
  };
}

interface UseElevenLabsConversationOptions {
  agentId?: string;
  /** Agent key for named agents (mentor_iv, julia, profile_builder, etc.) */
  agentKey?: 'mentor_iv' | 'julia' | 'profile_builder' | 'accountability' | 'money_mentor' | 'cash_machine' | 'iv_translator';
  /** If true, connect directly with agentId (public agent mode). If false, use token from edge function. */
  usePublicAgent?: boolean;
  onMessage?: (message: any) => void;
  onTranscript?: (text: string, role: 'user' | 'assistant') => void;
  onError?: (error: any) => void;
  onSessionContext?: (context: SessionContext) => void;
  userId?: string;
  /** Custom client tools for the agent */
  clientTools?: Record<string, (params: any) => Promise<string>>;
}

export const useElevenLabsConversation = (options: UseElevenLabsConversationOptions = {}) => {
  const { 
    agentId, 
    agentKey,
    usePublicAgent = false, 
    onMessage, 
    onTranscript, 
    onError,
    onSessionContext,
    userId,
    clientTools,
  } = options;

  const [isConnecting, setIsConnecting] = useState(false);
  const [transcripts, setTranscripts] = useState<Array<{ role: 'user' | 'assistant'; text: string }>>([]);
  const [sessionContext, setSessionContext] = useState<SessionContext | null>(null);

  const conversation = useConversation({
    onConnect: () => {
      console.log('Connected to ElevenLabs Agent');
      toast.success('Voice connected! Start speaking...');
    },
    onDisconnect: () => {
      console.log('Disconnected from ElevenLabs Agent');
    },
    onMessage: (message: any) => {
      console.log('Agent message:', message);
      onMessage?.(message);

      // Handle user transcription
      if (message?.type === 'user_transcript') {
        const userText = message?.user_transcription_event?.user_transcript;
        if (userText) {
          setTranscripts(prev => [...prev, { role: 'user', text: userText }]);
          onTranscript?.(userText, 'user');
        }
      }

      // Handle agent response
      if (message?.type === 'agent_response') {
        const agentText = message?.agent_response_event?.agent_response;
        if (agentText) {
          setTranscripts(prev => [...prev, { role: 'assistant', text: agentText }]);
          onTranscript?.(agentText, 'assistant');
        }
      }
    },
    onError: (error) => {
      console.error('ElevenLabs conversation error:', error);
      onError?.(error);
      toast.error('Voice connection error. Please try again.');
    },
    // Merge default and custom client tools
    clientTools: {
      navigate_to: async (params: { destination: string }) => {
        console.log('Agent requested navigation to:', params.destination);
        return `Navigating to ${params.destination}`;
      },
      ...clientTools,
    },
  });

  const startConversation = useCallback(async () => {
    if (conversation.status === 'connected') {
      console.log('Already connected');
      return;
    }

    setIsConnecting(true);
    try {
      // Request microphone permission
      await navigator.mediaDevices.getUserMedia({ audio: true });

      // Public agent mode: connect directly with agentId (no token needed)
      if (usePublicAgent && agentId) {
        console.log('Starting ElevenLabs conversation with public agent:', agentId);
        await conversation.startSession({
          agentId,
          connectionType: 'webrtc',
        });
        setTranscripts([]);
        return;
      }

      // Token mode: get token from edge function (for authenticated agents)
      console.log('Fetching conversation token for agent:', agentId || agentKey);
      const { data, error } = await supabase.functions.invoke('elevenlabs-conversation-token', {
        body: { 
          agentId, 
          agent: agentKey,
          userId,
        },
      });

      if (error) {
        throw new Error(error.message || 'Failed to get conversation token');
      }

      if (!data?.token) {
        throw new Error('No token received from server');
      }

      // Store session context if provided
      if (data.sessionContext) {
        setSessionContext(data.sessionContext);
        onSessionContext?.(data.sessionContext);
        console.log('Session context received:', data.sessionContext);
      }

      console.log('Starting ElevenLabs conversation session with token and context...');

      // Build overrides from session context
      const overrides = data.sessionContext ? {
        agent: {
          prompt: {
            // Inject session context as dynamic variables the agent can reference
            prompt: buildContextPrompt(data.sessionContext),
          },
        },
      } : undefined;

      // Start the conversation with WebRTC and session context
      await conversation.startSession({
        conversationToken: data.token,
        connectionType: 'webrtc',
        overrides,
        dynamicVariables: data.sessionContext ? flattenSessionContext(data.sessionContext) : undefined,
      });

      setTranscripts([]);
    } catch (error: any) {
      console.error('Failed to start conversation:', error);

      if (error.name === 'NotAllowedError') {
        toast.error('Microphone access denied. Please allow microphone access to use voice features.');
      } else {
        toast.error(error.message || 'Failed to start voice conversation');
      }
    } finally {
      setIsConnecting(false);
    }
  }, [conversation, agentId, agentKey, usePublicAgent, userId, onSessionContext]);

  const endConversation = useCallback(async () => {
    try {
      await conversation.endSession();
      console.log('Conversation ended');
    } catch (error) {
      console.error('Error ending conversation:', error);
    }
  }, [conversation]);

  return {
    // Connection state
    status: conversation.status,
    isConnected: conversation.status === 'connected',
    isConnecting,
    isSpeaking: conversation.isSpeaking,
    
    // Session context
    sessionContext,
    
    // Transcripts
    transcripts,
    
    // Methods
    startConversation,
    endConversation,
    
    // Volume controls
    setVolume: conversation.setVolume,
    getInputVolume: conversation.getInputVolume,
    getOutputVolume: conversation.getOutputVolume,
  };
};

// Build a context prompt snippet from session context
function buildContextPrompt(ctx: SessionContext): string {
  const parts: string[] = [];
  
  if (ctx.user.displayName) {
    parts.push(`User's name is ${ctx.user.displayName}.`);
  }
  
  if (ctx.ebw.level > 1) {
    parts.push(`User is at EBW level ${ctx.ebw.level}${ctx.ebw.badge ? ` with ${ctx.ebw.badge} badge` : ''}.`);
  }
  
  if (ctx.ebw.currentFocus) {
    parts.push(`Current focus: ${ctx.ebw.currentFocus}.`);
  }
  
  if (ctx.ebw.nextMilestone) {
    parts.push(`Next milestone: ${ctx.ebw.nextMilestone}.`);
  }
  
  if (ctx.ebw.lastAction) {
    parts.push(`Last action: ${ctx.ebw.lastAction}.`);
  }
  
  // Add safety guidelines
  parts.push('IMPORTANT: Always preview changes before committing. Never invent metrics or data.');
  
  return parts.join(' ');
}

// Flatten session context for ElevenLabs dynamic variables
function flattenSessionContext(ctx: SessionContext): Record<string, string> {
  return {
    session_id: ctx.session.sessionId,
    agent_role: ctx.session.agentRole,
    user_id: ctx.user.userId,
    user_name: ctx.user.displayName || 'there',
    user_timezone: ctx.user.timezone || 'UTC',
    ebw_level: String(ctx.ebw.level),
    ebw_badge: ctx.ebw.badge || '',
    current_focus: ctx.ebw.currentFocus || '',
    next_milestone: ctx.ebw.nextMilestone || '',
    last_action: ctx.ebw.lastAction || '',
    first_tool: ctx.routingHints.firstToolCall,
    draft_tool: ctx.routingHints.draftTool,
    save_tool: ctx.routingHints.saveTool,
  };
}
