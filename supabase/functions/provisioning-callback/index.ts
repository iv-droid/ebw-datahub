import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const allowedSystems = new Set(["profile", "wallet", "dashboard"]);

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const authHeader = req.headers.get("authorization") || req.headers.get("Authorization");
    const internalKey = req.headers.get("x-provisioning-key");
    if (!authHeader?.startsWith("Bearer ") && !internalKey) {
      return json({ error: "Unauthorized" }, 401);
    }

    const admin = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
      { auth: { autoRefreshToken: false, persistSession: false } }
    );

    if (internalKey && Deno.env.get("PROVISIONING_CALLBACK_SECRET") && internalKey !== Deno.env.get("PROVISIONING_CALLBACK_SECRET")) {
      return json({ error: "Invalid provisioning key" }, 403);
    }

    const body = await req.json();
    const {
      canonical_user_id,
      system_name,
      downstream_id,
      status,
      provisioning_request_id,
      metadata = {},
      idempotency_key,
      error_code,
      error_message,
    } = body || {};

    if (!canonical_user_id) return json({ error: "canonical_user_id required" }, 400);
    if (!system_name || !allowedSystems.has(system_name)) return json({ error: "valid system_name required" }, 400);
    if (!status || !["succeeded", "failed"].includes(status)) return json({ error: "status must be succeeded or failed" }, 400);
    if (!idempotency_key) return json({ error: "idempotency_key required" }, 400);

    const systemStatusField = `${system_name}_provisioning_status`;
    const existingLink = downstream_id
      ? await admin.from("downstream_system_links").select("id, downstream_id").eq("system_name", system_name).eq("downstream_id", downstream_id).maybeSingle()
      : { data: null };

    if (downstream_id) {
      await admin.from("downstream_system_links").upsert({
        canonical_user_id,
        system_name,
        downstream_id,
        status,
        metadata: { ...metadata, provisioning_request_id, idempotency_key },
      }, { onConflict: "canonical_user_id,system_name" as any });
    }

    const statePatch: Record<string, unknown> = {
      [systemStatusField]: status,
      last_failed_step: status === 'failed' ? `${system_name}_provisioning` : null,
      last_error_code: status === 'failed' ? (error_code || `${system_name.toUpperCase()}_PROVISIONING_FAILED`) : null,
      last_error_message: status === 'failed' ? (error_message || `${system_name} provisioning failed`) : null,
    };

    await admin.from("user_onboarding_state").update(statePatch).eq("canonical_user_id", canonical_user_id);

    const { data: state } = await admin
      .from("user_onboarding_state")
      .select("profile_provisioning_status,wallet_provisioning_status,dashboard_provisioning_status")
      .eq("canonical_user_id", canonical_user_id)
      .maybeSingle();

    const ready = !!state && state.profile_provisioning_status === 'succeeded' && state.wallet_provisioning_status === 'succeeded' && state.dashboard_provisioning_status === 'succeeded';
    if (ready) {
      await admin.from("user_onboarding_state").update({ core_experiences_ready: true }).eq("canonical_user_id", canonical_user_id);
    }

    return json({ success: true, canonical_user_id, system_name, status, core_experiences_ready: ready, existing_link: existingLink.data || null });
  } catch (error) {
    console.error("[provisioning-callback]", error);
    return json({ error: error instanceof Error ? error.message : "Internal error" }, 500);
  }
});

function json(payload: unknown, status = 200) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}
