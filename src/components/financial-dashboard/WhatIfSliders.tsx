/**
 * What-If Sliders
 * Interactive assumption adjusters with real-time impact
 */

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Slider } from '@/components/ui/slider';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { TrendingUp, TrendingDown, Users, DollarSign, Gauge, Percent } from 'lucide-react';
import type { DashboardAssumptions } from './types';

interface WhatIfSlidersProps {
  assumptions: DashboardAssumptions;
  onChange: (updates: Partial<DashboardAssumptions>) => void;
}

interface SliderConfig {
  key: keyof DashboardAssumptions;
  label: string;
  min: number;
  max: number;
  step: number;
  format: (v: number) => string;
  icon: React.ReactNode;
  description: string;
  impactColor: (v: number) => string;
}

const SLIDER_CONFIGS: SliderConfig[] = [
  {
    key: 'growth_rate_monthly',
    label: 'Monthly Growth',
    min: 0,
    max: 30,
    step: 0.5,
    format: (v) => `${v.toFixed(1)}%`,
    icon: <TrendingUp className="h-4 w-4" />,
    description: 'New user acquisition rate',
    impactColor: (v) => v >= 10 ? 'text-green-500' : v >= 5 ? 'text-yellow-500' : 'text-red-500',
  },
  {
    key: 'churn_rate_monthly',
    label: 'Monthly Churn',
    min: 0,
    max: 20,
    step: 0.5,
    format: (v) => `${v.toFixed(1)}%`,
    icon: <TrendingDown className="h-4 w-4" />,
    description: 'User attrition rate',
    impactColor: (v) => v <= 3 ? 'text-green-500' : v <= 7 ? 'text-yellow-500' : 'text-red-500',
  },
  {
    key: 'arpu',
    label: 'ARPU',
    min: 1,
    max: 500,
    step: 1,
    format: (v) => `$${v}`,
    icon: <DollarSign className="h-4 w-4" />,
    description: 'Avg revenue per user/month',
    impactColor: (v) => v >= 50 ? 'text-green-500' : v >= 20 ? 'text-yellow-500' : 'text-red-500',
  },
  {
    key: 'starting_users',
    label: 'Starting Users',
    min: 0,
    max: 10000,
    step: 10,
    format: (v) => v.toLocaleString(),
    icon: <Users className="h-4 w-4" />,
    description: 'Current user base',
    impactColor: () => 'text-primary',
  },
  {
    key: 'fixed_costs_monthly',
    label: 'Fixed Costs',
    min: 0,
    max: 500000,
    step: 1000,
    format: (v) => v >= 1000 ? `$${(v/1000).toFixed(0)}K` : `$${v}`,
    icon: <Gauge className="h-4 w-4" />,
    description: 'Monthly overhead',
    impactColor: (v) => v <= 50000 ? 'text-green-500' : v <= 175000 ? 'text-yellow-500' : 'text-red-500',
  },
  {
    key: 'variable_cost_per_user',
    label: 'Variable Cost/User',
    min: 0,
    max: 50,
    step: 0.5,
    format: (v) => `$${v.toFixed(2)}`,
    icon: <Percent className="h-4 w-4" />,
    description: 'API, processing, support',
    impactColor: (v) => v <= 2 ? 'text-green-500' : v <= 5 ? 'text-yellow-500' : 'text-red-500',
  },
];

export function WhatIfSliders({ assumptions, onChange }: WhatIfSlidersProps) {
  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <span className="text-xl">🎛️</span>
          What-If Scenario
        </CardTitle>
        <CardDescription>
          Adjust assumptions to explore different paths. Changes recalculate instantly.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {SLIDER_CONFIGS.map((config) => {
          const value = assumptions[config.key] as number;
          return (
            <div key={config.key} className="space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="h-6 w-6 rounded bg-muted flex items-center justify-center">
                    {config.icon}
                  </div>
                  <Label className="text-sm font-medium">{config.label}</Label>
                </div>
                <Badge variant="outline" className={config.impactColor(value)}>
                  {config.format(value)}
                </Badge>
              </div>
              <Slider
                value={[value]}
                min={config.min}
                max={config.max}
                step={config.step}
                onValueChange={([v]) => onChange({ [config.key]: v })}
                className="cursor-pointer"
              />
              <p className="text-xs text-muted-foreground">{config.description}</p>
            </div>
          );
        })}

        {/* Projection Months */}
        <div className="space-y-2 pt-4 border-t">
          <div className="flex items-center justify-between">
            <Label className="text-sm font-medium">Projection Horizon</Label>
            <div className="flex items-center gap-2">
              <Input
                type="number"
                value={assumptions.projection_months}
                onChange={(e) => onChange({ projection_months: Math.max(6, Math.min(60, parseInt(e.target.value) || 36)) })}
                className="w-20 h-8 text-center"
                min={6}
                max={60}
              />
              <span className="text-sm text-muted-foreground">months</span>
            </div>
          </div>
        </div>

        {/* Starting Cash */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label className="text-sm font-medium">Starting Cash</Label>
            <div className="flex items-center gap-2">
              <span className="text-sm text-muted-foreground">$</span>
              <Input
                type="number"
                value={assumptions.starting_cash}
                onChange={(e) => onChange({ starting_cash: Math.max(0, parseInt(e.target.value) || 0) })}
                className="w-28 h-8 text-right"
                min={0}
              />
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
