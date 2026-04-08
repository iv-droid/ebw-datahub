/**
 * Scenario Toggle Component
 * 
 * Global toggle for switching between Conservative, Base, and Growth scenarios
 */

import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { TrendingDown, Target, TrendingUp } from 'lucide-react';
import { ScenarioType } from '../types';
import { cn } from '@/lib/utils';

interface ScenarioToggleProps {
  selectedScenario: ScenarioType;
  onScenarioChange: (scenario: ScenarioType) => void;
  className?: string;
}

const scenarios: { type: ScenarioType; label: string; icon: typeof Target; color: string }[] = [
  { type: 'conservative', label: 'Conservative', icon: TrendingDown, color: 'text-amber-600' },
  { type: 'base', label: 'Base Case', icon: Target, color: 'text-blue-600' },
  { type: 'growth', label: 'Growth', icon: TrendingUp, color: 'text-green-600' },
];

export function ScenarioToggle({ selectedScenario, onScenarioChange, className }: ScenarioToggleProps) {
  return (
    <ToggleGroup 
      type="single" 
      value={selectedScenario} 
      onValueChange={(v) => v && onScenarioChange(v as ScenarioType)}
      className={cn("bg-muted p-1 rounded-lg", className)}
    >
      {scenarios.map((scenario) => (
        <ToggleGroupItem 
          key={scenario.type}
          value={scenario.type}
          aria-label={scenario.label}
          className={cn(
            "gap-1.5 data-[state=on]:bg-background data-[state=on]:shadow-sm",
            selectedScenario === scenario.type && scenario.color
          )}
        >
          <scenario.icon className="h-3.5 w-3.5" />
          <span className="text-xs hidden sm:inline">{scenario.label}</span>
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  );
}
