import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, svix-id, svix-timestamp, svix-signature",
};

interface ResendWebhookEvent {
  type: string;
  created_at: string;
  data: {
    email_id: string;
    from: string;
    to: string[];
    subject: string;
    created_at: string;
  };
}

const handler = async (req: Request): Promise<Response> => {
  console.log("=== resend-webhook called ===");

  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    const payload: ResendWebhookEvent = await req.json();
    console.log("Webhook event:", payload.type, payload.data.email_id);

    const emailId = payload.data.email_id;
    const eventType = payload.type;

    // Find the tracking record by resend_email_id
    const { data: trackingRecord, error: fetchError } = await supabase
      .from("tester_email_tracking")
      .select("id")
      .eq("resend_email_id", emailId)
      .maybeSingle();

    if (fetchError) {
      console.error("Error fetching tracking record:", fetchError);
      return new Response(JSON.stringify({ error: "Failed to fetch tracking record" }), {
        status: 500,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }

    if (!trackingRecord) {
      console.log("No tracking record found for email_id:", emailId);
      return new Response(JSON.stringify({ message: "No tracking record found" }), {
        status: 200,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }

    // Update based on event type
    const updateData: Record<string, any> = {};

    switch (eventType) {
      case "email.delivered":
        updateData.status = "delivered";
        updateData.delivered_at = new Date().toISOString();
        break;
      case "email.opened":
        updateData.status = "opened";
        updateData.opened_at = new Date().toISOString();
        break;
      case "email.bounced":
      case "email.complained":
        updateData.status = "failed";
        updateData.failed_at = new Date().toISOString();
        updateData.failure_reason = eventType;
        break;
      default:
        console.log("Unhandled event type:", eventType);
    }

    if (Object.keys(updateData).length > 0) {
      const { error: updateError } = await supabase
        .from("tester_email_tracking")
        .update(updateData)
        .eq("id", trackingRecord.id);

      if (updateError) {
        console.error("Error updating tracking record:", updateError);
        return new Response(JSON.stringify({ error: "Failed to update tracking record" }), {
          status: 500,
          headers: { "Content-Type": "application/json", ...corsHeaders },
        });
      }

      console.log(`Updated email ${emailId} with event ${eventType}`);
    }

    return new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: { "Content-Type": "application/json", ...corsHeaders },
    });

  } catch (error: any) {
    console.error("Error in resend-webhook:", error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { "Content-Type": "application/json", ...corsHeaders },
    });
  }
};

serve(handler);
