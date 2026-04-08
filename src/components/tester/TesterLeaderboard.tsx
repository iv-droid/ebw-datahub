import { Trophy, Medal, Award, Flame } from "lucide-react";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

// Safe leaderboard entry from the view (no email/access_code)
interface LeaderboardEntry {
  tester_id: string;
  display_name: string;
  avatar_url: string | null;
  steps_completed: number;
  is_complete: boolean;
  last_active_at: string | null;
}

export const TesterLeaderboard = () => {
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLeaderboard = async () => {
      try {
        const { data, error } = await supabase
          .from("tester_leaderboard")
          .select("*")
          .order("steps_completed", { ascending: false });

        if (error) {
          console.error("Error fetching leaderboard:", error);
          return;
        }

        setEntries(data || []);
      } catch (err) {
        console.error("Leaderboard fetch error:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchLeaderboard();

    // Subscribe to session changes to refresh leaderboard
    const channel = supabase
      .channel("leaderboard-updates")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "tester_sessions" },
        () => fetchLeaderboard()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  // Sort by completion, then steps
  const sorted = [...entries].sort((a, b) => {
    if (a.is_complete && !b.is_complete) return -1;
    if (!a.is_complete && b.is_complete) return 1;
    return b.steps_completed - a.steps_completed;
  });

  const getRankIcon = (index: number, isComplete: boolean) => {
    if (!isComplete && index > 2) return null;
    
    if (isComplete) {
      if (index === 0) return <Trophy className="w-5 h-5 text-yellow-500" />;
      if (index === 1) return <Medal className="w-5 h-5 text-gray-400" />;
      if (index === 2) return <Medal className="w-5 h-5 text-amber-600" />;
      return <Award className="w-5 h-5 text-primary" />;
    }
    
    return <Flame className="w-5 h-5 text-orange-500" />;
  };

  const completedCount = entries.filter((t) => t.is_complete).length;
  const inProgressCount = entries.filter((t) => !t.is_complete && t.steps_completed > 0).length;
  const notStartedCount = entries.filter((t) => t.steps_completed === 0).length;

  if (loading) {
    return (
      <div className="bg-card border border-border rounded-2xl p-6">
        <div className="animate-pulse text-muted-foreground text-center py-8">
          Loading leaderboard...
        </div>
      </div>
    );
  }

  return (
    <div className="bg-card border border-border rounded-2xl p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <Trophy className="w-5 h-5 text-yellow-500" />
          <h3 className="font-semibold text-foreground">Confidential First Testers</h3>
        </div>
        <div className="flex gap-4 text-sm">
          <div className="flex items-center gap-1.5">
            <div className="w-2.5 h-2.5 rounded-full bg-primary" />
            <span className="text-muted-foreground">{completedCount} Done</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-2.5 h-2.5 rounded-full bg-orange-500" />
            <span className="text-muted-foreground">{inProgressCount} Active</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-2.5 h-2.5 rounded-full bg-muted" />
            <span className="text-muted-foreground">{notStartedCount} Pending</span>
          </div>
        </div>
      </div>

      {/* Progress bars visualization */}
      <div className="space-y-3">
        {sorted.map((entry, index) => {
          const initials = entry.display_name
            .split(" ")
            .map((n) => n[0])
            .join("")
            .toUpperCase()
            .slice(0, 2);

          const progress = (entry.steps_completed / 5) * 100;

          return (
            <div key={entry.tester_id} className="flex items-center gap-3">
              <div className="w-6 flex justify-center">
                {getRankIcon(index, entry.is_complete)}
              </div>
              
              <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-xs font-semibold text-primary flex-shrink-0">
                {initials}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm font-medium text-foreground truncate">
                    {entry.display_name}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {entry.steps_completed}/5
                  </span>
                </div>
                <div className="h-2 bg-muted rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      entry.is_complete
                        ? "bg-primary"
                        : entry.steps_completed > 0
                        ? "bg-orange-500"
                        : "bg-muted"
                    }`}
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>

              {entry.is_complete && (
                <div className="text-xs font-semibold text-primary bg-primary/10 px-2 py-1 rounded-full">
                  +25
                </div>
              )}
            </div>
          );
        })}
      </div>

      {entries.length === 0 && (
        <p className="text-muted-foreground text-sm text-center py-8">
          No public testers on leaderboard yet
        </p>
      )}
    </div>
  );
};
