import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const logStep = (step: string, details?: Record<string, unknown>) => {
  const detailsStr = details ? ` - ${JSON.stringify(details)}` : '';
  console.log(`[EXPORT-USER-DATA] ${step}${detailsStr}`);
};

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    logStep("Function started");

    // Initialize Supabase client with service role for full data access
    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    
    if (!supabaseUrl || !supabaseServiceKey) {
      throw new Error("Missing Supabase configuration");
    }

    const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey, {
      auth: { persistSession: false }
    });

    // Get user from auth header
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      throw new Error("No authorization header provided");
    }

    const token = authHeader.replace("Bearer ", "");
    const { data: userData, error: userError } = await supabaseAdmin.auth.getUser(token);
    
    if (userError || !userData.user) {
      throw new Error("User not authenticated");
    }

    const userId = userData.user.id;
    const userEmail = userData.user.email;
    logStep("User authenticated", { userId, email: userEmail });

    // Collect all user data from various tables
    const exportData: Record<string, unknown> = {
      exportDate: new Date().toISOString(),
      exportRequestedBy: userEmail,
      userId: userId,
    };

    // 1. Profile data
    logStep("Fetching profile data");
    const { data: profile } = await supabaseAdmin
      .from("profiles")
      .select("*")
      .eq("id", userId)
      .single();
    exportData.profile = profile || null;

    // 2. Network profile
    logStep("Fetching network profile");
    const { data: networkProfile } = await supabaseAdmin
      .from("network_profiles")
      .select("*")
      .eq("user_id", userId)
      .single();
    exportData.networkProfile = networkProfile || null;

    // 3. Assessment data (proprietary scores - user's own data)
    logStep("Fetching assessment data");
    const { data: assessmentData } = await supabaseAdmin
      .from("assessment_data")
      .select("*")
      .eq("user_id", userId);
    exportData.assessments = assessmentData || [];

    // 4. Assessment responses
    logStep("Fetching assessment responses");
    const { data: assessmentResponses } = await supabaseAdmin
      .from("assessment_responses")
      .select("*")
      .eq("user_id", userId);
    exportData.assessmentResponses = assessmentResponses || [];

    // 5. Wallet balance
    logStep("Fetching wallet balance");
    const { data: walletBalance } = await supabaseAdmin
      .from("wallet_balances")
      .select("*")
      .eq("user_id", userId)
      .single();
    exportData.walletBalance = walletBalance || null;

    // 6. Wallet transactions
    logStep("Fetching wallet transactions");
    const { data: walletTransactions } = await supabaseAdmin
      .from("wallet_transactions")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });
    exportData.walletTransactions = walletTransactions || [];

    // 7. Referrals (where user is the referrer)
    logStep("Fetching referrals");
    const { data: referrals } = await supabaseAdmin
      .from("referrals")
      .select("id, status, commission_rate, total_commission, created_at, converted_at, commission_tier")
      .eq("referrer_id", userId);
    exportData.referrals = referrals || [];

    // 8. Referral clicks
    logStep("Fetching referral clicks");
    const { data: referralClicks } = await supabaseAdmin
      .from("referral_clicks")
      .select("*")
      .eq("referrer_id", userId);
    exportData.referralClicks = referralClicks || [];

    // 9. Expert profile (if exists)
    logStep("Fetching expert profile");
    const { data: expertProfile } = await supabaseAdmin
      .from("experts")
      .select("*")
      .eq("user_id", userId)
      .single();
    exportData.expertProfile = expertProfile || null;

    // 10. Connection requests (sent and received)
    logStep("Fetching connection requests");
    const { data: connectionsSent } = await supabaseAdmin
      .from("connection_requests")
      .select("id, status, message, created_at, responded_at, expires_at")
      .eq("sender_id", userId);
    const { data: connectionsReceived } = await supabaseAdmin
      .from("connection_requests")
      .select("id, status, message, created_at, responded_at, expires_at")
      .eq("receiver_id", userId);
    exportData.connectionRequests = {
      sent: connectionsSent || [],
      received: connectionsReceived || [],
    };

    // 11. Privacy settings
    logStep("Fetching privacy settings");
    const { data: privacySettings } = await supabaseAdmin
      .from("profile_privacy")
      .select("*")
      .eq("user_id", userId)
      .single();
    exportData.privacySettings = privacySettings || null;

    // 12. Accountability preferences
    logStep("Fetching accountability preferences");
    const { data: accountabilityPrefs } = await supabaseAdmin
      .from("accountability_preferences")
      .select("*")
      .eq("user_id", userId)
      .single();
    exportData.accountabilityPreferences = accountabilityPrefs || null;

    // 13. Accountability messages
    logStep("Fetching accountability messages");
    const { data: accountabilityMessages } = await supabaseAdmin
      .from("accountability_messages")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(100);
    exportData.accountabilityMessages = accountabilityMessages || [];

    // 14. User roles
    logStep("Fetching user roles");
    const { data: userRoles } = await supabaseAdmin
      .from("user_roles")
      .select("role")
      .eq("user_id", userId);
    exportData.roles = userRoles?.map(r => r.role) || [];

    // Add metadata
    exportData.metadata = {
      totalTables: 14,
      exportFormat: "JSON",
      gdprCompliant: true,
      dataController: "EBW Networks",
      retentionPolicy: "See DATA_GOVERNANCE.md",
      deletionRequest: "Contact support@ebw.one to request data deletion",
    };

    logStep("Export complete", { 
      tablesExported: 14,
      userId 
    });

    // Return as downloadable JSON
    return new Response(JSON.stringify(exportData, null, 2), {
      headers: {
        ...corsHeaders,
        "Content-Type": "application/json",
        "Content-Disposition": `attachment; filename="ebw-data-export-${userId.slice(0, 8)}-${new Date().toISOString().split('T')[0]}.json"`,
      },
      status: 200,
    });

  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    logStep("ERROR", { message: errorMessage });
    
    return new Response(JSON.stringify({ error: errorMessage }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 500,
    });
  }
});
