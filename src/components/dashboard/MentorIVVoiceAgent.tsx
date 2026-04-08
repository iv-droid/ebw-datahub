import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Mic, 
  MicOff, 
  Phone, 
  PhoneOff,
  Loader2,
  Sparkles,
  Volume2
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useElevenLabsConversation } from '@/hooks/useElevenLabsConversation';

interface MentorIVVoiceAgentProps {
  userName?: string;
  userId?: string;
  onTranscript?: (text: string, role: 'user' | 'assistant') => void;
}

export const MentorIVVoiceAgent = ({ userName, userId, onTranscript }: MentorIVVoiceAgentProps) => {
  const navigate = useNavigate();
  const [audioLevels, setAudioLevels] = useState<number[]>(new Array(20).fill(0.1));
  const animationRef = useRef<number | null>(null);

  const {
    status,
    isConnected,
    isConnecting,
    isSpeaking,
    transcripts,
    startConversation,
    endConversation,
    getInputVolume,
    getOutputVolume,
  } = useElevenLabsConversation({
    userId,
    onTranscript: (text, role) => {
      onTranscript?.(text, role);
    },
    onMessage: (message) => {
      // Handle navigation requests from the agent
      if (message.type === 'client_tool_call' && message.client_tool_call?.tool_name === 'navigate_to') {
        const destination = message.client_tool_call.parameters?.destination;
        if (destination) {
          navigate(destination);
        }
      }
    },
  });

  // Animate audio levels when connected
  useEffect(() => {
    if (!isConnected) {
      setAudioLevels(new Array(20).fill(0.1));
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
      return;
    }

    const updateLevels = () => {
      try {
        // Get volume levels from the conversation
        const inputLevel = getInputVolume?.() || 0;
        const outputLevel = getOutputVolume?.() || 0;
        const activeLevel = isSpeaking ? outputLevel : inputLevel;
        
        // Generate waveform visualization
        const newLevels = new Array(20).fill(0).map((_, i) => {
          const base = 0.1 + activeLevel * 0.6;
          const wave = Math.sin(Date.now() / 100 + i * 0.5) * 0.2;
          return Math.max(0.1, Math.min(1, base + wave * activeLevel));
        });
        
        setAudioLevels(newLevels);
      } catch (e) {
        // Fallback animation
        setAudioLevels(prev => prev.map((_, i) => 
          0.15 + Math.sin(Date.now() / 200 + i * 0.5) * 0.1
        ));
      }
      
      animationRef.current = requestAnimationFrame(updateLevels);
    };

    updateLevels();

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [isConnected, isSpeaking, getInputVolume, getOutputVolume]);

  const handleToggleConnection = () => {
    if (isConnected) {
      endConversation();
    } else {
      startConversation();
    }
  };

  return (
    <div className="flex flex-col items-center gap-4">
      {/* Voice Waveform Visualization */}
      {isConnected && (
        <div className="flex items-center justify-center gap-1 h-16 w-full max-w-xs">
          {audioLevels.map((level, i) => (
            <div
              key={i}
              className={cn(
                "w-1.5 rounded-full transition-all duration-75",
                isSpeaking 
                  ? "bg-[hsl(173,80%,45%)]" 
                  : "bg-[hsl(173,80%,45%)]/60"
              )}
              style={{ height: `${Math.max(8, level * 60)}px` }}
            />
          ))}
        </div>
      )}

      {/* Status Indicator */}
      <div className="flex items-center gap-2 text-sm">
        {isConnecting && (
          <>
            <Loader2 className="w-4 h-4 animate-spin text-[hsl(173,80%,45%)]" />
            <span className="text-gray-600">Connecting to Mentor IV...</span>
          </>
        )}
        {isConnected && !isSpeaking && (
          <>
            <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
            <span className="text-gray-600">Listening... Speak now!</span>
          </>
        )}
        {isConnected && isSpeaking && (
          <>
            <Volume2 className="w-4 h-4 text-[hsl(173,80%,45%)] animate-pulse" />
            <span className="text-gray-600">Mentor IV is speaking...</span>
          </>
        )}
      </div>

      {/* Main Voice Button */}
      <Button
        onClick={handleToggleConnection}
        disabled={isConnecting}
        size="lg"
        className={cn(
          "rounded-full h-20 w-20 transition-all shadow-lg",
          isConnected 
            ? "bg-red-500 hover:bg-red-600 animate-pulse" 
            : "bg-[hsl(173,80%,45%)] hover:bg-[hsl(173,80%,40%)]"
        )}
      >
        {isConnecting ? (
          <Loader2 className="w-8 h-8 animate-spin text-white" />
        ) : isConnected ? (
          <PhoneOff className="w-8 h-8 text-white" />
        ) : (
          <Mic className="w-8 h-8 text-white" />
        )}
      </Button>

      {/* Button Label */}
      <p className="text-sm text-gray-500">
        {isConnected ? 'Tap to end call' : 'Tap to talk with Mentor IV'}
      </p>

      {/* Latest Transcript Preview */}
      {transcripts.length > 0 && (
        <div className="w-full max-w-md mt-4 space-y-2 max-h-40 overflow-y-auto">
          {transcripts.slice(-4).map((t, i) => (
            <div
              key={i}
              className={cn(
                "rounded-xl px-4 py-2 text-sm",
                t.role === 'user'
                  ? "bg-gray-100 text-gray-800 ml-auto max-w-[80%]"
                  : "bg-[hsl(173,80%,45%)]/10 text-gray-800 mr-auto max-w-[80%]"
              )}
            >
              {t.text}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
