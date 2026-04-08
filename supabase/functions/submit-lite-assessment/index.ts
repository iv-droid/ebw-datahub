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
    const authHeader = req.headers.get("Authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return json({ error: "Unauthorized" }, 401);
    }

    const anon = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_ANON_KEY")!,
      { global: { headers: { Authorization: authHeader } } }
    );

    const admin = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
      { auth: { autoRefreshToken: false, persistSession: false } }
    );

    const { data: { user }, error: userError } = await anon.auth.getUser();
    if (userError || !user) return json({ error: "Invalid session" }, 401);

    const body = await req.json();
    const { assessment, sourceSystem = "satellite", assessmentVersion = "lite-v1", submissionIdempotencyKey } = body || {};

    if (!assessment || typeof assessment !== "object") return json({ error: "assessment payload required" }, 400);
    if (!submissionIdempotencyKey || typeof submissionIdempotencyKey !== "string") return json({ error: "submissionIdempotencyKey required" }, 400);

    const email = user.email || null;
    const fullName = user.user_metadata?.full_name || email?.split("@")[0] || "Member";

    const { data: existingAssessment } = await admin
      .from("lite_assessment_submissions")
      .select("assessment_id, canonical_user_id")
      .eq("submission_idempotency_key", submissionIdempotencyKey)
      .maybeSingle();

    if (existingAssessment) {
      const { data: existingState } = await admin
        .from("user_onboarding_state")
        .select("*")
        .eq("canonical_user_id", existingAssessment.canonical_user_id)
        .maybeSingle();

      return json({
        success: true,
        canonical_user_id: existingAssessment.canonical_user_id,
        assessment_id: existingAssessment.assessment_id,
        onboarding_state: existingState,
        idempotent_replay: true,
      });
    }

    // canonical user record
    await admin.from("canonical_onboarding_users").upsert({
      canonical_user_id: user.id,
      email,
      full_name: fullName,
      satellite_user_id: user.user_metadata?.builder_user_id || user.id,
      visible_badge_level: "LEVEL_2",
      activation_status: "succeeded",
      activated_at: new Date().toISOString(),
    }, { onConflict: "canonical_user_id" });

    // external mappings
    await admin.from("external_identity_mappings").upsert([
      {
        canonical_user_id: user.id,
        system_name: "data_hub_auth",
        external_user_id: user.id,
        external_email: email,
        metadata: { provider: user.app_metadata?.provider || null },
      },
      {
        canonical_user_id: user.id,
        system_name: "satellite_auth",
        external_user_id: user.user_metadata?.builder_user_id || user.id,
        external_email: email,
        metadata: {},
      },
    ], { onConflict: "system_name,external_user_id" as any });

    // canonical assessment persistence
    const { data: assessmentRow, error: assessmentError } = await admin
      .from("lite_assessment_submissions")
      .insert({
        canonical_user_id: user.id,
        submission_idempotency_key: submissionIdempotencyKey,
        source_system: sourceSystem,
        assessment_version: assessmentVersion,
        payload: assessment,
        assessment_status: "persisted",
      })
      .select("assessment_id")
      .single();

    if (assessmentError || !assessmentRow) {
      await admin.from("user_onboarding_state").upsert({
        canonical_user_id: user.id,
        assessment_status: "failed",
        activation_status: "failed",
        visible_badge_status: "failed",
        last_failed_step: "assessment_persist",
        last_error_code: "ASSESSMENT_PERSIST_FAILED",
        last_error_message: assessmentError?.message || "Unknown persistence error",
      }, { onConflict: "canonical_user_id" });
      return json({ error: "Failed to persist assessment" }, 500);
    }

    const provisioningRequestId = crypto.randomUUID();
    const provisioningIdempotencyKey = `prov:${submissionIdempotencyKey}`;

    await admin.from("provisioning_requests").upsert({
      provisioning_request_id: provisioningRequestId,
      canonical_user_id: user.id,
      request_source: "submit-lite-assessment",
      idempotency_key: provisioningIdempotencyKey,
      profile_status: "requested",
      wallet_status: "requested",
      dashboard_status: "requested",
    }, { onConflict: "idempotency_key" });

    await admin.from("user_onboarding_state").upsert({
      canonical_user_id: user.id,
      latest_assessment_id: assessmentRow.assessment_id,
      assessment_status: "persisted",
      activation_status: "succeeded",
      visible_badge_level: "LEVEL_2",
      visible_badge_status: "succeeded",
      provisioning_requested: true,
      provisioning_request_id: provisioningRequestId,
      profile_provisioning_status: "requested",
      wallet_provisioning_status: "requested",
      dashboard_provisioning_status: "requested",
      core_experiences_ready: false,
      last_failed_step: null,
      last_error_code: null,
      last_error_message: null,
    }, { onConflict: "canonical_user_id" });

    // Mirror into existing hub tables for compatibility/read paths
    await admin.from("assessment_data").upsert({
      user_id: user.id,
      source: "satellite-lite",
      status: "completed",
      progress_percentage: 100,
      completed_at: new Date().toISOString(),
      raw_data: assessment,
      overall_score: Number(assessment.score || 0),
      headline: assessment.site_headline || null,
      business_name: assessment.ideal_customer || null,
      strengths: Array.isArray(assessment.goals) ? assessment.goals : null,
      growth_areas: Array.isArray(assessment.challenges) ? assessment.challenges : null,
    }, { onConflict: "user_id" });

    await admin.from("network_profiles").upsert({
      user_id: user.id,
      user_type: "entrepreneur_first_time",
      display_name: (fullName || email?.split("@")[0] || "member").toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "").replace(/-+/g, "-").replace(/^-|-$/g, ""),
      badge_level: "emerging",
      assessment_score: Number(assessment.score || 0),
      is_active: true,
    }, { onConflict: "user_id" });

    await admin.from("wallet_balances").upsert({
      user_id: user.id,
      credits: 50,
      lifetime_credits: 50,
    }, { onConflict: "user_id" });

    // Minimum shippable launch behavior: immediately complete provisioning through backend dispatcher.
    await fetch(`${Deno.env.get("SUPABASE_URL")}/functions/v1/provision-user`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-provisioning-key': Deno.env.get('PROVISIONING_CALLBACK_SECRET') || '',
        apikey: Deno.env.get('SUPABASE_ANON_KEY') || '',
      },
      body: JSON.stringify({
        canonical_user_id: user.id,
        provisioning_request_id: provisioningRequestId,
      }),
    }).catch((err) => console.error('[submit-lite-assessment] provision-user dispatch failed', err));

    const { data: finalState } = await admin
      .from("user_onboarding_state")
      .select("*")
      .eq("canonical_user_id", user.id)
      .maybeSingle();

    return json({
      success: true,
      canonical_user_id: user.id,
      assessment_id: assessmentRow.assessment_id,
      onboarding_state: finalState || {
        assessment_status: "persisted",
        activation_status: "succeeded",
        visible_badge_level: "LEVEL_2",
        visible_badge_status: "succeeded",
        provisioning_requested: true,
        profile_provisioning_status: "requested",
        wallet_provisioning_status: "requested",
        dashboard_provisioning_status: "requested",
        core_experiences_ready: false,
      },
      idempotent_replay: false,
    });
  } catch (error) {
    console.error("[submit-lite-assessment]", error);
    return json({ error: error instanceof Error ? error.message : "Internal error" }, 500);
  }
});

function json(payload: unknown, status = 200) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}
