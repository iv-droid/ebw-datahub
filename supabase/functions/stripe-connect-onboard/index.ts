import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@20.3.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const logStep = (step: string, details?: any) => {
  const detailsStr = details ? ` - ${JSON.stringify(details)}` : '';
  console.log(`[STRIPE-CONNECT-ONBOARD] ${step}${detailsStr}`);
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    logStep("Function started");

    const stripeKey = Deno.env.get("STRIPE_SECRET_KEY");
    if (!stripeKey) {
      throw new Error("STRIPE_SECRET_KEY is not set");
    }
    if (stripeKey.startsWith("pk_")) {
      throw new Error("STRIPE_SECRET_KEY contains a publishable key. Need secret key (sk_*).");
    }

    const supabaseClient = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
      { auth: { persistSession: false } }
    );

    const authHeader = req.headers.get("Authorization");
    if (!authHeader) throw new Error("No authorization header provided");

    const token = authHeader.replace("Bearer ", "");
    const { data: userData, error: userError } = await supabaseClient.auth.getUser(token);
    if (userError) throw new Error(`Authentication error: ${userError.message}`);

    const user = userData.user;
    if (!user?.email) throw new Error("User not authenticated or email not available");
    logStep("User authenticated", { userId: user.id, email: user.email });

    const body = await req.json();
    const { action = "onboard", returnUrl } = body;
    logStep("Request action", { action });

    const stripe = new Stripe(stripeKey, { apiVersion: "2025-08-27.basil" });
    const origin = req.headers.get("origin") || "https://hub.ebw.one";

    // Get the expert record
    const { data: expert, error: expertError } = await supabaseClient
      .from("experts")
      .select("id, name, email, stripe_connect_account_id")
      .eq("email", user.email)
      .single();

    if (expertError && expertError.code !== "PGRST116") {
      throw new Error(`Error fetching expert: ${expertError.message}`);
    }

    if (action === "status") {
      if (!expert?.stripe_connect_account_id) {
        return new Response(
          JSON.stringify({
            connected: false,
            chargesEnabled: false,
            payoutsEnabled: false,
            detailsSubmitted: false,
          }),
          { headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      const account = await stripe.accounts.retrieve(expert.stripe_connect_account_id);
      logStep("Account status retrieved", {
        accountId: account.id,
        chargesEnabled: account.charges_enabled,
        payoutsEnabled: account.payouts_enabled,
      });

      return new Response(
        JSON.stringify({
          connected: true,
          chargesEnabled: account.charges_enabled,
          payoutsEnabled: account.payouts_enabled,
          detailsSubmitted: account.details_submitted,
          accountId: account.id,
        }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    if (action === "onboard") {
      let accountId = expert?.stripe_connect_account_id;

      if (!accountId) {
        logStep("Creating new Connect account (Express)");

        const account = await stripe.accounts.create({
          type: "express",
          email: user.email,
          metadata: {
            expert_id: expert?.id || "",
            user_id: user.id,
          },
          capabilities: {
            card_payments: { requested: true },
            transfers: { requested: true },
          },
        });

        accountId = account.id;
        logStep("Connect account created", { accountId });

        if (expert) {
          await supabaseClient
            .from("experts")
            .update({ stripe_connect_account_id: accountId })
            .eq("id", expert.id);
          logStep("Expert record updated with Connect account ID");
        }
      }

      const accountLink = await stripe.accountLinks.create({
        account: accountId,
        refresh_url: returnUrl || `${origin}/builder?stripe_refresh=true`,
        return_url: returnUrl || `${origin}/builder?stripe_success=true`,
        type: "account_onboarding",
      });

      logStep("Account link created", { url: accountLink.url });

      return new Response(
        JSON.stringify({ url: accountLink.url, accountId }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    if (action === "dashboard") {
      if (!expert?.stripe_connect_account_id) {
        throw new Error("No Connect account found. Please complete onboarding first.");
      }

      const loginLink = await stripe.accounts.createLoginLink(expert.stripe_connect_account_id);
      logStep("Login link created", { url: loginLink.url });

      return new Response(
        JSON.stringify({ url: loginLink.url }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    throw new Error(`Unknown action: ${action}`);
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    logStep("ERROR", { message: errorMessage });

    return new Response(
      JSON.stringify({ error: errorMessage }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 500,
      }
    );
  }
});
