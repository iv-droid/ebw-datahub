import { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils';

interface VoiceWaveformProps {
  audioLevels: number[];
  isRecording: boolean;
  className?: string;
  barCount?: number;
}

export const VoiceWaveform = ({ 
  audioLevels, 
  isRecording, 
  className,
  barCount = 20 
}: VoiceWaveformProps) => {
  // Use state to trigger re-renders for smooth animation
  const [displayLevels, setDisplayLevels] = useState<number[]>(new Array(barCount).fill(0.1));
  const normalizedLevels = useRef<number[]>(new Array(barCount).fill(0.1));
  
  useEffect(() => {
    if (!isRecording) {
      setDisplayLevels(new Array(barCount).fill(0.1));
      normalizedLevels.current = new Array(barCount).fill(0.1);
      return;
    }

    if (audioLevels.length === 0) {
      // Generate subtle idle animation when no audio
      const idleLevels = new Array(barCount).fill(0).map((_, i) => 
        0.15 + Math.sin(Date.now() / 200 + i * 0.5) * 0.1
      );
      setDisplayLevels(idleLevels);
      return;
    }
    
    // Create smooth interpolation between levels
    const newLevels: number[] = [];
    for (let i = 0; i < barCount; i++) {
      const index = Math.floor((i / barCount) * audioLevels.length);
      const level = audioLevels[index] || 0;
      // Smooth transition with previous value - faster response
      const prevLevel = normalizedLevels.current[i] || 0.1;
      // Boost the levels for more visible response
      const boostedLevel = Math.min(1, level * 1.5);
      newLevels[i] = prevLevel * 0.2 + boostedLevel * 0.8;
    }
    normalizedLevels.current = newLevels;
    setDisplayLevels(newLevels);
  }, [audioLevels, barCount, isRecording]);

  // Animation loop for idle state
  useEffect(() => {
    if (!isRecording) return;
    
    const interval = setInterval(() => {
      if (audioLevels.length === 0) {
        // Subtle breathing animation when mic is on but no sound detected
        const idleLevels = new Array(barCount).fill(0).map((_, i) => 
          0.15 + Math.sin(Date.now() / 300 + i * 0.3) * 0.1
        );
        setDisplayLevels(idleLevels);
      }
    }, 50);
    
    return () => clearInterval(interval);
  }, [isRecording, audioLevels.length, barCount]);

  return (
    <div className={cn(
      "flex items-center justify-center gap-[3px]",
      className
    )}>
      {displayLevels.map((level, i) => {
        // Calculate height as percentage of container (use CSS for responsiveness)
        const heightPercent = Math.max(15, Math.min(100, level * 100));
        const delay = i * 0.015;
        
        // Color intensity based on level
        const hue = isRecording ? (level > 0.5 ? 0 : 15) : 0; // Red when loud, orange-ish when quieter
        const saturation = isRecording ? 80 + level * 20 : 0;
        const lightness = isRecording ? 50 - level * 10 : 70;
        
        return (
          <div
            key={i}
            className={cn(
              "rounded-full transition-all duration-[50ms] ease-out",
              isRecording 
                ? "bg-gradient-to-t from-red-600 via-red-500 to-orange-400" 
                : "bg-gray-300"
            )}
            style={{
              width: `${Math.max(3, Math.min(6, 100 / barCount - 1))}px`,
              height: `${heightPercent}%`,
              minHeight: '4px',
              animationDelay: `${delay}s`,
              opacity: isRecording ? 0.7 + (level * 0.3) : 0.4,
              transform: `scaleY(${isRecording ? 1 : 0.5})`,
              boxShadow: isRecording && level > 0.4 
                ? `0 0 ${level * 8}px rgba(239, 68, 68, ${level * 0.5})` 
                : 'none'
            }}
          />
        );
      })}
    </div>
  );
};
