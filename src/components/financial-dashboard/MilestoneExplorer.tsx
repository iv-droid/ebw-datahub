/**
 * Milestone Explorer
 * Visual path to $1M, $10M, $100M, $500M ARR
 */

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Check, X, ArrowRight, Target } from 'lucide-react';
import type { MilestoneAnalysis } from './types';

interface MilestoneExplorerProps {
  milestoneAnalysis: MilestoneAnalysis[];
  currentARR: number;
}

function formatCurrency(value: number): string {
  if (value >= 1_000_000) return `$${(value / 1_000_000).toFixed(0)}M`;
  if (value >= 1_000) return `$${(value / 1_000).toFixed(0)}K`;
  return `$${value.toFixed(0)}`;
}

export function MilestoneExplorer({ milestoneAnalysis, currentARR }: MilestoneExplorerProps) {
  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Target className="h-5 w-5 text-primary" />
              Revenue Milestones
            </CardTitle>
            <CardDescription>
              Explore paths to scale • Current: {formatCurrency(currentARR)} ARR
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {milestoneAnalysis.map((analysis) => (
            <MilestoneCard 
              key={analysis.target.label} 
              analysis={analysis}
              currentARR={currentARR}
            />
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

function MilestoneCard({ analysis, currentARR }: { analysis: MilestoneAnalysis; currentARR: number }) {
  const { target, monthsToReach, requiredGrowth, requiredUsers, isAchievable, marginAtTarget } = analysis;
  
  const progress = Math.min(100, (currentARR / target.arrTarget) * 100);
  const marginInRange = marginAtTarget >= 70 && marginAtTarget <= 80;
  const marginWarning = marginAtTarget < 70;

  return (
    <div 
      className={`p-4 rounded-xl border-2 transition-all ${
        isAchievable 
          ? 'border-green-500/50 bg-green-500/5' 
          : 'border-muted hover:border-primary/30'
      }`}
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <span className="text-2xl">{target.icon}</span>
          <span className="font-bold">{target.label}</span>
        </div>
        {isAchievable ? (
          <div className="h-6 w-6 rounded-full bg-green-500 flex items-center justify-center">
            <Check className="h-3 w-3 text-white" />
          </div>
        ) : (
          <div className="h-6 w-6 rounded-full bg-muted flex items-center justify-center">
            <X className="h-3 w-3 text-muted-foreground" />
          </div>
        )}
      </div>

      {/* Progress */}
      <div className="space-y-1 mb-4">
        <div className="flex justify-between text-xs text-muted-foreground">
          <span>Progress</span>
          <span>{progress.toFixed(1)}%</span>
        </div>
        <Progress value={progress} className="h-2" />
      </div>

      {/* Stats */}
      <div className="space-y-2">
        {isAchievable && monthsToReach ? (
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Reaches in</span>
            <Badge className="bg-green-500 hover:bg-green-600">
              {monthsToReach} months
            </Badge>
          </div>
        ) : (
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Need growth</span>
            <Badge variant="outline" className="text-amber-600 border-amber-500/30">
              {requiredGrowth > 100 ? '>100%' : `${requiredGrowth.toFixed(1)}%`}/mo
            </Badge>
          </div>
        )}

        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">Users needed</span>
          <span className="font-mono text-xs">{requiredUsers.toLocaleString()}</span>
        </div>

        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">Margin at target</span>
          <Badge 
            variant="outline" 
            className={
              marginInRange 
                ? 'text-green-600 border-green-500/30' 
                : marginWarning 
                ? 'text-red-600 border-red-500/30'
                : 'text-blue-600 border-blue-500/30'
            }
          >
            {marginAtTarget.toFixed(1)}%
          </Badge>
        </div>
      </div>

      {/* Call to Action */}
      {!isAchievable && (
        <div className="mt-4 pt-3 border-t">
          <p className="text-xs text-muted-foreground">
            {requiredGrowth <= 15 ? (
              <span className="flex items-center gap-1">
                <ArrowRight className="h-3 w-3" />
                Close! Increase growth or reduce churn
              </span>
            ) : requiredGrowth <= 30 ? (
              <span className="flex items-center gap-1">
                <ArrowRight className="h-3 w-3" />
                Optimize pricing + acquisition
              </span>
            ) : (
              <span className="flex items-center gap-1">
                <ArrowRight className="h-3 w-3" />
                Requires strategic pivot
              </span>
            )}
          </p>
        </div>
      )}
    </div>
  );
}
