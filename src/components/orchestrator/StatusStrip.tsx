/**
 * StatusStrip
 * 
 * Shows orchestrator state, freshness, and risk flags at a glance.
 */

import { Badge } from "@/components/ui/badge";
import { AlertTriangle, Clock, CheckCircle2, AlertCircle, Loader2 } from "lucide-react";
import { useOrchestrator } from "./OrchestratorContext";
import { OrchestratorState } from "./types";

const STATE_CONFIG: Record<OrchestratorState, { label: string; color: string; icon: React.ElementType }> = {
  ONBOARDING: { label: "Onboarding", color: "bg-blue-500/20 text-blue-600 border-blue-500/30", icon: Loader2 },
  MODEL_BUILDING: { label: "Building Model", color: "bg-amber-500/20 text-amber-600 border-amber-500/30", icon: Loader2 },
  FINANCE_READY: { label: "Finance Ready", color: "bg-emerald-500/20 text-emerald-600 border-emerald-500/30", icon: CheckCircle2 },
  INVESTOR_READY: { label: "Investor Ready", color: "bg-purple-500/20 text-purple-600 border-purple-500/30", icon: CheckCircle2 },
  GROWTH_MODE: { label: "Growth Mode", color: "bg-green-500/20 text-green-600 border-green-500/30", icon: CheckCircle2 },
  BLOCKED: { label: "Needs Attention", color: "bg-red-500/20 text-red-600 border-red-500/30", icon: AlertCircle },
};

export function StatusStrip() {
  const { orchestratorState, freshnessInfo, isLoading } = useOrchestrator();

  if (!orchestratorState) {
    return (
      <div className="flex items-center gap-2 px-4 py-2 border-b border-border bg-muted/30">
        <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
        <span className="text-sm text-muted-foreground">Loading...</span>
      </div>
    );
  }

  const stateConfig = STATE_CONFIG[orchestratorState];
  const StateIcon = stateConfig.icon;
  const riskFlags = freshnessInfo?.riskFlags || [];

  return (
    <div className="flex items-center justify-between px-4 py-2 border-b border-border bg-muted/30">
      <div className="flex items-center gap-3">
        {/* State Badge */}
        <Badge variant="outline" className={`${stateConfig.color} gap-1.5`}>
          <StateIcon className={`h-3 w-3 ${orchestratorState === "ONBOARDING" || orchestratorState === "MODEL_BUILDING" ? "animate-spin" : ""}`} />
          {stateConfig.label}
        </Badge>

        {/* Freshness */}
        {freshnessInfo && (
          <div className="flex items-center gap-1 text-xs text-muted-foreground">
            <Clock className="h-3 w-3" />
            <span>
              {freshnessInfo.days === 0 
                ? "Updated today" 
                : freshnessInfo.days === 1 
                  ? "Updated yesterday"
                  : `${freshnessInfo.days} days ago`}
            </span>
          </div>
        )}

        {/* Confidence Mix (if available) */}
        {freshnessInfo?.confidenceMix && (
          <div className="hidden md:flex items-center gap-1 text-xs text-muted-foreground">
            <span className="text-green-600">{freshnessInfo.confidenceMix.user_provided}% confirmed</span>
            <span>·</span>
            <span className="text-amber-600">{freshnessInfo.confidenceMix.modeled}% modeled</span>
          </div>
        )}
      </div>

      {/* Risk Flags */}
      {riskFlags.length > 0 && (
        <div className="flex items-center gap-2">
          {riskFlags.slice(0, 3).map((flag, idx) => (
            <Badge key={idx} variant="outline" className="bg-amber-500/10 text-amber-600 border-amber-500/20 text-xs gap-1">
              <AlertTriangle className="h-3 w-3" />
              {flag}
            </Badge>
          ))}
          {riskFlags.length > 3 && (
            <span className="text-xs text-muted-foreground">+{riskFlags.length - 3} more</span>
          )}
        </div>
      )}
    </div>
  );
}
