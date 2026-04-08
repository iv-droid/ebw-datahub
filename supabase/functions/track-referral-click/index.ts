import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

Deno.serve(async (req) => {
  // Handle CORS preflight
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const url = new URL(req.url);
    const refCode = url.searchParams.get("ref");
    const source = url.searchParams.get("source") || "direct";
    const redirect = url.searchParams.get("redirect") || "https://one.ebwnetworks.com";

    if (!refCode) {
      // No ref code, just redirect
      return Response.redirect(redirect, 302);
    }

    // Create Supabase client with service role
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Get visitor IP for unique click detection (hashed for privacy)
    const visitorIp = req.headers.get("x-forwarded-for") || req.headers.get("cf-connecting-ip") || "unknown";
    const encoder = new TextEncoder();
    const data = encoder.encode(visitorIp + refCode);
    const hashBuffer = await crypto.subtle.digest("SHA-256", data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    const ipHash = hashArray.map(b => b.toString(16).padStart(2, "0")).join("").substring(0, 16);

    // Find the referrer by their code (first 8 chars of user_id uppercase)
    const { data: profiles, error: profileError } = await supabase
      .from("profiles")
      .select("id")
      .limit(100);

    if (profileError) {
      console.error("Error fetching profiles:", profileError);
      return Response.redirect(redirect + `?ref=${refCode}`, 302);
    }

    // Find matching user by ref code
    const referrer = profiles?.find(p => p.id.slice(0, 8).toUpperCase() === refCode.toUpperCase());

    if (!referrer) {
      console.log("No referrer found for code:", refCode);
      return Response.redirect(redirect + `?ref=${refCode}`, 302);
    }

    // Check if this is a unique click (same IP hash hasn't clicked this ref in last 24 hours)
    const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
    const { data: existingClicks } = await supabase
      .from("referral_clicks")
      .select("id")
      .eq("referrer_id", referrer.id)
      .eq("visitor_ip_hash", ipHash)
      .gte("created_at", oneDayAgo);

    const isUniqueClick = !existingClicks || existingClicks.length === 0;

    // Record the click
    const { error: clickError } = await supabase
      .from("referral_clicks")
      .insert({
        referrer_id: referrer.id,
        referral_code: refCode,
        visitor_ip_hash: ipHash,
        source: source,
      });

    if (clickError) {
      console.error("Error recording click:", clickError);
    }

    // Award 1 credit for unique clicks
    if (isUniqueClick) {
      // Update wallet balance
      const { data: wallet } = await supabase
        .from("wallet_balances")
        .select("credits, lifetime_credits")
        .eq("user_id", referrer.id)
        .single();

      if (wallet) {
        await supabase
          .from("wallet_balances")
          .update({
            credits: wallet.credits + 1,
            lifetime_credits: wallet.lifetime_credits + 1,
          })
          .eq("user_id", referrer.id);
      } else {
        // Create wallet if doesn't exist
        await supabase
          .from("wallet_balances")
          .insert({
            user_id: referrer.id,
            credits: 1,
            lifetime_credits: 1,
          });
      }

      // Record transaction
      await supabase
        .from("wallet_transactions")
        .insert({
          user_id: referrer.id,
          type: "credit",
          amount: 0,
          credits: 1,
          description: `Referral link click from ${source}`,
          reference_type: "referral_click",
        });

      console.log(`Awarded 1 credit to ${referrer.id} for unique click from ${source}`);
    }

    // Redirect to target with ref code preserved
    return Response.redirect(redirect + `?ref=${refCode}`, 302);

  } catch (error) {
    console.error("Error in track-referral-click:", error);
    return new Response(JSON.stringify({ error: "Internal server error" }), {
      status: 500,
      headers: { "Content-Type": "application/json", ...corsHeaders },
    });
  }
});
