import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { 
  TrendingUp, 
  TrendingDown, 
  AlertTriangle, 
  Lightbulb, 
  ArrowRight,
  DollarSign,
  Calendar,
  Target,
  CheckCircle2,
  HelpCircle,
  Settings2,
  Info,
  ChevronDown,
  ChevronUp,
  Scale,
  FileSearch,
  Gauge,
  XCircle
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { CFOAgentOutput, Scenario, ScenarioType, EditableAssumptions } from './types';
import { motion, AnimatePresence } from 'framer-motion';
import { BRANDING } from '@/config/branding';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';

interface CFOScenarioOutputProps {
  output: CFOAgentOutput;
  onAction: (action: string) => void;
  assumptions?: EditableAssumptions;
  onAssumptionsChange?: (assumptions: EditableAssumptions) => void;
}

export function CFOScenarioOutput({ output, onAction, assumptions, onAssumptionsChange }: CFOScenarioOutputProps) {
  const { meta, executive_summary, scenarios, assumptions: assumptionsList, funding_logic, cfo_insights, next_actions } = output;
  const [showAssumptionsEditor, setShowAssumptionsEditor] = useState(false);
  const [localAssumptions, setLocalAssumptions] = useState<EditableAssumptions>(assumptions || {
    monthly_growth_rate: 5,
    expense_growth_rate: 2,
    target_reserve_months: 12,
  });

  const scenarioColors: Record<ScenarioType, string> = {
    conservative: 'border-amber-500/30 bg-amber-50 dark:bg-amber-950/20',
    base: 'border-blue-500/30 bg-blue-50 dark:bg-blue-950/20',
    growth: 'border-green-500/30 bg-green-50 dark:bg-green-950/20',
  };

  const scenarioLabels: Record<ScenarioType, { label: string; icon: typeof TrendingUp }> = {
    conservative: { label: 'Conservative', icon: TrendingDown },
    base: { label: 'Base Case', icon: Target },
    growth: { label: 'Growth', icon: TrendingUp },
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const handleAssumptionChange = (key: keyof EditableAssumptions, value: number) => {
    const updated = { ...localAssumptions, [key]: value };
    setLocalAssumptions(updated);
  };

  const applyAssumptions = () => {
    if (onAssumptionsChange) {
      onAssumptionsChange(localAssumptions);
    }
    setShowAssumptionsEditor(false);
  };

  return (
    <ScrollArea className="h-full">
      <div className="space-y-6 p-1">
        {/* Artifact Header with Trust Layer */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-2"
        >
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold">{meta.artifact_title}</h2>
              <p className="text-sm text-muted-foreground">
                {meta.time_horizon} month projection • {meta.scenarios_included.length} scenarios
              </p>
            </div>
            <Badge variant="outline" className="gap-1">
              <CheckCircle2 className="h-3 w-3" />
              {Math.round(meta.confidence_mix.user_provided * 100)}% user data
            </Badge>
          </div>
          
          {/* Trust Layer / Disclaimer */}
          <div className="flex items-start gap-2 p-3 rounded-lg bg-muted/50 border border-muted">
            <Info className="h-4 w-4 text-muted-foreground mt-0.5 shrink-0" />
            <div className="text-xs text-muted-foreground">
              <p className="font-medium text-foreground/80 mb-1">This is a scenario model built from your inputs + standard assumptions.</p>
              <p>Projections are estimates based on the data you provided. Adjust assumptions below to refine the model.</p>
            </div>
          </div>
        </motion.div>

        {/* Edit Assumptions Panel */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
        >
          <Collapsible open={showAssumptionsEditor} onOpenChange={setShowAssumptionsEditor}>
            <Card className="border-dashed">
              <CollapsibleTrigger asChild>
                <CardHeader className="pb-2 cursor-pointer hover:bg-muted/30 transition-colors">
                  <CardTitle className="text-base flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Settings2 className="h-4 w-4 text-muted-foreground" />
                      Edit Assumptions
                    </div>
                    {showAssumptionsEditor ? (
                      <ChevronUp className="h-4 w-4 text-muted-foreground" />
                    ) : (
                      <ChevronDown className="h-4 w-4 text-muted-foreground" />
                    )}
                  </CardTitle>
                </CardHeader>
              </CollapsibleTrigger>
              <CollapsibleContent>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="growth-rate" className="text-sm">Monthly Revenue Growth (%)</Label>
                      <Input
                        id="growth-rate"
                        type="number"
                        step="0.5"
                        value={localAssumptions.monthly_growth_rate}
                        onChange={(e) => handleAssumptionChange('monthly_growth_rate', parseFloat(e.target.value) || 0)}
                        className="h-9"
                      />
                      <p className="text-xs text-muted-foreground">Base case uses this; conservative uses 50%, growth uses 150%</p>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="expense-growth" className="text-sm">Monthly Expense Growth (%)</Label>
                      <Input
                        id="expense-growth"
                        type="number"
                        step="0.5"
                        value={localAssumptions.expense_growth_rate}
                        onChange={(e) => handleAssumptionChange('expense_growth_rate', parseFloat(e.target.value) || 0)}
                        className="h-9"
                      />
                      <p className="text-xs text-muted-foreground">How fast your costs grow monthly</p>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="target-reserve" className="text-sm">Target Cash Reserve (months)</Label>
                      <Input
                        id="target-reserve"
                        type="number"
                        step="1"
                        min="3"
                        max="24"
                        value={localAssumptions.target_reserve_months}
                        onChange={(e) => handleAssumptionChange('target_reserve_months', parseInt(e.target.value) || 12)}
                        className="h-9"
                      />
                      <p className="text-xs text-muted-foreground">How many months of runway you want</p>
                    </div>
                  </div>
                  <div className="flex justify-end">
                    <Button size="sm" onClick={applyAssumptions}>
                      Apply & Recalculate
                    </Button>
                  </div>
                </CardContent>
              </CollapsibleContent>
            </Card>
          </Collapsible>
        </motion.div>

        {/* Executive Summary */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Card className="border-primary/20 bg-gradient-to-br from-primary/5 to-transparent">
            <CardHeader className="pb-2">
              <CardTitle className="text-lg flex items-center gap-2">
                <Lightbulb className="h-5 w-5 text-primary" />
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

        {/* Scenario Cards */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="grid grid-cols-1 md:grid-cols-3 gap-4"
        >
          {scenarios.map((scenario) => {
            const ScenarioIcon = scenarioLabels[scenario.type].icon;
            const lastRow = scenario.rows[scenario.rows.length - 1];
            
            return (
              <Card key={scenario.type} className={cn("border-2", scenarioColors[scenario.type])}>
                <CardHeader className="pb-2">
                  <CardTitle className="text-base flex items-center gap-2">
                    <ScenarioIcon className="h-4 w-4" />
                    {scenario.label}
                  </CardTitle>
                  <p className="text-xs text-muted-foreground">
                    {scenario.growth_rate > 0 ? '+' : ''}{scenario.growth_rate}% monthly growth
                  </p>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div>
                      <p className="text-muted-foreground text-xs">Ending Cash</p>
                      <p className={cn(
                        "font-semibold",
                        lastRow.ending_cash < 0 ? "text-red-600" : "text-green-600"
                      )}>
                        {formatCurrency(lastRow.ending_cash)}
                      </p>
                    </div>
                    <div>
                      <p className="text-muted-foreground text-xs">Runway</p>
                      <p className={cn(
                        "font-semibold",
                        scenario.runway_months < 3 ? "text-red-600" : 
                        scenario.runway_months < 6 ? "text-amber-600" : "text-green-600"
                      )}>
                        {scenario.runway_months}+ months
                      </p>
                    </div>
                  </div>
                  
                  {/* Mini chart placeholder */}
                  <div className="h-16 bg-muted/30 rounded flex items-center justify-center text-xs text-muted-foreground">
                    Month {meta.time_horizon} projection
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </motion.div>

        {/* Funding Logic */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Card className={cn(
            "border-2",
            funding_logic.funding_needed 
              ? "border-amber-500/30 bg-amber-50 dark:bg-amber-950/20"
              : "border-green-500/30 bg-green-50 dark:bg-green-950/20"
          )}>
            <CardHeader className="pb-2">
              <CardTitle className="text-lg flex items-center gap-2">
                <DollarSign className={cn("h-5 w-5", funding_logic.funding_needed ? "text-amber-600" : "text-green-600")} />
                Funding Analysis
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {funding_logic.funding_needed ? (
                <>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-xs text-muted-foreground">Amount Needed</p>
                      <p className="text-xl font-bold text-amber-600">
                        {formatCurrency(funding_logic.amount || 0)}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Timeline</p>
                      <p className="font-medium">{funding_logic.when}</p>
                    </div>
                  </div>
                  
                  {/* Clear explanation line */}
                  {funding_logic.explanation && (
                    <div className="p-3 rounded-lg bg-background/50 border">
                      <p className="text-sm">{funding_logic.explanation}</p>
                    </div>
                  )}
                  
                  <p className="text-sm">{funding_logic.why}</p>
                  {funding_logic.milestones && (
                    <div>
                      <p className="text-xs text-muted-foreground mb-1">Key Milestones</p>
                      <ul className="space-y-1">
                        {funding_logic.milestones.map((m, i) => (
                          <li key={i} className="text-sm flex items-center gap-2">
                            <CheckCircle2 className="h-3 w-3 text-amber-600" />
                            {m}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </>
              ) : (
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-green-600">
                    <CheckCircle2 className="h-5 w-5" />
                    <span className="font-medium">No immediate funding required</span>
                  </div>
                  {funding_logic.explanation && (
                    <div className="p-3 rounded-lg bg-background/50 border">
                      <p className="text-sm">{funding_logic.explanation}</p>
                    </div>
                  )}
                  <p className="text-sm text-muted-foreground">Consider building a 6-month reserve for unexpected opportunities or challenges.</p>
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>

        {/* CFO Insights */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-lg flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-primary" />
                {BRANDING.agent.name} Insights
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {cfo_insights.map((insight, i) => {
                  const insightIcons = {
                    risk: AlertTriangle,
                    opportunity: TrendingUp,
                    action: Target,
                    investor_question: HelpCircle,
                  };
                  const InsightIcon = insightIcons[insight.type];
                  const priorityColors = {
                    high: 'text-red-600 bg-red-100 dark:bg-red-900/30',
                    medium: 'text-amber-600 bg-amber-100 dark:bg-amber-900/30',
                    low: 'text-green-600 bg-green-100 dark:bg-green-900/30',
                  };

                  return (
                    <div key={i} className="flex items-start gap-3">
                      <div className={cn("p-1.5 rounded", priorityColors[insight.priority])}>
                        <InsightIcon className="h-4 w-4" />
                      </div>
                      <div className="flex-1">
                        <p className="text-sm">{insight.insight}</p>
                        <Badge variant="outline" className="mt-1 text-xs capitalize">
                          {insight.type.replace('_', ' ')}
                        </Badge>
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Assumptions */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-lg flex items-center gap-2">
                <Calendar className="h-5 w-5 text-muted-foreground" />
                Key Assumptions
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                {assumptionsList.map((assumption, i) => (
                  <div key={i} className="flex items-center gap-2 text-sm p-2 rounded bg-muted/30">
                    <Badge variant="outline" className="text-xs capitalize shrink-0">
                      {assumption.source.replace('_', ' ')}
                    </Badge>
                    <span className="text-muted-foreground">{assumption.description}</span>
                    {assumption.value && (
                      <span className="font-medium ml-auto">{assumption.value}</span>
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* V1.1: Scale Assessment */}
        {output.scale_assessment && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.55 }}
          >
            <Card className="border-2 border-purple-500/30 bg-purple-50 dark:bg-purple-950/20">
              <CardHeader className="pb-2">
                <CardTitle className="text-lg flex items-center gap-2">
                  <Scale className="h-5 w-5 text-purple-600" />
                  Scale Assessment
                  <Badge variant="outline" className="ml-auto capitalize">
                    {output.scale_assessment.current_scale_fit.replace('_', ' ')}
                  </Badge>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Scale Translation */}
                <div className="p-3 rounded-lg bg-background/50 border">
                  <p className="text-sm">{output.scale_assessment.scale_translation}</p>
                </div>

                {/* Investor Readiness Gauge */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs text-muted-foreground flex items-center gap-1">
                      <Gauge className="h-3 w-3" />
                      Investor Readiness
                    </span>
                    <span className="text-sm font-medium">{output.scale_assessment.investor_readiness}%</span>
                  </div>
                  <div className="h-2 bg-muted rounded-full overflow-hidden">
                    <div 
                      className={cn(
                        "h-full transition-all",
                        output.scale_assessment.investor_readiness < 30 ? "bg-red-500" :
                        output.scale_assessment.investor_readiness < 60 ? "bg-amber-500" : "bg-green-500"
                      )}
                      style={{ width: `${output.scale_assessment.investor_readiness}%` }}
                    />
                  </div>
                </div>

                {/* Primary Risks */}
                {output.scale_assessment.primary_risks.length > 0 && (
                  <div>
                    <p className="text-xs text-muted-foreground mb-2">Scaling Risks</p>
                    <div className="space-y-1">
                      {output.scale_assessment.primary_risks.map((risk, i) => (
                        <div key={i} className="flex items-start gap-2 text-sm">
                          <AlertTriangle className="h-3.5 w-3.5 text-amber-600 mt-0.5 shrink-0" />
                          <span>{risk}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Gap Analysis */}
                {output.scale_assessment.gap_items.length > 0 && (
                  <div>
                    <p className="text-xs text-muted-foreground mb-2 flex items-center gap-1">
                      <FileSearch className="h-3 w-3" />
                      What Investors Will Ask About
                    </p>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                      {output.scale_assessment.gap_items.map((gap, i) => (
                        <div key={i} className={cn(
                          "p-2 rounded text-sm border",
                          gap.priority === 'critical' ? "border-red-500/30 bg-red-50 dark:bg-red-950/20" :
                          gap.priority === 'important' ? "border-amber-500/30 bg-amber-50 dark:bg-amber-950/20" :
                          "border-muted"
                        )}>
                          <div className="flex items-center gap-2 mb-1">
                            <Badge variant="outline" className="text-xs capitalize">{gap.category}</Badge>
                            <Badge 
                              variant={gap.priority === 'critical' ? 'destructive' : 'outline'} 
                              className="text-xs"
                            >
                              {gap.priority}
                            </Badge>
                          </div>
                          <p className="font-medium text-xs">{gap.description}</p>
                          <p className="text-xs text-muted-foreground mt-1">→ {gap.action}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* V1.1: Financial Interpretation (Translator Mode) */}
        {output.financial_interpretation && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.58 }}
          >
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg flex items-center gap-2">
                  <Info className="h-5 w-5 text-primary" />
                  What This Means (Plain English)
                </CardTitle>
                <Badge 
                  variant="outline" 
                  className={cn(
                    "w-fit",
                    output.financial_interpretation.cash_flow_health === 'healthy' ? "text-green-600 border-green-600" :
                    output.financial_interpretation.cash_flow_health === 'stressed' ? "text-amber-600 border-amber-600" :
                    "text-red-600 border-red-600"
                  )}
                >
                  Cash Flow: {output.financial_interpretation.cash_flow_health}
                </Badge>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Profitability Gap */}
                {output.financial_interpretation.profitability_gap && (
                  <div className="p-3 rounded-lg bg-amber-50 dark:bg-amber-950/20 border border-amber-500/30">
                    <p className="text-sm font-medium text-amber-700 dark:text-amber-400">
                      {output.financial_interpretation.profitability_gap}
                    </p>
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* What's Working */}
                  {output.financial_interpretation.whats_working.length > 0 && (
                    <div>
                      <p className="text-xs text-muted-foreground mb-2 flex items-center gap-1">
                        <CheckCircle2 className="h-3 w-3 text-green-600" />
                        What's Working
                      </p>
                      <div className="space-y-1">
                        {output.financial_interpretation.whats_working.map((item, i) => (
                          <div key={i} className="flex items-start gap-2 text-sm">
                            <span className="text-green-600">✓</span>
                            <span>{item}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* What's Leaking */}
                  {output.financial_interpretation.whats_leaking.length > 0 && (
                    <div>
                      <p className="text-xs text-muted-foreground mb-2 flex items-center gap-1">
                        <XCircle className="h-3 w-3 text-red-600" />
                        What's Leaking
                      </p>
                      <div className="space-y-1">
                        {output.financial_interpretation.whats_leaking.map((item, i) => (
                          <div key={i} className="flex items-start gap-2 text-sm">
                            <span className="text-red-600">✗</span>
                            <span>{item}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Hidden Risks */}
                {output.financial_interpretation.hidden_risks.length > 0 && (
                  <div>
                    <p className="text-xs text-muted-foreground mb-2">Hidden Risk Signals</p>
                    <div className="space-y-1">
                      {output.financial_interpretation.hidden_risks.map((risk, i) => (
                        <div key={i} className="flex items-start gap-2 text-sm p-2 rounded bg-muted/30">
                          <AlertTriangle className="h-3.5 w-3.5 text-amber-600 mt-0.5 shrink-0" />
                          <span>{risk}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Next Actions */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="flex flex-wrap gap-3"
        >
          {next_actions.map((action, i) => (
            <Button
              key={i}
              variant={i === 0 ? "default" : "outline"}
              onClick={() => onAction(action.action)}
              className="gap-2"
            >
              {action.label}
              <ArrowRight className="h-4 w-4" />
            </Button>
          ))}
        </motion.div>
      </div>
    </ScrollArea>
  );
}
