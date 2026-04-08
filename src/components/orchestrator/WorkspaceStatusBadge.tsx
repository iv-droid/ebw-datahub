/**
 * WorkspaceStatusBadge
 * 
 * Shows the current EBW AI Gateway workspace status.
 * Visible indication that the user's workspace is active.
 */

import { Shield, Cloud, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { useWorkspace } from "@/contexts/WorkspaceContext";
import { BRANDING } from "@/config/branding";
import { cn } from "@/lib/utils";

interface WorkspaceStatusBadgeProps {
  showLabel?: boolean;
  className?: string;
}

export function WorkspaceStatusBadge({ showLabel = true, className }: WorkspaceStatusBadgeProps) {
  const { workspaceState } = useWorkspace();

  if (workspaceState.isLoading) {
    return null;
  }

  if (!workspaceState.isEnabled) {
    return null; // Don't show anything if workspace not enabled
  }

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <Badge 
            variant="outline" 
            className={cn(
              "gap-1.5 bg-primary/10 border-primary/30 text-primary cursor-default",
              className
            )}
          >
            <Cloud className="h-3 w-3" />
            {showLabel && <span>{BRANDING.aiGateway.name}</span>}
          </Badge>
        </TooltipTrigger>
        <TooltipContent side="bottom" className="max-w-xs">
          <div className="flex items-start gap-2">
            <Shield className="h-4 w-4 text-primary mt-0.5" />
            <div>
              <div className="font-medium">{BRANDING.aiGateway.workspaceName} Active</div>
              <div className="text-xs text-muted-foreground mt-1">
                Your private database, storage, and AI models are dedicated to your business.
              </div>
              {workspaceState.enabledAt && (
                <div className="text-xs text-muted-foreground mt-1">
                  Enabled {workspaceState.enabledAt.toLocaleDateString()}
                </div>
              )}
            </div>
          </div>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
