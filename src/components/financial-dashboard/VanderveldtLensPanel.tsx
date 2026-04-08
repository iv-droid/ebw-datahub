/**
 * The Vanderveldt Lens™ Panel
 * Translates financial data into investor-ready insights
 */

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { 
  Lightbulb, 
  AlertTriangle, 
  TrendingUp, 
  Brain,
  Sparkles,
  ArrowRight
} from 'lucide-react';
import type { InsightItem } from './types';

interface VanderveldtLensPanelProps {
  headline: string;
  insights: InsightItem[];
  investorThinking: string[];
  recommendations: string[];
}

function InsightIcon({ type }: { type: InsightItem['type'] }) {
  switch (type) {
    case 'strength':
      return <TrendingUp className="h-4 w-4 text-green-500" />;
    case 'risk':
      return <AlertTriangle className="h-4 w-4 text-amber-500" />;
    case 'opportunity':
      return <Lightbulb className="h-4 w-4 text-blue-500" />;
  }
}

function InsightBadge({ type }: { type: InsightItem['type'] }) {
  const variants: Record<InsightItem['type'], string> = {
    strength: 'bg-green-500/10 text-green-600 border-green-500/20',
    risk: 'bg-amber-500/10 text-amber-600 border-amber-500/20',
    opportunity: 'bg-blue-500/10 text-blue-600 border-blue-500/20',
  };
  
  return (
    <Badge variant="outline" className={variants[type]}>
      {type.charAt(0).toUpperCase() + type.slice(1)}
    </Badge>
  );
}

export function VanderveldtLensPanel({ 
  headline, 
  insights, 
  investorThinking, 
  recommendations 
}: VanderveldtLensPanelProps) {
  const strengths = insights.filter(i => i.type === 'strength');
  const risks = insights.filter(i => i.type === 'risk');
  const opportunities = insights.filter(i => i.type === 'opportunity');

  return (
    <Card className="h-full">
      <CardHeader className="pb-3">
        <div className="flex items-center gap-2">
          <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-primary to-accent flex items-center justify-center">
            <Sparkles className="h-4 w-4 text-primary-foreground" />
          </div>
          <div>
            <CardTitle className="text-lg">The Vanderveldt Lens™</CardTitle>
            <CardDescription className="text-xs">
              Institutional-grade interpretation
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-4">
        {/* Headline */}
        <div className="p-4 rounded-lg bg-gradient-to-r from-primary/5 to-accent/5 border">
          <p className="font-semibold text-sm leading-relaxed">{headline}</p>
        </div>

        {/* Insights by Type */}
        {strengths.length > 0 && (
          <div className="space-y-2">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-green-600 flex items-center gap-1">
              <TrendingUp className="h-3 w-3" />
              Strengths
            </h4>
            {strengths.map((insight, i) => (
              <InsightCard key={i} insight={insight} />
            ))}
          </div>
        )}

        {risks.length > 0 && (
          <div className="space-y-2">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-amber-600 flex items-center gap-1">
              <AlertTriangle className="h-3 w-3" />
              Risks
            </h4>
            {risks.map((insight, i) => (
              <InsightCard key={i} insight={insight} />
            ))}
          </div>
        )}

        {opportunities.length > 0 && (
          <div className="space-y-2">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-blue-600 flex items-center gap-1">
              <Lightbulb className="h-3 w-3" />
              Opportunities
            </h4>
            {opportunities.map((insight, i) => (
              <InsightCard key={i} insight={insight} />
            ))}
          </div>
        )}

        {/* Investor Thinking */}
        {investorThinking.length > 0 && (
          <>
            <Separator />
            <div className="space-y-2">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1">
                <Brain className="h-3 w-3" />
                How Investors See This
              </h4>
              <div className="space-y-1.5">
                {investorThinking.map((thought, i) => (
                  <p key={i} className="text-xs text-muted-foreground italic pl-4 border-l-2 border-primary/30">
                    "{thought}"
                  </p>
                ))}
              </div>
            </div>
          </>
        )}

        {/* Recommendations */}
        {recommendations.length > 0 && (
          <>
            <Separator />
            <div className="space-y-2">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-primary flex items-center gap-1">
                <ArrowRight className="h-3 w-3" />
                Next Steps
              </h4>
              <ul className="space-y-1">
                {recommendations.map((rec, i) => (
                  <li key={i} className="text-xs text-foreground flex items-start gap-2">
                    <span className="text-primary mt-0.5">→</span>
                    <span>{rec}</span>
                  </li>
                ))}
              </ul>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}

function InsightCard({ insight }: { insight: InsightItem }) {
  return (
    <div className="p-3 rounded-lg bg-muted/50 border space-y-1">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <InsightIcon type={insight.type} />
          <span className="text-sm font-medium">{insight.title}</span>
        </div>
        {insight.metric && (
          <Badge variant="secondary" className="text-xs">
            {insight.metric}
          </Badge>
        )}
      </div>
      <p className="text-xs text-muted-foreground leading-relaxed">
        {insight.description}
      </p>
    </div>
  );
}
