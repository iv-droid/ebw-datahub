/**
 * RecentArtifacts
 * 
 * Shows the user's recent artifacts (financial models + document analyses)
 * tied to their profile for persistence across sessions.
 */

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { SyncAllDocumentsButton } from "./SyncAllDocumentsButton";
import { supabase } from "@/integrations/supabase/client";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useNavigate } from "react-router-dom";
import { 
  FileText, 
  BarChart3, 
  Table2, 
  Clock, 
  ChevronRight,
  Sparkles,
  ExternalLink,
  Upload,
  FolderOpen,
  FileSpreadsheet,
  FileIcon,
  Presentation
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { useState } from "react";

interface RecentArtifactsProps {
  userId: string;
  limit?: number;
  onViewAnalysis?: (artifactId: string) => void;
}

// Scenario type badges
const SCENARIO_TYPE_CONFIG: Record<string, { label: string; color: string }> = {
  base: { label: "Base Case", color: "bg-blue-500/10 text-blue-600" },
  upside: { label: "Upside", color: "bg-green-500/10 text-green-600" },
  downside: { label: "Downside", color: "bg-amber-500/10 text-amber-600" },
};

// Status badges (lifecycle)
const STATUS_CONFIG: Record<string, { icon: React.ElementType; label: string; color: string }> = {
  draft: { icon: FileText, label: "Draft", color: "bg-muted text-muted-foreground" },
  confirmed: { icon: Table2, label: "Confirmed", color: "bg-primary/10 text-primary" },
  archived: { icon: FileText, label: "Archived", color: "bg-muted/50 text-muted-foreground" },
  processing: { icon: Clock, label: "Processing", color: "bg-amber-500/10 text-amber-600" },
  completed: { icon: Sparkles, label: "Analyzed", color: "bg-green-500/10 text-green-600" },
};

// Agent name mapping for trust badges
const getAgentBadge = (createdByAgent: string | boolean | null): { label: string; color: string } | null => {
  if (!createdByAgent) return null;
  
  if (typeof createdByAgent === 'boolean') {
    return { label: "EBW AI", color: "bg-accent text-accent-foreground" };
  }
  
  const agentLower = createdByAgent.toLowerCase();
  if (agentLower === 'amber') {
    return { label: "Amber", color: "bg-amber-500/10 text-amber-600" };
  }
  if (agentLower === 'command_center' || agentLower === 'one_command_center') {
    return { label: "Command Center", color: "bg-primary/10 text-primary" };
  }
  if (agentLower === 'cfo_agent') {
    return { label: "CFO Agent", color: "bg-blue-500/10 text-blue-600" };
  }
  
  return { label: "EBW AI", color: "bg-accent text-accent-foreground" };
};

// Get icon for file type
const getFileIcon = (fileName: string) => {
  const ext = fileName.split('.').pop()?.toLowerCase();
  if (ext === 'xlsx' || ext === 'xls' || ext === 'csv') return FileSpreadsheet;
  if (ext === 'pptx' || ext === 'ppt') return Presentation;
  if (ext === 'pdf') return FileText;
  if (ext === 'docx' || ext === 'doc') return FileText;
  return FileIcon;
};

interface UploadedFileInfo {
  name: string;
  type: string;
  size: number;
}

export function RecentArtifacts({ userId, limit = 5, onViewAnalysis }: RecentArtifactsProps) {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<"all" | "scenarios" | "documents">("all");

  // Fetch financial models
  const { data: financialModels, isLoading: loadingModels } = useQuery({
    queryKey: ["recent-financial-models", userId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("financial_models")
        .select("id, model_name, status, scenario_type, created_at, updated_at, created_by_agent_name")
        .eq("user_id", userId)
        .order("updated_at", { ascending: false })
        .limit(limit);

      if (error) throw error;
      return data?.map(m => ({ ...m, artifact_type: 'financial_model' as const })) || [];
    },
    enabled: !!userId,
  });

  // Fetch analysis artifacts
  const { data: analysisArtifacts, isLoading: loadingAnalysis } = useQuery({
    queryKey: ["recent-analysis-artifacts", userId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("analysis_artifacts")
        .select("id, title, status, artifact_type, created_at, updated_at, created_by_agent, uploaded_files")
        .eq("user_id", userId)
        .order("updated_at", { ascending: false })
        .limit(limit);

      if (error) throw error;
      return data?.map(a => ({ ...a, artifact_type: 'document_analysis' as const })) || [];
    },
    enabled: !!userId,
  });

  const isLoading = loadingModels || loadingAnalysis;

  // Combine and sort all artifacts
  const allArtifacts = [
    ...(financialModels || []).map(m => ({
      id: m.id,
      name: m.model_name,
      status: m.status,
      type: 'scenario' as const,
      scenario_type: m.scenario_type,
      created_at: m.created_at,
      updated_at: m.updated_at,
      created_by_agent: m.created_by_agent_name,
      files: null as UploadedFileInfo[] | null,
    })),
    ...(analysisArtifacts || []).map(a => ({
      id: a.id,
      name: a.title,
      status: a.status,
      type: 'document' as const,
      scenario_type: null,
      created_at: a.created_at,
      updated_at: a.updated_at,
      created_by_agent: a.created_by_agent,
      files: (Array.isArray(a.uploaded_files) ? a.uploaded_files : []) as unknown as UploadedFileInfo[],
    })),
  ].sort((a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime());

  const filteredArtifacts = activeTab === "all" 
    ? allArtifacts.slice(0, limit * 2)
    : activeTab === "scenarios"
    ? allArtifacts.filter(a => a.type === 'scenario').slice(0, limit)
    : allArtifacts.filter(a => a.type === 'document').slice(0, limit);

  if (isLoading) {
    return (
      <Card className="p-4">
        <div className="animate-pulse space-y-3">
          <div className="h-4 bg-muted rounded w-1/3" />
          <div className="h-12 bg-muted rounded" />
          <div className="h-12 bg-muted rounded" />
        </div>
      </Card>
    );
  }

  if (allArtifacts.length === 0) {
    return (
      <Card className="p-5">
        <div className="flex items-center gap-2 mb-3">
          <Sparkles className="h-4 w-4 text-primary" />
          <h3 className="font-semibold text-sm">Your Artifacts</h3>
        </div>
        <p className="text-sm text-muted-foreground mb-4">
          No artifacts yet. Upload documents for analysis or build your first financial scenario!
        </p>
        <div className="flex gap-2">
          <Button 
            size="sm" 
            variant="outline"
            onClick={() => navigate("/financial-dashboard")}
            className="flex-1 gap-1"
          >
            <BarChart3 className="h-3.5 w-3.5" />
            Build Scenario
          </Button>
        </div>
      </Card>
    );
  }

  const handleArtifactClick = (artifact: typeof allArtifacts[0]) => {
    if (artifact.type === 'scenario') {
      navigate(`/financial-dashboard?model=${artifact.id}`);
    } else if (onViewAnalysis) {
      onViewAnalysis(artifact.id);
    }
  };

  const queryClient = useQueryClient();

  const handleSyncComplete = (artifactId: string) => {
    // Refresh the artifacts list
    queryClient.invalidateQueries({ queryKey: ["recent-analysis-artifacts", userId] });
    // Open the new unified analysis
    if (onViewAnalysis) {
      onViewAnalysis(artifactId);
    }
  };

  return (
    <Card className="p-5">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <FolderOpen className="h-4 w-4 text-primary" />
          <h3 className="font-semibold text-sm">Your Artifacts</h3>
          <Badge variant="secondary" className="text-[10px]">
            {allArtifacts.length}
          </Badge>
        </div>
        <div className="flex items-center gap-2">
          <SyncAllDocumentsButton 
            onComplete={handleSyncComplete}
            size="sm"
          />
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={() => navigate("/financial-dashboard")}
            className="text-xs gap-1"
          >
            View All
            <ExternalLink className="h-3 w-3" />
          </Button>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as typeof activeTab)} className="mb-3">
        <TabsList className="grid w-full grid-cols-3 h-8">
          <TabsTrigger value="all" className="text-xs">All</TabsTrigger>
          <TabsTrigger value="scenarios" className="text-xs gap-1">
            <BarChart3 className="h-3 w-3" />
            Scenarios
          </TabsTrigger>
          <TabsTrigger value="documents" className="text-xs gap-1">
            <Upload className="h-3 w-3" />
            Documents
          </TabsTrigger>
        </TabsList>
      </Tabs>

      <div className="space-y-2">
        {filteredArtifacts.map((artifact) => {
          const statusConfig = STATUS_CONFIG[artifact.status] || STATUS_CONFIG.draft;
          const scenarioConfig = artifact.scenario_type ? SCENARIO_TYPE_CONFIG[artifact.scenario_type] : null;
          const agentBadge = getAgentBadge(artifact.created_by_agent);
          const StatusIcon = statusConfig.icon;
          const timeAgo = formatDistanceToNow(new Date(artifact.updated_at || artifact.created_at), { addSuffix: true });

          // For document artifacts, show file info
          const fileCount = artifact.files?.length || 0;

          return (
            <button
              key={artifact.id}
              onClick={() => handleArtifactClick(artifact)}
              className="w-full flex items-center gap-3 p-3 rounded-lg bg-muted/50 hover:bg-muted transition-colors text-left group"
            >
              <div className={`p-2 rounded-lg ${artifact.type === 'document' ? 'bg-blue-500/10 text-blue-600' : statusConfig.color}`}>
                {artifact.type === 'document' ? (
                  <FileText className="h-4 w-4" />
                ) : (
                  <BarChart3 className="h-4 w-4" />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{artifact.name}</p>
                <div className="flex items-center flex-wrap gap-1.5 text-xs text-muted-foreground mt-1">
                  <span className="flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    {timeAgo}
                  </span>
                  {/* Type badge */}
                  <Badge variant="outline" className={`text-[10px] px-1.5 py-0 ${artifact.type === 'document' ? 'bg-blue-500/10 text-blue-600' : ''}`}>
                    {artifact.type === 'document' ? `${fileCount} file${fileCount !== 1 ? 's' : ''}` : 'Scenario'}
                  </Badge>
                  {/* Scenario type badge */}
                  {scenarioConfig && (
                    <Badge variant="outline" className={`text-[10px] px-1.5 py-0 ${scenarioConfig.color}`}>
                      {scenarioConfig.label}
                    </Badge>
                  )}
                  {/* Status badge */}
                  <Badge variant="outline" className={`text-[10px] px-1.5 py-0 ${statusConfig.color}`}>
                    {statusConfig.label}
                  </Badge>
                  {/* Agent badge */}
                  {agentBadge && (
                    <Badge variant="secondary" className={`text-[10px] px-1.5 py-0 ${agentBadge.color}`}>
                      {agentBadge.label}
                    </Badge>
                  )}
                </div>
              </div>
              <ChevronRight className="h-4 w-4 text-muted-foreground group-hover:text-foreground transition-colors" />
            </button>
          );
        })}
      </div>
    </Card>
  );
}
