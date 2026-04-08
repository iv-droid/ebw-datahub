import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

interface NetworkStats {
  totalMembers: number;
  totalCredits: number;
  totalNetworkValue: number;
  totalBANXXEarnings: number;
  badgeCounts: Record<string, number>;
  userTypeCounts: Record<string, number>;
  topLocations: Array<{ name: string; count: number }>;
  countriesRepresented: number;
  totalInvestorCapital: number;
  investorCount: number;
  totalTargetRevenue: number;
  totalRaisingAmount: number;
  totalPriorRaise: number;
  completedAssessments: number;
  totalClicks: number;
  // Hub contacts
  totalContacts: number;
  uniqueCompanies: number;
  contactTypes: Array<{ name: string; count: number }>;
  contactCategories: Array<{ name: string; count: number }>;
  contactSources: Array<{ name: string; count: number }>;
  contactCountries: Array<{ name: string; count: number }>;
}

export function useRealtimeNetworkStats() {
  const queryClient = useQueryClient();
  const [liveIncrement, setLiveIncrement] = useState({
    members: 0,
    clicks: 0,
    credits: 0,
  });

  const { data: stats, isLoading, error } = useQuery({
    queryKey: ["public-network-stats"],
    queryFn: async () => {
      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/public-network-stats`,
        {
          headers: {
            Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
          },
        }
      );
      if (!response.ok) throw new Error("Failed to fetch network stats");
      return response.json() as Promise<NetworkStats>;
    },
    refetchInterval: 60000,
  });

  useEffect(() => {
    const profileChannel = supabase
      .channel("network-stats-profiles")
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "network_profiles" }, () => {
        setLiveIncrement((prev) => ({ ...prev, members: prev.members + 1 }));
        setTimeout(() => queryClient.invalidateQueries({ queryKey: ["public-network-stats"] }), 2000);
      })
      .subscribe();

    const walletChannel = supabase
      .channel("network-stats-wallets")
      .on("postgres_changes", { event: "UPDATE", schema: "public", table: "wallet_balances" }, () => {
        setLiveIncrement((prev) => ({ ...prev, credits: prev.credits + 10 }));
      })
      .subscribe();

    return () => {
      supabase.removeChannel(profileChannel);
      supabase.removeChannel(walletChannel);
    };
  }, [queryClient]);

  useEffect(() => {
    setLiveIncrement({ members: 0, clicks: 0, credits: 0 });
  }, [stats]);

  const liveStats = stats
    ? {
        ...stats,
        totalMembers: stats.totalMembers + liveIncrement.members,
        totalClicks: stats.totalClicks + liveIncrement.clicks,
        totalCredits: stats.totalCredits + liveIncrement.credits,
      }
    : null;

  return {
    stats: liveStats,
    isLoading,
    error,
    hasLiveUpdates: liveIncrement.members > 0 || liveIncrement.clicks > 0 || liveIncrement.credits > 0,
  };
}
