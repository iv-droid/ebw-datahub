/**
 * InvestorReadinessChecklist
 * 
 * Main UI for the Investment Readiness Checklist.
 * Warren guides, IV orchestrates. 
 */

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  CheckCircle, 
  Circle, 
  ChevronDown, 
  ChevronRight,
  FileText,
  Building2,
  Users,
  Lightbulb,
  TrendingUp,
  DollarSign,
  Scale,
  Shield,
  Target,
  AlertCircle,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { useInvestorReadiness } from "@/hooks/useInvestorReadiness";
import { SECTION_METADATA, type ReadinessLevel } from "@/types/investorReadiness";
import { cn } from "@/lib/utils";

const SECTION_ICONS: Record<string, React.ElementType> = {
  section_a: FileText,
  section_b: Building2,
  section_c: Users,
  section_d: Lightbulb,
  section_e: TrendingUp,
  section_f: DollarSign,
  section_g: Scale,
  section_h: Shield,
  section_i: Target,
};

const READINESS_LABELS: Record<ReadinessLevel, { label: string; color: string }> = {
  not_started: { label: 'Not Started', color: 'bg-muted text-muted-foreground' },
  early: { label: 'Early Stage', color: 'bg-amber-100 text-amber-800' },
  in_progress: { label: 'In Progress', color: 'bg-blue-100 text-blue-800' },
  nearly_ready: { label: 'Nearly Ready', color: 'bg-emerald-100 text-emerald-800' },
  investor_ready: { label: 'Investor Ready', color: 'bg-primary/10 text-primary' },
};

interface InvestorReadinessChecklistProps {
  onRequestWarren?: () => void;
}

export function InvestorReadinessChecklist({ onRequestWarren }: InvestorReadinessChecklistProps) {
  const { 
    checklist, 
    isLoading, 
    progress, 
    readinessLevel, 
    gaps,
    updateItem,
    setLastViewed,
    getSummary,
  } = useInvestorReadiness();

  const [expandedSections, setExpandedSections] = useState<Set<string>>(new Set(['section_a']));

  const toggleSection = (sectionId: string) => {
    setExpandedSections(prev => {
      const next = new Set(prev);
      if (next.has(sectionId)) {
        next.delete(sectionId);
      } else {
        next.add(sectionId);
        setLastViewed(sectionId);
      }
      return next;
    });
  };

  const handleItemToggle = async (sectionId: string, itemKey: string, currentValue: boolean) => {
    await updateItem(sectionId, itemKey, !currentValue);
  };

  if (isLoading) {
    return (
      <Card className="animate-pulse">
        <CardHeader>
          <div className="h-6 bg-muted rounded w-1/3" />
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-12 bg-muted rounded" />
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!checklist) return null;

  const readinessConfig = READINESS_LABELS[readinessLevel];
  const topGaps = gaps.slice(0, 5);

  return (
    <div className="space-y-6">
      {/* Header Card */}
      <Card className="border-primary/20 bg-gradient-to-br from-background to-primary/5">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-xl font-display flex items-center gap-2">
                <Target className="w-5 h-5 text-primary" />
                Investment Readiness
              </CardTitle>
              <p className="text-sm text-muted-foreground mt-1">
                Guided by Warren, your Investment Readiness Guide
              </p>
            </div>
            <Badge className={cn("text-xs", readinessConfig.color)}>
              {readinessConfig.label}
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {/* Progress Bar */}
            <div>
              <div className="flex justify-between text-sm mb-2">
                <span className="text-muted-foreground">
                  {progress.completed} of {progress.total} items complete
                </span>
                <span className="font-medium">{progress.percentage}%</span>
              </div>
              <Progress value={progress.percentage} className="h-2" />
            </div>

            {/* Quick Actions */}
            <div className="flex gap-3 pt-2">
              {onRequestWarren && (
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={onRequestWarren}
                  className="gap-2"
                >
                  <Users className="w-4 h-4" />
                  Talk to Warren
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Priority Gaps */}
      {topGaps.length > 0 && (
        <Card className="border-amber-200/50 bg-amber-50/30">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2 text-amber-800">
              <AlertCircle className="w-4 h-4" />
              Priority Gaps ({gaps.length} total)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-1">
              {topGaps.map((gap) => (
                <li key={`${gap.section}-${gap.item}`} className="text-sm text-amber-900/80 flex items-start gap-2">
                  <Circle className="w-3 h-3 mt-1 flex-shrink-0 text-amber-400" />
                  <span>{gap.label}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      {/* Checklist Sections */}
      <div className="space-y-3">
        {Object.entries(SECTION_METADATA).map(([sectionId, section]) => {
          const Icon = SECTION_ICONS[sectionId] || FileText;
          const sectionData = checklist[sectionId as keyof typeof checklist] as unknown as Record<string, boolean>;
          const completedCount = section.items.filter(item => sectionData?.[item.key]).length;
          const isComplete = completedCount === section.items.length;
          const isExpanded = expandedSections.has(sectionId);

          return (
            <Collapsible 
              key={sectionId}
              open={isExpanded}
              onOpenChange={() => toggleSection(sectionId)}
            >
              <Card className={cn(
                "transition-all",
                isComplete && "border-primary/30 bg-primary/5"
              )}>
                <CollapsibleTrigger asChild>
                  <CardHeader className="cursor-pointer hover:bg-muted/50 transition-colors py-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className={cn(
                          "p-2 rounded-lg",
                          isComplete ? "bg-primary/20 text-primary" : "bg-muted text-muted-foreground"
                        )}>
                          <Icon className="w-4 h-4" />
                        </div>
                        <div>
                          <CardTitle className="text-sm font-medium flex items-center gap-2">
                            {section.title}
                            {isComplete && <CheckCircle className="w-4 h-4 text-primary" />}
                          </CardTitle>
                          <p className="text-xs text-muted-foreground">
                            {completedCount}/{section.items.length} complete
                          </p>
                        </div>
                      </div>
                      {isExpanded ? (
                        <ChevronDown className="w-4 h-4 text-muted-foreground" />
                      ) : (
                        <ChevronRight className="w-4 h-4 text-muted-foreground" />
                      )}
                    </div>
                  </CardHeader>
                </CollapsibleTrigger>
                
                <CollapsibleContent>
                  <AnimatePresence>
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                    >
                      <CardContent className="pt-0 pb-4">
                        <div className="border-t pt-3 mb-3">
                          <p className="text-xs text-muted-foreground italic">
                            {section.outcome}
                          </p>
                        </div>
                        <div className="space-y-2">
                          {section.items.map((item) => {
                            const isChecked = sectionData?.[item.key] || false;
                            return (
                              <button
                                key={item.key}
                                onClick={() => handleItemToggle(sectionId, item.key, isChecked)}
                                className={cn(
                                  "w-full flex items-start gap-3 p-2 rounded-lg text-left transition-colors",
                                  "hover:bg-muted/50",
                                  isChecked && "bg-primary/5"
                                )}
                              >
                                <div className="mt-0.5">
                                  {isChecked ? (
                                    <CheckCircle className="w-4 h-4 text-primary" />
                                  ) : (
                                    <Circle className="w-4 h-4 text-muted-foreground" />
                                  )}
                                </div>
                                <span className={cn(
                                  "text-sm",
                                  isChecked && "text-muted-foreground line-through"
                                )}>
                                  {item.label}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </CardContent>
                    </motion.div>
                  </AnimatePresence>
                </CollapsibleContent>
              </Card>
            </Collapsible>
          );
        })}
      </div>
    </div>
  );
}
