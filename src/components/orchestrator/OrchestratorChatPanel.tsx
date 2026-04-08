/**
 * OrchestratorChatPanel
 * 
 * Left pane of the shell: persistent chat with ONE Command Center
 * ONE Signal = The single most important thing a woman should focus on next
 */

import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { BRANDING } from "@/config/branding";
import { 
  Send, 
  Loader2, 
  RefreshCw, 
  Sparkles,
  ArrowRight,
  FileText,
  BarChart3,
  Table2,
  User,
  Zap,
  Calculator,
  PieChart,
  TrendingUp,
  Download,
  Presentation
} from "lucide-react";
import { useOrchestrator } from "./OrchestratorContext";
import { StatusStrip } from "./StatusStrip";
import { WorkspaceStatusBadge } from "./WorkspaceStatusBadge";
import { UploadAnalyzeButton } from "./UploadAnalyzeButton";
import { AnalysisResultsPanel } from "./AnalysisResultsPanel";
import { useUploadAndAnalyze } from "@/hooks/useUploadAndAnalyze";
import { OneSignalAction, ChatMessage } from "./types";
import { cn } from "@/lib/utils";
import { useCFOOutputSafe } from "@/contexts/CFOOutputContext";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useTestModeContext } from "@/contexts/TestModeContext";
import { buildFinancialModelPayloadFromAny } from "@/lib/financialModelPayload";
import { toast } from "sonner";

const ARTIFACT_ICONS: Record<string, React.ElementType> = {
  report: FileText,
  scenario: BarChart3,
  proforma: Table2,
  profile: User,
  dashboard: BarChart3,
  pitch: FileText,
  analysis: FileText,
};

