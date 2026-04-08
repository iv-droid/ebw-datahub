import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { useViewAs } from "@/hooks/useViewAs";
import { ViewAsBanner } from "@/components/admin/ViewAsBanner";
import { DashboardChat } from "@/components/dashboard/DashboardChat";
import { CommandCenterHome } from "@/components/dashboard/CommandCenterHome";
import { F50AssessmentGate } from "@/components/founders50/F50AssessmentGate";
import { useF50AssessmentCheck } from "@/hooks/useF50AssessmentCheck";
import { LogOut, User, Sparkles, Home } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { BadgeDisplay } from "@/components/BadgeDisplay";
import type { BeltColor } from "@/types/assessment";
import type { EntrepreneurType } from "@/lib/badgeUtils";

function mapUserType(
  priorExpType: string | null | undefined,
  userType: string | null | undefined
): EntrepreneurType {
  switch (userType) {
    case 'entrepreneur_proven': return 'Proven';
    case 'entrepreneur_serial': return 'Serial';
    case 'entrepreneur_executive':
    case 'corporate_leader': return 'Executive Turned';
  }
  switch (priorExpType) {
    case 'serial_entrepreneur_exit': return 'Proven';
    case 'executive_pnl': return 'Executive Turned';
    default: return 'First Time';
  }
}

export default function Dashboard() {
  const { user, loading, signOut } = useAuth();
  const navigate = useNavigate();
  const { effectiveUserId, viewAsProfile, isViewingAs, loading: viewAsLoading } = useViewAs();
  const [f50GateDismissed, setF50GateDismissed] = useState(false);

  const { data: profile } = useQuery({
    queryKey: ['dash-profile', effectiveUserId],
    queryFn: async () => {
      if (!effectiveUserId) return null;
      const { data } = await supabase.from('profiles').select('full_name, email').eq('id', effectiveUserId).maybeSingle();
      return data;
    },
    enabled: !!effectiveUserId,
  });

  const { data: networkProfile } = useQuery({
    queryKey: ['dash-network-profile', effectiveUserId],
    queryFn: async () => {
      if (!effectiveUserId) return null;
      const { data } = await supabase
        .from('network_profiles')
        .select('display_badge_level, display_belt_color, prior_experience_level, prior_experience_type, user_type, display_name, business_name, onboarding_status, certification_status, assessment_score')
        .eq('user_id', effectiveUserId)
        .maybeSingle();
      return data;
    },
    enabled: !!effectiveUserId,
  });

  // Post-login assessment check — always queries Supabase live
  const f50Check = useF50AssessmentCheck(effectiveUserId);

  useEffect(() => {
    if (!loading && !user) {
      navigate("/sampledashboard");
    }
  }, [user, loading, navigate]);

  // Log for diagnostics
  useEffect(() => {
    if (user) {
      console.log('[Dashboard] User recognized:', user.id, user.email);
      console.log('[Dashboard] Profile loaded:', !!profile, 'Network profile:', !!networkProfile);
    }
  }, [user, profile, networkProfile]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-pulse text-muted-foreground">Loading...</div>
      </div>
    );
  }

  if (!user) return null;

  const userName = profile?.full_name?.split(' ')[0] || 'there';
  const hasBadge = !!networkProfile?.display_badge_level;

  return (
    <>
      {isViewingAs && <ViewAsBanner viewAsProfile={viewAsProfile} />}
      <div className={`min-h-screen bg-background flex flex-col ${isViewingAs ? 'pt-10' : ''}`}>
        {/* Ambient Background */}
        <div className="fixed inset-0 pointer-events-none overflow-hidden">
          <div className="absolute -right-40 top-0 w-[600px] h-[600px] bg-primary/5 rounded-full blur-[120px]" />
          <div className="absolute -bottom-20 left-0 w-[400px] h-[400px] bg-accent/10 rounded-full blur-[100px]" />
        </div>

        {/* Top Bar */}
        <header className="relative z-20 border-b border-border/50 bg-background/80 backdrop-blur-xl">
          <div className="container mx-auto px-4 py-3 flex items-center justify-between max-w-6xl">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-primary/10">
                <Sparkles className="w-5 h-5 text-primary" />
              </div>
              <div>
                <h1 className="font-semibold text-foreground text-sm">EBW.ONE</h1>
                <p className="text-xs text-muted-foreground">Your Personalized Daily Guidance System</p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Button variant="ghost" size="icon" onClick={() => navigate('/')} className="text-muted-foreground" title="Home">
                <Home className="w-5 h-5" />
              </Button>
              {hasBadge && networkProfile && (
                <button
                  onClick={() => navigate('/profile')}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-muted/50 hover:bg-muted transition-colors"
                >
                  <BadgeDisplay
                    entrepreneurType={mapUserType(networkProfile.prior_experience_type, networkProfile.user_type)}
                    currentLevel={(networkProfile.display_belt_color as BeltColor) || 'white'}
                    pastHighestLevel={networkProfile.prior_experience_level as BeltColor | null}
                    size="sm"
                  />
                  <span className="text-xs font-medium text-foreground capitalize hidden sm:inline">
                    {networkProfile.display_badge_level?.replace('_', ' ')}
                  </span>
                </button>
              )}
              <Button variant="ghost" size="icon" onClick={() => navigate('/profile')} className="text-muted-foreground">
                <User className="w-5 h-5" />
              </Button>
              <Button variant="ghost" size="icon" onClick={async () => { await signOut(); navigate('/'); }} className="text-muted-foreground">
                <LogOut className="w-5 h-5" />
              </Button>
            </div>
          </div>
        </header>

        {/* F50 Assessment Gate — shown for FoundHers50 members until dismissed */}
        {effectiveUserId && f50Check.isFoundHers50 && !f50GateDismissed && !f50Check.isLoading && (
          <div className="relative z-10 flex-1 flex items-center justify-center py-12">
            <F50AssessmentGate
              userId={effectiveUserId}
              userName={userName}
              onContinue={() => setF50GateDismissed(true)}
            />
          </div>
        )}

        {/* Main Content — shown when gate is dismissed or user is not F50 */}
        {(!f50Check.isFoundHers50 || f50GateDismissed || f50Check.isLoading) && (
          <div className="relative z-10 flex-1">
            <div className="container mx-auto px-4 max-w-6xl py-6 space-y-6">
              {/* IV Chat Widget */}
              {effectiveUserId && (
                <DashboardChat
                  userId={effectiveUserId}
                  userName={userName}
                  networkProfile={networkProfile}
                />
              )}

              {/* Command Center Content */}
              {effectiveUserId && (
                <CommandCenterHome
                  userId={effectiveUserId}
                  userName={userName}
                />
              )}
            </div>
          </div>
        )}
      </div>
    </>
  );
}
