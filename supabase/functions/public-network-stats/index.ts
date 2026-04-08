import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

function parseMoneyValue(value: string | null): number {
  if (!value) return 0;
  const cleaned = value.toLowerCase().replace(/[^0-9.kmb]/g, '');
  const multipliers: Record<string, number> = { k: 1000, m: 1000000, b: 1000000000 };
  for (const [suffix, mult] of Object.entries(multipliers)) {
    if (value.toLowerCase().includes(suffix)) {
      const num = parseFloat(cleaned.replace(suffix, ''));
      return isNaN(num) ? 0 : num * mult;
    }
  }
  const num = parseFloat(cleaned);
  return isNaN(num) ? 0 : num;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    console.log("[public-network-stats] Fetching aggregate network stats");

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    // Parallel fetches for speed
    const [
      profilesRes,
      walletsRes,
      assessmentsRes,
      clickCountRes,
      investorSourcesRes,
    ] = await Promise.all([
      supabase.from("network_profiles")
        .select("belt_color, user_type, prior_experience_level, is_active, location, country, investment_range_min, investment_range_max")
        .eq("is_active", true),
      supabase.from("wallet_balances")
        .select("credits, lifetime_credits, lifetime_earnings, cash_balance"),
      supabase.from("assessment_data")
        .select("target_revenue, raising_amount, prior_raise, status"),
      supabase.from("referral_clicks")
        .select("*", { count: "exact", head: true }),
      supabase.from("investor_sources")
        .select("source_type, check_size_min, check_size_max")
        .eq("verified", true),
    ]);

    const profiles = profilesRes.data || [];
    const wallets = walletsRes.data || [];
    const assessments = assessmentsRes.data || [];
    const totalClicks = clickCountRes.count || 0;
    const investorSources = investorSourcesRes.data || [];

    // --- Hub Contacts: paginate to get ALL records ---
    let allContacts: any[] = [];
    let from = 0;
    const batchSize = 1000;
    while (true) {
      const { data: batch, error: batchErr } = await supabase
        .from("hub_contacts")
        .select("type, contact_category, company, firm_name, source, status, check_size_min, check_size_max, metadata, tags, sub_categories")
        .range(from, from + batchSize - 1);
      if (batchErr) {
        console.error("[public-network-stats] hub_contacts batch error:", batchErr);
        break;
      }
      if (!batch || batch.length === 0) break;
      allContacts = allContacts.concat(batch);
      if (batch.length < batchSize) break;
      from += batchSize;
    }

    console.log(`[public-network-stats] Total hub_contacts fetched: ${allContacts.length}`);

    // --- Hub contacts aggregation ---
    const contactTypeCounts: Record<string, number> = {};
    const contactCategoryCounts: Record<string, number> = {};
    const contactCompanies = new Set<string>();
    const contactFirms = new Set<string>();
    let hubInvestorCapital = 0;
    let hubInvestorCount = 0;
    const contactCountryCounts: Record<string, number> = {};
    const contactSourceCounts: Record<string, number> = {};

    allContacts.forEach((c: any) => {
      // Type counts
      if (c.type) {
        contactTypeCounts[c.type] = (contactTypeCounts[c.type] || 0) + 1;
      }
      // Category counts
      if (c.contact_category) {
        contactCategoryCounts[c.contact_category] = (contactCategoryCounts[c.contact_category] || 0) + 1;
      }
      // Unique companies
      if (c.company && c.company.trim()) contactCompanies.add(c.company.trim());
      if (c.firm_name && c.firm_name.trim()) contactFirms.add(c.firm_name.trim());
      // Investor capital from contacts
      if (c.check_size_max) {
        hubInvestorCapital += Number(c.check_size_max) || 0;
        hubInvestorCount++;
      }
      // Source counts
      if (c.source) {
        contactSourceCounts[c.source] = (contactSourceCounts[c.source] || 0) + 1;
      }
      // Country from metadata or tags
      const country = c.metadata?.country || c.metadata?.location?.country;
      if (country) {
        contactCountryCounts[country] = (contactCountryCounts[country] || 0) + 1;
      }
    });

    // --- Network profiles aggregation ---
    const badgeCounts: Record<string, number> = {};
    const userTypeCounts: Record<string, number> = {};
    const locationCounts: Record<string, number> = {};
    let profileInvestorCapital = 0;
    let profileInvestorCount = 0;

    const entrepreneurTypes = [
      "entrepreneur_first_time", "entrepreneur_serial",
      "entrepreneur_proven", "entrepreneur_executive"
    ];

    // Track individual member locations for map pins
    const memberLocations: Array<{ name: string; location: string; lat?: number; lng?: number }> = [];

    profiles.forEach((profile: any) => {
      if (profile.belt_color) {
        badgeCounts[profile.belt_color] = (badgeCounts[profile.belt_color] || 0) + 1;
      }
      if (profile.user_type) {
        if (entrepreneurTypes.includes(profile.user_type)) {
          if (profile.prior_experience_level) {
            userTypeCounts["entrepreneur_serial"] = (userTypeCounts["entrepreneur_serial"] || 0) + 1;
          } else {
            userTypeCounts["entrepreneur_first_time"] = (userTypeCounts["entrepreneur_first_time"] || 0) + 1;
          }
        } else {
          userTypeCounts[profile.user_type] = (userTypeCounts[profile.user_type] || 0) + 1;
        }
      }
      const loc = profile.country || profile.location?.split(',').pop()?.trim() || null;
      if (loc) {
        locationCounts[loc] = (locationCounts[loc] || 0) + 1;
      }
      // Collect individual member location for map pins
      const memberLoc = profile.location || profile.country;
      if (memberLoc) {
        memberLocations.push({ name: memberLoc, location: memberLoc });
      }
      if (profile.user_type === "investor" && profile.investment_range_max) {
        profileInvestorCapital += Number(profile.investment_range_max) || 0;
        profileInvestorCount++;
      }
    });

    // investor_sources capital
    let isCapital = 0;
    let isCount = 0;
    investorSources.forEach((s: any) => {
      if (s.check_size_max) {
        isCapital += Number(s.check_size_max) || 0;
        isCount++;
      }
    });

    const totalInvestorCapital = profileInvestorCapital + isCapital + hubInvestorCapital;
    const investorCount = profileInvestorCount + isCount + hubInvestorCount;

    // Assessment aggregation
    let totalTargetRevenue = 0;
    let totalRaisingAmount = 0;
    let totalPriorRaise = 0;
    let completedAssessments = 0;
    assessments.forEach((a: any) => {
      if (a.status === "completed") completedAssessments++;
      totalTargetRevenue += parseMoneyValue(a.target_revenue);
      totalRaisingAmount += parseMoneyValue(a.raising_amount);
      totalPriorRaise += parseMoneyValue(a.prior_raise);
    });

    // Wallet totals
    const totalCredits = wallets.reduce((sum: number, w: any) => sum + (w.lifetime_credits || 0), 0);
    const totalNetworkValue = wallets.reduce((sum: number, w: any) => sum + Number(w.lifetime_earnings || 0), 0);
    const totalBANXXEarnings = wallets.reduce((sum: number, w: any) => sum + Number(w.cash_balance || 0), 0);

    // Merge location counts from profiles and contacts
    const mergedLocations: Record<string, number> = { ...locationCounts };
    for (const [country, count] of Object.entries(contactCountryCounts)) {
      mergedLocations[country] = (mergedLocations[country] || 0) + count;
    }

    const topLocations = Object.entries(mergedLocations)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 20)
      .map(([name, count]) => ({ name, count }));

    // Top contact categories sorted
    const topCategories = Object.entries(contactCategoryCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 15)
      .map(([name, count]) => ({ name, count }));

    // Top contact types sorted
    const topTypes = Object.entries(contactTypeCounts)
      .sort((a, b) => b[1] - a[1])
      .map(([name, count]) => ({ name, count }));

    const stats = {
      totalMembers: profiles.length,
      totalCredits,
      totalNetworkValue,
      totalBANXXEarnings,
      badgeCounts,
      userTypeCounts,
      topLocations,
      countriesRepresented: Object.keys(mergedLocations).length,
      totalInvestorCapital,
      investorCount,
      totalTargetRevenue,
      totalRaisingAmount,
      totalPriorRaise,
      completedAssessments,
      totalClicks,
      // NEW: Hub contacts data
      totalContacts: allContacts.length,
      uniqueCompanies: contactCompanies.size + contactFirms.size,
      contactTypes: topTypes,
      contactCategories: topCategories,
      contactSources: Object.entries(contactSourceCounts)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 10)
        .map(([name, count]) => ({ name, count })),
      contactCountries: Object.entries(contactCountryCounts)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 20)
        .map(([name, count]) => ({ name, count })),
      memberLocations,
    };

    console.log("[public-network-stats] Stats:", {
      totalMembers: stats.totalMembers,
      totalContacts: stats.totalContacts,
      uniqueCompanies: stats.uniqueCompanies,
      totalInvestorCapital: stats.totalInvestorCapital,
      countriesRepresented: stats.countriesRepresented,
    });

    return new Response(JSON.stringify(stats), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });
  } catch (error: unknown) {
    console.error("[public-network-stats] Error:", error);
    const errorMessage = error instanceof Error ? error.message : "Failed to fetch network stats";
    return new Response(
      JSON.stringify({ error: errorMessage }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 500 }
    );
  }
});
