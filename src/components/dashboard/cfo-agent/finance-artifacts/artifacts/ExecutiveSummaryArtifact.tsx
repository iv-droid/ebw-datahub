/**
 * Executive Financial Summary Artifact
 * 
 * One-page summary for investor emails and data rooms
 */

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  DollarSign, 
  TrendingUp, 
  AlertTriangle, 
  Target,
  Clock,
  Gauge
} from 'lucide-react';
import { CFOAgentOutput } from '../../types';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';

interface ExecutiveSummaryArtifactProps {
  output: CFOAgentOutput;
}

export function ExecutiveSummaryArtifact({ output }: ExecutiveSummaryArtifactProps) {
  const { executive_summary, scenarios, funding_logic, scale_assessment } = output;
  
  const baseScenario = scenarios.find(s => s.type === 'base');
  const startingRevenue = baseScenario?.rows[0]?.revenue || 0;
  const startingExpenses = baseScenario?.rows[0]?.expenses || 0;
  const monthlyBurn = startingExpenses - startingRevenue;
  const runwayMonths = baseScenario?.runway_months || 0;
  
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  const investorReadiness = scale_assessment?.investor_readiness || 0;
  const readinessColor = investorReadiness < 30 ? 'text-red-600' : 
                         investorReadiness < 60 ? 'text-amber-600' : 'text-green-600';
  const progressColor = investorReadiness < 30 ? 'bg-red-500' : 
                        investorReadiness < 60 ? 'bg-amber-500' : 'bg-green-500';

  return (
    <div className="space-y-6">
      {/* Business Snapshot */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <DollarSign className="h-5 w-5 text-primary" />
              Business Snapshot
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground">Monthly Revenue</p>
                <p className="text-lg font-semibold">{formatCurrency(startingRevenue)}</p>
              </div>
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground">Monthly Expenses</p>
                <p className="text-lg font-semibold">{formatCurrency(startingExpenses)}</p>
              </div>
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground">Monthly Burn</p>
                <p className={cn(
                  "text-lg font-semibold",
                  monthlyBurn > 0 ? "text-red-600" : "text-green-600"
                )}>
                  {formatCurrency(Math.abs(monthlyBurn))}
                </p>
              </div>
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground">Cash Runway</p>
                <p className="text-lg font-semibold flex items-center gap-1">
                  <Clock className="h-4 w-4 text-muted-foreground" />
                  {runwayMonths} mo
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Investor Readiness */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <Gauge className="h-5 w-5 text-primary" />
              Investor Readiness
              <Badge variant="outline" className={cn("ml-auto", readinessColor)}>
                {investorReadiness}%
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Progress 
                value={investorReadiness} 
                className="h-3"
                // Custom color via CSS
              />
              <p className="text-sm text-muted-foreground">
                Scale Fit: <span className="font-medium capitalize">{scale_assessment?.current_scale_fit?.replace('_', ' ') || 'N/A'}</span>
              </p>
            </div>
            
            {scale_assessment?.scale_translation && (
              <p className="text-sm border-l-2 border-primary pl-3 italic">
                {scale_assessment.scale_translation}
              </p>
            )}
          </CardContent>
        </Card>
      </motion.div>

      {/* Key Risks */}
      {scale_assessment?.primary_risks && scale_assessment.primary_risks.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Card className="border-amber-200 bg-amber-50/50 dark:border-amber-900 dark:bg-amber-950/20">
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-amber-600" />
                Key Risks
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2">
                {scale_assessment.primary_risks.slice(0, 5).map((risk, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm">
                    <span className="text-amber-600 font-bold">•</span>
                    <span>{risk}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* Gap Analysis Preview */}
      {scale_assessment?.gap_items && scale_assessment.gap_items.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Card className="border-purple-200 bg-purple-50/50 dark:border-purple-900 dark:bg-purple-950/20">
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <Target className="h-5 w-5 text-purple-600" />
                What's Missing to Be Fundable
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2">
                {scale_assessment.gap_items.slice(0, 4).map((item, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm">
                    <Badge 
                      variant="outline" 
                      className={cn(
                        "text-xs shrink-0",
                        item.priority === 'critical' ? 'border-red-500 text-red-600' :
                        item.priority === 'important' ? 'border-amber-500 text-amber-600' :
                        'border-blue-500 text-blue-600'
                      )}
                    >
                      {item.priority}
                    </Badge>
                    <span>{item.description}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* Executive Summary Points */}
      {executive_summary && executive_summary.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-primary" />
                Executive Summary
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2">
                {executive_summary.map((point, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm">
                    <span className="text-primary font-bold">•</span>
                    <span>{point}</span>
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
