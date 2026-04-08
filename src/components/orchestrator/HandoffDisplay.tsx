/**
 * HandoffDisplay
 * 
 * Visual indicator showing the handoff between ONE Command Center and specialist agents.
 * Displays "Handing to Amber..." → "Amber is working..." → "Amber delivered"
 */

import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, Sparkles, Loader2, CheckCircle2, AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import type { HandoffStatus } from "@/hooks/useAgentHandoff";

interface HandoffDisplayProps {
  status: HandoffStatus;
  fromAgent: string;
  toAgent: string | null;
  message?: string | null;
  isTestMode?: boolean;
  targetUserName?: string | null;
}

const STATUS_CONFIG: Record<HandoffStatus, { icon: typeof Sparkles; color: string; animate: boolean }> = {
  idle: { icon: Sparkles, color: "text-muted-foreground", animate: false },
  handing_off: { icon: ArrowRight, color: "text-amber-500", animate: true },
  agent_working: { icon: Loader2, color: "text-primary", animate: true },
  agent_delivered: { icon: CheckCircle2, color: "text-green-500", animate: false },
  saving: { icon: Loader2, color: "text-primary", animate: true },
  complete: { icon: CheckCircle2, color: "text-green-500", animate: false },
  error: { icon: AlertCircle, color: "text-destructive", animate: false },
};

export function HandoffDisplay({
  status,
  fromAgent,
  toAgent,
  message,
  isTestMode,
  targetUserName,
}: HandoffDisplayProps) {
  if (status === "idle") return null;

  const config = STATUS_CONFIG[status];
  const Icon = config.icon;
  const agentDisplayName = toAgent === "amber" ? "Amber" : toAgent === "cfo_agent" ? "CFO Agent" : toAgent;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -10 }}
        className={cn(
          "flex items-center gap-3 p-3 rounded-lg border",
          status === "complete" && "bg-green-500/5 border-green-500/20",
          status === "error" && "bg-destructive/5 border-destructive/20",
          status !== "complete" && status !== "error" && "bg-muted/50 border-border"
        )}
      >
        <div className={cn(
          "p-2 rounded-full",
          status === "complete" && "bg-green-500/10",
          status === "error" && "bg-destructive/10",
          status !== "complete" && status !== "error" && "bg-primary/10"
        )}>
          <Icon 
            className={cn(
              "h-4 w-4",
              config.color,
              config.animate && "animate-spin"
            )} 
          />
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 text-sm">
            {status === "handing_off" && (
              <>
                <span className="font-medium">ONE Command Center</span>
                <ArrowRight className="h-3 w-3 text-muted-foreground" />
                <span className="font-medium text-amber-600">{agentDisplayName}</span>
              </>
            )}
            {(status === "agent_working" || status === "saving") && (
              <span className="font-medium text-primary">{agentDisplayName} is working...</span>
            )}
            {status === "complete" && (
              <span className="font-medium text-green-600">{agentDisplayName} delivered</span>
            )}
            {status === "error" && (
              <span className="font-medium text-destructive">Something went wrong</span>
            )}
          </div>

          {message && (
            <p className="text-xs text-muted-foreground mt-0.5 truncate">{message}</p>
          )}

          {isTestMode && targetUserName && (
            <p className="text-xs text-amber-600 mt-0.5 flex items-center gap-1">
              <span className="font-semibold">TEST MODE</span>
              <span>→ Saving to {targetUserName}'s profile</span>
            </p>
          )}
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
