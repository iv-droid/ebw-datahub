/**
 * Scale Assessment Viewer
 * 
 * Displays investor readiness and gap analysis
 */

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  Target, 
  TrendingUp,
  AlertTriangle,
  CheckCircle2,
  Gauge
} from 'lucide-react';
import { FinancialModelDocument } from '../types';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

interface ScaleAssessmentViewerProps {
  document: FinancialModelDocument;
}

export function ScaleAssessmentViewer({ document }: ScaleAssessmentViewerProps) {
  const inputs = document.assumptions?.inputs_collected || {};
  const derived = document.assumptions?.derived_assumptions || {};
  const phased = document.proforma_data?.phased_projection;

  // Calculate investor readiness score based on data completeness and metrics
  const calculateReadiness = () => {
    let score = 0;
    let maxScore = 100;

    // Business basics (20 points)
    if (inputs.business_name) score += 5;
    if (inputs.business_type) score += 5;
    if (inputs.target_annual_revenue) score += 5;
    if (inputs.timeline_goal) score += 5;

    // Financial clarity (30 points)
    if (inputs.current_monthly_burn) score += 10;
    if (derived.retreat_margin_percent) score += 10;
    if (inputs.funding_target_low && inputs.funding_target_high) score += 10;

    // Projections (30 points)
    if (phased?.phase_0_immediate) score += 10;
    if (phased?.phase_1_build) score += 10;
    if (phased?.phase_2_scale || phased?.phase_3_stabilize) score += 10;

    // Detailed planning (20 points)
    if (phased?.phase_1_build?.use_of_funds) score += 10;
    if (phased?.phase_1_build?.key_milestones) score += 10;

    return Math.min(100, score);
  };

  const readinessScore = calculateReadiness();
  const readinessColor = readinessScore < 40 ? 'text-red-600' : 
                         readinessScore < 70 ? 'text-amber-600' : 'text-green-600';
  const progressColor = readinessScore < 40 ? 'bg-red-500' : 
                        readinessScore < 70 ? 'bg-amber-500' : 'bg-green-500';

  // Identify gaps
  const gaps: { item: string; priority: 'critical' | 'important' | 'nice_to_have' }[] = [];
  
  if (!inputs.current_revenue && inputs.current_revenue !== 0) {
    gaps.push({ item: 'Current revenue not specified', priority: 'important' });
  }
  if (!derived.runway_without_capital && derived.runway_without_capital !== 0) {
    gaps.push({ item: 'Runway analysis incomplete', priority: 'critical' });
  }
  if (!inputs.prior_raise) {
    gaps.push({ item: 'Prior fundraising history not documented', priority: 'nice_to_have' });
  }
  if (!phased?.phase_3_stabilize) {
    gaps.push({ item: 'Long-term sustainability projections needed', priority: 'important' });
  }

  // Strengths
  const strengths: string[] = [];
  if (phased?.phase_0_immediate && phased?.phase_1_build) {
    strengths.push('Clear phased capital strategy');
  }
  if (derived.retreat_margin_percent && derived.retreat_margin_percent > 25) {
    strengths.push(`Strong unit economics (${derived.retreat_margin_percent.toFixed(1)}% margin)`);
  }
  if (phased?.phase_1_build?.use_of_funds) {
    strengths.push('Detailed use of funds breakdown');
  }
  if (phased?.phase_3_stabilize?.steady_state_revenue) {
    strengths.push('Clear path to profitability');
  }

  const formatCurrency = (value: number) => {
    if (value >= 1_000_000) {
      return `$${(value / 1_000_000).toFixed(1)}M`;
    }
    if (value >= 1_000) {
      return `$${(value / 1_000).toFixed(0)}K`;
    }
    return `$${value.toFixed(0)}`;
  };

  return (
    <div className="space-y-4">
      {/* Readiness Score */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-base">
              <Gauge className="h-5 w-5 text-primary" />
              Investor Readiness Score
              <Badge variant="outline" className={cn("ml-auto text-lg font-bold", readinessColor)}>
                {readinessScore}%
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="h-3 bg-muted rounded-full overflow-hidden">
              <motion.div 
                className={cn("h-full rounded-full", progressColor)}
                initial={{ width: 0 }}
                animate={{ width: `${readinessScore}%` }}
                transition={{ duration: 0.8, ease: "easeOut" }}
              />
            </div>
            <p className="text-sm text-muted-foreground">
              {readinessScore < 40 ? 'Early stage - focus on core financials' :
               readinessScore < 70 ? 'Developing - add detailed projections' :
               'Strong foundation for investor conversations'}
            </p>
          </CardContent>
        </Card>
      </motion.div>

      {/* Key Metrics */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-base">
              <TrendingUp className="h-5 w-5 text-primary" />
              Scale Metrics
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground">Target Raise</p>
                <p className="text-lg font-semibold">
                  {formatCurrency(inputs.funding_target_low || 0)} – {formatCurrency(inputs.funding_target_high || 0)}
                </p>
              </div>
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground">Target ARR</p>
                <p className="text-lg font-semibold text-green-600">
                  {formatCurrency(phased?.phase_3_stabilize?.steady_state_revenue?.total_annual_revenue || inputs.target_annual_revenue || 0)}
                </p>
              </div>
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground">Margin Target</p>
                <p className="text-lg font-semibold">
                  {phased?.phase_2_scale?.margin_evolution || `${derived.retreat_margin_percent?.toFixed(1) || 0}%`}
                </p>
              </div>
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground">Time to Profitability</p>
                <p className="text-lg font-semibold">
                  {phased?.phase_3_stabilize ? '25-36 months' : 'TBD'}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Strengths */}
      {strengths.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Card className="border-green-200 bg-green-50/50 dark:border-green-900 dark:bg-green-950/20">
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2 text-base text-green-700 dark:text-green-400">
                <CheckCircle2 className="h-5 w-5" />
                Strengths
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-1.5">
                {strengths.map((strength, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm">
                    <CheckCircle2 className="h-4 w-4 text-green-600 mt-0.5 shrink-0" />
                    {strength}
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* Gaps */}
      {gaps.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Card className="border-amber-200 bg-amber-50/50 dark:border-amber-900 dark:bg-amber-950/20">
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2 text-base text-amber-700 dark:text-amber-400">
                <AlertTriangle className="h-5 w-5" />
                Areas to Strengthen
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-1.5">
                {gaps.map((gap, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm">
                    <Badge 
                      variant="outline" 
                      className={cn(
                        "text-xs shrink-0 mt-0.5",
                        gap.priority === 'critical' ? 'border-red-500 text-red-600' :
                        gap.priority === 'important' ? 'border-amber-500 text-amber-600' :
                        'border-blue-500 text-blue-600'
                      )}
                    >
                      {gap.priority}
                    </Badge>
                    {gap.item}
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </motion.div>
      )}
    </div>
  );
}
