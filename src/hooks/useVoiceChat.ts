import { useState, useRef, useCallback, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

interface UseVoiceChatOptions {
  onTranscript?: (text: string) => void;
  onSpeechEnd?: () => void;
}

// Cooldown between voice requests to prevent rate limiting (15 seconds)
const VOICE_COOLDOWN_MS = 15000;
let lastVoiceRequestTime = 0;

export const useVoiceChat = (options: UseVoiceChatOptions = {}) => {
  const { toast } = useToast();
  const [isRecording, setIsRecording] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [audioLevels, setAudioLevels] = useState<number[]>([]);
  const [cooldownRemaining, setCooldownRemaining] = useState(0);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const cooldownIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Check and update cooldown
  const checkCooldown = useCallback(() => {
    const now = Date.now();
    const elapsed = now - lastVoiceRequestTime;
    const remaining = Math.max(0, VOICE_COOLDOWN_MS - elapsed);
    setCooldownRemaining(remaining);
    return remaining === 0;
  }, []);

  // Start cooldown timer display
  const startCooldownTimer = useCallback(() => {
    lastVoiceRequestTime = Date.now();
    setCooldownRemaining(VOICE_COOLDOWN_MS);
    
    if (cooldownIntervalRef.current) {
      clearInterval(cooldownIntervalRef.current);
    }
    
    cooldownIntervalRef.current = setInterval(() => {
      const now = Date.now();
      const elapsed = now - lastVoiceRequestTime;
      const remaining = Math.max(0, VOICE_COOLDOWN_MS - elapsed);
      setCooldownRemaining(remaining);
      
      if (remaining === 0 && cooldownIntervalRef.current) {
        clearInterval(cooldownIntervalRef.current);
        cooldownIntervalRef.current = null;
      }
    }, 1000);
  }, []);

  // Cleanup function for audio analysis
  const cleanupAudioAnalysis = useCallback(() => {
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = null;
    }
    if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
      audioContextRef.current.close();
      audioContextRef.current = null;
    }
    analyserRef.current = null;
    setAudioLevels([]);
  }, []);

  // Analyze audio levels for visualization
  const analyzeAudio = useCallback(() => {
    if (!analyserRef.current || !isRecording) {
      return;
    }

    const analyser = analyserRef.current;
    const bufferLength = analyser.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);
    
    const updateLevels = () => {
      if (!isRecording || !analyserRef.current) {
        setAudioLevels([]);
        return;
      }
      
      analyser.getByteFrequencyData(dataArray);
      
      // Sample 20 frequency bands for visualization
      const bands = 20;
      const bandSize = Math.floor(bufferLength / bands);
      const levels: number[] = [];
      
      for (let i = 0; i < bands; i++) {
        let sum = 0;
        for (let j = 0; j < bandSize; j++) {
          sum += dataArray[i * bandSize + j];
        }
        // Normalize to 0-1 range
        levels.push((sum / bandSize) / 255);
      }
      
      setAudioLevels(levels);
      animationFrameRef.current = requestAnimationFrame(updateLevels);
    };
    
    updateLevels();
  }, [isRecording]);

  const startRecording = useCallback(async () => {
    // Browser/OS permissions are handled by the browser and can vary between the
    // Lovable editor preview (embedded) and your published site.
    try {
      // Best-effort preflight permission check (not supported in all browsers)
      try {
        
        const status = await navigator.permissions?.query?.({ name: 'microphone' });
        if (status?.state === 'denied') {
          toast({
            title: 'Microphone Blocked',
            description:
              'Your browser is blocking microphone access for this site. Click the microphone icon in your browser address bar and set it to Allow, then refresh.',
            variant: 'destructive',
          });
          return;
        }
      } catch {
        // ignore - permissions API not available
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });

      // Remember that user successfully granted mic (for messaging only)
      try {
        localStorage.setItem('mic_permission_granted', 'true');
      } catch {
        // ignore
      }

      streamRef.current = stream;

      // Set up audio analysis for visualization
      const audioContext = new AudioContext();
      const source = audioContext.createMediaStreamSource(stream);
      const analyser = audioContext.createAnalyser();
      analyser.fftSize = 256;
      analyser.smoothingTimeConstant = 0.8;
      source.connect(analyser);

      audioContextRef.current = audioContext;
      analyserRef.current = analyser;

      // Determine the best supported audio format (Safari uses mp4/aac, others use webm/opus)
      const getSupportedMimeType = (): string => {
        const types = [
          'audio/webm;codecs=opus',
          'audio/webm',
          'audio/mp4',
          'audio/ogg;codecs=opus',
          '',  // fallback to browser default
        ];
        for (const type of types) {
          if (type === '' || MediaRecorder.isTypeSupported(type)) {
            return type;
          }
        }
        return '';
      };
      
      const mimeType = getSupportedMimeType();
      const mediaRecorder = mimeType 
        ? new MediaRecorder(stream, { mimeType })
        : new MediaRecorder(stream);

      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = async () => {
        // Use the actual mimeType that was used for recording
        const blobType = mediaRecorder.mimeType || 'audio/webm';
        const audioBlob = new Blob(audioChunksRef.current, { type: blobType });
        if (streamRef.current) {
          streamRef.current.getTracks().forEach((track) => track.stop());
          streamRef.current = null;
        }
        cleanupAudioAnalysis();
        await processAudio(audioBlob);
      };

      mediaRecorder.start();
      setIsRecording(true);

      // Start audio level analysis after state is set
      setTimeout(() => analyzeAudio(), 50);
    } catch (error) {
      const err = error as { name?: string; message?: string };
      console.error('Error starting recording:', err);

      // More specific guidance than a generic "access required"
      const previouslyGranted = (() => {
        try {
          return localStorage.getItem('mic_permission_granted') === 'true';
        } catch {
          return false;
        }
      })();

      if (err?.name === 'NotAllowedError' || err?.name === 'PermissionDeniedError') {
        toast({
          title: 'Microphone Permission Needed',
          description: previouslyGranted
            ? 'Your browser still isn’t allowing the microphone in this window. If you already clicked Allow, refresh the page and try again. (The embedded preview can require its own permission.)'
            : 'Please allow microphone access in your browser to use voice features.',
          variant: 'destructive',
        });
        return;
      }

      if (err?.name === 'NotFoundError') {
        toast({
          title: 'No Microphone Found',
          description: 'We couldn’t find a microphone device. Please connect one and try again.',
          variant: 'destructive',
        });
        return;
      }

      if (err?.name === 'NotReadableError') {
        toast({
          title: 'Microphone Busy',
          description: 'Another app/browser tab may be using your microphone. Close it and try again.',
          variant: 'destructive',
        });
        return;
      }

      toast({
        title: 'Microphone Error',
        description: 'We couldn’t start the microphone. Please refresh and try again.',
        variant: 'destructive',
      });
    }
  }, [toast, analyzeAudio, cleanupAudioAnalysis]);

  const stopRecording = useCallback(() => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  }, [isRecording]);

  const processAudio = async (audioBlob: Blob) => {
    setIsProcessing(true);
    try {
      // Convert blob to base64
      const reader = new FileReader();
      const base64Promise = new Promise<string>((resolve) => {
        reader.onloadend = () => {
          const base64 = (reader.result as string).split(',')[1];
          resolve(base64);
        };
      });
      reader.readAsDataURL(audioBlob);
      const base64Audio = await base64Promise;

      // Start cooldown timer before making request
      startCooldownTimer();

      // Send to ElevenLabs speech-to-text function with mimeType for Safari compatibility
      const { data, error } = await supabase.functions.invoke('elevenlabs-stt', {
        body: { audio: base64Audio, mimeType: audioBlob.type }
      });

      if (error) {
        // Check if it's a rate limit or service busy error
        const errorMessage = error.message || '';
        if (errorMessage.includes('busy') || errorMessage.includes('Rate')) {
          toast({
            title: "Voice Service Busy",
            description: "The service is temporarily overloaded. Your credits were refunded. Please wait a moment and try again.",
            variant: "destructive"
          });
          return;
        }
        throw error;
      }

      if (data?.text) {
        options.onTranscript?.(data.text);
      }
    } catch (error: any) {
      console.error('Error processing audio:', error);
      const message = error?.message || '';
      if (message.includes('busy') || message.includes('Rate') || message.includes('temporarily')) {
        toast({
          title: "Voice Service Busy",
          description: "Please wait 15 seconds before trying again. Your credits were refunded.",
          variant: "destructive"
        });
      } else {
        toast({
          title: "Transcription Error",
          description: "Failed to process your voice. Please try again.",
          variant: "destructive"
        });
      }
    } finally {
      setIsProcessing(false);
    }
  };

  const speakText = useCallback(async (text: string, voice: string = 'nova') => {
    try {
      setIsSpeaking(true);

      // Use ElevenLabs TTS
      const { data, error } = await supabase.functions.invoke('elevenlabs-tts', {
        body: { text, voice }
      });

      if (error) throw error;

      if (data?.audioContent) {
        // Create audio from base64 - ElevenLabs returns MP3
        const audioData = `data:audio/mpeg;base64,${data.audioContent}`;
        const audio = new Audio(audioData);
        audioRef.current = audio;

        audio.onended = () => {
          setIsSpeaking(false);
          options.onSpeechEnd?.();
        };

        audio.onerror = () => {
          setIsSpeaking(false);
          console.error('Audio playback error');
        };

        await audio.play();
      }
    } catch (error) {
      console.error('Error speaking text:', error);
      setIsSpeaking(false);
      toast({
        title: "Speech Error",
        description: "Failed to play audio response.",
        variant: "destructive"
      });
    }
  }, [toast, options]);

  const stopSpeaking = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      setIsSpeaking(false);
    }
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      cleanupAudioAnalysis();
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
    };
  }, [cleanupAudioAnalysis]);

  // Cleanup cooldown timer on unmount
  useEffect(() => {
    return () => {
      if (cooldownIntervalRef.current) {
        clearInterval(cooldownIntervalRef.current);
      }
    };
  }, []);

  return {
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
  };
};
