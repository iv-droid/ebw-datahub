/**
 * Watermark Component
 * 
 * Displays badge level, generation date, and EBW.ONE branding
 */

import { Badge } from '@/components/ui/badge';
import { Shield, Calendar } from 'lucide-react';
import { cn } from '@/lib/utils';

interface WatermarkProps {
  badgeLevel?: string;
  generatedDate?: string;
  className?: string;
}

export function Watermark({ badgeLevel, generatedDate, className }: WatermarkProps) {
  const date = generatedDate ? new Date(generatedDate).toLocaleDateString() : new Date().toLocaleDateString();
  
  return (
    <div className={cn(
      "flex items-center justify-between text-xs text-muted-foreground border-t pt-3 mt-4",
      className
    )}>
      <div className="flex items-center gap-3">
        {badgeLevel && (
          <Badge variant="outline" className="gap-1 text-xs">
            <Shield className="h-3 w-3" />
            {badgeLevel}
          </Badge>
        )}
        <span className="flex items-center gap-1">
          <Calendar className="h-3 w-3" />
          {date}
        </span>
      </div>
      <span className="italic">
        Prepared with EBW.ONE Financial Intelligence
      </span>
    </div>
  );
}
