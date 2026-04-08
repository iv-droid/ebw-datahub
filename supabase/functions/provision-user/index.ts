import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const authHeader = req.headers.get("Authorization");
    const internalKey = req.headers.get("x-provisioning-key");
    if (!authHeader?.startsWith("Bearer ") && !internalKey) return json({ error: "Unauthorized" }, 401);

    if (internalKey && Deno.env.get("PROVISIONING_CALLBACK_SECRET") && internalKey !== Deno.env.get("PROVISIONING_CALLBACK_SECRET")) {
      return json({ error: "Invalid provisioning key" }, 403);
    }

    const admin = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
      { auth: { autoRefreshToken: false, persistSession: false } }
    );

    const { canonical_user_id, provisioning_request_id } = await req.json();
    if (!canonical_user_id || !provisioning_request_id) return json({ error: "canonical_user_id and provisioning_request_id required" }, 400);

    const profileId = `profile_${canonical_user_id}`;
    const walletId = `wallet_${canonical_user_id}`;
    const dashboardId = `dashboard_${canonical_user_id}`;

    for (const [system_name, downstream_id] of [["profile", profileId], ["wallet", walletId], ["dashboard", dashboardId]] as const) {
      await admin.from("downstream_system_links").upsert({
        canonical_user_id,
        system_name,
        downstream_id,
        status: "succeeded",
        metadata: { provisioning_request_id, mode: 'synthetic_minimum_launch' },
      }, { onConflict: "canonical_user_id,system_name" as any });
    }

    await admin.from("user_onboarding_state").update({
      profile_provisioning_status: 'succeeded',
      wallet_provisioning_status: 'succeeded',
      dashboard_provisioning_status: 'succeeded',
      core_experiences_ready: true,
      last_failed_step: null,
      last_error_code: null,
      last_error_message: null,
    }).eq('canonical_user_id', canonical_user_id);

    return json({ success: true, canonical_user_id, provisioning_request_id, core_experiences_ready: true });
  } catch (error) {
    console.error('[provision-user]', error);
    return json({ error: error instanceof Error ? error.message : 'Internal error' }, 500);
  }
});

function json(payload: unknown, status = 200) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
}
