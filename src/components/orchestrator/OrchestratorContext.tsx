/**
 * OrchestratorContext
 * 
 * Global context for the always-on Orchestrator Shell.
 * Manages chat state, artifacts, and ONE Signal interactions.
 * 
 * IV is the internal orchestration agent name - the single conversational
 * interface across Dashboard and Build modes. All tool actions, recommendations,
 * and outputs should be initiated, framed, and summarized by IV.
 * 
 * IV is not a chatbot. IV is the nervous system of EBW.ONE.
 * 
 * ONE Signal = The single most important thing a woman should focus on next
 */

import React, { createContext, useContext, useState, useCallback, useEffect, ReactNode } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useAgentGateway, AgentType } from "@/hooks/useAgentGateway";
import { BRANDING } from "@/config/branding";
import { getIVGreeting, synthesizeAgentOutput, getSpecialistIntroduction } from "./ivContract";
import { useVoiceOrchestratedConversation } from "@/hooks/useVoiceOrchestratedConversation";
import { getAgentForRoute } from "@/config/elevenLabsAgents";
import { 
  OrchestratorContextType, 
  OrchestratorMode, 
  OrchestratorState,
  ChatMessage,
  OneSignalAction,
  MissingInputQuestion,
  Artifact,
  OrchestratorPlanResponse,
  VoiceConversationMode
} from "./types";

const OrchestratorContext = createContext<OrchestratorContextType | undefined>(undefined);

