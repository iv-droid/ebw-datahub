/**
 * SyncAllDocumentsButton
 * 
 * Button to trigger a unified re-analysis of ALL uploaded documents.
 * Creates holistic intelligence across the entire document corpus.
 */

import { RefreshCw, Loader2, CheckCircle, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useSyncAllDocuments, SyncStatus } from "@/hooks/useSyncAllDocuments";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface SyncAllDocumentsButtonProps {
  onComplete?: (artifactId: string) => void;
  variant?: "default" | "outline" | "ghost";
  size?: "default" | "sm" | "lg" | "icon";
  className?: string;
}

const statusConfig: Record<SyncStatus, { icon: React.ReactNode; label: string }> = {
  idle: { icon: <RefreshCw className="h-4 w-4" />, label: "Sync & Reanalyze All" },
  fetching: { icon: <Loader2 className="h-4 w-4 animate-spin" />, label: "Fetching docs..." },
  analyzing: { icon: <Loader2 className="h-4 w-4 animate-spin" />, label: "Analyzing..." },
  complete: { icon: <CheckCircle className="h-4 w-4 text-primary" />, label: "Complete!" },
  error: { icon: <AlertCircle className="h-4 w-4 text-destructive" />, label: "Failed" },
};

export function SyncAllDocumentsButton({
  onComplete,
  variant = "outline",
  size = "sm",
  className,
}: SyncAllDocumentsButtonProps) {
  const { status, progress, documentCount, syncAndReanalyze, error } = useSyncAllDocuments();
  const isProcessing = status === "fetching" || status === "analyzing";
  const config = statusConfig[status];

  const handleClick = async () => {
    const result = await syncAndReanalyze();
    if (result && onComplete) {
      onComplete(result.artifactId);
    }
  };

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            variant={variant}
            size={size}
            onClick={handleClick}
            disabled={isProcessing}
            className={className}
          >
            {config.icon}
            <span className="ml-2">{config.label}</span>
            {documentCount > 0 && isProcessing && (
              <span className="ml-1 text-xs text-muted-foreground">
                ({documentCount})
              </span>
            )}
          </Button>
        </TooltipTrigger>
        <TooltipContent side="bottom" className="max-w-xs">
          {error ? (
            <p className="text-destructive">{error}</p>
          ) : progress ? (
            <p>{progress}</p>
          ) : (
            <p>
              Combines ALL your uploaded documents and analyzes them together 
              for holistic business intelligence.
            </p>
          )}
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
