/**
 * Use of Funds & Capital Plan Artifact
 * 
 * Sources & Uses, milestones, and funding timeline
 */

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  PiggyBank, 
  CheckCircle2, 
  Clock, 
  AlertCircle,
  Target,
  ArrowRight
} from 'lucide-react';
import { CFOAgentOutput } from '../../types';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';

interface UseOfFundsArtifactProps {
  output: CFOAgentOutput;
}

export function UseOfFundsArtifact({ output }: UseOfFundsArtifactProps) {
  const { funding_logic, scale_assessment } = output;
  
  const formatCurrency = (value: number) => {
    if (value >= 1000000) {
      return `$${(value / 1000000).toFixed(1)}M`;
    }
    if (value >= 1000) {
      return `$${(value / 1000).toFixed(0)}K`;
    }
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  // Generate default use-of-funds categories if amount exists
  const generateDefaultUses = (amount: number) => {
    return [
      { category: 'Product Development', percentage: 35, amount: amount * 0.35 },
      { category: 'Sales & Marketing', percentage: 30, amount: amount * 0.30 },
      { category: 'Operations', percentage: 20, amount: amount * 0.20 },
      { category: 'Working Capital', percentage: 15, amount: amount * 0.15 },
    ];
  };

  const uses = funding_logic.amount ? generateDefaultUses(funding_logic.amount) : [];

  return (
    <div className="space-y-6">
      {/* Funding Summary */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <Card className={cn(
          "border-2",
          funding_logic.funding_needed 
            ? "border-amber-500/30 bg-amber-50/50 dark:bg-amber-950/20"
            : "border-green-500/30 bg-green-50/50 dark:bg-green-950/20"
        )}>
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <PiggyBank className="h-5 w-5 text-primary" />
              Capital Requirements
              <Badge 
                variant="outline" 
                className={cn(
                  "ml-auto",
                  funding_logic.funding_needed ? "text-amber-600" : "text-green-600"
                )}
              >
                {funding_logic.funding_needed ? 'Funding Needed' : 'Self-Sustaining'}
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {funding_logic.funding_needed ? (
              <>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  <div className="space-y-1">
                    <p className="text-xs text-muted-foreground">Amount Needed</p>
                    <p className="text-2xl font-bold text-primary">
                      {funding_logic.amount ? formatCurrency(funding_logic.amount) : 'TBD'}
                    </p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs text-muted-foreground">Timeline</p>
                    <p className="text-lg font-semibold flex items-center gap-1">
                      <Clock className="h-4 w-4 text-muted-foreground" />
                      {funding_logic.when || 'To be determined'}
                    </p>
                  </div>
                  {funding_logic.lowest_cash_point !== undefined && (
                    <div className="space-y-1">
                      <p className="text-xs text-muted-foreground">Lowest Cash Point</p>
                      <p className={cn(
                        "text-lg font-semibold",
                        funding_logic.lowest_cash_point < 0 ? "text-red-600" : "text-foreground"
                      )}>
                        {formatCurrency(funding_logic.lowest_cash_point)}
                      </p>
                    </div>
                  )}
                </div>

                {funding_logic.why && (
                  <div className="border-l-2 border-primary pl-3 py-1">
                    <p className="text-sm font-medium">Why funding is needed:</p>
                    <p className="text-sm text-muted-foreground">{funding_logic.why}</p>
                  </div>
                )}

                {funding_logic.explanation && (
                  <p className="text-sm text-muted-foreground italic">
                    {funding_logic.explanation}
                  </p>
                )}
              </>
            ) : (
              <div className="flex items-center gap-3 text-green-600">
                <CheckCircle2 className="h-8 w-8" />
                <div>
                  <p className="font-semibold">No external funding required</p>
                  <p className="text-sm text-muted-foreground">
                    Current projections show sufficient runway
                  </p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </motion.div>

      {/* Use of Funds Breakdown */}
      {funding_logic.funding_needed && uses.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <Target className="h-5 w-5 text-primary" />
                Use of Funds Allocation
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {uses.map((use, i) => (
                <div key={i} className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium">{use.category}</span>
                    <span className="text-muted-foreground">
                      {formatCurrency(use.amount)} ({use.percentage}%)
                    </span>
                  </div>
                  <Progress value={use.percentage} className="h-2" />
                </div>
              ))}
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* Milestones */}
      {funding_logic.milestones && funding_logic.milestones.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <CheckCircle2 className="h-5 w-5 text-primary" />
                Milestones Unlocked by Capital
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {funding_logic.milestones.map((milestone, i) => (
                  <div key={i} className="flex items-start gap-3">
                    <div className="flex items-center justify-center w-6 h-6 rounded-full bg-primary/10 text-primary text-xs font-bold shrink-0">
                      {i + 1}
                    </div>
                    <div className="flex-1">
                      <p className="text-sm">{milestone}</p>
                    </div>
                    {i < funding_logic.milestones!.length - 1 && (
                      <ArrowRight className="h-4 w-4 text-muted-foreground shrink-0 mt-0.5" />
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* Warning if no clear funding plan */}
      {funding_logic.funding_needed && !funding_logic.amount && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Card className="border-amber-500/50 bg-amber-50/50 dark:bg-amber-950/20">
            <CardContent className="pt-6">
              <div className="flex items-start gap-3">
                <AlertCircle className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium text-amber-800 dark:text-amber-200">
                    Funding amount not yet determined
                  </p>
                  <p className="text-sm text-amber-700 dark:text-amber-300 mt-1">
                    Complete the financial modeling to calculate precise capital requirements.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}
    </div>
  );
}
