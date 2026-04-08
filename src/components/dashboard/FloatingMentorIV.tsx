import { useState, useRef, useEffect, useCallback } from 'react';
import { useLocation } from 'react-router-dom';
import { Send, MessageCircle, Loader2, X, Maximize2, Minimize2, Mic, MicOff, Volume2, VolumeX, Square, CheckCircle, Phone, PhoneOff } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { VoiceWaveform } from '@/components/ui/VoiceWaveform';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { useAuth } from '@/hooks/useAuth';
import { useVoiceChat } from '@/hooks/useVoiceChat';
import { useElevenLabsConversation } from '@/hooks/useElevenLabsConversation';
import { useAgentContext } from '@/contexts/AgentContext';
import juliaAvatar from '@/assets/julia-avatar-headset.png';
import mentorIVAvatar from '@/assets/mentor-iv-avatar.jpg';
import claireAvatar from '@/assets/claire-avatar.jpg';
import alexandraAvatar from '@/assets/alexandra-avatar.jpg';

// ElevenLabs Agent IDs
const MENTOR_IV_AGENT_ID = 'agent_0301kewrmdnaet393ccdtw06zcwb';
const JULIA_AGENT_ID = 'agent_1001kemcs420fq6vg542df2h8xev';
const CLAIRE_AGENT_ID = 'agent_6401ken69sjmewqahrx97feswabx';
const ALEXANDRA_AGENT_ID = 'agent_4001ken37v3cepbvthpv0q21j3ey';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

interface FloatingMentorIVProps {
  userName?: string;
}

// Julia's teaser message for anonymous users on homepage
const JULIA_TEASER_MESSAGE = "Hi! I'm Julia, your Sales Assistant. How can I help you today?";