// Quick action buttons for the ONE Command Center (excluding Upload which gets special treatment)
const QUICK_ACTIONS = [
  { id: "ground_me", label: "Ground Me", icon: Sparkles, route: null, intent: "ground_me", capability: "ground_me" },
  { id: "proforma", label: "Build Pro Forma", icon: Table2, route: "/financial-dashboard", intent: "build_proforma", capability: "proforma" },
  { id: "scenarios", label: "Run Scenarios", icon: TrendingUp, route: "/financial-dashboard", intent: "run_scenarios", capability: "scenarios" },
  { id: "use_of_funds", label: "Use of Funds", icon: PieChart, route: "/financial-dashboard", intent: "use_of_funds", capability: "use_of_funds" },
  { id: "scale_assessment", label: "Scale Assessment", icon: Calculator, route: "/journey", intent: "scale_assessment", capability: "scale" },
  { id: "pitch_deck", label: "Send to Pitch Deck", icon: Presentation, route: "/dashboard", intent: "pitch_deck", capability: "pitch_deck" },
];
export function OrchestratorChatPanel() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const testMode = useTestModeContext();
  const {
    messages,
    oneSignalActions,
    pendingQuestion,
    isLoading,
    sendMessage,
    executeAction,
    answerQuestion,
    refreshPlan,
  } = useOrchestrator();

  const uploadAnalyze = useUploadAndAnalyze();
  const [showAnalysisResults, setShowAnalysisResults] = useState(false);
  const cfoContext = useCFOOutputSafe();
  const draftFinancialModelIdRef = useRef<string | null>(null);

  const [inputValue, setInputValue] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  // Show analysis results when complete
  useEffect(() => {
    if (uploadAnalyze.status === "complete" && uploadAnalyze.analysisResult) {
      // Emergency: push latest analysis payload into Documents panel fallback memory
      if (cfoContext) {
        cfoContext.setLastOutput(uploadAnalyze.analysisResult as any);
      }
      window.dispatchEvent(new CustomEvent('documents-panel:open'));
      setShowAnalysisResults(true);

      // PERMANENT FIX: finalize auto-save (draft -> confirmed)
      (async () => {
        const uid = (testMode.isEnabled && testMode.targetUserId) ? testMode.targetUserId : user?.id;
        if (!uid) return;

        try {
          const displayName = (testMode.isEnabled && testMode.targetUserName)
            ? testMode.targetUserName
            : (user?.user_metadata?.full_name || user?.email || 'User');

          const payload = buildFinancialModelPayloadFromAny(uploadAnalyze.analysisResult as any, {
            modelName: `${displayName} – Financial Run`,
          });

          const draftId = draftFinancialModelIdRef.current;
          let savedId: string | null = null;

          if (testMode.isEnabled && testMode.targetUserId) {
            // Test mode: use mediated writer (base_case not available via this path)
            if (draftId) {
              const ok = await testMode.updateArtifact({
                artifactId: draftId,
                updates: {
                  model_name: payload.model_name,
                  status: 'confirmed',
                  scenario_type: 'base',
                  assumptions: payload.assumptions,
                  proforma_data: payload.proforma_data,
                },
              });
              if (!ok) throw new Error('Failed to finalize draft');
              savedId = draftId;
            } else {
              const createdId = await testMode.writeArtifact({
                modelName: payload.model_name,
                status: 'confirmed',
                scenarioType: 'base',
                createdByAgent: 'command_center',
                assumptions: payload.assumptions,
                proformaData: payload.proforma_data,
              });
              if (!createdId) throw new Error('Failed to create confirmed artifact');
              savedId = createdId;
            }
          } else {
            // Normal mode: direct write including base_case
            if (draftId) {
              const { data, error } = await supabase
                .from('financial_models')
                .update({
                  model_name: payload.model_name,
                  status: 'confirmed',
                  scenario_type: 'base',
                  proforma_data: payload.proforma_data as any,
                  base_case: payload.base_case as any,
                  assumptions: payload.assumptions as any,
                })
                .eq('id', draftId)
                .select('id')
                .single();
              if (error) throw error;
              savedId = data.id;
            } else {
              const { data, error } = await supabase
                .from('financial_models')
                .insert({
                  user_id: uid,
                  model_name: payload.model_name,
                  status: 'confirmed',
                  scenario_type: 'base',
                  proforma_data: payload.proforma_data as any,
                  base_case: payload.base_case as any,
                  assumptions: payload.assumptions as any,
                })
                .select('id')
                .single();
              if (error) throw error;
              savedId = data.id;
            }
          }

          if (cfoContext) {
            cfoContext.setPersistState({
              draftId: savedId,
              targetUserId: uid,
              error: null,
            });
          }

          toast.success(`Saved financial model to ${displayName} (id=${savedId}). Documents now available.`);
        } catch (e: any) {
          const msg = e?.message || 'Auto-save failed';
          if (cfoContext) {
            cfoContext.setPersistState({
              error: msg,
              targetUserId: (testMode.isEnabled && testMode.targetUserId) ? testMode.targetUserId : user?.id ?? null,
            });
          }
          toast.error(`Auto-save failed: ${msg}`);
        }
      })();

      // Add a message to the chat about the handoff
      sendMessage(
        `I've uploaded ${uploadAnalyze.uploadedFiles.length} document(s) for analysis. ` +
        `Handing to Amber for financial truth and scenario lens.`
      );
    }
  }, [uploadAnalyze.status, uploadAnalyze.analysisResult, uploadAnalyze.uploadedFiles.length, cfoContext, sendMessage]);

  const handleSend = async () => {
    const trimmedValue = inputValue.trim();
    
    // Debug: Log every send attempt
    console.log('[Chat] handleSend triggered', { 
      hasInput: !!trimmedValue, 
      isLoading, 
      inputValue: trimmedValue.substring(0, 50) 
    });
    
    // Allow send even if loading (force through)
    if (!trimmedValue) {
      console.log('[Chat] Empty input, ignoring');
      return;
    }
    
    const message = trimmedValue;
    setInputValue(""); // Clear immediately for UX
    
    try {
      if (pendingQuestion) {
        console.log('[Chat] Answering pending question:', pendingQuestion.field_key);
        await answerQuestion(pendingQuestion.field_key, message);
      } else {
        console.log('[Chat] Sending message to orchestrator');
        await sendMessage(message);
      }
    } catch (err) {
      console.error('[Chat] Error in handleSend:', err);
      // Error handling is in sendMessage, but log here too
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleQuickAction = (action: typeof QUICK_ACTIONS[0]) => {
    // Log orchestration intent for debugging
    console.log(`[ONE Command Center] Intent: ${action.intent}, Capability: ${action.capability}`);
    
    if (action.route) {
      // Navigate with intent query param for orchestration tracking
      const url = action.intent 
        ? `${action.route}?intent=${action.intent}` 
        : action.route;
      navigate(url);
    } else {
      // For export or other non-route actions, send a message to the orchestrator
      sendMessage(`I want to ${action.label.toLowerCase()}`);
    }
  };

  // Queue files instead of immediate analysis (batch mode)
  const handleFilesSelected = (files: File[]) => {
    uploadAnalyze.queueFiles(files);
  };

  // Trigger analysis on all queued files
  const handleAnalyzeQueued = async () => {
    // PERMANENT FIX: create draft row at run start so DB is never 0 rows
    const uid = (testMode.isEnabled && testMode.targetUserId) ? testMode.targetUserId : user?.id;
    if (uid) {
      try {
        const displayName = (testMode.isEnabled && testMode.targetUserName)
          ? testMode.targetUserName
          : (user?.user_metadata?.full_name || user?.email || 'User');

        if (testMode.isEnabled && testMode.targetUserId) {
          const draftId = await testMode.writeArtifact({
            modelName: `${displayName} – Financial Run (Draft)`,
            status: 'draft',
            scenarioType: 'base',
            createdByAgent: 'command_center',
            assumptions: { source: 'Auto-Draft' } as any,
            proformaData: { source: 'Auto-Draft' } as any,
          });
          draftFinancialModelIdRef.current = draftId;
        } else {
          const { data, error } = await supabase
            .from('financial_models')
            .insert({
              user_id: uid,
              model_name: `${displayName} – Financial Run (Draft)`,
              status: 'draft',
              scenario_type: 'base',
              assumptions: { source: 'Auto-Draft' } as any,
              proforma_data: { source: 'Auto-Draft' } as any,
              base_case: { monthly_projections: [], summary: '' } as any,
            })
            .select('id')
            .single();
          if (error) throw error;
          draftFinancialModelIdRef.current = data.id;
        }

        if (cfoContext) {
          cfoContext.setPersistState({
            draftId: draftFinancialModelIdRef.current,
            targetUserId: uid,
            error: null,
          });
        }
      } catch (e: any) {
        const msg = e?.message || 'Failed to create draft row';
        if (cfoContext) {
          cfoContext.setPersistState({
            draftId: null,
            targetUserId: uid,
            error: msg,
          });
        }
        toast.error(`Draft save failed: ${msg}`);
      }
    }

    await uploadAnalyze.analyzeQueued();
  };

  // If analysis results are showing, render that panel instead
  if (showAnalysisResults && uploadAnalyze.analysisResult) {
    return (
      <AnalysisResultsPanel
        result={uploadAnalyze.analysisResult}
        onClose={() => {
          setShowAnalysisResults(false);
          uploadAnalyze.reset();
        }}
      />
    );
  }

  return (
    <div className="flex flex-col h-full bg-background">
      {/* ONE Command Center Header */}
      <div className="px-4 py-3 border-b border-border bg-gradient-to-r from-primary/10 to-primary/5">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-primary/20">
              <Sparkles className="h-4 w-4 text-primary" />
            </div>
            <h2 className="font-semibold text-foreground">{BRANDING.nav.commandCenter}</h2>
          </div>
          <WorkspaceStatusBadge showLabel={false} />
        </div>
        <p className="text-xs text-muted-foreground">Your always-on guide for building, modeling, and scaling</p>
      </div>

      {/* Quick Actions Grid */}
      <div className="px-4 py-3 border-b border-border bg-muted/30">
        <p className="text-xs font-medium text-muted-foreground mb-2">Quick Actions</p>
        <div className="grid grid-cols-3 gap-2">
          {/* Upload & Analyze - Primary Action */}
          <UploadAnalyzeButton
            status={uploadAnalyze.status}
            queuedFiles={uploadAnalyze.queuedFiles}
            onFilesSelected={handleFilesSelected}
            onAnalyzeQueued={handleAnalyzeQueued}
            onRemoveFromQueue={uploadAnalyze.removeFromQueue}
            onClearQueue={uploadAnalyze.clearQueue}
            disabled={isLoading}
          />
          
          {QUICK_ACTIONS.map((action) => {
            const Icon = action.icon;
            return (
              <button
                key={action.id}
                onClick={() => handleQuickAction(action)}
                disabled={isLoading || uploadAnalyze.status === "uploading" || uploadAnalyze.status === "analyzing"}
                className="flex flex-col items-center gap-1 p-2 rounded-lg bg-background hover:bg-primary/5 border border-border hover:border-primary/30 transition-all text-center disabled:opacity-50"
              >
                <Icon className="h-4 w-4 text-primary" />
                <span className="text-[10px] font-medium text-foreground leading-tight">{action.label}</span>
              </button>
            );
          })}
        </div>
        
        {/* Upload progress indicator */}
        {uploadAnalyze.progress && (
          <div className="mt-2 flex items-center gap-2 text-xs text-muted-foreground">
            <Loader2 className="h-3 w-3 animate-spin text-primary" />
            <span>{uploadAnalyze.progress}</span>
          </div>
        )}
      </div>

      {/* Status Strip */}
      <StatusStrip />

      {/* Chat Messages */}
      <ScrollArea className="flex-1 p-4" ref={scrollRef}>
        <div className="space-y-4 max-w-2xl mx-auto">
          {messages.map((message) => (
            <MessageBubble key={message.id} message={message} onActionClick={executeAction} />
          ))}

          {isLoading && (
            <div className="flex items-center gap-2 text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin" />
              <span className="text-sm">Thinking...</span>
            </div>
          )}
        </div>
      </ScrollArea>

      {/* Priority Actions - The ONE Signal */}
      {oneSignalActions.length > 0 && !pendingQuestion && (
        <div className="border-t border-border p-4 bg-gradient-to-b from-muted/50 to-background">
          <p className="text-sm text-foreground mb-3 font-medium">
            Here's what matters most right now:
          </p>
          <div className="space-y-3">
            {oneSignalActions.slice(0, 2).map((action, index) => (
              <PriorityCard 
                key={action.id} 
                action={action} 
                priority={index + 1}
                onClick={() => executeAction(action)} 
                disabled={isLoading} 
              />
            ))}
          </div>
          {oneSignalActions.length > 2 && (
            <div className="mt-3 pt-3 border-t border-border/50">
              <p className="text-xs text-muted-foreground mb-2">More when you're ready:</p>
              <div className="flex flex-wrap gap-2">
                {oneSignalActions.slice(2, 4).map((action) => (
                  <ActionButton key={action.id} action={action} onClick={() => executeAction(action)} disabled={isLoading} size="sm" />
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Pending Question Highlight */}
      {pendingQuestion && (
        <div className="border-t border-border p-4 bg-amber-500/5">
          <div className="flex items-start gap-2 mb-2">
            <Sparkles className="h-4 w-4 text-amber-500 mt-0.5" />
            <div>
              <p className="text-sm font-medium text-amber-700">{pendingQuestion.question}</p>
              {pendingQuestion.examples && pendingQuestion.examples.length > 0 && (
                <p className="text-xs text-muted-foreground mt-1">
                  Examples: {pendingQuestion.examples.join(", ")}
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Input Area */}
      <div className="border-t border-border p-4 bg-background">
        <div className="flex items-center gap-2 max-w-2xl mx-auto">
          <Button
            variant="ghost"
            size="icon"
            onClick={refreshPlan}
            disabled={isLoading}
            title="Refresh plan"
          >
            <RefreshCw className={cn("h-4 w-4", isLoading && "animate-spin")} />
          </Button>
          
          <Input
            ref={inputRef}
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={pendingQuestion ? `Answer: ${pendingQuestion.field_key}...` : "What should we work on?"}
            disabled={isLoading}
            className="flex-1"
          />
          
          <Button 
            onClick={() => {
              console.log('[Chat] Send button clicked');
              handleSend();
            }} 
            disabled={!inputValue.trim()}
            type="button"
          >
            {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
          </Button>
        </div>
      </div>
    </div>
  );
}

// Message bubble component
function MessageBubble({ 
  message, 
  onActionClick 
}: { 
  message: ChatMessage; 
  onActionClick: (action: OneSignalAction) => void;
}) {
  const isUser = message.role === "user";
  const ArtifactIcon = message.artifact ? ARTIFACT_ICONS[message.artifact.meta.artifact_type] || FileText : null;

  return (
    <div className={cn("flex flex-col gap-2", isUser ? "items-end" : "items-start")}>
      <div
        className={cn(
          "max-w-[85%] rounded-2xl px-4 py-3",
          isUser 
            ? "bg-primary text-primary-foreground rounded-br-md" 
            : "bg-muted rounded-bl-md"
        )}
      >
        <p className="text-sm whitespace-pre-wrap">{message.content}</p>
      </div>

      {/* Artifact indicator */}
      {message.artifact && ArtifactIcon && (
        <Card className="max-w-[85%] p-3 flex items-center gap-3 cursor-pointer hover:bg-muted/50 transition-colors">
          <div className="p-2 rounded-lg bg-primary/10">
            <ArtifactIcon className="h-5 w-5 text-primary" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium truncate">
              {message.artifact.name || `New ${message.artifact.meta.artifact_type}`}
            </p>
            <p className="text-xs text-muted-foreground">
              Created by {message.artifact.meta.created_by_agent}
            </p>
          </div>
          <ArrowRight className="h-4 w-4 text-muted-foreground" />
        </Card>
      )}

      {/* Inline actions */}
      {message.actions && message.actions.length > 0 && (
        <div className="flex flex-wrap gap-2 max-w-[85%]">
          {message.actions.map((action) => (
            <ActionButton key={action.id} action={action} onClick={() => onActionClick(action)} size="sm" />
          ))}
        </div>
      )}
    </div>
  );
}

// Priority Card component - The main ONE Signal UI
function PriorityCard({
  action,
  priority,
  onClick,
  disabled
}: {
  action: OneSignalAction;
  priority: number;
  onClick: () => void;
  disabled?: boolean;
}) {
  const ArtifactIcon = action.expected_output_artifact_type 
    ? ARTIFACT_ICONS[action.expected_output_artifact_type] || Zap 
    : Zap;

  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={cn(
        "w-full text-left p-4 rounded-xl border transition-all",
        "hover:shadow-md hover:border-primary/30 hover:bg-primary/5",
        "disabled:opacity-50 disabled:cursor-not-allowed",
        priority === 1 
          ? "bg-gradient-to-br from-primary/10 to-primary/5 border-primary/20" 
          : "bg-card border-border"
      )}
    >
      <div className="flex items-start gap-3">
        <div className={cn(
          "p-2.5 rounded-lg shrink-0",
          priority === 1 ? "bg-primary/20" : "bg-muted"
        )}>
          <ArtifactIcon className={cn(
            "h-5 w-5",
            priority === 1 ? "text-primary" : "text-muted-foreground"
          )} />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-medium text-muted-foreground">
              Priority {priority}
            </span>
            {action.requires_user_input && (
              <Badge variant="secondary" className="text-xs px-1.5 py-0">Input needed</Badge>
            )}
          </div>
          <h4 className="font-semibold text-foreground mb-1">
            {action.title}
          </h4>
          <p className="text-sm text-muted-foreground leading-relaxed">
            {action.why}
          </p>
          <div className="mt-3 flex items-center gap-2 text-primary font-medium text-sm">
            <span>{action.cta_label || "Build with me"}</span>
            <ArrowRight className="h-4 w-4" />
          </div>
        </div>
      </div>
    </button>
  );
}

// Action button component (for secondary actions)
function ActionButton({ 
  action, 
  onClick,
  disabled,
  size = "default"
}: { 
  action: OneSignalAction; 
  onClick: () => void;
  disabled?: boolean;
  size?: "default" | "sm";
}) {
  const ArtifactIcon = action.expected_output_artifact_type 
    ? ARTIFACT_ICONS[action.expected_output_artifact_type] || Zap 
    : Zap;

  return (
    <Button
      variant="outline"
      size={size}
      onClick={onClick}
      disabled={disabled}
      className={cn(
        "gap-2",
        action.priority === "high" && "border-primary/50 bg-primary/5"
      )}
      title={action.why}
    >
      <ArtifactIcon className="h-4 w-4" />
      <span>{action.cta_label || action.title}</span>
      {action.requires_user_input && (
        <Badge variant="secondary" className="text-xs px-1.5 py-0">Input needed</Badge>
      )}
    </Button>
  );
}
