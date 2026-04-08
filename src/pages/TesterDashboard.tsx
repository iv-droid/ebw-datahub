import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { TesterCard } from "@/components/tester/TesterCard";
import { TesterInstructions } from "@/components/tester/TesterInstructions";
import { TesterLeaderboard } from "@/components/tester/TesterLeaderboard";
import { TesterCreditsInfo } from "@/components/tester/TesterCreditsInfo";
import { ClipboardList, Users, LogOut, TestTube, Shield, Settings } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface Tester {
  id: string;
  name: string;
  email: string;
  avatar_url: string | null;
  total_credits_earned: number;
  user_id: string | null;
}

interface TesterSession {
  id: string;
  tester_id: string;
  step_received: boolean;
  step_created_zoom: boolean;
  step_recorded: boolean;
  step_uploaded: boolean;
  step_submitted: boolean;
  submitted_at: string | null;
  credits_awarded: number;
}

interface TesterWithProgress extends Tester {
  session: TesterSession | null;
}

const TesterDashboard = () => {
  const [testers, setTesters] = useState<TesterWithProgress[]>([]);
  const [loading, setLoading] = useState(true);
  const [loggedInTesterId, setLoggedInTesterId] = useState<string | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    let cleanup: (() => void) | undefined;

    const init = async () => {
      const isAuthenticated = localStorage.getItem("tester_authenticated");
      const adminAuthenticated = localStorage.getItem("tester_admin_authenticated") === "true";
      
      // Admin can access without tester login
      if (adminAuthenticated) {
        setIsAdmin(true);
      }
      
      if (!isAuthenticated && !adminAuthenticated) {
        navigate("/tester-portal");
        return;
      }

      // Back-compat: older sessions may not have tester_id stored yet.
      let testerId = localStorage.getItem("tester_id");
      if (!testerId) {
        const accessCodeId = localStorage.getItem("tester_access_code_id");
        if (accessCodeId) {
          const { data, error } = await supabase
            .from("tester_access_codes")
            .select("tester_id")
            .eq("id", accessCodeId)
            .maybeSingle();

          if (error) {
            console.error("Error resolving tester_id from access code:", error);
          }

          if (data?.tester_id) {
            testerId = data.tester_id;
            localStorage.setItem("tester_id", testerId);
          }
        }
      }

      // Admin mode: set a placeholder ID to allow viewing all profiles
      if (!testerId && adminAuthenticated) {
        testerId = "ADMIN_MODE";
      }

      if (!testerId) {
        // If we can't resolve identity, force re-login.
        localStorage.removeItem("tester_authenticated");
        localStorage.removeItem("tester_access_code_id");
        localStorage.removeItem("tester_id");
        navigate("/tester-portal");
        return;
      }

      setLoggedInTesterId(testerId);
      await fetchTesters();
      cleanup = setupRealtimeSubscription();
    };

    void init();

    return () => {
      cleanup?.();
    };
  }, [navigate]);

  const fetchTesters = async () => {
    try {
      const { data: testersData, error: testersError } = await supabase
        .from("testers")
        .select("*")
        .eq("is_active", true)
        .order("name");

      if (testersError) throw testersError;

      const { data: sessionsData, error: sessionsError } = await supabase
        .from("tester_sessions")
        .select("*");

      if (sessionsError) throw sessionsError;

      const testersWithProgress: TesterWithProgress[] = (testersData || []).map(
        (tester) => ({
          ...tester,
          session: sessionsData?.find((s) => s.tester_id === tester.id) || null,
        })
      );

      setTesters(testersWithProgress);
    } catch (error) {
      console.error("Error fetching testers:", error);
    } finally {
      setLoading(false);
    }
  };

  const setupRealtimeSubscription = () => {
    const channel = supabase
      .channel("tester-sessions-changes")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "tester_sessions",
        },
        () => {
          fetchTesters();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  };

  const handleLogout = () => {
    localStorage.removeItem("tester_authenticated");
    localStorage.removeItem("tester_access_code_id");
    localStorage.removeItem("tester_id");
    navigate("/tester-portal");
  };

  const completedCount = testers.filter((t) => t.session?.step_submitted).length;
  const totalCount = testers.length;

  if (loading || !loggedInTesterId) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-pulse text-muted-foreground">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-accent/10 p-4 md:p-8">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
              <TestTube className="w-6 h-6 text-primary" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-foreground">Tester Dashboard</h1>
              <p className="text-muted-foreground text-sm">Track team testing progress</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {isAdmin && (
              <>
                <Badge variant="secondary" className="gap-1 bg-amber-100 text-amber-800 border-amber-300">
                  <Shield className="w-3 h-3" />
                  Admin Mode
                </Badge>
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => navigate('/tester-portal/admin')}
                  className="gap-1"
                >
                  <Settings className="w-4 h-4" />
                  Admin Panel
                </Button>
              </>
            )}
            <Button variant="outline" onClick={handleLogout} className="gap-2">
              <LogOut className="w-4 h-4" />
              Logout
            </Button>
          </div>
        </div>

        {/* Instructions - FIRST */}
        <TesterInstructions />

        {/* Credits Info - SECOND */}
        <TesterCreditsInfo />

        {/* Leaderboard (Confidential First Testers) - THIRD */}
        <TesterLeaderboard />

        {/* Team Progress Stats - FOURTH */}
        <div className="bg-card border border-border rounded-2xl p-6">
          <div className="flex items-center gap-2 mb-4">
            <ClipboardList className="w-5 h-5 text-primary" />
            <span className="font-semibold">Team Progress</span>
          </div>
          <div className="flex items-end gap-2 mb-3">
            <span className="text-4xl font-bold text-foreground">
              {completedCount} of {totalCount}
            </span>
            <span className="text-muted-foreground mb-1">completed</span>
          </div>
          <div className="w-full h-3 bg-muted rounded-full overflow-hidden">
            <div
              className="h-full bg-primary rounded-full transition-all duration-500"
              style={{
                width: totalCount > 0 ? `${(completedCount / totalCount) * 100}%` : "0%",
              }}
            />
          </div>
        </div>

        {/* Team Grid (List of Testers) - FIFTH */}
        <div>
          <div className="flex items-center gap-2 mb-4">
            <Users className="w-5 h-5 text-primary" />
            <h2 className="text-lg font-semibold text-foreground">Team Members: Personal Profiles</h2>
          </div>
          {testers.length === 0 ? (
            <div className="bg-card border border-border rounded-2xl p-12 text-center">
              <p className="text-muted-foreground">
                No testers added yet. Add team members to get started.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {testers.map((tester, index) => (
                <TesterCard
                  key={tester.id}
                  tester={tester}
                  session={tester.session}
                  index={index}
                  isOwnProfile={tester.id === loggedInTesterId || isAdmin}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default TesterDashboard;
