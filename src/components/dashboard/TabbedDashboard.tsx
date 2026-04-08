/**
 * TabbedDashboard
 * 
 * Two-tab dashboard matching the published design:
 * - Guide tab: ONE Command Center with quick actions + mentor chat
 * - Work tab: Toggle between daily dashboard view and create mode
 */

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { GiftCardRedemptionModal } from '@/components/GiftCardRedemptionModal';
import { CompactSidebar } from './CompactSidebar';
import { ProfileHealthPanel } from './ProfileHealthPanel';
import { BuildModePanel } from './BuildModePanel';
import { DashboardActionCards } from './DashboardActionCards';
import { BuildModeProvider, useBuildMode } from '@/hooks/useBuildMode';
import { useOnboarding } from '@/hooks/useOnboarding';
import { ChatFirstMentorIV } from './ChatFirstMentorIV';
import { BRANDING } from '@/config/branding';
import {
  MessageSquare,
  Sparkles,
  LogOut,
  Gift,
  Mail,
  ArrowLeft,
  Upload,
  Wand2,
  LayoutGrid,
  TrendingUp,
  DollarSign,
  BarChart3,
  ClipboardList,
  Presentation,
} from 'lucide-react';

// Quick Action buttons for Guide tab (matches screenshot)
const QUICK_ACTIONS = [
  { icon: Upload, label: 'Upload & Analyze', action: 'upload_analyze' },
  { icon: Wand2, label: 'Ground Me', action: 'ground_me' },
  { icon: LayoutGrid, label: 'Build Pro Forma', action: 'build_proforma' },
  { icon: TrendingUp, label: 'Run Scenarios', action: 'run_scenarios' },
  { icon: DollarSign, label: 'Use of Funds', action: 'use_of_funds' },
  { icon: ClipboardList, label: 'Scale Assessment', action: 'scale_assessment' },
  { icon: Presentation, label: 'Send to Pitch Deck', action: 'pitch_deck' },
];

export function TabbedDashboard() {
  return (
    <BuildModeProvider>
      <TabbedDashboardContent />
    </BuildModeProvider>
  );
}

function TabbedDashboardContent() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'guide' | 'work'>('work');
  const [showGiftCardModal, setShowGiftCardModal] = useState(false);
  const { isActive, enterBuildMode, exitBuildMode } = useBuildMode();

  const { state: onboardingState } = useOnboarding();

  // Fetch user's name
  const { data: profile } = useQuery({
    queryKey: ['profile-name', user?.id],
    queryFn: async () => {
      if (!user?.id) return null;
      const { data } = await supabase
        .from('profiles')
        .select('full_name')
        .eq('id', user.id)
        .maybeSingle();
      return data;
    },
    enabled: !!user?.id,
  });

  const userName = profile?.full_name?.split(' ')[0] || 'there';

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  const handleQuickAction = (action: string) => {
    switch (action) {
      case 'upload_analyze':
        enterBuildMode('LETS_CREATE');
        break;
      case 'ground_me':
        enterBuildMode('CLARITY_GUIDANCE');
        break;
      case 'build_proforma':
      case 'run_scenarios':
      case 'use_of_funds':
        enterBuildMode('PLAN_FINANCES');
        break;
      case 'scale_assessment':
        navigate('/builder');
        break;
      case 'pitch_deck':
        enterBuildMode('LETS_CREATE');
        break;
      default:
        enterBuildMode('LETS_CREATE');
    }
  };

  return (
    <div className="min-h-screen bg-[hsl(30,20%,98%)] relative">
      {/* Build Mode Panel Overlay (fullscreen when active) */}
      <BuildModePanel
        onOpenGiftCardModal={() => setShowGiftCardModal(true)}
        onSignOut={handleSignOut}
      />

      {/* Watercolor effects */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -right-40 top-0 w-[600px] h-[600px] bg-[hsl(15,70%,85%)]/40 rounded-full blur-[120px]" />
        <div className="absolute -bottom-20 right-0 w-[400px] h-[400px] bg-[hsl(350,55%,88%)]/30 rounded-full blur-[100px]" />
        <div className="absolute top-40 -left-40 w-[300px] h-[400px] bg-[hsl(180,35%,85%)]/30 rounded-full blur-[100px]" />
      </div>

      {/* Gift Card Modal */}
      <GiftCardRedemptionModal
        open={showGiftCardModal}
        onOpenChange={setShowGiftCardModal}
      />

      {/* Main Content */}
      <main className="relative z-10">
        <div className="container mx-auto px-4 sm:px-6 py-4 max-w-5xl">
          {/* Top Bar: Tabs + Sign Out */}
          <div className="flex items-center justify-between mb-4">
            <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as 'guide' | 'work')}>
              <TabsList className="bg-white/80 backdrop-blur-sm border border-gray-200 shadow-sm">
                <TabsTrigger value="work" className="gap-2 data-[state=active]:bg-white data-[state=active]:shadow-sm">
                  <Sparkles className="w-4 h-4" />
                  Work
                </TabsTrigger>
                <TabsTrigger value="guide" className="gap-2 data-[state=active]:bg-white data-[state=active]:shadow-sm">
                  <MessageSquare className="w-4 h-4" />
                  Guide
                </TabsTrigger>
              </TabsList>
            </Tabs>

            <div className="flex items-center gap-2">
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

          {/* Tab Content */}
          {activeTab === 'guide' ? (
            <GuideTab 
              userName={userName} 
              onQuickAction={handleQuickAction} 
            />
          ) : (
            <WorkTab
              userId={user?.id || ''}
              userName={userName}
              isActive={isActive}
              enterBuildMode={enterBuildMode}
              exitBuildMode={exitBuildMode}
              onSignOut={handleSignOut}
              onOpenGiftCardModal={() => setShowGiftCardModal(true)}
              onboardingState={onboardingState}
            />
          )}
        </div>
      </main>
    </div>
  );
}

