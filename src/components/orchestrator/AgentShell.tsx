/**
 * AgentShell
 * 
 * The always-on two-pane layout: Chat on left, Workspace on right.
 * This is a true focused "build mode" workspace that fully owns the viewport.
 */

import { ReactNode, useState } from "react";
import { OrchestratorProvider } from "./OrchestratorContext";
import { OrchestratorChatPanel } from "./OrchestratorChatPanel";
import { WorkspacePanel } from "./WorkspacePanel";
import { Button } from "@/components/ui/button";
import { BRANDING } from "@/config/branding";
import { 
  PanelLeftClose, 
  PanelLeftOpen, 
  PanelRightClose, 
  PanelRightOpen,
  MessageSquare,
  Sparkles,
  FlaskConical,
  LogOut
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { cn } from "@/lib/utils";
import { TestModeBanner } from "@/components/admin/TestModeBanner";
import { TestModeProvider, useTestModeContext } from "@/contexts/TestModeContext";
import { WorkspaceProvider } from "@/contexts/WorkspaceContext";
import { useAuth } from "@/hooks/useAuth";

interface AgentShellProps {
  children?: ReactNode;
  showWorkspace?: boolean;
}

function AgentShellContent({ children, showWorkspace = true }: AgentShellProps) {
  const [leftPanelOpen, setLeftPanelOpen] = useState(true);
  const [rightPanelOpen, setRightPanelOpen] = useState(true);
  // Mobile: which pane is active ("guide" = chat, "work" = workspace)
  const [mobilePane, setMobilePane] = useState<"guide" | "work">("guide");
  
  const { isHubAdmin, signOut } = useAuth();
  const testMode = useTestModeContext();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  return (
    <>
      {/* Test Mode Banner - fixed at very top */}
      <TestModeBanner
        isEnabled={testMode.isEnabled}
        targetUserName={testMode.targetUserName}
        targetUserId={testMode.targetUserId}
        onDisable={testMode.disableTestMode}
      />
      
      {/* Full viewport container with high z-index to own the screen */}
      <div className={cn(
        "fixed inset-0 z-50 flex flex-col bg-background overflow-hidden",
        testMode.isEnabled && "pt-10" // Offset for banner
      )}>
        {/* Top bar with panel toggles */}
        <div className="flex items-center justify-between px-4 py-2 border-b border-border bg-background shrink-0">
          {/* Left toggle - Hidden on mobile */}
          <div className="hidden md:flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setLeftPanelOpen(!leftPanelOpen)}
              className="gap-2"
            >
              {leftPanelOpen ? (
                <PanelLeftClose className="h-4 w-4" />
              ) : (
                <PanelLeftOpen className="h-4 w-4" />
              )}
              <span className="hidden lg:inline">Guide</span>
            </Button>
          </div>

          {/* Mobile toggle tabs */}
          <div className="flex md:hidden items-center gap-1 bg-muted rounded-lg p-1">
            <Button
              variant={mobilePane === "guide" ? "secondary" : "ghost"}
              size="sm"
              onClick={() => setMobilePane("guide")}
              className="gap-1.5 px-3"
            >
              <MessageSquare className="h-4 w-4" />
              Guide
            </Button>
            <Button
              variant={mobilePane === "work" ? "secondary" : "ghost"}
              size="sm"
              onClick={() => setMobilePane("work")}
              className="gap-1.5 px-3"
            >
              <Sparkles className="h-4 w-4" />
              Work
            </Button>
          </div>

          {/* Center branding */}
          <div className="hidden md:flex items-center gap-2 text-sm font-medium">
            <Sparkles className="h-4 w-4 text-primary" />
            <span className="text-foreground">{BRANDING.nav.oneSignal}</span>
          </div>

          {/* Right toggle + Test Mode toggle + Logout */}
          <div className="flex items-center gap-2">
            {/* Test Mode Toggle - Only for hub admins (desktop only) */}
            {isHubAdmin && !testMode.isEnabled && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => testMode.enableCassieMode()}
                disabled={testMode.isLoading}
                className="hidden md:flex gap-2 text-amber-600 border-amber-300 hover:bg-amber-50"
              >
                <FlaskConical className="h-4 w-4" />
                <span className="hidden lg:inline">Test Mode</span>
              </Button>
            )}
            
            {showWorkspace && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setRightPanelOpen(!rightPanelOpen)}
                className="hidden md:flex gap-2"
              >
                <span className="hidden lg:inline">Workspace</span>
                {rightPanelOpen ? (
                  <PanelRightClose className="h-4 w-4" />
                ) : (
                  <PanelRightOpen className="h-4 w-4" />
                )}
              </Button>
            )}

            {/* Logout Button - Always visible */}
            <Button
              variant="ghost"
              size="icon"
              onClick={handleSignOut}
              className="text-muted-foreground hover:text-foreground"
              title="Sign out"
            >
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Main content area - uses CSS Grid for proper layout */}
        <div className="flex-1 grid grid-cols-1 md:grid-cols-[auto_1fr] overflow-hidden">
          {/* Left Panel - Chat (Guide) */}
          <div
            className={cn(
              "border-r border-border overflow-hidden transition-all duration-300",
              // Mobile: show/hide based on mobilePane
              mobilePane === "guide" ? "block" : "hidden",
              // Desktop: controlled by leftPanelOpen
              "md:block",
              leftPanelOpen ? "md:w-[380px] lg:w-[420px] xl:w-[460px]" : "md:w-0"
            )}
          >
            <div className="h-full overflow-y-auto">
              <OrchestratorChatPanel />
            </div>
          </div>

          {/* Right - Workspace (children content or WorkspacePanel) */}
          <div
            className={cn(
              "overflow-hidden",
              // Mobile: show/hide based on mobilePane
              mobilePane === "work" ? "block" : "hidden",
              // Desktop: always visible when showWorkspace is true
              "md:block"
            )}
          >
            <div className="h-full overflow-y-auto">
              {showWorkspace && rightPanelOpen ? (
                children ? (
                  <div className="h-full">{children}</div>
                ) : (
                  <WorkspacePanel />
                )
              ) : (
                children && <div className="h-full">{children}</div>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

/**
 * AgentShell - Wraps content with required providers
 */
export function AgentShell({ children, showWorkspace = true }: AgentShellProps) {
  return (
    <TestModeProvider>
      <WorkspaceProvider>
        <OrchestratorProvider>
          <AgentShellContent showWorkspace={showWorkspace}>
            {children}
          </AgentShellContent>
        </OrchestratorProvider>
      </WorkspaceProvider>
    </TestModeProvider>
  );
}

/**
 * Minimal shell for pages that just need chat (no workspace)
 */
export function AgentChatShell({ children }: { children?: ReactNode }) {
  return <AgentShell showWorkspace={false}>{children}</AgentShell>;
}
