import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-api-key",
};

const logStep = (step: string, details?: Record<string, unknown>) => {
  const detailsStr = details ? ` - ${JSON.stringify(details)}` : "";
  console.log(`[CHECK-CREDITS] ${step}${detailsStr}`);
};

// Fetch credit costs dynamically from ecosystem_config
async function getCreditCosts(supabase: any): Promise<Record<string, number>> {
  const { data, error } = await supabase
    .from("ecosystem_config")
    .select("config_key, config_value")
    .or("category.eq.burn,category.eq.credit_burn");

  if (error || !data) {
    logStep("WARNING: Failed to fetch dynamic costs, using emergency defaults", { error: error?.message });
    return {
      ai_chat: 1,
      connection_request: 5,
      profile_boost: 25,
      premium_feature: 10,
      event_access: 15,
      investor_intro: 50,
      strategy_call: 100,
    };
  }

  const costs: Record<string, number> = {};
  for (const row of data) {
    // Map config_key like "credit_burn_mentor_chat" -> "mentor_chat"
    const actionName = row.config_key
      .replace("credit_burn_", "")
      .replace("credit_cost_", "");
    const value = (row.config_value as any)?.amount;
    if (typeof value === "number") {
      costs[actionName] = value;
    }
  }

  logStep("Dynamic costs loaded", { actionCount: Object.keys(costs).length });
  return costs;
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    logStep("Function started");

    // Validate caller secret
    const syncKey = (req.headers.get("x-sync-key") ?? "").trim();
    const apiKey = (req.headers.get("x-api-key") ?? "").trim();
    const expectedKey = (Deno.env.get("SYNC_API_KEY") ?? "").trim();
    
    const isAuthorized = (!!syncKey && syncKey === expectedKey) || (!!apiKey && apiKey === expectedKey);
    
    if (!isAuthorized) {
      logStep("Invalid API key", { 
        hasSyncKey: !!syncKey, 
        hasApiKey: !!apiKey,
        expectedKeyConfigured: !!expectedKey 
      });
      return new Response(
        JSON.stringify({ error: "Invalid API key" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    const { email, action } = await req.json();
    
    if (!email) {
      return new Response(
        JSON.stringify({ error: "Email is required" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    logStep("Looking up user", { email, action });

    // Fetch dynamic costs from ecosystem_config
    const creditCosts = await getCreditCosts(supabase);

    // Find user by email
    const { data: profile } = await supabase
      .from("profiles")
      .select("id")
      .eq("email", email)
      .maybeSingle();

    if (!profile) {
      logStep("User not found", { email });
      return new Response(
        JSON.stringify({ 
          found: false,
          credits: 0,
          canAfford: false,
          upgradeUrl: `https://hub.ebw.one/pricing-analytics`
        }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Get wallet balance
    const { data: wallet } = await supabase
      .from("wallet_balances")
      .select("credits")
      .eq("user_id", profile.id)
      .maybeSingle();

    if (!wallet) {
      logStep("No wallet found — treating as 0 balance", { userId: profile.id });
    }

    const credits = wallet?.credits ?? 0;
    const cost = action ? (creditCosts[action] ?? 0) : 0;
    const canAfford = credits >= cost;

    logStep("Credits checked", { credits, action, cost, canAfford });

    // Get actual membership tier from network_profiles
    const { data: np } = await supabase
      .from("network_profiles")
      .select("membership_tier")
      .eq("user_id", profile.id)
      .maybeSingle();

    const tier = np?.membership_tier || "free";

    return new Response(
      JSON.stringify({
        found: true,
        credits,
        tier,
        canAfford,
        cost,
        shortfall: canAfford ? 0 : cost - credits,
        upgradeUrl: `https://hub.ebw.one/pricing-analytics?upgrade=true`,
        walletUrl: `https://hub.ebw.one/wallet`
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );

  } catch (error) {
    logStep("ERROR", { message: error instanceof Error ? error.message : String(error) });
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
