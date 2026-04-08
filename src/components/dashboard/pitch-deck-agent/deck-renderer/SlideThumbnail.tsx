/**
 * SlideThumbnail - Mini rendered slide preview
 * 
 * Shows a simplified visual representation of the slide
 * rather than just text blocks.
 */

import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { Slide } from '../types';

interface SlideThumbnailProps {
  slide: Slide;
  isActive: boolean;
  onClick: () => void;
  slideNumber: number;
}

export function SlideThumbnail({ slide, isActive, onClick, slideNumber }: SlideThumbnailProps) {
  const layoutHint = slide.layout_hint?.toLowerCase() || '';
  
  // Determine layout type for mini rendering
  const getLayoutType = () => {
    if (slideNumber === 1 || layoutHint.includes('vision') || layoutHint.includes('title only')) {
      return 'cover';
    }
    if (layoutHint.includes('metric') || layoutHint.includes('tile')) {
      return 'metrics';
    }
    if (layoutHint.includes('chart') || layoutHint.includes('graph')) {
      return 'chart';
    }
    if (layoutHint.includes('timeline') || layoutHint.includes('milestone')) {
      return 'timeline';
    }
    if (layoutHint.includes('team') || layoutHint.includes('grid')) {
      return 'team';
    }
    if (layoutHint.includes('ask') || slide.title.toLowerCase().includes('ask')) {
      return 'ask';
    }
    return 'bullets';
  };
  
  const layoutType = getLayoutType();
  
  return (
    <motion.button
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className={cn(
        "w-full aspect-[16/9] rounded-lg border-2 transition-all overflow-hidden relative",
        isActive 
          ? "border-primary ring-2 ring-primary/20 shadow-md" 
          : "border-border hover:border-primary/50 bg-background"
      )}
    >
      {/* Mini slide content based on layout type */}
      <div className="absolute inset-0 p-2 flex flex-col">
        {/* Slide number badge */}
        <div className="absolute top-1 left-1 w-4 h-4 rounded-full bg-primary/10 flex items-center justify-center">
          <span className="text-[8px] font-bold text-primary">{slideNumber}</span>
        </div>
        
        {layoutType === 'cover' && <CoverThumbnail slide={slide} />}
        {layoutType === 'metrics' && <MetricsThumbnail slide={slide} />}
        {layoutType === 'chart' && <ChartThumbnail />}
        {layoutType === 'timeline' && <TimelineThumbnail slide={slide} />}
        {layoutType === 'team' && <TeamThumbnail slide={slide} />}
        {layoutType === 'ask' && <AskThumbnail slide={slide} />}
        {layoutType === 'bullets' && <BulletsThumbnail slide={slide} />}
      </div>
    </motion.button>
  );
}

// Cover slide thumbnail
function CoverThumbnail({ slide }: { slide: Slide }) {
  return (
    <div className="flex-1 flex items-center justify-center bg-gradient-to-br from-background to-primary/5">
      <div className="text-center px-2">
        <div className="w-6 h-0.5 bg-primary/30 mx-auto mb-1 rounded-full" />
        <span className="text-[8px] font-bold line-clamp-2 text-foreground">
          {slide.bullets[0] || slide.title}
        </span>
        <div className="w-4 h-0.5 bg-primary/20 mx-auto mt-1 rounded-full" />
      </div>
    </div>
  );
}

// Metrics slide thumbnail
function MetricsThumbnail({ slide }: { slide: Slide }) {
  const bulletCount = Math.min(slide.bullets.length, 3);
  return (
    <div className="flex-1 flex flex-col pt-4">
      <span className="text-[7px] font-bold truncate mb-1 text-foreground">{slide.title}</span>
      <div className="flex-1 flex gap-1">
        {Array.from({ length: bulletCount }).map((_, i) => (
          <div key={i} className="flex-1 bg-primary/10 rounded-sm flex flex-col items-center justify-center">
            <div className="w-4 h-2 bg-primary/30 rounded-sm mb-0.5" />
            <div className="w-3 h-0.5 bg-muted-foreground/20 rounded-full" />
          </div>
        ))}
      </div>
    </div>
  );
}

// Chart slide thumbnail
function ChartThumbnail() {
  return (
    <div className="flex-1 flex flex-col pt-4">
      <div className="w-8 h-1 bg-muted-foreground/20 rounded-full mb-1" />
      <div className="flex-1 flex items-end gap-0.5 pb-1">
        {[30, 45, 35, 60, 50, 70, 85].map((height, i) => (
          <div 
            key={i}
            className="flex-1 bg-primary/30 rounded-t-sm"
            style={{ height: `${height}%` }}
          />
        ))}
      </div>
    </div>
  );
}

// Timeline slide thumbnail
function TimelineThumbnail({ slide }: { slide: Slide }) {
  const count = Math.min(slide.bullets.length, 4);
  return (
    <div className="flex-1 flex flex-col pt-4">
      <span className="text-[7px] font-bold truncate mb-2 text-foreground">{slide.title}</span>
      <div className="flex-1 flex items-center">
        <div className="flex-1 h-0.5 bg-primary/20 rounded-full relative">
          {Array.from({ length: count }).map((_, i) => (
            <div 
              key={i}
              className="absolute w-2 h-2 bg-primary rounded-full -top-[3px]"
              style={{ left: `${(i / (count - 1 || 1)) * 100}%`, transform: 'translateX(-50%)' }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

// Team slide thumbnail
function TeamThumbnail({ slide }: { slide: Slide }) {
  const count = Math.min(slide.bullets.length, 4);
  return (
    <div className="flex-1 flex flex-col pt-4">
      <span className="text-[7px] font-bold truncate mb-1 text-foreground">{slide.title}</span>
      <div className="flex-1 grid grid-cols-2 gap-1">
        {Array.from({ length: count }).map((_, i) => (
          <div key={i} className="flex flex-col items-center justify-center">
            <div className="w-3 h-3 rounded-full bg-primary/20 mb-0.5" />
            <div className="w-4 h-0.5 bg-muted-foreground/20 rounded-full" />
          </div>
        ))}
      </div>
    </div>
  );
}

// Ask slide thumbnail
function AskThumbnail({ slide }: { slide: Slide }) {
  return (
    <div className="flex-1 flex flex-col items-center justify-center bg-gradient-to-br from-primary/5 to-primary/10">
      <div className="w-8 h-3 bg-primary/20 rounded-sm mb-1" />
      <span className="text-[7px] font-bold text-primary truncate">{slide.title}</span>
      <div className="flex gap-0.5 mt-1">
        <div className="w-4 h-1 bg-primary/30 rounded-full" />
        <div className="w-4 h-1 bg-primary/20 rounded-full" />
      </div>
    </div>
  );
}

// Bullets slide thumbnail
function BulletsThumbnail({ slide }: { slide: Slide }) {
  const bulletCount = Math.min(slide.bullets.length, 3);
  return (
    <div className="flex-1 flex flex-col pt-4">
      <span className="text-[7px] font-bold truncate mb-1 text-foreground">{slide.title}</span>
      <div className="space-y-1">
        {Array.from({ length: bulletCount }).map((_, i) => (
          <div key={i} className="flex items-center gap-1">
            <div className="w-1 h-1 rounded-full bg-primary/40" />
            <div 
              className="h-1 bg-muted-foreground/15 rounded-full"
              style={{ width: `${60 + Math.random() * 30}%` }}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
