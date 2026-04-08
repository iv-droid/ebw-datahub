/**
 * SlideFooter - Consistent footer for all slides
 * 
 * Shows company name + slide number
 */

import { DeckTheme } from './DeckTheme';

interface SlideFooterProps {
  companyName?: string;
  slideNumber?: number;
  totalSlides?: number;
  variant?: 'light' | 'dark';
}

export function SlideFooter({ 
  companyName, 
  slideNumber, 
  totalSlides,
  variant = 'light'
}: SlideFooterProps) {
  const textColor = variant === 'dark' 
    ? 'text-background/50' 
    : 'text-muted-foreground/50';
    
  return (
    <div className={`${DeckTheme.footer.position} pointer-events-none`}>
      <div className={DeckTheme.footer.layout}>
        <span className={`text-xs ${textColor}`}>
          {companyName || ''}
        </span>
        {slideNumber && totalSlides && (
          <span className={`text-xs ${textColor}`}>
            {slideNumber} / {totalSlides}
          </span>
        )}
      </div>
    </div>
  );
}