// Generate a simple UUID without external dependency
const generateId = () => `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

export function OrchestratorProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const { invoke, isLoading: gatewayLoading } = useAgentGateway();

  // Mode based on auth status (can be expanded for membership tiers)
  const [mode, setMode] = useState<OrchestratorMode>("operator");
  const [orchestratorState, setOrchestratorState] = useState<OrchestratorState | null>(null);
  const [freshnessInfo, setFreshnessInfo] = useState<{
    days: number;
    confidenceMix: { modeled: number; estimated: number; user_provided: number } | null;
    riskFlags: string[];
  } | null>(null);

  // Chat state
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [pendingQuestion, setPendingQuestion] = useState<MissingInputQuestion | null>(null);
  const [oneSignalActions, setOneSignalActions] = useState<OneSignalAction[]>([]);
  const [businessConfigId, setBusinessConfigId] = useState<string | null>(null);

  // Artifacts state
  const [artifacts, setArtifacts] = useState<Artifact[]>([]);
  const [activeArtifact, setActiveArtifact] = useState<Artifact | null>(null);

  // Loading state
  const [isLoading, setIsLoading] = useState(false);

  // Determine mode based on user status
  useEffect(() => {
    if (!user) {
      setMode("sales");
    } else {
      // TODO: Check membership tier for "mentor" vs "operator"
      setMode("operator");
    }
  }, [user]);

  // Initial plan fetch on mount
  const refreshPlan = useCallback(async () => {
    if (!user) return;
    
    setIsLoading(true);
    try {
      const response = await invoke({
        agent: "orchestrator",
        capability: "plan_next_steps",
      });

      if (response.success && response.data) {
        const data = response.data as OrchestratorPlanResponse;
        
        setOrchestratorState(data.orchestrator_state);
        setFreshnessInfo({
          days: data.freshness_days,
          confidenceMix: data.confidence_mix,
          riskFlags: data.risk_flags || [],
        });
        // Use one_signal if available, fall back to bat_signal for backwards compat
        const signalActions = data.one_signal || data.bat_signal || [];
        setOneSignalActions(signalActions);
        
        if (data.question) {
          setPendingQuestion(data.question);
        }

        if (data.user_context?.primary_business_config_id) {
          setBusinessConfigId(data.user_context.primary_business_config_id);
        }

        // Add system message with IV greeting based on state and risk flags
        // IV: "I'm walking with you. I know where you are. I know where you want to go."
        const stateMessage: ChatMessage = {
          id: generateId(),
          role: "assistant",
          content: getIVGreeting(
            data.orchestrator_state, 
            user?.user_metadata?.full_name,
            data.risk_flags
          ),
          timestamp: new Date(),
          actions: signalActions,
          question: data.question,
        };
        
        setMessages((prev) => {
          // Only add if this is first load
          if (prev.length === 0) {
            return [stateMessage];
          }
          return prev;
        });
      }
    } catch (err) {
      console.error("Failed to fetch orchestrator plan:", err);
    } finally {
      setIsLoading(false);
    }
  }, [user, invoke, mode]);

  useEffect(() => {
    if (user) {
      refreshPlan();
    }
  }, [user]); // Only run on user change, not refreshPlan change

  // Send a message to orchestrator
  const sendMessage = useCallback(async (content: string) => {
    console.log('[Orchestrator] sendMessage called with:', content.substring(0, 100));
    
    const userMessage: ChatMessage = {
      id: generateId(),
      role: "user",
      content,
      timestamp: new Date(),
    };
    
    // CRITICAL: Add user message IMMEDIATELY to UI before any async work
    setMessages((prev) => {
      console.log('[Orchestrator] Adding user message to state');
      return [...prev, userMessage];
    });
    setIsLoading(true);

    try {
      console.log('[Orchestrator] Invoking agent-gateway...');
      // Use route_intent for user messages
      const response = await invoke({
        agent: "orchestrator",
        capability: "route_intent",
        message: content,
        business_config_id: businessConfigId || undefined,
      });
      console.log('[Orchestrator] Gateway response:', response.success, response.error || 'no error');

      if (response.success && response.data) {
        const data = response.data as Record<string, unknown>;
        
        // Check for artifact in response
        let artifact: Artifact | undefined;
        if (data.artifact_meta && data.artifact) {
          artifact = {
            meta: data.artifact_meta as Artifact["meta"],
            data: data.artifact as Record<string, unknown>,
          };
          setArtifacts((prev) => [artifact!, ...prev]);
          setActiveArtifact(artifact);
        }

        // Build response content from iv_synthesis if available (route_intent response)
        let responseContent = "Action completed.";
        const ivSynthesis = data.iv_synthesis as { summary?: string; keyInsight?: string; nextActions?: string[]; proceedPrompt?: string } | undefined;
        const ivIntro = data.iv_introduction as string | undefined;
        
        if (ivSynthesis) {
          // Format IV synthesis into a natural response
          const parts: string[] = [];
          if (ivIntro) parts.push(ivIntro);
          if (ivSynthesis.summary) parts.push(ivSynthesis.summary);
          if (ivSynthesis.keyInsight) parts.push(`\n**Key insight:** ${ivSynthesis.keyInsight}`);
          if (ivSynthesis.nextActions && ivSynthesis.nextActions.length > 0) {
            parts.push(`\n**What you could do next:**\n${ivSynthesis.nextActions.map((a, i) => `${i + 1}. ${a}`).join('\n')}`);
          }
          if (ivSynthesis.proceedPrompt) parts.push(`\n${ivSynthesis.proceedPrompt}`);
          responseContent = parts.filter(Boolean).join('\n\n');
        } else if (data.response) {
          responseContent = data.response as string;
        } else if (data.message) {
          responseContent = data.message as string;
        } else if (ivIntro) {
          // If we only have introduction (e.g., blocked by missing inputs)
          responseContent = ivIntro;
        }

        // Handle blocked responses with questions
        if (data.blocked_reason === 'missing_inputs' && data.question) {
          const question = data.question as MissingInputQuestion;
          responseContent = ivIntro 
            ? `${ivIntro}\n\n${question.question}` 
            : question.question;
          if (question.examples && question.examples.length > 0) {
            responseContent += `\n\nExamples: ${question.examples.join(', ')}`;
          }
        }

        const assistantMessage: ChatMessage = {
          id: generateId(),
          role: "assistant",
          content: responseContent,
          timestamp: new Date(),
          artifact,
          actions: (data.one_signal || data.bat_signal) as OneSignalAction[] | undefined,
          question: data.question as MissingInputQuestion | undefined,
        };
        setMessages((prev) => [...prev, assistantMessage]);

        // Update one_signal if present (fallback to bat_signal for backwards compat)
        if (data.one_signal || data.bat_signal) {
          setOneSignalActions((data.one_signal || data.bat_signal) as OneSignalAction[]);
        }

        // Update question if present
        if (data.question) {
          setPendingQuestion(data.question as MissingInputQuestion);
        } else {
          setPendingQuestion(null);
        }
      } else {
        // Always respond gracefully - never be silent
        const errorMessage: ChatMessage = {
          id: generateId(),
          role: "assistant",
          content: response.error 
            ? `I ran into a small hiccup: ${response.error}. Let's try again, or tell me what else you'd like to work on.`
            : "I'm reviewing your request—give me a moment. What would you like to focus on?",
          timestamp: new Date(),
        };
        setMessages((prev) => [...prev, errorMessage]);
      }
    } catch (err) {
      console.error("Failed to send message:", err);
      // CRITICAL: Chat must NEVER be silent - always respond with something
      const fallbackMessage: ChatMessage = {
        id: generateId(),
        role: "assistant",
        content: "Amber is reviewing your materials—here's an initial read: I hit a temporary connection issue, but I'm still here with you. Let's try again, or tell me what you'd like to focus on.",
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, fallbackMessage]);
    } finally {
      setIsLoading(false);
    }
  }, [invoke, businessConfigId]);

  // Execute a ONE Signal action
  // IV introduces the action, passes context silently, and synthesizes output
  const executeAction = useCallback(async (action: OneSignalAction) => {
    setIsLoading(true);

    // Add user message showing the action
    const userMessage: ChatMessage = {
      id: generateId(),
      role: "user",
      content: `Execute: ${action.title}`,
      timestamp: new Date(),
    };
    setMessages((prev) => [...prev, userMessage]);

    // IV introduces the specialist action - IV never disappears
    const introMessage: ChatMessage = {
      id: generateId(),
      role: "assistant",
      content: getSpecialistIntroduction(action.agent, action.capability),
      timestamp: new Date(),
    };
    setMessages((prev) => [...prev, introMessage]);

    try {
      const response = await invoke({
        agent: "orchestrator",
        capability: "execute_step",
        target_agent: action.agent as AgentType,
        target_capability: action.capability,
        business_config_id: businessConfigId || undefined,
        step_params: action.payload_preview || {},
      });

      if (response.success && response.data) {
        const data = response.data as Record<string, unknown>;
        
        // Check if blocked by missing inputs
        if (data.blocked_reason === "missing_inputs" && data.question) {
          const question = data.question as MissingInputQuestion;
          setPendingQuestion(question);
          
          // IV asks the question - never disappears
          const questionMessage: ChatMessage = {
            id: generateId(),
            role: "assistant",
            content: `I need one more piece of information: ${question.question}`,
            timestamp: new Date(),
            question,
          };
          setMessages((prev) => [...prev, questionMessage]);
        } else {
          // Check for artifact
          let artifact: Artifact | undefined;
          if (data.artifact_meta && data.artifact) {
            artifact = {
              meta: data.artifact_meta as Artifact["meta"],
              data: data.artifact as Record<string, unknown>,
            };
            setArtifacts((prev) => [artifact!, ...prev]);
            setActiveArtifact(artifact);
          }

          // IV synthesizes the output - Post-Agent Synthesis (Critical)
          const synthesis = synthesizeAgentOutput(
            action.agent,
            action.capability,
            data as Record<string, unknown>
          );

          // Build IV's response with summary, insight, and next actions
          const ivResponse = [
            synthesis.summary,
            "",
            `**What matters most:** ${synthesis.keyInsight}`,
            "",
            "**Next steps you could take:**",
            ...synthesis.nextActions.map((a, i) => `${i + 1}. ${a}`),
            "",
            synthesis.proceedPrompt,
          ].join("\n");

          const successMessage: ChatMessage = {
            id: generateId(),
            role: "assistant",
            content: ivResponse,
            timestamp: new Date(),
            artifact,
          };
          setMessages((prev) => [...prev, successMessage]);
        }
      } else {
        const errorMessage: ChatMessage = {
          id: generateId(),
          role: "assistant",
          content: `I ran into an issue with ${action.title}. Let me try a different approach — what would you like to focus on instead?`,
          timestamp: new Date(),
        };
        setMessages((prev) => [...prev, errorMessage]);
      }
    } catch (err) {
      console.error("Failed to execute action:", err);
      const errorMessage: ChatMessage = {
        id: generateId(),
        role: "assistant",
        content: "Something went wrong, but I'm still here with you. Let's try that again, or tell me what else you'd like to work on.",
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  }, [invoke, businessConfigId]);

  // Answer a pending question
  const answerQuestion = useCallback(async (fieldKey: string, value: string) => {
    // This would update business_config or trigger a re-execute
    const userMessage: ChatMessage = {
      id: generateId(),
      role: "user",
      content: value,
      timestamp: new Date(),
    };
    setMessages((prev) => [...prev, userMessage]);
    setPendingQuestion(null);

    // For now, send as a regular message - the orchestrator should handle context
    await sendMessage(value);
  }, [sendMessage]);

  // Pin an artifact
  const pinArtifact = useCallback((artifactId: string) => {
    setArtifacts((prev) =>
      prev.map((a) =>
        a.meta.artifact_id === artifactId ? { ...a, pinned: !a.pinned } : a
      )
    );
  }, []);

  // Rename an artifact
  const renameArtifact = useCallback((artifactId: string, name: string) => {
    setArtifacts((prev) =>
      prev.map((a) =>
        a.meta.artifact_id === artifactId ? { ...a, name } : a
      )
    );
  }, []);

  // Voice orchestration - placeholder for now (will integrate later)
  const startVoice = useCallback(async () => {
    console.log('[Orchestrator] Voice start requested - integration pending');
  }, []);

  const endVoice = useCallback(async () => {
    console.log('[Orchestrator] Voice end requested - integration pending');
  }, []);

  const value: OrchestratorContextType = {
    mode,
    orchestratorState,
    freshnessInfo,
    isLoading: isLoading || gatewayLoading,
    // Voice state (defaults until full integration)
    voiceMode: 'default' as VoiceConversationMode,
    currentVoiceAgent: null,
    isVoiceConnected: false,
    isVoiceConnecting: false,
    isSpeaking: false,
    // Chat
    messages,
    pendingQuestion,
    oneSignalActions,
    artifacts,
    activeArtifact,
    sendMessage,
    executeAction,
    answerQuestion,
    refreshPlan,
    setActiveArtifact,
    pinArtifact,
    renameArtifact,
    // Voice actions
    startVoice,
    endVoice,
  };

  return (
    <OrchestratorContext.Provider value={value}>
      {children}
    </OrchestratorContext.Provider>
  );
}

export function useOrchestrator() {
  const context = useContext(OrchestratorContext);
  if (context === undefined) {
    throw new Error("useOrchestrator must be used within an OrchestratorProvider");
  }
  return context;
}

// IV greeting is now handled by getIVGreeting from ivContract.ts
// This maintains the "Always-On Partner" promise:
// "I'm walking with you. I know where you are. I know where you want to go."
