/**
 * DeckRenderer - Main pitch deck presentation renderer
 * 
 * Routes slides to appropriate layout components based on layout_hint
 * Includes navigation, keyboard controls, present mode, speaker notes, and PDF export
 */

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ChevronLeft, 
  ChevronRight, 
  Maximize2, 
  Minimize2, 
  Grid3X3,
  X,
  Presentation,
  Download,
  Wand2,
  Send,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';
import { Slide, PitchDeckOutput } from '../types';
import { SlideTitle } from './SlideTitle';
import { SlideBullets } from './SlideBullets';
import { SlideMetrics } from './SlideMetrics';
import { SlideChart } from './SlideChart';
import { SlideTimeline } from './SlideTimeline';
import { SlideTeam } from './SlideTeam';
import { SlideAsk } from './SlideAsk';
import { SlideCover } from './SlideCover';
import { SlideThumbnail } from './SlideThumbnail';
import { SpeakerNotesPanel, SpeakerNotesToggle } from './SpeakerNotesPanel';
import { SlideFooter } from './SlideFooter';
import { polishDeck, getPolishSummary } from './deckPolisher';
import { downloadDeckAsPDF } from './pdfExport';
import { toast } from 'sonner';

interface DeckRendererProps {
  deck: PitchDeckOutput['deck'];
  onClose?: () => void;
  companyName?: string;
  onSendToInvestor?: () => void;
}

