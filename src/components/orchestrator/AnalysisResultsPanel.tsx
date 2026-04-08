/**
 * AnalysisResultsPanel
 * 
 * Displays the structured analysis results in the workspace.
 * Shows: Executive Summary, Current State, Gap Analysis, Recommendations, CFO Readout.
 */

import { useState, useCallback } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import {
  FileText,
  TrendingUp,
  TrendingDown,
  Minus,
  AlertTriangle,
  CheckCircle2,
  Target,
  Clock,
  Calendar,
  BarChart3,
  Sparkles,
  ChevronRight,
  X,
  Copy,
  Check,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { useCFOOutputSafe } from "@/contexts/CFOOutputContext";

interface AnalysisResultsPanelProps {
  result: {
    artifactId: string;
    executive_summary?: {
      headline: string;
      bullets: string[];
      overall_assessment: string;
    };
    current_state?: {
      key_metrics: Array<{
        label: string;
        value: string;
        trend: "up" | "down" | "stable";
        note: string;
      }>;
      strengths: string[];
      concerns: string[];
    };
    gap_analysis?: {
      vision_gap: string;
      resource_gaps: string[];
      knowledge_gaps: string[];
      risk_factors: string[];
    };
    recommendations?: {
      immediate: Array<{ action: string; why: string; expected_impact: string }>;
      thirty_days: Array<{ action: string; why: string; expected_impact: string }>;
      ninety_days: Array<{ action: string; why: string; expected_impact: string }>;
    };
    cfo_readout?: {
      financial_truth: string;
      key_drivers: string[];
      burn_runway_assessment: string;
      top_concerns: string[];
      scenario_suggestions: string[];
    };
  };
  onClose?: () => void;
}

const TrendIcon = ({ trend }: { trend: "up" | "down" | "stable" }) => {
  if (trend === "up") return <TrendingUp className="h-3 w-3 text-green-500" />;
  if (trend === "down") return <TrendingDown className="h-3 w-3 text-red-500" />;
  return <Minus className="h-3 w-3 text-muted-foreground" />;
};

export function AnalysisResultsPanel({ result, onClose }: AnalysisResultsPanelProps) {
  const { executive_summary, current_state, gap_analysis, recommendations, cfo_readout } = result;
  const [copied, setCopied] = useState(false);
  const cfoContext = useCFOOutputSafe();

  // Generate formatted text for copying
  const generateCopyText = useCallback(() => {
    const sections: string[] = [];

    if (executive_summary) {
      sections.push("══════════════════════════════════════");
      sections.push("EXECUTIVE SUMMARY");
      sections.push("══════════════════════════════════════");
      sections.push("");
      sections.push(executive_summary.headline);
      sections.push("");
      executive_summary.bullets.forEach(bullet => {
        sections.push(`• ${bullet}`);
      });
      sections.push("");
      sections.push("Overall Assessment:");
      sections.push(executive_summary.overall_assessment);
      sections.push("");
    }

    if (current_state) {
      sections.push("══════════════════════════════════════");
      sections.push("CURRENT STATE SNAPSHOT");
      sections.push("══════════════════════════════════════");
      sections.push("");
      
      if (current_state.key_metrics?.length) {
        sections.push("Key Metrics:");
        current_state.key_metrics.forEach(m => {
          const trendSymbol = m.trend === "up" ? "↑" : m.trend === "down" ? "↓" : "→";
          sections.push(`  ${m.label}: ${m.value} ${trendSymbol} ${m.note ? `(${m.note})` : ""}`);
        });
        sections.push("");
      }
      
      if (current_state.strengths?.length) {
        sections.push("Strengths:");
        current_state.strengths.forEach(s => sections.push(`  ✓ ${s}`));
        sections.push("");
      }
      
      if (current_state.concerns?.length) {
        sections.push("Concerns:");
        current_state.concerns.forEach(c => sections.push(`  ⚠ ${c}`));
        sections.push("");
      }
    }

    if (gap_analysis) {
      sections.push("══════════════════════════════════════");
      sections.push("GAP TO VISION");
      sections.push("══════════════════════════════════════");
      sections.push("");
      sections.push(gap_analysis.vision_gap);
      sections.push("");
      
      if (gap_analysis.risk_factors?.length) {
        sections.push("Risk Factors:");
        gap_analysis.risk_factors.forEach(r => sections.push(`  ⚠ ${r}`));
        sections.push("");
      }
    }

    if (recommendations) {
      sections.push("══════════════════════════════════════");
      sections.push("PRIORITIZED RECOMMENDATIONS");
      sections.push("══════════════════════════════════════");
      sections.push("");

      if (recommendations.immediate?.length) {
        sections.push("🔥 IMMEDIATE (This Week):");
        recommendations.immediate.forEach((rec, i) => {
          sections.push(`  ${i + 1}. ${rec.action}`);
          sections.push(`     Why: ${rec.why}`);
          if (rec.expected_impact) sections.push(`     Impact: ${rec.expected_impact}`);
        });
        sections.push("");
      }

      if (recommendations.thirty_days?.length) {
        sections.push("📅 NEXT 30 DAYS:");
        recommendations.thirty_days.forEach((rec, i) => {
          sections.push(`  ${i + 1}. ${rec.action}`);
          sections.push(`     Why: ${rec.why}`);
        });
        sections.push("");
      }

      if (recommendations.ninety_days?.length) {
        sections.push("🎯 90-DAY HORIZON:");
        recommendations.ninety_days.forEach((rec, i) => {
          sections.push(`  ${i + 1}. ${rec.action}`);
          sections.push(`     Impact: ${rec.expected_impact}`);
        });
        sections.push("");
      }
    }

    if (cfo_readout) {
      sections.push("══════════════════════════════════════");
      sections.push("CFO READOUT");
      sections.push("══════════════════════════════════════");
      sections.push("");
      sections.push("Financial Truth:");
      sections.push(cfo_readout.financial_truth);
      sections.push("");

      if (cfo_readout.key_drivers?.length) {
        sections.push("Key Drivers: " + cfo_readout.key_drivers.join(" | "));
        sections.push("");
      }

      if (cfo_readout.burn_runway_assessment) {
        sections.push("Runway Assessment:");
        sections.push(cfo_readout.burn_runway_assessment);
        sections.push("");
      }

      if (cfo_readout.top_concerns?.length) {
        sections.push("Top Concerns:");
        cfo_readout.top_concerns.forEach(c => sections.push(`  ⚠ ${c}`));
        sections.push("");
      }

      if (cfo_readout.scenario_suggestions?.length) {
        sections.push("Suggested Scenarios to Model:");
        cfo_readout.scenario_suggestions.forEach(s => sections.push(`  → ${s}`));
      }
    }

    sections.push("");
    sections.push("──────────────────────────────────────");
    sections.push("Generated by EBW AI Gateway");
    sections.push(`Artifact ID: ${result.artifactId}`);
    sections.push(`Generated: ${new Date().toLocaleString()}`);

    return sections.join("\n");
  }, [result, executive_summary, current_state, gap_analysis, recommendations, cfo_readout]);

  const handleCopyAll = async () => {
    try {
      const text = generateCopyText();
      await navigator.clipboard.writeText(text);
      setCopied(true);
      toast.success("Full analysis copied to clipboard");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Failed to copy to clipboard");
    }
  };

  const handleSendToDocumentsPanel = () => {
    if (cfoContext) {
      cfoContext.setLastOutput(result as any);
    }
    window.dispatchEvent(new CustomEvent('documents-panel:open'));
  };

  return (
    <div className="flex flex-col h-full bg-background">
      {/* Header */}
      <div className="px-4 py-3 border-b border-border bg-gradient-to-r from-primary/10 to-primary/5 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-primary/20">
            <FileText className="h-4 w-4 text-primary" />
          </div>
          <div>
            <h2 className="font-semibold text-foreground">Document Analysis</h2>
            <p className="text-xs text-muted-foreground">
              Powered by EBW AI Gateway
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleCopyAll}
            className="gap-1.5 text-xs"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5" />
                Copied!
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                Copy All
              </>
            )}
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={handleSendToDocumentsPanel}
            className="gap-1.5 text-xs"
          >
            <FileText className="h-3.5 w-3.5" />
            Send to Documents Panel
          </Button>
          {onClose && (
            <Button variant="ghost" size="icon" onClick={onClose}>
              <X className="h-4 w-4" />
            </Button>
          )}
        </div>
      </div>

      <ScrollArea className="flex-1">
        <div className="p-4 space-y-6">
          {/* Executive Summary */}
          {executive_summary && (
            <section>
              <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-primary" />
                Executive Summary
              </h3>
              <Card className="p-4 bg-primary/5 border-primary/20">
                <p className="text-lg font-medium mb-3">{executive_summary.headline}</p>
                <ul className="space-y-2 mb-4">
                  {executive_summary.bullets.map((bullet, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm">
                      <ChevronRight className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {executive_summary.overall_assessment}
                </p>
              </Card>
            </section>
          )}

          {/* Current State Snapshot */}
          {current_state && (
            <section>
              <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
                <BarChart3 className="h-4 w-4 text-blue-500" />
                Current State Snapshot
              </h3>
              
              {/* Key Metrics */}
              {current_state.key_metrics && current_state.key_metrics.length > 0 && (
                <div className="grid grid-cols-2 gap-2 mb-4">
                  {current_state.key_metrics.map((metric, i) => (
                    <Card key={i} className="p-3">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs text-muted-foreground">{metric.label}</span>
                        <TrendIcon trend={metric.trend} />
                      </div>
                      <p className="text-lg font-semibold">{metric.value}</p>
                      {metric.note && (
                        <p className="text-xs text-muted-foreground mt-1">{metric.note}</p>
                      )}
                    </Card>
                  ))}
                </div>
              )}

              {/* Strengths & Concerns */}
              <div className="grid grid-cols-2 gap-3">
                <Card className="p-3">
                  <div className="flex items-center gap-1.5 mb-2">
                    <CheckCircle2 className="h-3.5 w-3.5 text-green-500" />
                    <span className="text-xs font-medium">Strengths</span>
                  </div>
                  <ul className="space-y-1">
                    {current_state.strengths.map((s, i) => (
                      <li key={i} className="text-xs text-muted-foreground">• {s}</li>
                    ))}
                  </ul>
                </Card>
                <Card className="p-3">
                  <div className="flex items-center gap-1.5 mb-2">
                    <AlertTriangle className="h-3.5 w-3.5 text-amber-500" />
                    <span className="text-xs font-medium">Concerns</span>
                  </div>
                  <ul className="space-y-1">
                    {current_state.concerns.map((c, i) => (
                      <li key={i} className="text-xs text-muted-foreground">• {c}</li>
                    ))}
                  </ul>
                </Card>
              </div>
            </section>
          )}

          {/* Gap Analysis */}
          {gap_analysis && (
            <section>
              <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
                <Target className="h-4 w-4 text-amber-500" />
                Gap to Vision
              </h3>
              <Card className="p-4 border-amber-200/50 bg-amber-500/5">
                <p className="text-sm mb-3">{gap_analysis.vision_gap}</p>
                
                {gap_analysis.risk_factors && gap_analysis.risk_factors.length > 0 && (
                  <div className="mt-3 pt-3 border-t border-border">
                    <p className="text-xs font-medium text-amber-600 mb-2">Risk Factors:</p>
                    <div className="flex flex-wrap gap-1.5">
                      {gap_analysis.risk_factors.map((risk, i) => (
                        <Badge key={i} variant="outline" className="text-xs bg-amber-500/10 text-amber-700 border-amber-200">
                          {risk}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
              </Card>
            </section>
          )}

          {/* Recommendations */}
          {recommendations && (
            <section>
              <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-green-500" />
                Prioritized Recommendations
              </h3>
              <div className="space-y-3">
                {/* Immediate */}
                {recommendations.immediate && recommendations.immediate.length > 0 && (
                  <Card className="p-3 border-green-200/50 bg-green-500/5">
                    <div className="flex items-center gap-1.5 mb-2">
                      <Clock className="h-3.5 w-3.5 text-green-600" />
                      <span className="text-xs font-semibold text-green-700">Immediate (This Week)</span>
                    </div>
                    <ul className="space-y-2">
                      {recommendations.immediate.map((rec, i) => (
                        <li key={i} className="text-sm">
                          <p className="font-medium">{rec.action}</p>
                          <p className="text-xs text-muted-foreground">{rec.why}</p>
                        </li>
                      ))}
                    </ul>
                  </Card>
                )}

                {/* 30 Days */}
                {recommendations.thirty_days && recommendations.thirty_days.length > 0 && (
                  <Card className="p-3">
                    <div className="flex items-center gap-1.5 mb-2">
                      <Calendar className="h-3.5 w-3.5 text-blue-500" />
                      <span className="text-xs font-semibold">Next 30 Days</span>
                    </div>
                    <ul className="space-y-2">
                      {recommendations.thirty_days.map((rec, i) => (
                        <li key={i} className="text-sm">
                          <p className="font-medium">{rec.action}</p>
                          <p className="text-xs text-muted-foreground">{rec.why}</p>
                        </li>
                      ))}
                    </ul>
                  </Card>
                )}

                {/* 90 Days */}
                {recommendations.ninety_days && recommendations.ninety_days.length > 0 && (
                  <Card className="p-3">
                    <div className="flex items-center gap-1.5 mb-2">
                      <Target className="h-3.5 w-3.5 text-muted-foreground" />
                      <span className="text-xs font-semibold">90-Day Horizon</span>
                    </div>
                    <ul className="space-y-2">
                      {recommendations.ninety_days.map((rec, i) => (
                        <li key={i} className="text-sm">
                          <p className="font-medium">{rec.action}</p>
                          <p className="text-xs text-muted-foreground">{rec.expected_impact}</p>
                        </li>
                      ))}
                    </ul>
                  </Card>
                )}
              </div>
            </section>
          )}

          <Separator />

          {/* CFO Readout (Amber handoff) */}
          {cfo_readout && (
            <section>
              <div className="flex items-center gap-2 mb-3">
                <Badge variant="secondary" className="bg-amber-500/10 text-amber-700 border-amber-200">
                  <Sparkles className="h-3 w-3 mr-1" />
                  Amber's CFO Readout
                </Badge>
              </div>
              <Card className="p-4 bg-gradient-to-br from-amber-500/5 to-amber-500/10 border-amber-200/50">
                <div className="space-y-4">
                  <div>
                    <p className="text-xs font-medium text-amber-700 mb-1">Financial Truth</p>
                    <p className="text-sm">{cfo_readout.financial_truth}</p>
                  </div>

                  {cfo_readout.key_drivers && cfo_readout.key_drivers.length > 0 && (
                    <div>
                      <p className="text-xs font-medium text-amber-700 mb-1">Key Drivers</p>
                      <div className="flex flex-wrap gap-1.5">
                        {cfo_readout.key_drivers.map((driver, i) => (
                          <Badge key={i} variant="outline" className="text-xs">
                            {driver}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}

                  {cfo_readout.burn_runway_assessment && (
                    <div>
                      <p className="text-xs font-medium text-amber-700 mb-1">Runway Assessment</p>
                      <p className="text-sm text-muted-foreground">{cfo_readout.burn_runway_assessment}</p>
                    </div>
                  )}

                  {cfo_readout.top_concerns && cfo_readout.top_concerns.length > 0 && (
                    <div>
                      <p className="text-xs font-medium text-amber-700 mb-1">Top Concerns</p>
                      <ul className="space-y-1">
                        {cfo_readout.top_concerns.map((concern, i) => (
                          <li key={i} className="text-xs flex items-start gap-1.5">
                            <AlertTriangle className="h-3 w-3 text-amber-500 shrink-0 mt-0.5" />
                            {concern}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {cfo_readout.scenario_suggestions && cfo_readout.scenario_suggestions.length > 0 && (
                    <div>
                      <p className="text-xs font-medium text-amber-700 mb-1">Suggested Scenarios to Model</p>
                      <ul className="space-y-1">
                        {cfo_readout.scenario_suggestions.map((scenario, i) => (
                          <li key={i} className="text-xs text-muted-foreground">
                            → {scenario}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </Card>
            </section>
          )}
        </div>
      </ScrollArea>
    </div>
  );
}
