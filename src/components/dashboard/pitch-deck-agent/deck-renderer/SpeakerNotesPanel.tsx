/**
 * SpeakerNotesPanel - Toggle-able speaker notes display
 * 
 * Shows notes in a side panel during preview,
 * optionally visible in present mode.
 */

import { motion, AnimatePresence } from 'framer-motion';
import { X, Lightbulb, Eye, EyeOff } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Slide } from '../types';

interface SpeakerNotesPanelProps {
  slide: Slide;
  isOpen: boolean;
  onToggle: () => void;
  variant?: 'panel' | 'overlay';
}

export function SpeakerNotesPanel({ 
  slide, 
  isOpen, 
  onToggle,
  variant = 'panel'
}: SpeakerNotesPanelProps) {
  if (variant === 'overlay') {
    return (
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="absolute bottom-20 left-1/2 -translate-x-1/2 w-full max-w-2xl p-4"
          >
            <div className="bg-foreground/90 backdrop-blur-lg rounded-xl border border-foreground/20 p-4 shadow-2xl">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <Lightbulb className="h-4 w-4 text-background" />
                  <span className="text-sm font-medium text-background">Speaker Notes</span>
                </div>
                <button
                  onClick={onToggle}
                  className="p-1 hover:bg-background/10 rounded-lg transition-colors"
                >
                  <X className="h-4 w-4 text-background" />
                </button>
              </div>
              <ul className="space-y-2">
                {slide.speaker_notes.length > 0 ? (
                  slide.speaker_notes.map((note, i) => (
                    <li key={i} className="text-sm text-background/90 flex items-start gap-2">
                      <span className="text-primary mt-0.5">•</span>
                      {note}
                    </li>
                  ))
                ) : (
                  <li className="text-sm text-background/60 italic">
                    No speaker notes for this slide
                  </li>
                )}
              </ul>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    );
  }
  
  // Panel variant (side panel)
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ width: 0, opacity: 0 }}
          animate={{ width: 280, opacity: 1 }}
          exit={{ width: 0, opacity: 0 }}
          className="border-l bg-muted/30 overflow-hidden"
        >
          <div className="w-[280px] h-full flex flex-col">
            <div className="p-3 border-b flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Lightbulb className="h-4 w-4 text-primary" />
                <span className="font-medium text-sm">Speaker Notes</span>
              </div>
              <Button variant="ghost" size="icon" onClick={onToggle} className="h-7 w-7">
                <X className="h-3 w-3" />
              </Button>
            </div>
            
            <ScrollArea className="flex-1 p-4">
              <div className="space-y-3">
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center">
                    <span className="text-xs font-bold text-primary">{slide.slide_number}</span>
                  </div>
                  <span className="text-sm font-medium truncate">{slide.title}</span>
                </div>
                
                {slide.speaker_notes.length > 0 ? (
                  <ul className="space-y-3">
                    {slide.speaker_notes.map((note, i) => (
                      <li key={i} className="text-sm text-muted-foreground flex items-start gap-2">
                        <span className="text-primary mt-0.5">💡</span>
                        {note}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm text-muted-foreground/60 italic">
                    No speaker notes for this slide
                  </p>
                )}
                
                {/* Goal reminder */}
                {slide.goal && (
                  <div className="mt-6 pt-4 border-t">
                    <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                      Slide Goal
                    </span>
                    <p className="text-sm mt-1">{slide.goal}</p>
                  </div>
                )}
              </div>
            </ScrollArea>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// Toggle button component
export function SpeakerNotesToggle({ 
  isActive, 
  onClick 
}: { 
  isActive: boolean; 
  onClick: () => void;
}) {
  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={onClick}
      className={isActive ? 'bg-muted' : ''}
      title={isActive ? 'Hide speaker notes' : 'Show speaker notes'}
    >
      {isActive ? (
        <EyeOff className="h-4 w-4" />
      ) : (
        <Eye className="h-4 w-4" />
      )}
    </Button>
  );
}
