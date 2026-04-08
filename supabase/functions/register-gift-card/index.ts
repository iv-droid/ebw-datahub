import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-api-key",
};

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Validate API key from GoBANXX or other authorized sources
    const apiKey = req.headers.get("x-api-key");
    const expectedApiKey = Deno.env.get("SYNC_API_KEY");
    
    if (!apiKey || apiKey !== expectedApiKey) {
      console.error("Unauthorized: Invalid API key");
      return new Response(
        JSON.stringify({ error: "Unauthorized" }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 401 }
      );
    }

    const { 
      code, 
      amount_cents, 
      recipient_email, 
      recipient_name, 
      sender_name, 
      gift_message,
      stripe_session_id,
      purchased_by_email,
      expires_at 
    } = await req.json();

    // Validate required fields
    if (!code || !amount_cents || !recipient_email || !recipient_name || !sender_name) {
      return new Response(
        JSON.stringify({ error: "Missing required fields: code, amount_cents, recipient_email, recipient_name, sender_name" }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 400 }
      );
    }

    console.log(`Registering gift card: ${code} for ${recipient_email}, amount: ${amount_cents} cents`);

    // Create Supabase admin client
    const supabaseAdmin = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
    );

    // Check if code already exists
    const { data: existing } = await supabaseAdmin
      .from("gift_cards")
      .select("id")
      .eq("code", code)
      .single();

    if (existing) {
      console.log(`Gift card code ${code} already exists`);
      return new Response(
        JSON.stringify({ success: true, message: "Gift card already registered", id: existing.id }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 200 }
      );
    }

    // Insert the gift card
    const { data, error } = await supabaseAdmin
      .from("gift_cards")
      .insert({
        code,
        amount_cents,
        recipient_email,
        recipient_name,
        sender_name,
        gift_message: gift_message || null,
        stripe_session_id: stripe_session_id || null,
        purchased_by_email: purchased_by_email || null,
        expires_at: expires_at || null,
        status: "active"
      })
      .select()
      .single();

    if (error) {
      console.error("Error registering gift card:", error);
      return new Response(
        JSON.stringify({ error: "Failed to register gift card", details: error.message }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 500 }
      );
    }

    console.log(`Successfully registered gift card: ${code}`);

    return new Response(
      JSON.stringify({ success: true, id: data.id }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 200 }
    );

  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    console.error("Error in register-gift-card:", errorMessage);
    return new Response(
      JSON.stringify({ error: errorMessage }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 500 }
    );
  }
});
