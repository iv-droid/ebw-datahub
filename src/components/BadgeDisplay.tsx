import { useState } from 'react';
import {
  getBadgeImage,
  getBadgeDescription,
  getBadgeStorageUrl,
  type EntrepreneurType,
  type RevenueLevel,
} from '@/lib/badgeUtils';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';

interface BadgeDisplayProps {
  entrepreneurType: EntrepreneurType;
  currentLevel: RevenueLevel;
  pastHighestLevel?: RevenueLevel | null;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
  showTooltip?: boolean;
}

const sizeClasses = {
  sm: 'w-12 h-12',
  md: 'w-20 h-20',
  lg: 'w-32 h-32',
  xl: 'w-48 h-48',
};

export function BadgeDisplay({
  entrepreneurType,
  currentLevel,
  pastHighestLevel = null,
  size = 'md',
  className,
  showTooltip = true,
}: BadgeDisplayProps) {
  const [imageError, setImageError] = useState(false);
  const badgeImage = getBadgeImage(entrepreneurType, currentLevel, pastHighestLevel);
  const description = getBadgeDescription(entrepreneurType, currentLevel, pastHighestLevel);
  
  // Fallback to solid current level badge if striped version doesn't exist
  const fallbackImage = getBadgeStorageUrl(currentLevel === 'blue' ? 'teal' : currentLevel);
  const imageSrc = imageError ? fallbackImage : badgeImage;

  const imageElement = (
    <img
      src={imageSrc}
      alt={description}
      className={cn(
        sizeClasses[size],
        'rounded-full object-contain transition-transform hover:scale-105',
        className
      )}
      onError={() => {
        if (!imageError) {
          console.warn(`Badge image not found: ${badgeImage}, falling back to ${fallbackImage}`);
          setImageError(true);
        }
      }}
    />
  );

  if (!showTooltip) {
    return imageElement;
  }

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <div className="inline-block cursor-pointer">
            {imageElement}
          </div>
        </TooltipTrigger>
        <TooltipContent className="max-w-xs">
          <p className="font-medium">{description}</p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
