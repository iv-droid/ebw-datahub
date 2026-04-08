/**
 * Scale Assessment & Gap Analysis Artifact
 * 
 * EBW.ONE proprietary IP - investor readiness and fundability gaps
 */

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  Scale, 
  AlertTriangle, 
  Target,
  CheckCircle2,
  XCircle,
  ArrowUp,
  Gauge
} from 'lucide-react';
import { CFOAgentOutput } from '../../types';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';

interface ScaleAssessmentArtifactProps {
  output: CFOAgentOutput;
}

// Scale tiers definition
const scaleTiers = [
  { 
    name: 'Small Business', 
    threshold: '< $500K/year',
    description: 'Lifestyle or early-stage business',
    minRevenue: 0,
    maxRevenue: 500000
  },
  { 
    name: 'Transition', 
    threshold: '$500K - $2M/year',
    description: 'Growth-focused, may attract angels',
    minRevenue: 500000,
    maxRevenue: 2000000
  },
  { 
    name: 'Investor Scale', 
    threshold: '> $2M/year',
    description: 'Institutional-ready, VC potential',
    minRevenue: 2000000,
    maxRevenue: Infinity
  },
];

export function ScaleAssessmentArtifact({ output }: ScaleAssessmentArtifactProps) {
  const { scale_assessment, scenarios } = output;
  
  const baseScenario = scenarios.find(s => s.type === 'base');
  const annualRevenue = (baseScenario?.rows[0]?.revenue || 0) * 12;
  
  const investorReadiness = scale_assessment?.investor_readiness || 0;
  const readinessLabel = investorReadiness < 30 ? 'Early Stage' : 
                         investorReadiness < 60 ? 'Developing' : 
                         investorReadiness < 80 ? 'Promising' : 'Strong';
  const readinessColor = investorReadiness < 30 ? 'text-red-600 bg-red-50' : 
                         investorReadiness < 60 ? 'text-amber-600 bg-amber-50' : 
                         investorReadiness < 80 ? 'text-blue-600 bg-blue-50' :
                         'text-green-600 bg-green-50';
  const progressColor = investorReadiness < 30 ? 'bg-red-500' : 
                        investorReadiness < 60 ? 'bg-amber-500' : 
                        investorReadiness < 80 ? 'bg-blue-500' :
                        'bg-green-500';

  const formatCurrency = (value: number) => {
    if (value >= 1000000) {
      return `$${(value / 1000000).toFixed(1)}M`;
    }
    if (value >= 1000) {
      return `$${(value / 1000).toFixed(0)}K`;
    }
    return `$${value}`;
  };

  // Determine current and next tier
  const currentTierIndex = scaleTiers.findIndex(
    t => annualRevenue >= t.minRevenue && annualRevenue < t.maxRevenue
  );
  const nextTier = currentTierIndex < scaleTiers.length - 1 
    ? scaleTiers[currentTierIndex + 1] 
    : null;

  return (
    <div className="space-y-6">
      {/* Scale Gauge */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <Card className="border-2 border-purple-500/30 bg-purple-50/50 dark:bg-purple-950/20">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <Gauge className="h-5 w-5 text-purple-600" />
              Investor Readiness Score
              <Badge className={cn("ml-auto", readinessColor)}>
                {readinessLabel}
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Score</span>
                <span className="font-bold text-2xl">{investorReadiness}%</span>
              </div>
              <Progress value={investorReadiness} className="h-4" />
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>Not Ready</span>
                <span>Developing</span>
                <span>Strong</span>
              </div>
            </div>
            
            {scale_assessment?.scale_translation && (
              <p className="text-sm border-l-4 border-purple-500 pl-3 py-2 bg-white/50 dark:bg-black/20 rounded-r">
                {scale_assessment.scale_translation}
              </p>
            )}
          </CardContent>
        </Card>
      </motion.div>

      {/* Scale Tiers Visual */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <Scale className="h-5 w-5 text-primary" />
              Where You Stand
              <span className="ml-auto text-sm font-normal text-muted-foreground">
                Annual Revenue: {formatCurrency(annualRevenue)}
              </span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {scaleTiers.map((tier, i) => {
                const isCurrent = i === currentTierIndex;
                const isNext = nextTier && tier.name === nextTier.name;
                const isPast = i < currentTierIndex;
                
                return (
                  <div 
                    key={tier.name}
                    className={cn(
                      "p-3 rounded-lg border-2 transition-all",
                      isCurrent && "border-primary bg-primary/5 ring-2 ring-primary/20",
                      isNext && "border-dashed border-muted-foreground/50",
                      isPast && "border-green-500/30 bg-green-50/50 dark:bg-green-950/20",
                      !isCurrent && !isNext && !isPast && "border-muted"
                    )}
                  >
                    <div className="flex items-center gap-3">
                      <div className={cn(
                        "w-8 h-8 rounded-full flex items-center justify-center shrink-0",
                        isCurrent && "bg-primary text-primary-foreground",
                        isPast && "bg-green-500 text-white",
                        isNext && "bg-muted",
                        !isCurrent && !isNext && !isPast && "bg-muted"
                      )}>
                        {isPast ? (
                          <CheckCircle2 className="h-5 w-5" />
                        ) : isCurrent ? (
                          <Target className="h-5 w-5" />
                        ) : (
                          <ArrowUp className="h-5 w-5" />
                        )}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <p className="font-semibold">{tier.name}</p>
                          {isCurrent && (
                            <Badge variant="default" className="text-xs">You are here</Badge>
                          )}
                          {isNext && (
                            <Badge variant="outline" className="text-xs">Next milestone</Badge>
                          )}
                        </div>
                        <p className="text-sm text-muted-foreground">{tier.threshold}</p>
                        <p className="text-xs text-muted-foreground mt-1">{tier.description}</p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Gap Analysis */}
      {scale_assessment?.gap_items && scale_assessment.gap_items.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Card className="border-amber-500/30">
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <Target className="h-5 w-5 text-amber-600" />
                What Investors Will Ask Next
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {scale_assessment.gap_items.map((item, i) => (
                  <div 
                    key={i}
                    className="p-3 rounded-lg border bg-card"
                  >
                    <div className="flex items-start gap-3">
                      <Badge 
                        variant="outline"
                        className={cn(
                          "shrink-0 mt-0.5",
                          item.priority === 'critical' ? 'border-red-500 text-red-600 bg-red-50' :
                          item.priority === 'important' ? 'border-amber-500 text-amber-600 bg-amber-50' :
                          'border-blue-500 text-blue-600 bg-blue-50'
                        )}
                      >
                        {item.priority}
                      </Badge>
                      <div className="flex-1">
                        <p className="font-medium text-sm">{item.description}</p>
                        {item.action && (
                          <p className="text-sm text-muted-foreground mt-1">
                            → {item.action}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* Primary Risks */}
      {scale_assessment?.primary_risks && scale_assessment.primary_risks.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Card className="border-red-200 bg-red-50/50 dark:border-red-900 dark:bg-red-950/20">
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-red-600" />
                Primary Risks to Address
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2">
                {scale_assessment.primary_risks.map((risk, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm">
                    <XCircle className="h-4 w-4 text-red-500 shrink-0 mt-0.5" />
                    <span>{risk}</span>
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
