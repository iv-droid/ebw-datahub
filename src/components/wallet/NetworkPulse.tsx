import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Globe, 
  Users, 
  Coins, 
  TrendingUp, 
  Award,
  Building2,
  Briefcase,
  UserCheck,
  Activity
} from "lucide-react";
import { useEffect, useState } from "react";

interface NetworkStats {
  totalMembers: number;
  totalContacts: number;
  totalCredits: number;
  totalNetworkValue: number;
  badgeCounts: Record<string, number>;
  userTypeCounts: Record<string, number>;
}

const BADGE_COLORS: Record<string, string> = {
  white: "bg-gray-100 text-gray-800",
  yellow: "bg-yellow-100 text-yellow-800",
  orange: "bg-orange-100 text-orange-800",
  green: "bg-green-100 text-green-800",
  blue: "bg-teal-100 text-teal-800",
  teal: "bg-teal-100 text-teal-800",
  purple: "bg-purple-100 text-purple-800",
  black: "bg-gray-900 text-white",
};

// Display labels for badge colors (using revenue ranges for clarity)
const BADGE_LABELS: Record<string, string> = {
  white: "Pre-revenue",
  yellow: "Under $50K",
  orange: "$50K-$250K",
  green: "$250K-$1M",
  blue: "$1M-$5M (Teal)",
  teal: "$1M-$5M (Teal)",
  purple: "$5M-$10M",
  black: "$10M+",
};

const USER_TYPE_LABELS: Record<string, string> = {
  entrepreneur_first_time: "First-Time Founders",
  entrepreneur_serial: "Serial Entrepreneurs",
  entrepreneur_proven: "Proven Builders",
  entrepreneur_executive: "Executive Turned",
  investor: "Investors",
  government: "Government",
  corporate_leader: "Corporate Leaders",
  mentor_advisor: "Mentors & Advisors",
  service_provider: "Service Providers",
};

export const NetworkPulse = () => {
  const [isLive, setIsLive] = useState(true);

  // Fetch aggregate network stats from public edge function
  const { data: stats, refetch } = useQuery({
    queryKey: ["network-pulse"],
    queryFn: async (): Promise<NetworkStats> => {
      // Use the public edge function to get stats (bypasses RLS)
      const { data, error } = await supabase.functions.invoke("public-network-stats");
      
      if (error) {
        console.error("Error fetching network stats:", error);
        throw error;
      }
      
      return data as NetworkStats;
    },
    refetchInterval: 30000, // Refresh every 30 seconds
  });

  // Real-time subscription for live updates
  useEffect(() => {
    const channel = supabase
      .channel("network-pulse-updates")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "network_profiles" },
        () => refetch()
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "wallet_balances" },
        () => refetch()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [refetch]);

  // Pulse animation for live indicator
  useEffect(() => {
    const interval = setInterval(() => {
      setIsLive((prev) => !prev);
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const formatCurrency = (value: number) => {
    if (value >= 1000000) return `$${(value / 1000000).toFixed(1)}M`;
    if (value >= 1000) return `$${(value / 1000).toFixed(1)}K`;
    return `$${value.toFixed(0)}`;
  };

  const formatNumber = (value: number) => {
    if (value >= 1000000) return `${(value / 1000000).toFixed(1)}M`;
    if (value >= 1000) return `${(value / 1000).toFixed(1)}K`;
    return value.toString();
  };

  return (
    <Card className="border-primary/20 bg-gradient-to-br from-primary/5 via-background to-accent/5">
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-full bg-primary/10">
              <Globe className="h-5 w-5 text-primary" />
            </div>
            <div>
              <CardTitle className="text-lg">Network Pulse</CardTitle>
              <p className="text-xs text-muted-foreground">Real-time ecosystem health</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className={`w-2 h-2 rounded-full ${isLive ? "bg-green-500" : "bg-green-400"} animate-pulse`} />
            <span className="text-xs text-muted-foreground">LIVE</span>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-6">
        {/* Key Metrics Row */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="text-center p-4 rounded-lg bg-card border border-border">
            <Users className="h-5 w-5 mx-auto mb-2 text-primary" />
            <p className="text-2xl font-bold text-foreground">{formatNumber((stats?.totalMembers || 0) + (stats?.totalContacts || 0))}</p>
            <p className="text-xs text-muted-foreground">Network Members</p>
          </div>
          <div className="text-center p-4 rounded-lg bg-card border border-border">
            <Coins className="h-5 w-5 mx-auto mb-2 text-yellow-500" />
            <p className="text-2xl font-bold text-foreground">{formatNumber(stats?.totalCredits || 0)}</p>
            <p className="text-xs text-muted-foreground">Credits Circulating</p>
          </div>
          <div className="text-center p-4 rounded-lg bg-card border border-border">
            <TrendingUp className="h-5 w-5 mx-auto mb-2 text-green-500" />
            <p className="text-2xl font-bold text-foreground">{formatCurrency(stats?.totalNetworkValue || 0)}</p>
            <p className="text-xs text-muted-foreground">Network Value</p>
          </div>
          <div className="text-center p-4 rounded-lg bg-card border border-border">
            <Activity className="h-5 w-5 mx-auto mb-2 text-accent" />
            <p className="text-2xl font-bold text-foreground">
              {Object.keys(stats?.badgeCounts || {}).length}
            </p>
            <p className="text-xs text-muted-foreground">Badge Levels Active</p>
          </div>
        </div>

        {/* Badge Distribution */}
        <div>
          <h4 className="text-sm font-medium text-foreground mb-3 flex items-center gap-2">
            <Award className="h-4 w-4 text-primary" />
            Badge Distribution by Annual Earnings Experience
          </h4>
          <div className="flex flex-wrap gap-2">
            {Object.entries(stats?.badgeCounts || {}).map(([badge, count]) => (
              <Badge 
                key={badge} 
                className={`${BADGE_COLORS[badge] || "bg-gray-100 text-gray-800"}`}
              >
                {BADGE_LABELS[badge] || badge}: {count}
              </Badge>
            ))}
            {Object.keys(stats?.badgeCounts || {}).length === 0 && (
              <p className="text-xs text-muted-foreground">No badges earned yet — be the first!</p>
            )}
          </div>
        </div>

        {/* Member Categories */}
        <div>
          <h4 className="text-sm font-medium text-foreground mb-3 flex items-center gap-2">
            <Briefcase className="h-4 w-4 text-primary" />
            Member Categories
          </h4>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
            {Object.entries(stats?.userTypeCounts || {}).map(([type, count]) => (
              <div 
                key={type} 
                className="flex items-center justify-between p-2 rounded-md bg-muted/50 text-xs"
              >
                <span className="text-muted-foreground truncate">
                  {USER_TYPE_LABELS[type] || type}
                </span>
                <span className="font-medium text-foreground ml-2">{count}</span>
              </div>
            ))}
            {Object.keys(stats?.userTypeCounts || {}).length === 0 && (
              <p className="text-xs text-muted-foreground col-span-full">
                Growing community — invite others to join!
              </p>
            )}
          </div>
        </div>

        {/* Network Growth Message */}
        <div className="text-center p-4 rounded-lg bg-gradient-to-r from-primary/10 to-accent/10 border border-primary/20">
          <p className="text-sm text-foreground">
            🌟 <span className="font-medium">Your network is growing!</span>
          </p>
          <p className="text-xs text-muted-foreground mt-1">
            Every member you invite increases the collective value for everyone.
          </p>
        </div>
      </CardContent>
    </Card>
  );
};