export const FloatingMentorIV = ({ userName }: FloatingMentorIVProps) => {
  const { user, loading: authLoading } = useAuth();
  const location = useLocation();
  const { selectedAgent, clearAgent } = useAgentContext();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [autoSpeak, setAutoSpeak] = useState(true);
  const [isVoiceCallMode, setIsVoiceCallMode] = useState(false);
  const [teaserText, setTeaserText] = useState('');
  const [showTeaser, setShowTeaser] = useState(false);
  const [teaserDismissed, setTeaserDismissed] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const teaserTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Determine which agent to show based on auth state, current route, and selected agent
  // CRITICAL: Only consider user logged in if auth is FULLY loaded AND user exists
  // During loading state, we explicitly show Julia (not authenticated)
  const isLoggedIn = authLoading ? false : !!user;
  const isOnAccountabilityPage = location.pathname === '/accountability';
  
  // Agent selection: Priority: selectedAgent from context > Claire on /accountability > Mentor IV for logged in > Julia for anonymous
  const getAgentConfig = () => {
    // If an agent is explicitly selected from context (e.g., from /agents page)
    if (selectedAgent && isLoggedIn) {
      switch (selectedAgent) {
        case 'alexandra':
          return {
            name: 'Alexandra',
            subtitle: 'Your Profile Builder',
            functionName: 'alexandra-profile-chat',
            agentId: ALEXANDRA_AGENT_ID,
            avatar: alexandraAvatar,
            headerBg: 'bg-[hsl(168,50%,48%)]', // Teal for Alexandra
            iconBg: 'bg-[hsl(168,50%,48%)]/10',
            iconColor: 'text-[hsl(168,50%,48%)]',
            userMsgBg: 'bg-[hsl(168,50%,48%)]',
            sendBtnBg: 'bg-[hsl(168,50%,48%)] hover:bg-[hsl(168,50%,43%)]',
            accentColor: 'hsl(168,50%,48%)',
            usePublicAgent: false,
          };
        case 'claire':
          return {
            name: 'Claire',
            subtitle: 'Your Accountability Partner',
            functionName: 'claire-accountability-chat',
            agentId: CLAIRE_AGENT_ID,
            avatar: claireAvatar,
            headerBg: 'bg-[hsl(280,60%,55%)]', // Purple for Claire
            iconBg: 'bg-[hsl(280,60%,55%)]/10',
            iconColor: 'text-[hsl(280,60%,55%)]',
            userMsgBg: 'bg-[hsl(280,60%,55%)]',
            sendBtnBg: 'bg-[hsl(280,60%,55%)] hover:bg-[hsl(280,60%,50%)]',
            accentColor: 'hsl(280,60%,55%)',
            usePublicAgent: false,
          };
        case 'mentor_iv':
        default:
          // Fall through to Mentor IV
          break;
      }
    }
    
    // Default behavior: Claire on /accountability, Mentor IV for logged in, Julia for anonymous
    if (isOnAccountabilityPage && isLoggedIn) {
      return {
        name: 'Claire',
        subtitle: 'Your Accountability Partner',
        functionName: 'claire-accountability-chat',
        agentId: CLAIRE_AGENT_ID,
        avatar: claireAvatar,
        headerBg: 'bg-[hsl(280,60%,55%)]', // Purple for Claire
        iconBg: 'bg-[hsl(280,60%,55%)]/10',
        iconColor: 'text-[hsl(280,60%,55%)]',
        userMsgBg: 'bg-[hsl(280,60%,55%)]',
        sendBtnBg: 'bg-[hsl(280,60%,55%)] hover:bg-[hsl(280,60%,50%)]',
        accentColor: 'hsl(280,60%,55%)',
        usePublicAgent: false,
      };
    } else if (isLoggedIn) {
      return {
        name: 'Mentor IV',
        subtitle: 'Your personal mentor and guide',
        functionName: 'mentor-iv-chat',
        agentId: MENTOR_IV_AGENT_ID,
        avatar: mentorIVAvatar,
        headerBg: 'bg-[hsl(173,80%,45%)]',
        iconBg: 'bg-[hsl(173,80%,45%)]/10',
        iconColor: 'text-[hsl(173,80%,45%)]',
        userMsgBg: 'bg-[hsl(173,80%,45%)]',
        sendBtnBg: 'bg-[hsl(173,80%,45%)] hover:bg-[hsl(173,80%,40%)]',
        accentColor: 'hsl(173,80%,45%)',
        usePublicAgent: false,
      };
    } else {
      return {
        name: 'Julia',
        subtitle: 'Your Sales Assistant',
        functionName: 'julia-sales-chat',
        agentId: JULIA_AGENT_ID,
        avatar: juliaAvatar,
        headerBg: 'bg-[hsl(24,95%,53%)]',
        iconBg: 'bg-[hsl(24,95%,53%)]/10',
        iconColor: 'text-[hsl(24,95%,53%)]',
        userMsgBg: 'bg-[hsl(24,95%,53%)]',
        sendBtnBg: 'bg-[hsl(24,95%,53%)] hover:bg-[hsl(24,95%,48%)]',
        accentColor: 'hsl(24,95%,53%)',
        usePublicAgent: true,
      };
    }
  };
  
  // When an agent is selected from context, auto-open the chat
  useEffect(() => {
    if (selectedAgent && isLoggedIn) {
      setIsOpen(true);
    }
  }, [selectedAgent, isLoggedIn]);
  
  // Clear selected agent when closing the chat
  const handleClose = () => {
    setIsOpen(false);
    clearAgent();
  };
  
  const agentConfig = getAgentConfig();
  
  const agentName = agentConfig.name;
  const agentSubtitle = agentConfig.subtitle;
  const functionName = agentConfig.functionName;
  const currentAgentId = agentConfig.agentId;
  const headerBg = agentConfig.headerBg;
  const iconBg = agentConfig.iconBg;
  const iconColor = agentConfig.iconColor;
  const userMsgBg = agentConfig.userMsgBg;
  const sendBtnBg = agentConfig.sendBtnBg;
  const accentColor = agentConfig.accentColor;

  // ElevenLabs Voice Agent
  // Claire/Mentor IV use token auth (private), Julia uses public agent mode (no token needed)
  const elevenLabs = useElevenLabsConversation({
    agentId: currentAgentId,
    usePublicAgent: agentConfig.usePublicAgent,
    onTranscript: (text, role) => {
      // Add transcripts to chat history for context
      setMessages(prev => [...prev, { role, content: text }]);
    },
  });

  const { 
    isRecording, 
    isProcessing, 
    isSpeaking,
    audioLevels,
    cooldownRemaining,
    checkCooldown,
    startRecording, 
    stopRecording,
    speakText,
    stopSpeaking
  } = useVoiceChat({
    onTranscript: (text) => {
      setInput(text);
      // Don't auto-send - let user review and click Send
    }
  });

  // Format cooldown as seconds
  const cooldownSeconds = Math.ceil(cooldownRemaining / 1000);

  const handleMicClick = () => {
    if (isRecording) {
      stopRecording();
    } else {
      // Check cooldown before starting
      if (!checkCooldown()) {
        toast.warning(`Please wait ${cooldownSeconds}s before recording again`);
        return;
      }
      startRecording();
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Clear messages when auth state changes (switching between agents)
  useEffect(() => {
    setMessages([]);
    // End voice call if switching agents
    if (elevenLabs.isConnected) {
      elevenLabs.endConversation();
      setIsVoiceCallMode(false);
    }
  }, [isLoggedIn]);

  // Auto-typing teaser for Julia on homepage (anonymous users only)
  const isHomepage = location.pathname === '/';
  const shouldShowTeaser = !isLoggedIn && isHomepage && !isOpen && !teaserDismissed;

  useEffect(() => {
    if (shouldShowTeaser) {
      // Start showing teaser after 1.5 seconds
      const startDelay = setTimeout(() => {
        setShowTeaser(true);
        let charIndex = 0;
        
        // Typewriter effect
        const typeInterval = setInterval(() => {
          if (charIndex <= JULIA_TEASER_MESSAGE.length) {
            setTeaserText(JULIA_TEASER_MESSAGE.slice(0, charIndex));
            charIndex++;
          } else {
            clearInterval(typeInterval);
          }
        }, 35); // Speed of typing

        teaserTimeoutRef.current = setTimeout(() => {
          clearInterval(typeInterval);
        }, 10000);

        return () => {
          clearInterval(typeInterval);
        };
      }, 1500);

      return () => {
        clearTimeout(startDelay);
        if (teaserTimeoutRef.current) {
          clearTimeout(teaserTimeoutRef.current);
        }
      };
    } else {
      setShowTeaser(false);
      setTeaserText('');
    }
  }, [shouldShowTeaser]);

  // Dismiss teaser when opening chat
  useEffect(() => {
    if (isOpen) {
      setTeaserDismissed(true);
      setShowTeaser(false);
    }
  }, [isOpen]);

  // Voice call controls
  const startVoiceCall = useCallback(async () => {
    setIsVoiceCallMode(true);
    await elevenLabs.startConversation();
  }, [elevenLabs]);

  const endVoiceCall = useCallback(async () => {
    await elevenLabs.endConversation();
    setIsVoiceCallMode(false);
  }, [elevenLabs]);

  const sendMessageWithText = async (messageText: string) => {
    if (!messageText.trim() || isLoading) return;

    const userMessage: Message = { role: 'user', content: messageText.trim() };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      const response = await supabase.functions.invoke(functionName, {
        body: { 
          messages: [...messages, userMessage].map(m => ({
            role: m.role,
            content: m.content
          })),
          userName: isLoggedIn ? userName : undefined
        }
      });

      if (response.error) {
        throw new Error(response.error.message || 'Failed to get response');
      }

      const data = response.data;
      if (data?.response) {
        setMessages(prev => [...prev, { role: 'assistant', content: data.response }]);
        
        // Auto-speak response if enabled
        if (autoSpeak) {
          speakText(data.response);
        }
      } else if (data?.error) {
        throw new Error(data.error);
      }
    } catch (error) {
      console.error(`${agentName} error:`, error);
      toast.error(`Failed to get response from ${agentName}`);
      setMessages(prev => prev.slice(0, -1));
    } finally {
      setIsLoading(false);
    }
  };

  const sendMessage = async () => {
    await sendMessageWithText(input);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };


  if (!isOpen) {
    return (
      <div className="fixed bottom-6 right-6 z-50 flex items-end gap-3">
        {/* Teaser bubble with typewriter effect */}
        {showTeaser && teaserText && (
          <div 
            className="bg-white rounded-2xl rounded-br-md shadow-lg px-4 py-3 max-w-[280px] animate-fade-in cursor-pointer border border-orange-200"
            onClick={() => setIsOpen(true)}
          >
            <p className="text-sm text-gray-700 leading-relaxed">
              {teaserText}
              <span className="inline-block w-0.5 h-4 bg-orange-500 ml-0.5 animate-pulse" />
            </p>
          </div>
        )}
        
        {/* Avatar button */}
        <button
          onClick={() => setIsOpen(true)}
          className="w-14 h-14 rounded-full shadow-lg hover:shadow-xl hover:scale-105 transition-all flex items-center justify-center overflow-hidden animate-fade-in flex-shrink-0"
          aria-label={`Open ${agentName} Chat`}
        >
          <img 
            src={agentConfig.avatar} 
            alt={`${agentName} - ${agentSubtitle}`} 
            className={cn(
              "w-full h-full object-cover",
              agentName === 'Mentor IV' && "object-[49%_99%] scale-110"
            )}
          />
        </button>
      </div>
    );
  }

  return (
    <div className={cn(
      "fixed z-50 rounded-2xl shadow-2xl overflow-hidden transition-all bg-white",
      isExpanded 
        ? "inset-4 md:inset-8" 
        : "bottom-6 right-6 w-[360px] h-[500px]"
    )}>
      {/* Header - Color based on agent */}
      <div className={cn("px-4 py-3 flex items-center justify-between", headerBg)}>
        <div className="flex items-center gap-3">
          <img 
            src={agentConfig.avatar} 
            alt={agentName} 
            className={cn(
              "w-10 h-10 rounded-full object-cover border-2 border-white/30",
              agentName === 'Mentor IV' && "object-[49%_99%] scale-110"
            )}
          />
          <div>
            <h3 className="font-semibold text-sm text-white">{agentName}</h3>
            <p className="text-xs text-white/80">{agentSubtitle}</p>
          </div>
        </div>
        <div className="flex items-center gap-1">
          {/* Voice Call Button */}
          <Button 
            variant="ghost" 
            size="icon" 
            className={cn(
              "h-8 w-8 text-white hover:bg-white/20",
              elevenLabs.isConnected && "bg-white/30"
            )}
            onClick={elevenLabs.isConnected ? endVoiceCall : startVoiceCall}
            disabled={elevenLabs.isConnecting}
            title={elevenLabs.isConnected ? "End voice call" : "Start voice call"}
          >
            {elevenLabs.isConnecting ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : elevenLabs.isConnected ? (
              <PhoneOff className="w-4 h-4" />
            ) : (
              <Phone className="w-4 h-4" />
            )}
          </Button>
          <Button 
            variant="ghost" 
            size="icon" 
            className="h-8 w-8 text-white hover:bg-white/20"
            onClick={() => setIsExpanded(!isExpanded)}
          >
            {isExpanded ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </Button>
          <Button 
            variant="ghost" 
            size="icon" 
            className="h-8 w-8 text-white hover:bg-white/20"
            onClick={() => {
              if (elevenLabs.isConnected) {
                elevenLabs.endConversation();
              }
              handleClose();
            }}
          >
            <X className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Voice Call Active Banner */}
      {elevenLabs.isConnected && (
        <div className={cn(
          "px-4 py-3 flex items-center justify-between",
          isLoggedIn ? "bg-teal-50 border-b border-teal-200" : "bg-orange-50 border-b border-orange-200"
        )}>
          <div className="flex items-center gap-3">
            <div className={cn(
              "w-3 h-3 rounded-full animate-pulse",
              isLoggedIn ? "bg-teal-500" : "bg-orange-500"
            )} />
            <span className={cn(
              "text-sm font-medium",
              isLoggedIn ? "text-teal-700" : "text-orange-700"
            )}>
              {elevenLabs.isSpeaking ? `${agentName} is speaking...` : "Listening..."}
            </span>
          </div>
          <Button
            size="sm"
            variant="outline"
            onClick={endVoiceCall}
            className={cn(
              "h-7 text-xs",
              isLoggedIn 
                ? "border-teal-300 text-teal-700 hover:bg-teal-100" 
                : "border-orange-300 text-orange-700 hover:bg-orange-100"
            )}
          >
            <PhoneOff className="w-3 h-3 mr-1" />
            End Call
          </Button>
        </div>
      )}

      {/* Messages Area - white background */}
      <div className={cn(
        "overflow-y-auto p-4 space-y-3 bg-white",
        isExpanded 
          ? elevenLabs.isConnected ? "h-[calc(100%-180px)]" : "h-[calc(100%-130px)]" 
          : elevenLabs.isConnected ? "h-[300px]" : "h-[350px]"
      )}>
        {messages.length === 0 && !elevenLabs.isConnected && (
          <div className="text-center text-gray-500 text-sm py-8">
            <img 
              src={agentConfig.avatar} 
              alt={agentName} 
              className={cn(
                "w-16 h-16 rounded-full object-cover mx-auto mb-4 border-2",
                agentName === 'Mentor IV' && "object-[49%_99%] scale-110 border-teal-200",
                agentName === 'Claire' && "border-purple-200",
                agentName === 'Julia' && "border-orange-200"
              )}
            />
            <p className="font-medium text-gray-700">
              {agentName === 'Claire' 
                ? `Hey${userName ? ` ${userName}` : ''}! I'm Claire, your Accountability Partner.`
                : agentName === 'Mentor IV'
                  ? `Hey${userName ? ` ${userName}` : ''}! I'm Mentor IV.`
                  : agentName === 'Alexandra'
                    ? `Hi${userName ? ` ${userName}` : ''}! I'm Alexandra, your Profile Builder. Let's create a compelling profile for the ONE Board marketplace.`
                    : "Hi! I'm Julia, your Sales Assistant here to help you with any questions you might have."
              }
            </p>
            <p className="mt-1 text-xs">
              {agentName === 'Julia' 
                ? "How can I help you today?"
                : "What can I help you with?"
              }
            </p>
            <p className="mt-2 text-xs text-gray-400">
              Type a message or click <Phone className="w-3 h-3 inline" /> for voice
            </p>
          </div>
        )}
        {messages.length === 0 && elevenLabs.isConnected && (
          <div className="text-center text-gray-500 text-sm py-6 px-4">
            <img 
              src={agentConfig.avatar} 
              alt={agentName} 
              className={cn(
                "w-16 h-16 rounded-full object-cover mx-auto mb-4 border-2",
                agentName === 'Mentor IV' && "object-[49%_99%] scale-110 border-teal-200",
                agentName === 'Claire' && "border-purple-200",
                agentName === 'Julia' && "border-orange-200"
              )}
            />
            <p className="font-semibold text-gray-700 text-base">
              Start speaking — I'm listening!
            </p>
            <p className="mt-3 text-xs text-gray-500 leading-relaxed max-w-xs mx-auto">
              No need to hang up — I'll know when you're finished. 
              Feel free to interrupt me at any time. Think of me as a colleague you're having a conversation with!
            </p>
            <p className="mt-4 font-medium text-gray-600">
              Okay — how can I help?
            </p>
          </div>
        )}
        {messages.map((msg, i) => (
          <div
            key={i}
            className={cn(
              "max-w-[85%] rounded-xl p-3 text-sm",
              msg.role === 'user' 
                ? cn("ml-auto text-white", userMsgBg)
                : "bg-gray-100 text-gray-700 border border-gray-200"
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
      </div>

      {/* Input Area - white background */}
      <div className="absolute bottom-0 left-0 right-0 p-3 border-t border-gray-200 bg-white">
        {/* Recording indicator - PROMINENT when active */}
        {isRecording && (
          <div className="mb-3 p-4 bg-gradient-to-br from-red-50 to-orange-50 border-2 border-red-300 rounded-2xl shadow-lg animate-fade-in">
            {/* Recording header */}
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <div className="relative">
                  <div className="w-4 h-4 bg-red-500 rounded-full animate-pulse" />
                  <div className="absolute inset-0 w-4 h-4 bg-red-500 rounded-full animate-ping opacity-50" />
                </div>
                <span className="text-base font-semibold text-red-600">Recording...</span>
              </div>
              <span className="text-xs text-red-400">Speak clearly</span>
            </div>
            
            {/* Large visual waveform */}
            <div className="bg-white/60 rounded-xl p-3 mb-3">
              <VoiceWaveform 
                audioLevels={audioLevels} 
                isRecording={isRecording} 
                className="w-full h-16"
                barCount={40}
              />
            </div>
            
            {/* Action buttons for recording */}
            <div className="flex gap-2">
              <Button
                onClick={stopRecording}
                variant="outline"
                className="flex-1 h-12 border-red-300 text-red-600 hover:bg-red-100 rounded-xl font-medium"
              >
                <Square className="w-4 h-4 mr-2 fill-current" />
                Stop Recording
              </Button>
              <Button
                onClick={() => {
                  stopRecording();
                  // The transcript will be placed in input, then user can send
                }}
                className="flex-1 h-12 bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white rounded-xl font-medium shadow-md"
              >
                <CheckCircle className="w-4 h-4 mr-2" />
                Done & Send to {agentName}
              </Button>
            </div>
          </div>
        )}

        {/* Processing indicator */}
        {isProcessing && (
          <div className="mb-3 p-4 bg-blue-50 border border-blue-200 rounded-xl animate-fade-in">
            <div className="flex items-center justify-center gap-3">
              <Loader2 className="w-5 h-5 animate-spin text-blue-500" />
              <span className="text-sm font-medium text-blue-600">Processing your voice...</span>
            </div>
          </div>
        )}

        {/* Transcribed text preview - show when we have text from voice */}
        {!isRecording && !isProcessing && input.trim() && (
          <div className="mb-3 p-3 bg-gray-50 border border-gray-200 rounded-xl">
            <p className="text-xs text-gray-500 mb-1">Your message:</p>
            <p className="text-sm text-gray-700">{input}</p>
          </div>
        )}
        
        <div className="flex items-center gap-2">
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={isRecording ? "Speak now..." : "Ask me anything..."}
            className="flex-1 bg-gray-50 border-gray-200 h-10"
            disabled={isLoading || isRecording || isProcessing}
          />
          
          {/* Voice Input Button - Right side with cooldown indicator */}
          <div className="relative">
            <Button
              onClick={handleMicClick}
              disabled={isLoading || isProcessing || (cooldownRemaining > 0 && !isRecording)}
              size="icon"
              variant="ghost"
              className={cn(
                "h-10 w-10 shrink-0 rounded-xl transition-all",
                isRecording 
                  ? "bg-red-500 text-white hover:bg-red-600 animate-pulse" 
                  : cooldownRemaining > 0
                    ? "bg-gray-200 text-gray-400 cursor-not-allowed"
                    : "hover:bg-gray-100 text-gray-500"
              )}
              title={
                isRecording 
                  ? "Stop recording" 
                  : cooldownRemaining > 0 
                    ? `Wait ${cooldownSeconds}s` 
                    : "Start voice input"
              }
            >
              {isProcessing ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : isRecording ? (
                <MicOff className="w-5 h-5" />
              ) : (
                <Mic className="w-5 h-5" />
              )}
            </Button>
            {/* Cooldown badge */}
            {cooldownRemaining > 0 && !isRecording && !isProcessing && (
              <span className="absolute -top-1 -right-1 bg-orange-500 text-white text-[10px] font-bold rounded-full w-5 h-5 flex items-center justify-center">
                {cooldownSeconds}
              </span>
            )}
          </div>
          
          {/* Auto-speak toggle */}
          <Button
            onClick={() => {
              if (isSpeaking) {
                stopSpeaking();
              } else {
                setAutoSpeak(!autoSpeak);
              }
            }}
            size="icon"
            variant="ghost"
            className={cn(
              "h-10 w-10 shrink-0 rounded-xl",
              isSpeaking ? "animate-pulse" : "",
              isSpeaking || autoSpeak ? iconColor : "text-gray-400"
            )}
            title={isSpeaking ? "Stop speaking" : autoSpeak ? "Voice responses on" : "Voice responses off"}
          >
            {isSpeaking || autoSpeak ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
          </Button>
          
          <Button 
            size="icon" 
            onClick={sendMessage} 
            disabled={!input.trim() || isLoading || isRecording || isProcessing}
            className={cn(sendBtnBg, "h-10 w-10 rounded-xl")}
            title={`Send to ${agentName}`}
          >
            {isLoading ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <Send className="w-5 h-5" />
            )}
          </Button>
        </div>
      </div>
    </div>
  );
};
