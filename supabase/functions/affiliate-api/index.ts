import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-api-key",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
};

interface AffiliateRequest {
  action: "track_click" | "track_conversion" | "get_stats" | "get_widget_config";
  visitor_id?: string;
  source_url?: string;
  conversion_type?: string;
  conversion_value?: number;
  metadata?: Record<string, unknown>;
}

Deno.serve(async (req) => {
  // Handle CORS preflight
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Get API key from header
    const apiKey = req.headers.get("x-api-key");
    
    if (!apiKey) {
      return new Response(
        JSON.stringify({ error: "Missing API key. Include x-api-key header." }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Validate API key
    const { data: keyRecord, error: keyError } = await supabase
      .from("affiliate_api_keys")
      .select("*")
      .eq("api_key", apiKey)
      .eq("is_active", true)
      .maybeSingle();

    if (keyError || !keyRecord) {
      console.error("Invalid API key:", keyError);
      return new Response(
        JSON.stringify({ error: "Invalid or inactive API key" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Check rate limiting
    const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000).toISOString();
    const { count: recentRequests } = await supabase
      .from("affiliate_api_events")
      .select("*", { count: "exact", head: true })
      .eq("api_key_id", keyRecord.id)
      .gte("created_at", oneHourAgo);

    if ((recentRequests || 0) >= keyRecord.rate_limit_per_hour) {
      return new Response(
        JSON.stringify({ error: "Rate limit exceeded. Try again later." }),
        { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Check domain restrictions if configured
    const sourceDomain = req.headers.get("origin") || req.headers.get("referer") || "";
    if (keyRecord.allowed_domains && keyRecord.allowed_domains.length > 0) {
      const domainAllowed = keyRecord.allowed_domains.some((d: string) => 
        sourceDomain.includes(d)
      );
      if (!domainAllowed) {
        return new Response(
          JSON.stringify({ error: "Domain not allowed for this API key" }),
          { status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
    }

    // Parse request body
    let body: AffiliateRequest;
    try {
      body = await req.json();
    } catch {
      // For GET requests or empty body, check query params
      const url = new URL(req.url);
      body = {
        action: (url.searchParams.get("action") as AffiliateRequest["action"]) || "get_stats",
        visitor_id: url.searchParams.get("visitor_id") || undefined,
      };
    }

    // Update last used timestamp
    await supabase
      .from("affiliate_api_keys")
      .update({ 
        last_used_at: new Date().toISOString(),
        total_requests: (keyRecord.total_requests || 0) + 1
      })
      .eq("id", keyRecord.id);

    // Get visitor IP hash for unique tracking
    const visitorIp = req.headers.get("x-forwarded-for") || req.headers.get("cf-connecting-ip") || "unknown";
    const encoder = new TextEncoder();
    const ipData = encoder.encode(visitorIp + keyRecord.user_id);
    const hashBuffer = await crypto.subtle.digest("SHA-256", ipData);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    const ipHash = hashArray.map(b => b.toString(16).padStart(2, "0")).join("").substring(0, 16);

    // Get user's referral code
    const refCode = keyRecord.user_id.slice(0, 8).toUpperCase();

    // Handle different actions
    switch (body.action) {
      case "track_click": {
        // Check for unique click (same visitor hasn't clicked in last 24 hours)
        const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
        const { data: existingClicks } = await supabase
          .from("referral_clicks")
          .select("id")
          .eq("referrer_id", keyRecord.user_id)
          .eq("visitor_ip_hash", ipHash)
          .gte("created_at", oneDayAgo);

        const isUniqueClick = !existingClicks || existingClicks.length === 0;

        // Record the click in referral_clicks table
        await supabase.from("referral_clicks").insert({
          referrer_id: keyRecord.user_id,
          referral_code: refCode,
          visitor_ip_hash: ipHash,
          source: "affiliate_api",
        });

        // Log API event
        await supabase.from("affiliate_api_events").insert({
          api_key_id: keyRecord.id,
          user_id: keyRecord.user_id,
          event_type: "click",
          source_domain: sourceDomain,
          visitor_id: body.visitor_id || ipHash,
          ip_hash: ipHash,
          metadata: body.metadata || {},
        });

        // Award 1 credit for unique clicks
        if (isUniqueClick) {
          const { data: wallet } = await supabase
            .from("wallet_balances")
            .select("credits, lifetime_credits")
            .eq("user_id", keyRecord.user_id)
            .maybeSingle();

          if (wallet) {
            await supabase
              .from("wallet_balances")
              .update({
                credits: wallet.credits + 1,
                lifetime_credits: wallet.lifetime_credits + 1,
              })
              .eq("user_id", keyRecord.user_id);
          }

          await supabase.from("wallet_transactions").insert({
            user_id: keyRecord.user_id,
            type: "credit",
            amount: 0,
            credits: 1,
            description: `Affiliate API click from ${sourceDomain || "external site"}`,
            reference_type: "affiliate_api_click",
          });
        }

        return new Response(
          JSON.stringify({ 
            success: true, 
            unique: isUniqueClick,
            referral_code: refCode,
            message: isUniqueClick ? "Click tracked and credited" : "Click tracked (duplicate)"
          }),
          { headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      case "track_conversion": {
        // Log conversion event
        await supabase.from("affiliate_api_events").insert({
          api_key_id: keyRecord.id,
          user_id: keyRecord.user_id,
          event_type: "conversion",
          source_domain: sourceDomain,
          visitor_id: body.visitor_id || ipHash,
          ip_hash: ipHash,
          metadata: {
            conversion_type: body.conversion_type || "general",
            conversion_value: body.conversion_value || 0,
            ...body.metadata,
          },
        });

        // Award 5 credits for conversions
        const { data: wallet } = await supabase
          .from("wallet_balances")
          .select("credits, lifetime_credits")
          .eq("user_id", keyRecord.user_id)
          .maybeSingle();

        if (wallet) {
          await supabase
            .from("wallet_balances")
            .update({
              credits: wallet.credits + 5,
              lifetime_credits: wallet.lifetime_credits + 5,
            })
            .eq("user_id", keyRecord.user_id);

          await supabase.from("wallet_transactions").insert({
            user_id: keyRecord.user_id,
            type: "credit",
            amount: 0,
            credits: 5,
            description: `Affiliate conversion: ${body.conversion_type || "general"}`,
            reference_type: "affiliate_api_conversion",
          });
        }

        return new Response(
          JSON.stringify({ 
            success: true, 
            credits_awarded: 5,
            message: "Conversion tracked and credited"
          }),
          { headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      case "get_stats": {
        // Log stats read
        await supabase.from("affiliate_api_events").insert({
          api_key_id: keyRecord.id,
          user_id: keyRecord.user_id,
          event_type: "stats_read",
          source_domain: sourceDomain,
          ip_hash: ipHash,
        });

        // Get click stats
        const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();
        
        const { count: totalClicks } = await supabase
          .from("referral_clicks")
          .select("*", { count: "exact", head: true })
          .eq("referrer_id", keyRecord.user_id);

        const { count: recentClicks } = await supabase
          .from("referral_clicks")
          .select("*", { count: "exact", head: true })
          .eq("referrer_id", keyRecord.user_id)
          .gte("created_at", thirtyDaysAgo);

        const { count: apiClicks } = await supabase
          .from("affiliate_api_events")
          .select("*", { count: "exact", head: true })
          .eq("user_id", keyRecord.user_id)
          .eq("event_type", "click");

        const { count: apiConversions } = await supabase
          .from("affiliate_api_events")
          .select("*", { count: "exact", head: true })
          .eq("user_id", keyRecord.user_id)
          .eq("event_type", "conversion");

        // Get wallet balance
        const { data: wallet } = await supabase
          .from("wallet_balances")
          .select("credits, lifetime_credits")
          .eq("user_id", keyRecord.user_id)
          .maybeSingle();

        return new Response(
          JSON.stringify({
            referral_code: refCode,
            stats: {
              total_clicks: totalClicks || 0,
              clicks_last_30_days: recentClicks || 0,
              api_clicks: apiClicks || 0,
              api_conversions: apiConversions || 0,
              current_credits: wallet?.credits || 0,
              lifetime_credits: wallet?.lifetime_credits || 0,
            }
          }),
          { headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      case "get_widget_config": {
        // Get user profile for widget display
        const { data: profile } = await supabase
          .from("profiles")
          .select("full_name, avatar_url")
          .eq("id", keyRecord.user_id)
          .maybeSingle();

        const { data: expert } = await supabase
          .from("experts")
          .select("name, image_url, title, badge_level")
          .eq("user_id", keyRecord.user_id)
          .maybeSingle();

        return new Response(
          JSON.stringify({
            referral_code: refCode,
            referral_url: `https://one.ebwnetworks.com?ref=${refCode}`,
            display_name: expert?.name || profile?.full_name || "EBW Network Member",
            avatar_url: expert?.image_url || profile?.avatar_url,
            title: expert?.title,
            badge_level: expert?.badge_level,
          }),
          { headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      default:
        return new Response(
          JSON.stringify({ error: "Invalid action. Use: track_click, track_conversion, get_stats, get_widget_config" }),
          { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
    }

  } catch (error) {
    console.error("Affiliate API error:", error);
    return new Response(
      JSON.stringify({ error: "Internal server error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
