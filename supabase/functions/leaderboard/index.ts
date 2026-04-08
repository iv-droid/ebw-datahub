import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const url = new URL(req.url);
    const sortBy = url.searchParams.get("sortBy") || "lifetime_credits";
    const limit = parseInt(url.searchParams.get("limit") || "50");

    console.log("[leaderboard] Fetching leaderboard sorted by:", sortBy);

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    // Get wallet balances with profile info
    const { data: wallets, error: walletsError } = await supabase
      .from("wallet_balances")
      .select("user_id, credits, lifetime_credits, cash_balance, lifetime_earnings");

    if (walletsError) {
      console.error("[leaderboard] Error fetching wallets:", walletsError);
      throw walletsError;
    }

    // Get network profiles for display info
    const { data: profiles, error: profilesError } = await supabase
      .from("network_profiles")
      .select("user_id, anonymous_alias, display_belt_color, prior_experience_level, location, country");

    if (profilesError) {
      console.error("[leaderboard] Error fetching profiles:", profilesError);
      throw profilesError;
    }

    // Get referral counts
    const { data: referrals, error: referralsError } = await supabase
      .from("referrals")
      .select("referrer_id, status");

    if (referralsError) {
      console.error("[leaderboard] Error fetching referrals:", referralsError);
      throw referralsError;
    }

    // Count referrals per user
    const referralCounts: Record<string, { total: number; converted: number }> = {};
    referrals?.forEach((ref) => {
      if (!referralCounts[ref.referrer_id]) {
        referralCounts[ref.referrer_id] = { total: 0, converted: 0 };
      }
      referralCounts[ref.referrer_id].total++;
      if (ref.status === "converted" || ref.status === "signed_up") {
        referralCounts[ref.referrer_id].converted++;
      }
    });

    // Create profile lookup
    const profileLookup: Record<string, { alias: string; belt_color: string; prior_experience_level: string | null; location: string }> = {};
    profiles?.forEach((p) => {
      profileLookup[p.user_id] = {
        alias: p.anonymous_alias || `User${p.user_id.slice(0, 4).toUpperCase()}`,
        belt_color: p.display_belt_color || "white",
        prior_experience_level: p.prior_experience_level || null,
        location: p.location || p.country || "Unknown",
      };
    });

    // Build leaderboard entries
    const leaderboard = wallets?.map((w) => ({
      user_id: w.user_id,
      handle: profileLookup[w.user_id]?.alias || `User${w.user_id.slice(0, 4).toUpperCase()}`,
      belt_color: profileLookup[w.user_id]?.belt_color || "white",
      prior_experience_level: profileLookup[w.user_id]?.prior_experience_level || null,
      location: profileLookup[w.user_id]?.location || "Unknown",
      credits: w.credits || 0,
      lifetime_credits: w.lifetime_credits || 0,
      cash_balance: Number(w.cash_balance) || 0,
      lifetime_earnings: Number(w.lifetime_earnings) || 0,
      referrals_total: referralCounts[w.user_id]?.total || 0,
      referrals_converted: referralCounts[w.user_id]?.converted || 0,
    })) || [];

    // Sort based on selected criteria, with referrals as secondary sort for ties
    leaderboard.sort((a, b) => {
      let primary = 0;
      switch (sortBy) {
        case "credits":
          primary = b.credits - a.credits;
          break;
        case "lifetime_credits":
          primary = b.lifetime_credits - a.lifetime_credits;
          break;
        case "cash_balance":
          primary = b.cash_balance - a.cash_balance;
          break;
        case "lifetime_earnings":
          primary = b.lifetime_earnings - a.lifetime_earnings;
          break;
        case "referrals":
          primary = b.referrals_total - a.referrals_total;
          break;
        default:
          primary = b.lifetime_credits - a.lifetime_credits;
      }
      
      // Secondary sort by referrals for ties
      if (primary === 0) {
        return b.referrals_total - a.referrals_total;
      }
      return primary;
    });

    // Add rank
    const rankedLeaderboard = leaderboard.slice(0, limit).map((entry, index) => ({
      ...entry,
      rank: index + 1,
    }));

    console.log("[leaderboard] Returning", rankedLeaderboard.length, "entries");

    return new Response(JSON.stringify(rankedLeaderboard), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });
  } catch (error: unknown) {
    console.error("[leaderboard] Error:", error);
    const errorMessage = error instanceof Error ? error.message : "Failed to fetch leaderboard";
    return new Response(JSON.stringify({ error: errorMessage }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 500,
    });
  }
});
