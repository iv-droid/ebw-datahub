/**
 * useVoiceOrchestratedConversation
 * 
 * Hook for managing voice conversations with gateway-driven agent switching.
 * 
 * Flow:
 * 1. User sends a message
 * 2. Call gateway route_intent to determine routing
 * 3. Switch ElevenLabs agent based on route_to
 * 4. Use iv_introduction as initial spoken line
 * 5. Persist current mode and agent ID in state
 */

import { useState, useCallback, useRef, useEffect } from 'react';
import { useConversation } from '@elevenlabs/react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { 
  getAgentForRoute, 
  getConversationModeFromRoute, 
  ConversationMode,
  ElevenLabsAgentConfig 
} from '@/config/elevenLabsAgents';
import type { SessionContext } from './useElevenLabsConversation';

interface RouteIntentResponse {
  intent_detected: boolean;
  invoked: boolean;
  detected: {
    category: string;
    emotionalSignal: string;
    confidence: number;
  };
  route_to: {
    agent: string;
    capability: string;
    mode?: string;
  };
  iv_introduction: string;
  step_params: Record<string, unknown>;
  specialist_output?: Record<string, unknown>;
  iv_synthesis?: {
    summary: string;
    keyInsight: string;
    nextActions: string[];
    proceedPrompt: string;
  };
  question?: {
    question: string;
    key: string;
    expected_type: string;
  };
  blocked_reason?: string;
}

interface UseVoiceOrchestratedConversationOptions {
  userId?: string;
  businessConfigId?: string;
  onModeChange?: (mode: ConversationMode, agentConfig: ElevenLabsAgentConfig) => void;
  onTranscript?: (text: string, role: 'user' | 'assistant') => void;
  onRouteResult?: (result: RouteIntentResponse) => void;
  onError?: (error: Error) => void;
}