export function DeckRenderer({ deck, onClose, companyName, onSendToInvestor }: DeckRendererProps) {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isPresenting, setIsPresenting] = useState(false);
  const [showThumbnails, setShowThumbnails] = useState(true);
  const [showNotes, setShowNotes] = useState(false);
  const [activeDeck, setActiveDeck] = useState(deck);
  const [isPolished, setIsPolished] = useState(false);
  
  const slides = activeDeck.slides;
  const totalSlides = slides.length;
  
  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown' || e.key === ' ') {
        e.preventDefault();
        setCurrentSlide(prev => Math.min(prev + 1, totalSlides - 1));
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        e.preventDefault();
        setCurrentSlide(prev => Math.max(prev - 1, 0));
      } else if (e.key === 'Escape') {
        if (isPresenting) {
          setIsPresenting(false);
        } else {
          onClose?.();
        }
      } else if (e.key === 'f' || e.key === 'F') {
        setIsPresenting(prev => !prev);
      }
    };
    
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [totalSlides, isPresenting, onClose]);
  
  // Navigate to slide
  const goToSlide = useCallback((index: number) => {
    setCurrentSlide(Math.max(0, Math.min(index, totalSlides - 1)));
  }, [totalSlides]);
  
  // Render appropriate slide component based on layout_hint
  const renderSlide = (slide: Slide) => {
    const layoutHint = slide.layout_hint?.toLowerCase() || '';
    
    // Parse bullets into structured data when needed
    const parseMetrics = (): { label: string; value: string }[] => {
      return slide.bullets.map(bullet => {
        // Try to extract number + label pattern
        const match = bullet.match(/^([\$£€]?[\d,\.]+[KMB%]?)\s+(.+)/);
        if (match) {
          return { value: match[1], label: match[2] };
        }
        // Try label: value pattern
        const colonMatch = bullet.match(/^(.+?):\s*(.+)/);
        if (colonMatch) {
          return { label: colonMatch[1], value: colonMatch[2] };
        }
        return { label: bullet, value: '' };
      }).filter(m => m.value);
    };
    
    const parseMilestones = (): { label: string; description?: string }[] => {
      return slide.bullets.map((bullet, i) => {
        const parts = bullet.split(' – ');
        if (parts.length > 1) {
          return { label: parts[0], description: parts.slice(1).join(' – ') };
        }
        return { label: bullet };
      });
    };
    
    const parseTeamMembers = (): { name: string; role: string }[] => {
      return slide.bullets.map(bullet => {
        // Pattern: "Name — Role" or "Name - Role" or "Name: Role"
        const match = bullet.match(/^([^—–:\-]+)[—–:\-]\s*(.+)/);
        if (match) {
          return { name: match[1].trim(), role: match[2].trim() };
        }
        return { name: bullet, role: '' };
      });
    };
    
    // Route based on layout hint
    if (slide.slide_number === 1 || layoutHint.includes('vision') || layoutHint.includes('title only')) {
      // Title slide
      return (
        <SlideTitle
          title={slide.bullets[0] || slide.title}
          subtitle={slide.bullets[1]}
          tagline={slide.bullets[2]}
        />
      );
    }
    
    if (layoutHint.includes('metric') || layoutHint.includes('tile')) {
      // Metrics slide
      return (
        <SlideMetrics
          title={slide.title}
          metrics={parseMetrics()}
          subtitle={slide.goal}
        />
      );
    }
    
    if (layoutHint.includes('chart') || layoutHint.includes('projection') || layoutHint.includes('graph')) {
      // Chart slide
      return (
        <SlideChart
          title={slide.title}
          bullets={slide.bullets}
          keyMetrics={parseMetrics().slice(0, 3)}
        />
      );
    }
    
    if (layoutHint.includes('timeline') || layoutHint.includes('milestone') || layoutHint.includes('roadmap')) {
      // Timeline slide
      return (
        <SlideTimeline
          title={slide.title}
          milestones={parseMilestones()}
          variant={layoutHint.includes('vertical') ? 'vertical' : 'horizontal'}
        />
      );
    }
    
    if (layoutHint.includes('team') || layoutHint.includes('grid') || slide.title.toLowerCase().includes('team')) {
      // Team slide
      return (
        <SlideTeam
          title={slide.title}
          members={parseTeamMembers()}
          bullets={slide.bullets}
        />
      );
    }
    
    if (slide.title.toLowerCase().includes('ask') || layoutHint.includes('ask')) {
      // Ask slide
      const raiseInfo = deck.raise;
      return (
        <SlideAsk
          title={slide.title}
          bullets={slide.bullets}
          raiseAmount={raiseInfo?.amount}
          useOfFunds={raiseInfo?.use_of_funds?.map(f => f.category)}
        />
      );
    }
    
    // Default: Bullets slide
    const variant = layoutHint.includes('check') ? 'check' : 
                    layoutHint.includes('arrow') ? 'arrow' : 'default';
    return (
      <SlideBullets
        title={slide.title}
        bullets={slide.bullets}
        variant={variant}
      />
    );
  };
  
  // Present mode (fullscreen)
  if (isPresenting) {
    return (
      <div className="fixed inset-0 z-[100] bg-background">
        {/* Close button */}
        <button
          onClick={() => setIsPresenting(false)}
          className="absolute top-4 right-4 z-50 p-2 rounded-full bg-foreground/10 hover:bg-foreground/20 transition-colors"
        >
          <Minimize2 className="h-5 w-5 text-foreground" />
        </button>
        
        {/* Slide */}
        <AnimatePresence mode="wait">
          <motion.div
            key={currentSlide}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="w-full h-full"
          >
            {renderSlide(slides[currentSlide])}
          </motion.div>
        </AnimatePresence>
        
        {/* Navigation overlay */}
        <div className="absolute bottom-0 left-0 right-0 p-6">
          <div className="flex items-center justify-between max-w-4xl mx-auto">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => goToSlide(currentSlide - 1)}
              disabled={currentSlide === 0}
              className="bg-foreground/10 hover:bg-foreground/20"
            >
              <ChevronLeft className="h-6 w-6" />
            </Button>
            
            <div className="text-center">
              <span className="text-sm text-muted-foreground">
                {currentSlide + 1} / {totalSlides}
              </span>
            </div>
            
            <Button
              variant="ghost"
              size="icon"
              onClick={() => goToSlide(currentSlide + 1)}
              disabled={currentSlide === totalSlides - 1}
              className="bg-foreground/10 hover:bg-foreground/20"
            >
              <ChevronRight className="h-6 w-6" />
            </Button>
          </div>
        </div>
        
        {/* Keyboard hint */}
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2">
          <p className="text-xs text-muted-foreground/50">
            ← → to navigate • ESC to exit • F to toggle fullscreen
          </p>
        </div>
      </div>
    );
  }
  
  // Polish deck handler
  const handlePolishDeck = () => {
    const result = polishDeck(activeDeck);
    setActiveDeck(result.polished);
    setIsPolished(true);
    toast.success(getPolishSummary(result.changes));
  };
  
  // PDF export handler
  const handleExportPDF = async () => {
    try {
      await downloadDeckAsPDF(activeDeck, `${companyName || 'pitch-deck'}.pdf`, { companyName });
      toast.success('PDF downloaded!');
    } catch (err) {
      toast.error('PDF export failed');
    }
  };
  
  // Normal mode with thumbnails
  return (
    <div className="h-full flex flex-col bg-background">
      {/* Header */}
      <div className="flex items-center justify-between p-3 border-b">
        <div className="flex items-center gap-2">
          <Presentation className="h-5 w-5 text-primary" />
          <span className="font-medium">Deck Preview</span>
          <span className="text-sm text-muted-foreground">
            ({currentSlide + 1} / {totalSlides})
          </span>
          {isPolished && (
            <span className="text-xs bg-green-500/10 text-green-700 px-2 py-0.5 rounded-full">Polished</span>
          )}
        </div>
        
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="sm" onClick={handlePolishDeck} disabled={isPolished} title="Polish deck">
            <Wand2 className="h-4 w-4 mr-1" />
            Polish
          </Button>
          <Button variant="ghost" size="sm" onClick={handleExportPDF} title="Export PDF">
            <Download className="h-4 w-4 mr-1" />
            PDF
          </Button>
          {onSendToInvestor && (
            <Button variant="default" size="sm" onClick={onSendToInvestor}>
              <Send className="h-4 w-4 mr-1" />
              Send
            </Button>
          )}
          <div className="w-px h-6 bg-border mx-1" />
          <SpeakerNotesToggle isActive={showNotes} onClick={() => setShowNotes(prev => !prev)} />
          <Button variant="ghost" size="icon" onClick={() => setShowThumbnails(prev => !prev)} className={cn(showThumbnails && 'bg-muted')}>
            <Grid3X3 className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="icon" onClick={() => setIsPresenting(true)}>
            <Maximize2 className="h-4 w-4" />
          </Button>
          {onClose && (
            <Button variant="ghost" size="icon" onClick={onClose}>
              <X className="h-4 w-4" />
            </Button>
          )}
        </div>
      </div>
      
      <div className="flex-1 flex overflow-hidden">
        {/* Thumbnail rail with mini-rendered slides */}
        {showThumbnails && (
          <ScrollArea className="w-44 border-r bg-muted/30">
            <div className="p-2 space-y-2">
              {slides.map((slide, index) => (
                <SlideThumbnail
                  key={index}
                  slide={slide}
                  slideNumber={index + 1}
                  isActive={currentSlide === index}
                  onClick={() => goToSlide(index)}
                />
              ))}
            </div>
          </ScrollArea>
        )}
        
        {/* Speaker Notes Panel */}
        <SpeakerNotesPanel
          slide={slides[currentSlide]}
          isOpen={showNotes}
          onToggle={() => setShowNotes(false)}
          variant="panel"
        />
        
        {/* Main slide area */}
        <div className="flex-1 flex flex-col">
          {/* Slide content */}
          <div className="flex-1 relative overflow-hidden">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentSlide}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.2 }}
                className="absolute inset-0"
              >
                <div className="w-full h-full flex items-center justify-center p-6">
                  <div className="w-full max-w-5xl aspect-[16/9] bg-background rounded-xl border shadow-lg overflow-hidden">
                    {renderSlide(slides[currentSlide])}
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
          
          {/* Bottom navigation */}
          <div className="flex items-center justify-between p-4 border-t">
            <Button
              variant="outline"
              size="sm"
              onClick={() => goToSlide(currentSlide - 1)}
              disabled={currentSlide === 0}
            >
              <ChevronLeft className="h-4 w-4 mr-1" />
              Previous
            </Button>
            
            <div className="flex items-center gap-1">
              {slides.map((_, index) => (
                <button
                  key={index}
                  onClick={() => goToSlide(index)}
                  className={cn(
                    "w-2 h-2 rounded-full transition-colors",
                    currentSlide === index ? "bg-primary" : "bg-muted-foreground/30 hover:bg-muted-foreground/50"
                  )}
                />
              ))}
            </div>
            
            <Button
              variant="outline"
              size="sm"
              onClick={() => goToSlide(currentSlide + 1)}
              disabled={currentSlide === totalSlides - 1}
            >
              Next
              <ChevronRight className="h-4 w-4 ml-1" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
