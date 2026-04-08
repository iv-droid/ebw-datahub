/**
 * WorkspacePanel
 * 
 * Right pane of the shell: artifact viewer with timeline
 */

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { 
  FileText, 
  BarChart3, 
  Table2, 
  User, 
  Pin, 
  PinOff,
  Download,
  Pencil,
  Check,
  X,
  Clock,
  Layers
} from "lucide-react";
import { useOrchestrator } from "./OrchestratorContext";
import { Artifact } from "./types";
import { cn } from "@/lib/utils";

const ARTIFACT_ICONS: Record<string, React.ElementType> = {
  report: FileText,
  scenario: BarChart3,
  proforma: Table2,
  profile: User,
  dashboard: BarChart3,
  pitch: FileText,
};

const ARTIFACT_COLORS: Record<string, string> = {
  report: "text-blue-600 bg-blue-500/10",
  scenario: "text-purple-600 bg-purple-500/10",
  proforma: "text-emerald-600 bg-emerald-500/10",
  profile: "text-amber-600 bg-amber-500/10",
  dashboard: "text-cyan-600 bg-cyan-500/10",
  pitch: "text-pink-600 bg-pink-500/10",
};

export function WorkspacePanel() {
  const { artifacts, activeArtifact, setActiveArtifact, pinArtifact, renameArtifact } = useOrchestrator();
  const [isRenaming, setIsRenaming] = useState(false);
  const [renameValue, setRenameValue] = useState("");

  const pinnedArtifacts = artifacts.filter((a) => a.pinned);
  const recentArtifacts = artifacts.filter((a) => !a.pinned).slice(0, 10);

  const handleStartRename = () => {
    if (activeArtifact) {
      setRenameValue(activeArtifact.name || `${activeArtifact.meta.artifact_type}`);
      setIsRenaming(true);
    }
  };

  const handleSaveRename = () => {
    if (activeArtifact && renameValue.trim()) {
      renameArtifact(activeArtifact.meta.artifact_id, renameValue.trim());
      setIsRenaming(false);
    }
  };

  if (artifacts.length === 0 && !activeArtifact) {
    return (
      <div className="flex flex-col items-center justify-center h-full p-8 text-center bg-muted/30">
        <div className="p-4 rounded-full bg-muted mb-4">
          <Layers className="h-8 w-8 text-muted-foreground" />
        </div>
        <h3 className="text-lg font-medium mb-2">No artifacts yet</h3>
        <p className="text-sm text-muted-foreground max-w-sm">
          When you create reports, scenarios, or other outputs, they'll appear here as interactive artifacts.
        </p>
      </div>
    );
  }

  return (
    <div className="flex h-full">
      {/* Artifact Timeline (left sidebar within workspace) */}
      <div className="w-64 border-r border-border bg-muted/20 flex flex-col">
        <div className="p-3 border-b border-border">
          <h3 className="font-medium text-sm">Artifacts</h3>
        </div>
        
        <ScrollArea className="flex-1">
          <div className="p-2 space-y-4">
            {/* Pinned Section */}
            {pinnedArtifacts.length > 0 && (
              <div>
                <p className="text-xs text-muted-foreground px-2 mb-2 flex items-center gap-1">
                  <Pin className="h-3 w-3" /> Pinned
                </p>
                <div className="space-y-1">
                  {pinnedArtifacts.map((artifact) => (
                    <ArtifactListItem
                      key={artifact.meta.artifact_id}
                      artifact={artifact}
                      isActive={activeArtifact?.meta.artifact_id === artifact.meta.artifact_id}
                      onClick={() => setActiveArtifact(artifact)}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Recent Section */}
            {recentArtifacts.length > 0 && (
              <div>
                <p className="text-xs text-muted-foreground px-2 mb-2 flex items-center gap-1">
                  <Clock className="h-3 w-3" /> Recent
                </p>
                <div className="space-y-1">
                  {recentArtifacts.map((artifact) => (
                    <ArtifactListItem
                      key={artifact.meta.artifact_id}
                      artifact={artifact}
                      isActive={activeArtifact?.meta.artifact_id === artifact.meta.artifact_id}
                      onClick={() => setActiveArtifact(artifact)}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        </ScrollArea>
      </div>

      {/* Active Artifact Viewer */}
      <div className="flex-1 flex flex-col bg-background">
        {activeArtifact ? (
          <>
            {/* Artifact Header */}
            <div className="flex items-center justify-between p-4 border-b border-border">
              <div className="flex items-center gap-3">
                {isRenaming ? (
                  <div className="flex items-center gap-2">
                    <Input
                      value={renameValue}
                      onChange={(e) => setRenameValue(e.target.value)}
                      className="h-8 w-48"
                      autoFocus
                      onKeyDown={(e) => {
                        if (e.key === "Enter") handleSaveRename();
                        if (e.key === "Escape") setIsRenaming(false);
                      }}
                    />
                    <Button size="icon" variant="ghost" className="h-8 w-8" onClick={handleSaveRename}>
                      <Check className="h-4 w-4" />
                    </Button>
                    <Button size="icon" variant="ghost" className="h-8 w-8" onClick={() => setIsRenaming(false)}>
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                ) : (
                  <>
                    <ArtifactIcon type={activeArtifact.meta.artifact_type} />
                    <div>
                      <h2 className="font-medium">
                        {activeArtifact.name || `${activeArtifact.meta.artifact_type.charAt(0).toUpperCase() + activeArtifact.meta.artifact_type.slice(1)}`}
                      </h2>
                      <p className="text-xs text-muted-foreground">
                        v{activeArtifact.meta.version} · {activeArtifact.meta.confidence} confidence
                      </p>
                    </div>
                  </>
                )}
              </div>

              <div className="flex items-center gap-1">
                <Button variant="ghost" size="icon" onClick={handleStartRename} title="Rename">
                  <Pencil className="h-4 w-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => pinArtifact(activeArtifact.meta.artifact_id)}
                  title={activeArtifact.pinned ? "Unpin" : "Pin"}
                >
                  {activeArtifact.pinned ? <PinOff className="h-4 w-4" /> : <Pin className="h-4 w-4" />}
                </Button>
                <Button variant="ghost" size="icon" title="Export">
                  <Download className="h-4 w-4" />
                </Button>
              </div>
            </div>

            {/* Artifact Content */}
            <ScrollArea className="flex-1 p-4">
              <ArtifactViewer artifact={activeArtifact} />
            </ScrollArea>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-muted-foreground">
            <p className="text-sm">Select an artifact to view</p>
          </div>
        )}
      </div>
    </div>
  );
}

// Artifact list item
function ArtifactListItem({ 
  artifact, 
  isActive, 
  onClick 
}: { 
  artifact: Artifact; 
  isActive: boolean; 
  onClick: () => void;
}) {
  const Icon = ARTIFACT_ICONS[artifact.meta.artifact_type] || FileText;
  const colorClass = ARTIFACT_COLORS[artifact.meta.artifact_type] || "text-gray-600 bg-gray-500/10";

  return (
    <button
      onClick={onClick}
      className={cn(
        "w-full flex items-center gap-2 p-2 rounded-lg text-left transition-colors",
        isActive ? "bg-primary/10 text-primary" : "hover:bg-muted"
      )}
    >
      <div className={cn("p-1.5 rounded", colorClass)}>
        <Icon className="h-3.5 w-3.5" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium truncate">
          {artifact.name || artifact.meta.artifact_type}
        </p>
        <p className="text-xs text-muted-foreground">
          v{artifact.meta.version}
        </p>
      </div>
      {artifact.pinned && <Pin className="h-3 w-3 text-muted-foreground" />}
    </button>
  );
}

// Artifact icon badge
function ArtifactIcon({ type }: { type: string }) {
  const Icon = ARTIFACT_ICONS[type] || FileText;
  const colorClass = ARTIFACT_COLORS[type] || "text-gray-600 bg-gray-500/10";

  return (
    <div className={cn("p-2 rounded-lg", colorClass)}>
      <Icon className="h-5 w-5" />
    </div>
  );
}

// Artifact content viewer
function ArtifactViewer({ artifact }: { artifact: Artifact }) {
  const { meta, data } = artifact;

  // Render based on artifact type
  switch (meta.artifact_type) {
    case "report":
      return <ReportViewer data={data} />;
    case "scenario":
      return <ScenarioViewer data={data} />;
    case "proforma":
      return <ProformaViewer data={data} />;
    default:
      return <GenericViewer data={data} />;
  }
}

// Type-specific viewers
function ReportViewer({ data }: { data: Record<string, unknown> }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{(data.headline as string) || "Executive Report"}</CardTitle>
      </CardHeader>
      <CardContent className="prose prose-sm max-w-none">
        {data.narrative && <p>{data.narrative as string}</p>}
        {data.highlights && (
          <div className="mt-4">
            <h4 className="text-sm font-medium mb-2">Highlights</h4>
            <ul className="list-disc pl-4 space-y-1">
              {(data.highlights as string[]).map((h, i) => (
                <li key={i} className="text-sm">{h}</li>
              ))}
            </ul>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function ScenarioViewer({ data }: { data: Record<string, unknown> }) {
  const projections = data.projections as Array<Record<string, unknown>> || [];
  const summary = data.summary as Record<string, unknown> || {};

  return (
    <div className="space-y-4">
      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="p-4">
          <p className="text-xs text-muted-foreground">Final Revenue</p>
          <p className="text-xl font-bold">${((summary.final_month_revenue as number) || 0).toLocaleString()}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-muted-foreground">Final Users</p>
          <p className="text-xl font-bold">{((summary.final_users as number) || 0).toLocaleString()}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-muted-foreground">Break-even</p>
          <p className="text-xl font-bold">Month {(summary.break_even_month as number) || "N/A"}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-muted-foreground">Runway</p>
          <p className="text-xl font-bold">{(summary.runway_months as number) || "∞"} mo</p>
        </Card>
      </div>

      {/* Projections Table */}
      {projections.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Monthly Projections</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-2">Month</th>
                    <th className="text-right py-2">Users</th>
                    <th className="text-right py-2">Revenue</th>
                    <th className="text-right py-2">Cash</th>
                  </tr>
                </thead>
                <tbody>
                  {projections.slice(0, 12).map((p, i) => (
                    <tr key={i} className="border-b border-border/50">
                      <td className="py-2">{p.month as number}</td>
                      <td className="text-right py-2">{(p.users as number || 0).toLocaleString()}</td>
                      <td className="text-right py-2">${(p.revenue as number || 0).toLocaleString()}</td>
                      <td className="text-right py-2">${(p.cash_position as number || 0).toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

function ProformaViewer({ data }: { data: Record<string, unknown> }) {
  const rows = data.rows as Array<Record<string, unknown>> || [];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Pro Forma Table</CardTitle>
      </CardHeader>
      <CardContent>
        {rows.length > 0 ? (
          <div className="overflow-x-auto">
            <pre className="text-xs">{JSON.stringify(rows, null, 2)}</pre>
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">No data available</p>
        )}
      </CardContent>
    </Card>
  );
}

function GenericViewer({ data }: { data: Record<string, unknown> }) {
  return (
    <Card>
      <CardContent className="pt-6">
        <pre className="text-xs bg-muted p-4 rounded-lg overflow-x-auto">
          {JSON.stringify(data, null, 2)}
        </pre>
      </CardContent>
    </Card>
  );
}
