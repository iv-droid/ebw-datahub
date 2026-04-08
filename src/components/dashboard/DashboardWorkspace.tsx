/**
 * DashboardWorkspace
 * 
 * The existing dashboard content, refactored as the default workspace
 * that appears in the right pane of the AgentShell.
 * 
 * Role Clarity:
 * - Julia = Sales Agent (handles pricing/packages questions)
 * - IV = AI Orchestrator & Mentor (guides post-activation)
 */

import { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { CompactSidebar } from "@/components/dashboard/CompactSidebar";
import { DashboardActionCards } from "@/components/dashboard/DashboardActionCards";
import { GiftCardRedemptionModal } from "@/components/GiftCardRedemptionModal";
import { BuildModePanel } from "@/components/dashboard/BuildModePanel";
import { BuildModeProvider, useBuildMode } from "@/hooks/useBuildMode";
import { VideoTranscriptionUpload } from "@/components/video/VideoTranscriptionUpload";
import { OnboardingWizard } from "@/components/onboarding/OnboardingWizard";
import { useOnboarding } from "@/hooks/useOnboarding";
import { ProfileHealthPanel } from "@/components/dashboard/ProfileHealthPanel";
import { RightPanelArtifactViewer } from "@/components/dashboard/documents";
import { BRANDING } from "@/config/branding";
import { useTestModeContext } from "@/contexts/TestModeContext";
import { useOrchestrator } from "@/components/orchestrator/OrchestratorContext";
import {
  Database,
  Users,
  FileText,
  BarChart3,
  LogOut,
  Building2,
  Shield,
  Gift,
  ArrowLeft,
  Mail,
} from "lucide-react";

interface Stats {
  organizations: number;
  assessments: number;
  responses: number;
  members: number;
}

export function DashboardWorkspace() {
  const { user, signOut, isHubAdmin } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState<Stats>({
    organizations: 0,
    assessments: 0,
    responses: 0,
    members: 0,
  });
  const [loadingStats, setLoadingStats] = useState(true);
  const [userName, setUserName] = useState<string | null>(null);
  const [viewAsAdmin, setViewAsAdmin] = useState(false);
  const [showGiftCardModal, setShowGiftCardModal] = useState(false);

  // Onboarding state for first-time users
  const { 
    state: onboardingState, 
    showOnboarding, 
    skipOnboarding,
    resumeOnboarding,
    refetch: refetchOnboarding 
  } = useOnboarding();

  const showAdminView = isHubAdmin && viewAsAdmin;

  // Get test mode context to show target user when active
  const testMode = useTestModeContext();
  
  // Effective user ID - use test mode target if enabled, otherwise authenticated user
  const effectiveUserId = testMode.isEnabled && testMode.targetUserId 
    ? testMode.targetUserId 
    : user?.id;

  useEffect(() => {
    // In Test Mode, use the target user's name
    if (testMode.isEnabled && testMode.targetUserName) {
      setUserName(testMode.targetUserName.split(" ")[0]);
      return;
    }
    
    // Otherwise fetch from authenticated user's profile
    if (user) {
      const fetchUserName = async () => {
        const { data } = await supabase
          .from("profiles")
          .select("full_name")
          .eq("id", user.id)
          .maybeSingle();
        if (data?.full_name) {
          setUserName(data.full_name.split(" ")[0]);
        }
      };
      fetchUserName();
    }
  }, [user, testMode.isEnabled, testMode.targetUserName]);

  useEffect(() => {
    if (user && isHubAdmin) {
      fetchStats();
    } else {
      setLoadingStats(false);
    }
  }, [user, isHubAdmin]);

  const fetchStats = async () => {
    try {
      const [orgsResult, assessmentsResult, responsesResult, membersResult] =
        await Promise.all([
          supabase
            .from("organizations")
            .select("id", { count: "exact", head: true }),
          supabase
            .from("assessments")
            .select("id", { count: "exact", head: true }),
          supabase
            .from("assessment_responses")
            .select("id", { count: "exact", head: true }),
          supabase.from("profiles").select("id", { count: "exact", head: true }),
        ]);

      setStats({
        organizations: orgsResult.count || 0,
        assessments: assessmentsResult.count || 0,
        responses: responsesResult.count || 0,
        members: membersResult.count || 0,
      });
    } catch (error) {
      console.error("Error fetching stats:", error);
    } finally {
      setLoadingStats(false);
    }
  };

  const handleSignOut = async () => {
    await signOut();
    navigate("/");
  };

  // Handle onboarding completion - close the wizard immediately, then refresh state
  const handleOnboardingComplete = () => {
    // Close immediately to avoid being stuck on the 100% screen
    skipOnboarding();

    // Refresh onboarding state/profile data (async)
    refetchOnboarding();

    // Optionally refetch user name if it was set during onboarding
    if (user) {
      supabase
        .from("network_profiles")
        .select("display_name")
        .eq("user_id", user.id)
        .maybeSingle()
        .then(({ data }) => {
          if (data?.display_name) {
            setUserName(data.display_name.split(" ")[0]);
          }
        });
    }
  };

  return (
    <BuildModeProvider>
      {/* Onboarding Modal - Original wizard with smoothed transitions */}
      <OnboardingWizard
        open={showOnboarding && !onboardingState.isLoading}
        onComplete={handleOnboardingComplete}
        onSkip={skipOnboarding}
      />

      <DashboardWorkspaceContent
        user={user}
        effectiveUserId={effectiveUserId}
        userName={userName}
        showAdminView={showAdminView}
        loadingStats={loadingStats}
        stats={stats}
        showGiftCardModal={showGiftCardModal}
        setShowGiftCardModal={setShowGiftCardModal}
        handleSignOut={handleSignOut}
        onboardingState={onboardingState}
        resumeOnboarding={resumeOnboarding}
      />
    </BuildModeProvider>
  );
}

function DashboardWorkspaceContent({
  user,
  effectiveUserId,
  userName,
  showAdminView,
  loadingStats,
  stats,
  showGiftCardModal,
  setShowGiftCardModal,
  handleSignOut,
  onboardingState,
  resumeOnboarding,
}: {
  user: any;
  effectiveUserId: string | undefined;
  userName: string | null;
  showAdminView: boolean;
  loadingStats: boolean;
  stats: Stats;
  showGiftCardModal: boolean;
  setShowGiftCardModal: (open: boolean) => void;
  handleSignOut: () => void;
  onboardingState: any;
  resumeOnboarding: () => void;
}) {
  const navigate = useNavigate();
  const { isActive, enterBuildMode, exitBuildMode } = useBuildMode();
  const [isDocumentPanelOpen, setIsDocumentPanelOpen] = useState(true);

  // Allow other parts of the app (left panel) to force-open the Documents panel
  useEffect(() => {
    const handler = () => setIsDocumentPanelOpen(true);
    window.addEventListener('documents-panel:open', handler);
    return () => window.removeEventListener('documents-panel:open', handler);
  }, []);
  
  // Get orchestrator for Alexandra handoff
  let executeAction: ((action: any) => Promise<void>) | undefined;
  try {
    const orchestrator = useOrchestrator();
    executeAction = orchestrator.executeAction;
  } catch {
    // Orchestrator not available - will fallback to navigation
  }

  // Handle ProfileHealth item click - routes to Alexandra via orchestrator
  const handleProfileHealthItemClick = useCallback((sectionId: string, itemId: string) => {
    // Build the action for Alexandra
    const action = {
      id: `profile-health-${sectionId}-${itemId}`,
      title: `Complete ${itemId.replace(/_/g, ' ')}`,
      why: `Advancing your profile health in ${sectionId}`,
      agent: 'alexandra',
      capability: 'guide_profile_step',
      payload_preview: { 
        section: sectionId, 
        item: itemId,
        step_type: 'profile_health'
      },
      cta_label: 'Guide me',
    };

    if (executeAction) {
      // Hand off to Alexandra via orchestrator
      executeAction(action);
    } else {
      // Fallback: navigate to onboarding with step context
      navigate(`/onboarding?step=${itemId}&section=${sectionId}`);
    }
  }, [executeAction, navigate]);

  const isOnboardingComplete = onboardingState.status === 'complete';
  const isOnboardingInProgress = onboardingState.status === 'in_progress';

  return (
    <div className="h-full flex bg-[hsl(30,20%,98%)] relative overflow-hidden">
      {/* Main Content Area */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Build Mode Panel Overlay */}
        <BuildModePanel 
          onOpenGiftCardModal={() => setShowGiftCardModal(true)}
          onSignOut={handleSignOut}
        />

      {/* Resume Setup Banner for in_progress users */}
      {isOnboardingInProgress && (
        <div className="relative z-50 bg-gradient-to-r from-accent/20 to-primary/10 border-b border-accent/30">
          <div className="px-6 py-3 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-accent/20 flex items-center justify-center">
                <Users className="w-4 h-4 text-accent" />
              </div>
              <div>
                <p className="text-sm font-medium text-foreground">
                  Your setup is almost complete
                </p>
                <p className="text-xs text-muted-foreground">
                  Finish to unlock your BANXX wallet + ONE Board access
                </p>
              </div>
            </div>
            <Button 
              size="sm" 
              onClick={resumeOnboarding}
              className="gap-1.5"
            >
              Resume Setup
              <ArrowLeft className="w-3 h-3 rotate-180" />
            </Button>
          </div>
        </div>
      )}

      {/* Watercolor paint splash effects */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -right-40 top-0 w-[600px] h-[600px] bg-[hsl(15,70%,85%)]/40 rounded-full blur-[120px]" />
        <div className="absolute -bottom-20 right-0 w-[400px] h-[400px] bg-[hsl(350,55%,88%)]/30 rounded-full blur-[100px]" />
        <div className="absolute top-40 -left-40 w-[300px] h-[400px] bg-[hsl(180,35%,85%)]/30 rounded-full blur-[100px]" />
      </div>

      {/* Dashboard Header Bar with Toggle */}
      <div className="relative z-40 border-b border-border bg-background/70 backdrop-blur-xl">
        <div className="px-6 py-3 flex items-center justify-between">
          <div className="flex items-center gap-4">
            {/* Back Button - navigates to home or previous page */}
            <Button
              variant="ghost"
              size="icon"
              onClick={() => navigate('/')}
              className="text-muted-foreground hover:text-foreground"
              title="Go to home"
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>

            {/* Mode Toggle with Labels */}
            <div className="flex items-center gap-3">
              <span className={`text-sm font-medium transition-colors ${!isActive ? 'text-foreground' : 'text-muted-foreground'}`}>
                {BRANDING.nav.dashboardLabel}
              </span>
              <Switch
                checked={isActive}
                onCheckedChange={(checked) => {
                  if (checked) {
                    enterBuildMode('LETS_CREATE');
                  } else {
                    exitBuildMode();
                  }
                }}
                className="data-[state=checked]:bg-primary data-[state=unchecked]:bg-primary/60 border-2 border-primary/30"
              />
              <span className={`text-sm font-medium transition-colors ${isActive ? 'text-foreground' : 'text-muted-foreground'}`}>
                {BRANDING.nav.createLabel}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowGiftCardModal(true)}
              className="text-xs gap-1.5"
            >
              <Gift className="w-4 h-4" />
              <span className="hidden sm:inline">Redeem Credits</span>
            </Button>
            {/* Show user's email - in Test Mode show target user's email */}
            {user?.email && (
              <span className="text-sm text-muted-foreground flex items-center gap-1.5">
                <Mail className="w-4 h-4" />
                <span className="hidden md:inline">{user.email}</span>
              </span>
            )}
            <Button
              variant="ghost"
              size="icon"
              onClick={handleSignOut}
              className="text-muted-foreground hover:text-foreground"
            >
              <LogOut className="w-5 h-5" />
            </Button>
          </div>
        </div>
      </div>

      {/* Gift Card Redemption Modal */}
      <GiftCardRedemptionModal
        open={showGiftCardModal}
        onOpenChange={setShowGiftCardModal}
      />

      <main className="relative z-10 flex-1 overflow-auto p-6">
        {showAdminView ? (
          <>
            {/* Admin View */}
            <div className="mb-8">
              <h2 className="font-display text-3xl font-bold mb-2">
                Hub Control Center
              </h2>
              <p className="text-muted-foreground">
                Monitor your entire ecosystem from this central dashboard
              </p>
            </div>

            <div className="grid gap-6 md:grid-cols-4 mb-8">
              <StatCard
                icon={Users}
                label="Total Members"
                value={loadingStats ? "..." : stats.members.toString()}
                color="primary"
                highlight
              />
              <StatCard
                icon={Building2}
                label="Organizations"
                value={loadingStats ? "..." : stats.organizations.toString()}
                color="accent"
              />
              <StatCard
                icon={FileText}
                label="Assessments"
                value={loadingStats ? "..." : stats.assessments.toString()}
                color="accent"
              />
              <StatCard
                icon={BarChart3}
                label="Total Responses"
                value={loadingStats ? "..." : stats.responses.toString()}
                color="primary"
              />
            </div>

            <div className="glass-card p-6 mb-8">
              <h3 className="font-display font-semibold text-lg mb-4 flex items-center gap-2">
                <Shield className="w-5 h-5 text-primary" />
                Hub Administration
              </h3>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <AdminActionCard
                  icon={Building2}
                  title="Manage Organizations"
                  description="View and manage connected teams"
                />
                <AdminActionCard
                  icon={FileText}
                  title="Create Assessment"
                  description="Build new proprietary assessments"
                />
                <AdminActionCard
                  icon={Users}
                  title="User Management"
                  description="Manage roles and permissions"
                />
                <AdminActionCard
                  icon={BarChart3}
                  title="View Analytics"
                  description="Aggregate ecosystem insights"
                />
              </div>
            </div>

            <div className="glass-card p-6">
              <h3 className="font-display font-semibold text-lg mb-4">
                Your Data Moat
              </h3>
              <div className="bg-secondary/50 rounded-xl p-8 text-center">
                <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-primary/10 mb-4">
                  <Database className="w-10 h-10 text-primary" />
                </div>
                <p className="text-muted-foreground max-w-md mx-auto">
                  All assessment data from your distributed ecosystem flows into
                  this central, secure database.
                </p>
              </div>
            </div>
          </>
        ) : (
          /* Member Dashboard - Stats + Action Cards + Profile Health */
          <div className="space-y-6">
            {effectiveUserId && (
              <>
                <div className="grid grid-cols-1 xl:grid-cols-[320px_1fr] gap-6">
                  {/* Left: Compact stats sidebar + Profile Health */}
                  <div className="space-y-6">
                    <CompactSidebar userId={effectiveUserId} userName={userName || undefined} />
                    
                    {/* Profile Health Panel - ALWAYS shown, compact for complete users */}
                    <ProfileHealthPanel
                      checklist={onboardingState.profileHealth}
                      hasLiteAssessment={onboardingState.profileHealth?.assessments?.lite_assessment_badge || false}
                      hasFullAssessment={onboardingState.profileHealth?.assessments?.full_assessment_badge || false}
                      isCompact={isOnboardingComplete}
                      onItemClick={handleProfileHealthItemClick}
                    />
                  </div>
                  
                  {/* Right: Action cards */}
                  <div className="min-w-0">
                    <DashboardActionCards userName={userName || undefined} />
                  </div>
                </div>

                {/* Video Transcription Upload */}
                <VideoTranscriptionUpload />
              </>
            )}
          </div>
        )}
      </main>
      </div>

      {/* Right Panel Document Viewer */}
      <RightPanelArtifactViewer
        isOpen={isDocumentPanelOpen}
        onClose={() => setIsDocumentPanelOpen(false)}
        onToggle={() => setIsDocumentPanelOpen(!isDocumentPanelOpen)}
      />
    </div>
  );
}

function StatCard({
  icon: Icon,
  label,
  value,
  color,
  highlight,
}: {
  icon: any;
  label: string;
  value: string;
  color: "primary" | "accent";
  highlight?: boolean;
}) {
  return (
    <div className={`glass-card p-6 ${highlight ? "glow-effect" : ""}`}>
      <div className="flex items-center gap-4">
        <div
          className={`p-3 rounded-xl ${
            color === "primary"
              ? "bg-primary/10 text-primary"
              : "bg-accent/10 text-accent"
          }`}
        >
          <Icon className="w-6 h-6" />
        </div>
        <div>
          <p className="text-muted-foreground text-sm">{label}</p>
          <p className="font-display text-3xl font-bold">{value}</p>
        </div>
      </div>
    </div>
  );
}

function AdminActionCard({
  icon: Icon,
  title,
  description,
}: {
  icon: any;
  title: string;
  description: string;
}) {
  return (
    <button className="p-4 rounded-xl bg-secondary/50 hover:bg-secondary transition-colors text-left group">
      <Icon className="w-5 h-5 text-primary mb-2 group-hover:scale-110 transition-transform" />
      <h4 className="font-semibold text-sm">{title}</h4>
      <p className="text-xs text-muted-foreground">{description}</p>
    </button>
  );
}
