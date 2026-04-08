import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

// CC Pro edge function endpoint
const CC_PRO_URL = "https://ocpfotzumcepijruuado.supabase.co";
const CC_PRO_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9jcGZvdHp1bWNlcGlqcnV1YWRvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njg4MzE0MDQsImV4cCI6MjA4NDQwNzQwNH0.IHVpNw5i8Gsdj6z8ZlI64hhLoHxoPrd2pTkb1VqWIuM";

const logStep = (step: string, details?: Record<string, unknown>) => {
  console.log(`[cc-pro-import] ${step}`, details ? JSON.stringify(details) : '');
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
  const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const hubSupabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

  try {
    // First, let's check what HUB_SYNC_API_KEY this HUB expects
    const hubSyncKey = Deno.env.get("HUB_SYNC_API_KEY");
    logStep("HUB expects sync key", { 
      keyPrefix: hubSyncKey ? hubSyncKey.substring(0, 8) + '...' : 'NOT SET',
      keyLength: hubSyncKey?.length || 0
    });

    logStep("Triggering CC Pro hub-sync push action");

    const response = await fetch(
      `${CC_PRO_URL}/functions/v1/hub-sync`,
      {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${CC_PRO_ANON_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          action: "push",
          limit: 500,
        }),
      }
    );

    const responseText = await response.text();
    logStep("CC Pro response", { status: response.status, body: responseText.substring(0, 1000) });

    let result;
    try {
      result = JSON.parse(responseText);
    } catch {
      result = { raw: responseText };
    }

    if (!response.ok) {
      await hubSupabase.from("hub_contact_sync_log").insert({
        operation: "cc_pro_push_trigger",
        source_system: "command_center_pro",
        contact_count: 0,
        success_count: 0,
        request_payload: { action: "push", limit: 500 },
        response_summary: { error: result, status: response.status },
      });

      return new Response(
        JSON.stringify({
          error: "CC Pro push failed",
          status: response.status,
          details: result,
          hint: "Make sure CC Pro's HUB_SYNC_API_KEY matches HUB's HUB_SYNC_API_KEY exactly",
        }),
        { status: 502, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    await hubSupabase.from("hub_contact_sync_log").insert({
      operation: "cc_pro_push_trigger",
      source_system: "command_center_pro",
      contact_count: result.pushed || 0,
      success_count: result.pushed || 0,
      request_payload: { action: "push", limit: 500 },
      response_summary: result,
    });

    logStep("Import complete", result);

    return new Response(
      JSON.stringify({
        message: `CC Pro push triggered successfully`,
        ...result,
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );

  } catch (error) {
    logStep("Fatal error", { error: error instanceof Error ? error.message : String(error) });
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
