import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Trophy, Medal, Award, TrendingUp, Users, DollarSign, Coins, MapPin } from "lucide-react";
import { getBadgeLabel } from "@/lib/badgeUtils";

interface LeaderboardEntry {
  rank: number;
  user_id: string;
  handle: string;
  belt_color: string;
  prior_experience_level: string | null;
  location: string;
  credits: number;
  lifetime_credits: number;
  cash_balance: number;
  lifetime_earnings: number;
  referrals_total: number;
  referrals_converted: number;
}

const BELT_COLORS: Record<string, string> = {
  white: "bg-gray-100 text-gray-800 border-gray-300",
  yellow: "bg-yellow-100 text-yellow-800 border-yellow-400",
  orange: "bg-orange-100 text-orange-800 border-orange-400",
  green: "bg-green-100 text-green-800 border-green-400",
  blue: "bg-teal-100 text-teal-800 border-teal-400",
  teal: "bg-teal-100 text-teal-800 border-teal-400",
  purple: "bg-purple-100 text-purple-800 border-purple-400",
  black: "bg-gray-900 text-white border-gray-700",
};

// Use centralized getBadgeLabel for consistent display

// Get badge color class based on prior experience (primary) or current belt
const getBadgeColorClass = (beltColor: string, priorExperience: string | null): string => {
  // Use prior experience color if available, otherwise use current belt
  const colorKey = priorExperience || beltColor || "white";
  return BELT_COLORS[colorKey] || BELT_COLORS.white;
};

const SORT_OPTIONS = [
  { value: "lifetime_credits", label: "Lifetime Credits", icon: Coins },
  { value: "credits", label: "Current Credits", icon: TrendingUp },
  { value: "referrals", label: "Total Referrals", icon: Users },
  { value: "lifetime_earnings", label: "Lifetime Earnings", icon: DollarSign },
  { value: "cash_balance", label: "Cash Balance", icon: DollarSign },
];

interface LeaderboardProps {
  currentUserId?: string;
}

export const Leaderboard = ({ currentUserId }: LeaderboardProps) => {
  const [sortBy, setSortBy] = useState("lifetime_credits");

  const { data: leaderboard, isLoading } = useQuery({
    queryKey: ["leaderboard", sortBy],
    queryFn: async () => {
      const { data, error } = await supabase.functions.invoke("leaderboard", {
        body: null,
        method: "GET",
      });

      if (error) throw error;

      // Re-fetch with sort parameter
      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/leaderboard?sortBy=${sortBy}`,
        {
          headers: {
            Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
          },
        }
      );

      if (!response.ok) throw new Error("Failed to fetch leaderboard");
      return response.json() as Promise<LeaderboardEntry[]>;
    },
    refetchInterval: 30000, // Refresh every 30 seconds
  });

  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 1:
        return <Trophy className="h-5 w-5 text-yellow-500" />;
      case 2:
        return <Medal className="h-5 w-5 text-gray-400" />;
      case 3:
        return <Award className="h-5 w-5 text-amber-600" />;
      default:
        return <span className="text-sm font-medium text-muted-foreground w-5 text-center">{rank}</span>;
    }
  };

  const getDisplayValue = (entry: LeaderboardEntry) => {
    switch (sortBy) {
      case "credits":
        return `${entry.credits.toLocaleString()} credits`;
      case "lifetime_credits":
        return `${entry.lifetime_credits.toLocaleString()} credits`;
      case "referrals":
        return `${entry.referrals_total} referrals`;
      case "lifetime_earnings":
        return `$${entry.lifetime_earnings.toLocaleString()}`;
      case "cash_balance":
        return `$${entry.cash_balance.toLocaleString()}`;
      default:
        return `${entry.lifetime_credits.toLocaleString()} credits`;
    }
  };

  const currentSortOption = SORT_OPTIONS.find((opt) => opt.value === sortBy);
  const SortIcon = currentSortOption?.icon || TrendingUp;

  return (
    <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2 text-lg">
            <Trophy className="h-5 w-5 text-yellow-500" />
            Leaderboard
          </CardTitle>
          <Select value={sortBy} onValueChange={setSortBy}>
            <SelectTrigger className="w-[180px]">
              <SortIcon className="h-4 w-4 mr-2" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {SORT_OPTIONS.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  <div className="flex items-center gap-2">
                    <option.icon className="h-4 w-4" />
                    {option.label}
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="flex items-center justify-center py-8">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary"></div>
          </div>
        ) : (
          <div className="space-y-2 max-h-[400px] overflow-y-auto pr-2">
            {leaderboard?.map((entry) => (
              <div
                key={entry.user_id}
                className={`flex items-center justify-between p-3 rounded-lg border transition-all ${
                  entry.user_id === currentUserId
                    ? "bg-primary/10 border-primary/30 ring-1 ring-primary/20"
                    : "bg-muted/30 border-border/50 hover:bg-muted/50"
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="flex items-center justify-center w-8">
                    {getRankIcon(entry.rank)}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-sm">
                        {entry.handle}
                        {entry.user_id === currentUserId && (
                          <span className="text-xs text-primary ml-1">(You)</span>
                        )}
                      </span>
                      <Badge
                        variant="outline"
                        className={`text-xs px-1.5 py-0 ${getBadgeColorClass(entry.belt_color, entry.prior_experience_level)}`}
                      >
                        {getBadgeLabel(entry.belt_color, entry.prior_experience_level)}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                      <MapPin className="h-3 w-3" />
                      {entry.location}
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-semibold text-sm">{getDisplayValue(entry)}</div>
                  {sortBy !== "referrals" && (
                    <div className="text-xs text-muted-foreground">
                      {entry.referrals_total} referrals
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
};
