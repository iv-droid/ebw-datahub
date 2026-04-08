/**
 * Phased Projection Viewer
 * 
 * Displays phased cash needs and revenue projections
 */

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { 
  DollarSign, 
  TrendingUp, 
  Rocket,
  Building2,
  Target,
  CheckCircle2,
  ArrowRight
} from 'lucide-react';
import { FinancialModelDocument, ScenarioVariant } from '../types';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

interface PhasedProjectionViewerProps {
  document: FinancialModelDocument;
}

export function PhasedProjectionViewer({ document }: PhasedProjectionViewerProps) {
  const [scenario, setScenario] = useState<ScenarioVariant>('base');
  const phased = document.proforma_data?.phased_projection;
  const variants = document.proforma_data?.scenario_variants;

  if (!phased) {
    return (
      <Card className="p-6 text-center text-muted-foreground">
        No phased projection data available
      </Card>
    );
  }

  const formatCurrency = (value: number) => {
    if (value >= 1_000_000) {
      return `$${(value / 1_000_000).toFixed(2)}M`;
    }
    if (value >= 1_000) {
      return `$${(value / 1_000).toFixed(0)}K`;
    }
    return `$${value.toFixed(0)}`;
  };

  const getScenarioRevenue = (phase: 1 | 2 | 3) => {
    if (!variants) return null;
    const key = `phase_${phase}_revenue` as const;
    return variants[scenario]?.[key];
  };

  const phases = [
    { key: 'phase_0_immediate', data: phased.phase_0_immediate, color: 'border-amber-500', bg: 'bg-amber-50 dark:bg-amber-950/30', icon: '⚡' },
    { key: 'phase_1_build', data: phased.phase_1_build, color: 'border-blue-500', bg: 'bg-blue-50 dark:bg-blue-950/30', icon: '🔨' },
    { key: 'phase_2_scale', data: phased.phase_2_scale, color: 'border-purple-500', bg: 'bg-purple-50 dark:bg-purple-950/30', icon: '🚀' },
    { key: 'phase_3_stabilize', data: phased.phase_3_stabilize, color: 'border-green-500', bg: 'bg-green-50 dark:bg-green-950/30', icon: '💎' },
  ];

  return (
    <div className="space-y-4">
      {/* Scenario Toggle */}
      <Card className="p-3">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium">Scenario:</span>
          <Tabs value={scenario} onValueChange={(v) => setScenario(v as ScenarioVariant)}>
            <TabsList className="h-8">
              <TabsTrigger value="conservative" className="text-xs px-3 h-7">Conservative</TabsTrigger>
              <TabsTrigger value="base" className="text-xs px-3 h-7">Base</TabsTrigger>
              <TabsTrigger value="growth" className="text-xs px-3 h-7">Growth</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>
      </Card>

      {/* Phase Cards */}
      {phases.map((phase, idx) => {
        const data = phase.data;
        if (!data) return null;

        return (
          <motion.div
            key={phase.key}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: idx * 0.1 }}
          >
            <Card className={cn("border-l-4", phase.color, phase.bg)}>
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center justify-between text-base">
                  <span className="flex items-center gap-2">
                    <span className="text-lg">{phase.icon}</span>
                    {data.name}
                  </span>
                  <Badge variant="outline" className="text-xs">
                    {data.timeline}
                  </Badge>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {/* Capital & Revenue Row */}
                <div className="grid grid-cols-2 gap-3">
                  {'capital_required' in data && (
                    <div className="space-y-1">
                      <p className="text-xs text-muted-foreground">Capital Required</p>
                      <p className="text-xl font-bold text-primary">
                        {formatCurrency(data.capital_required as number)}
                      </p>
                    </div>
                  )}
                  {'revenue_expected' in data && (
                    <div className="space-y-1">
                      <p className="text-xs text-muted-foreground">
                        Revenue ({scenario})
                      </p>
                      <p className="text-xl font-bold text-green-600">
                        {formatCurrency(
                          idx === 1 ? (getScenarioRevenue(1) || (data as any).revenue_expected) :
                          idx === 2 ? (getScenarioRevenue(2) || (data as any).revenue_expected) :
                          (data as any).revenue_expected || 0
                        )}
                      </p>
                    </div>
                  )}
                  {'steady_state_revenue' in data && (
                    <div className="space-y-1 col-span-2">
                      <p className="text-xs text-muted-foreground">Steady-State Annual Revenue</p>
                      <p className="text-2xl font-bold text-green-600">
                        {formatCurrency(
                          idx === 3 ? (getScenarioRevenue(3) || (data as any).steady_state_revenue?.total_annual_revenue) :
                          (data as any).steady_state_revenue?.total_annual_revenue || 0
                        )}
                      </p>
                    </div>
                  )}
                </div>

                {/* Phase-specific details */}
                {'unlocks' in data && data.unlocks && (
                  <div className="space-y-1">
                    <p className="text-xs font-medium text-muted-foreground">Unlocks:</p>
                    <ul className="text-xs space-y-0.5">
                      {(data.unlocks as string[]).map((item, i) => (
                        <li key={i} className="flex items-start gap-1.5">
                          <CheckCircle2 className="h-3 w-3 text-green-500 mt-0.5 shrink-0" />
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {'key_milestones' in data && data.key_milestones && (
                  <div className="space-y-1">
                    <p className="text-xs font-medium text-muted-foreground">Key Milestones:</p>
                    <ul className="text-xs space-y-0.5">
                      {(data.key_milestones as string[]).map((item, i) => (
                        <li key={i} className="flex items-start gap-1.5">
                          <Target className="h-3 w-3 text-blue-500 mt-0.5 shrink-0" />
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {'use_of_funds' in data && data.use_of_funds && (
                  <div className="space-y-1">
                    <p className="text-xs font-medium text-muted-foreground">Use of Funds:</p>
                    <div className="grid grid-cols-2 gap-x-3 gap-y-1 text-xs">
                      {Object.entries(data.use_of_funds as Record<string, number>).map(([key, value]) => (
                        <div key={key} className="flex justify-between">
                          <span className="text-muted-foreground capitalize">{key.replace(/_/g, ' ')}</span>
                          <span className="font-medium">{formatCurrency(value)}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {'margin_evolution' in data && (
                  <div className="flex items-center gap-2 text-xs">
                    <TrendingUp className="h-3 w-3 text-green-500" />
                    <span>Margin: <span className="font-medium">{(data as any).margin_evolution}</span></span>
                  </div>
                )}

                {'cash_flow_profile' in data && (
                  <div className="grid grid-cols-2 gap-2 text-xs pt-2 border-t">
                    <div>
                      <p className="text-muted-foreground">Monthly Profit</p>
                      <p className="font-semibold text-green-600">
                        {formatCurrency((data as any).cash_flow_profile.monthly_profit)}
                      </p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Annual Profit</p>
                      <p className="font-semibold text-green-600">
                        {formatCurrency((data as any).cash_flow_profile.annual_profit)}
                      </p>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>
        );
      })}

      {/* Total Capital Summary */}
      <Card className="bg-gradient-to-r from-primary/10 to-accent/10">
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium">Total Capital Required</p>
              <p className="text-xs text-muted-foreground">All phases combined</p>
            </div>
            <p className="text-2xl font-bold">
              {formatCurrency(
                (phased.phase_0_immediate?.capital_required || 0) +
                (phased.phase_1_build?.capital_required || 0) +
                (phased.phase_2_scale?.capital_required || 0)
              )}
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