// ─── Guide Tab ─────────────────────────────────────────────
interface GuideTabProps {
  userName: string;
  onQuickAction: (action: string) => void;
}

function GuideTab({ userName, onQuickAction }: GuideTabProps) {
  return (
    <div className="space-y-6">
      {/* ONE Command Center Header */}
      <div className="flex items-center gap-3">
        <div className="p-2 rounded-lg bg-primary/10">
          <Sparkles className="w-5 h-5 text-primary" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-foreground">{BRANDING.nav.commandCenter}</h1>
          <p className="text-sm text-muted-foreground">
            Your always-on guide for building, modeling, and scaling
          </p>
        </div>
      </div>

      {/* Quick Actions Grid */}
      <div>
        <p className="text-sm font-medium text-muted-foreground mb-3">Quick Actions</p>
        <div className="grid grid-cols-3 gap-3">
          {QUICK_ACTIONS.map((action) => {
            const Icon = action.icon;
            return (
              <button
                key={action.action}
                onClick={() => onQuickAction(action.action)}
                className="flex flex-col items-center gap-2 p-4 rounded-xl border border-primary/20 bg-white/80 backdrop-blur-sm hover:bg-primary/5 hover:border-primary/40 transition-all text-center group"
              >
                <Icon className="w-5 h-5 text-primary group-hover:scale-110 transition-transform" />
                <span className="text-xs font-medium text-foreground leading-tight">{action.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Mentor IV Chat */}
      <ChatFirstMentorIV />
    </div>
  );
}

// ─── Work Tab ──────────────────────────────────────────────
interface WorkTabProps {
  userId: string;
  userName: string;
  isActive: boolean;
  enterBuildMode: (context: string) => void;
  exitBuildMode: () => void;
  onSignOut: () => void;
  onOpenGiftCardModal: () => void;
  onboardingState: any;
}

function WorkTab({
  userId,
  userName,
  isActive,
  enterBuildMode,
  exitBuildMode,
  onSignOut,
  onOpenGiftCardModal,
  onboardingState,
}: WorkTabProps) {
  const navigate = useNavigate();

  return (
    <div className="space-y-4">
      {/* Toggle Header */}
      <div className="flex items-center gap-4 border-b border-border pb-3">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => navigate('/')}
          className="text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="w-5 h-5" />
        </Button>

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

        <div className="ml-auto flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={onOpenGiftCardModal}
            className="text-xs gap-1.5"
          >
            <Gift className="w-4 h-4" />
            <span className="hidden sm:inline">Redeem Credits</span>
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate('/earn')}
            className="text-muted-foreground hover:text-foreground"
          >
            <Mail className="w-4 h-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={onSignOut}
            className="text-muted-foreground hover:text-foreground"
          >
            <LogOut className="w-5 h-5" />
          </Button>
        </div>
      </div>

      {/* Daily Dashboard Content */}
      {userId && (
        <div className="space-y-6">
          <CompactSidebar userId={userId} userName={userName} />
          
          {/* Action Cards */}
          <DashboardActionCards userName={userName} />
          
          {/* Profile Health Panel */}
          <ProfileHealthPanel
            checklist={onboardingState.profileHealth}
            hasLiteAssessment={onboardingState.profileHealth?.assessments?.lite_assessment_badge || false}
            hasFullAssessment={onboardingState.profileHealth?.assessments?.full_assessment_badge || false}
            isCompact={onboardingState.status === 'complete'}
          />
        </div>
      )}
    </div>
  );
}