export function useVoiceOrchestratedConversation(options: UseVoiceOrchestratedConversationOptions = {}) {
  const {
    userId,
    businessConfigId,
    onModeChange,
    onTranscript,
    onRouteResult,
    onError,
  } = options;

  // Current mode and agent state
  const [currentMode, setCurrentMode] = useState<ConversationMode>('default');
  const [currentAgentConfig, setCurrentAgentConfig] = useState<ElevenLabsAgentConfig | null>(null);
  const [isRouting, setIsRouting] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [sessionContext, setSessionContext] = useState<SessionContext | null>(null);
  const [transcripts, setTranscripts] = useState<Array<{ role: 'user' | 'assistant'; text: string }>>([]);
  const [lastIVIntroduction, setLastIVIntroduction] = useState<string | null>(null);

  // Track if we need to switch agents
  const pendingAgentSwitch = useRef<{
    agentConfig: ElevenLabsAgentConfig;
    ivIntroduction: string;
    userMessage: string;
  } | null>(null);

  // ElevenLabs conversation hook
  const conversation = useConversation({
    onConnect: () => {
      console.log('[VoiceOrchestrated] Connected to ElevenLabs Agent:', currentAgentConfig?.displayName);
      toast.success(`Voice connected: ${currentAgentConfig?.displayName || 'IV'}`);
      
      // If we have a pending agent switch, send the user's message now
      if (pendingAgentSwitch.current) {
        const { userMessage, ivIntroduction } = pendingAgentSwitch.current;
        console.log('[VoiceOrchestrated] Agent connected. IV introduction:', ivIntroduction);
        console.log('[VoiceOrchestrated] Sending pending user message:', userMessage);
        
        // Send the user's message to the ElevenLabs session
        // The agent's firstMessage override (iv_introduction) will be spoken first automatically
        // Then we send the user's message for the agent to respond to
        setTimeout(() => {
          try {
            // Small delay to ensure the session is fully ready
            conversation.sendUserMessage(userMessage);
            console.log('[VoiceOrchestrated] User message sent to ElevenLabs');
            // Only clear pending switch after successful send
            pendingAgentSwitch.current = null;
          } catch (error) {
            console.error('[VoiceOrchestrated] Failed to send user message:', error);
            // Keep pendingAgentSwitch so we can retry on reconnect
            toast.error('Failed to send message to voice agent');
          }
        }, 100);
      }
    },
    onDisconnect: () => {
      console.log('[VoiceOrchestrated] Disconnected from ElevenLabs Agent');
    },
    onMessage: (message: any) => {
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
    onError: (error: unknown) => {
      console.error('[VoiceOrchestrated] ElevenLabs error:', error);
      const err = error instanceof Error ? error : new Error(String(error));
      onError?.(err);
      toast.error('Voice connection error. Please try again.');
    },
  });

  /**
   * Route a message through the gateway and determine which agent to use
   */
  const routeMessage = useCallback(async (message: string): Promise<RouteIntentResponse | null> => {
    setIsRouting(true);
    
    try {
      console.log('[VoiceOrchestrated] Routing message:', message);
      
      const { data, error } = await supabase.functions.invoke('agent-gateway', {
        body: {
          agent: 'orchestrator',
          capability: 'route_intent',
          message,
          business_config_id: businessConfigId,
        },
      });

      if (error) {
        throw new Error(error.message || 'Failed to route message');
      }

      const routeResult = data?.data as RouteIntentResponse;
      console.log('[VoiceOrchestrated] Route result:', routeResult);
      
      onRouteResult?.(routeResult);
      return routeResult;
    } catch (err: unknown) {
      console.error('[VoiceOrchestrated] Routing error:', err);
      const error = err instanceof Error ? err : new Error(String(err));
      onError?.(error);
      return null;
    } finally {
      setIsRouting(false);
    }
  }, [businessConfigId, onRouteResult, onError]);

  /**
   * Switch to a new ElevenLabs agent
   */
  const switchAgent = useCallback(async (
    agentConfig: ElevenLabsAgentConfig, 
    ivIntroduction?: string
  ): Promise<boolean> => {
    setIsConnecting(true);
    
    try {
      // End current session if connected
      if (conversation.status === 'connected') {
        console.log('[VoiceOrchestrated] Ending current session before switch');
        await conversation.endSession();
      }

      // Request microphone permission
      await navigator.mediaDevices.getUserMedia({ audio: true });

      // Get token from edge function
      console.log('[VoiceOrchestrated] Getting token for agent:', agentConfig.agentId);
      const { data, error } = await supabase.functions.invoke('elevenlabs-conversation-token', {
        body: {
          agentId: agentConfig.agentId,
          userId,
        },
      });

      if (error || !data?.token) {
        throw new Error(error?.message || 'Failed to get conversation token');
      }

      // Store session context
      if (data.sessionContext) {
        setSessionContext(data.sessionContext);
      }

      // Build overrides with IV introduction if provided
      const overrides = ivIntroduction ? {
        agent: {
          firstMessage: ivIntroduction,
        },
      } : undefined;

      // Start new session
      console.log('[VoiceOrchestrated] Starting session with agent:', agentConfig.displayName);
      await conversation.startSession({
        conversationToken: data.token,
        connectionType: 'webrtc',
        overrides,
      });

      // Update state
      setCurrentAgentConfig(agentConfig);
      setLastIVIntroduction(ivIntroduction || null);
      setTranscripts([]);

      return true;
    } catch (err: unknown) {
      console.error('[VoiceOrchestrated] Failed to switch agent:', err);
      
      const error = err instanceof Error ? err : new Error(String(err));
      if (error.name === 'NotAllowedError') {
        toast.error('Microphone access denied. Please allow microphone access.');
      } else {
        toast.error('Failed to connect voice agent');
      }
      
      onError?.(error);
      return false;
    } finally {
      setIsConnecting(false);
    }
  }, [conversation, userId, onError]);

  /**
   * Main entry point: Send a message and handle routing + agent switching
   */
  const sendMessage = useCallback(async (message: string) => {
    // 1. Route the message through the gateway
    const routeResult = await routeMessage(message);
    if (!routeResult) return null;

    // 2. Determine the target agent
    const targetAgent = getAgentForRoute(
      routeResult.route_to.agent,
      routeResult.route_to.capability
    );
    const targetMode = getConversationModeFromRoute(
      routeResult.route_to.agent,
      routeResult.route_to.capability
    );

    // 3. Check if we need to switch agents
    const needsSwitch = !currentAgentConfig || 
      currentAgentConfig.agentId !== targetAgent.agentId ||
      conversation.status !== 'connected';

    if (needsSwitch) {
      console.log('[VoiceOrchestrated] Switching to:', targetAgent.displayName);
      
      // Update mode
      setCurrentMode(targetMode);
      onModeChange?.(targetMode, targetAgent);

      // Store pending switch info
      pendingAgentSwitch.current = {
        agentConfig: targetAgent,
        ivIntroduction: routeResult.iv_introduction,
        userMessage: message,
      };

      // Switch agent (IV introduction will be spoken as first message)
      const success = await switchAgent(targetAgent, routeResult.iv_introduction);
      
      if (!success) {
        pendingAgentSwitch.current = null;
        return null;
      }
    }

    // 4. Handle blocked responses (questions)
    if (!routeResult.invoked && routeResult.question) {
      console.log('[VoiceOrchestrated] Blocked - asking question:', routeResult.question.question);
      // The agent should speak the question
      // If voice is on, the iv_introduction already contains the question context
    }

    return routeResult;
  }, [routeMessage, currentAgentConfig, conversation.status, switchAgent, onModeChange]);

  /**
   * Start voice conversation with current or default agent
   */
  const startVoice = useCallback(async () => {
    const agentConfig = currentAgentConfig || getAgentForRoute('default', 'default');
    return switchAgent(agentConfig);
  }, [currentAgentConfig, switchAgent]);

  /**
   * End voice conversation
   */
  const endVoice = useCallback(async () => {
    try {
      await conversation.endSession();
      console.log('[VoiceOrchestrated] Voice ended');
    } catch (err) {
      console.error('[VoiceOrchestrated] Error ending voice:', err);
    }
  }, [conversation]);

  return {
    // Current state
    currentMode,
    currentAgentConfig,
    sessionContext,
    lastIVIntroduction,
    transcripts,

    // Status
    isConnected: conversation.status === 'connected',
    isConnecting,
    isRouting,
    isSpeaking: conversation.isSpeaking,

    // Methods
    sendMessage,
    startVoice,
    endVoice,
    routeMessage,
    switchAgent,

    // Volume controls
    setVolume: conversation.setVolume,
    getInputVolume: conversation.getInputVolume,
    getOutputVolume: conversation.getOutputVolume,
  };
}
