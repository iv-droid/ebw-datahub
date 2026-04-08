/**
 * AnalysisViewerDialog
 * 
 * Modal dialog to view a document analysis result by ID.
 */

import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { AnalysisResultsPanel } from "@/components/orchestrator/AnalysisResultsPanel";
import { Loader2 } from "lucide-react";

interface AnalysisViewerDialogProps {
  artifactId: string | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function AnalysisViewerDialog({ artifactId, open, onOpenChange }: AnalysisViewerDialogProps) {
  const { data: artifact, isLoading, error } = useQuery({
    queryKey: ["analysis-artifact", artifactId],
    queryFn: async () => {
      if (!artifactId) return null;
      const { data, error } = await supabase
        .from("analysis_artifacts")
        .select("*")
        .eq("id", artifactId)
        .single();
      
      if (error) throw error;
      return data;
    },
    enabled: !!artifactId && open,
  });

  const analysisResult = artifact ? {
    artifactId: artifact.id,
    executive_summary: artifact.executive_summary as any,
    current_state: artifact.current_state as any,
    gap_analysis: artifact.gap_analysis as any,
    recommendations: artifact.recommendations as any,
    cfo_readout: artifact.cfo_readout as any,
  } : null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] p-0 overflow-hidden">
        {isLoading ? (
          <div className="flex items-center justify-center h-64">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : error ? (
          <div className="p-6 text-center text-muted-foreground">
            Failed to load analysis. Please try again.
          </div>
        ) : analysisResult ? (
          <AnalysisResultsPanel 
            result={analysisResult} 
            onClose={() => onOpenChange(false)} 
          />
        ) : (
          <div className="p-6 text-center text-muted-foreground">
            No analysis found.
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
