/**
 * Model Mode Toggle
 * Switch between Simple and Advanced (Drivers) mode
 */

import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Sliders, Gauge } from 'lucide-react';

export type ModelMode = 'simple' | 'drivers';

interface ModelModeToggleProps {
  mode: ModelMode;
  onModeChange: (mode: ModelMode) => void;
  hasDrivers: boolean;
}

export function ModelModeToggle({ mode, onModeChange, hasDrivers }: ModelModeToggleProps) {
  return (
    <TooltipProvider>
      <div className="flex items-center gap-2">
        <span className="text-xs text-muted-foreground">Mode:</span>
        <ToggleGroup 
          type="single" 
          value={mode} 
          onValueChange={(v) => v && onModeChange(v as ModelMode)}
          size="sm"
        >
          <Tooltip>
            <TooltipTrigger asChild>
              <ToggleGroupItem value="simple" aria-label="Simple mode">
                <Sliders className="h-3.5 w-3.5 mr-1" />
                Simple
              </ToggleGroupItem>
            </TooltipTrigger>
            <TooltipContent>
              <p>Basic assumptions with single variable cost per user</p>
            </TooltipContent>
          </Tooltip>
          
          <Tooltip>
            <TooltipTrigger asChild>
              <ToggleGroupItem 
                value="drivers" 
                aria-label="Drivers mode"
                disabled={!hasDrivers}
              >
                <Gauge className="h-3.5 w-3.5 mr-1" />
                Advanced
              </ToggleGroupItem>
            </TooltipTrigger>
            <TooltipContent>
              {hasDrivers 
                ? <p>Cost drivers, revenue streams, BANXX & virality</p>
                : <p>Build a model blueprint to enable advanced mode</p>
              }
            </TooltipContent>
          </Tooltip>
        </ToggleGroup>
      </div>
    </TooltipProvider>
  );
}
