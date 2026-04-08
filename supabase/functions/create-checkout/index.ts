import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@18.5.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const logStep = (step: string, details?: any) => {
  const detailsStr = details ? ` - ${JSON.stringify(details)}` : '';
  console.log(`[CREATE-CHECKOUT] ${step}${detailsStr}`);
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  const supabaseClient = createClient(
    Deno.env.get("SUPABASE_URL") ?? "",
    Deno.env.get("SUPABASE_ANON_KEY") ?? ""
  );

  try {
    logStep("Function started");

    const stripeKey = Deno.env.get("STRIPE_SECRET_KEY");
    if (!stripeKey) throw new Error("STRIPE_SECRET_KEY is not set");
    logStep("Stripe key verified");

    const authHeader = req.headers.get("Authorization");
    if (!authHeader) throw new Error("No authorization header provided");
    
    const token = authHeader.replace("Bearer ", "");
    const { data: userData, error: userError } = await supabaseClient.auth.getUser(token);
    if (userError) throw new Error(`Authentication error: ${userError.message}`);
    
    const user = userData.user;
    if (!user?.email) throw new Error("User not authenticated or email not available");
    logStep("User authenticated", { userId: user.id, email: user.email });

    const body = await req.json();
    const { priceId, mode = "subscription", referrerCode, productType } = body;
    logStep("Request body", { priceId, mode, referrerCode, productType });

    if (!priceId) throw new Error("Missing required field: priceId");

    const stripe = new Stripe(stripeKey, { apiVersion: "2025-08-27.basil" });

    // Check if customer exists
    const customers = await stripe.customers.list({ email: user.email, limit: 1 });
    let customerId: string | undefined;
    if (customers.data.length > 0) {
      customerId = customers.data[0].id;
      logStep("Found existing Stripe customer", { customerId });
    }

    const origin = req.headers.get("origin") || "https://hub.ebw.one";

    // Determine success URL based on product type
    const successUrl = productType === "assessment" 
      ? `${origin}/assessment-success`
      : `${origin}/dashboard?checkout=success`;

    // Determine if this product is commission-eligible
    // Commission applies to: Full Assessment & ONE Blueprint, Monthly Memberships, Corporate Sponsorships
    // Commission does NOT apply to: Gift cards, Usage upgrades, Donations, Investments, ONE Board bookings
    const commissionEligibleTypes = ['assessment', 'membership', 'corporate_sponsorship'];
    const isCommissionEligible = commissionEligibleTypes.includes(productType || '');
    
    logStep("Commission eligibility", { productType, isCommissionEligible, referrerCode: referrerCode || 'none' });

    // Build checkout session
    const sessionOptions: Stripe.Checkout.SessionCreateParams = {
      customer: customerId,
      customer_email: customerId ? undefined : user.email,
      line_items: [
        {
          price: priceId,
          quantity: 1,
        },
      ],
      mode: mode as Stripe.Checkout.SessionCreateParams.Mode,
      success_url: successUrl,
      cancel_url: `${origin}/pricing?checkout=canceled`,
      metadata: {
        user_id: user.id,
        referrer_code: referrerCode || "",
        product_type: productType || "",
        customer_email: user.email,
        // Commission tracking metadata
        commission_eligible: isCommissionEligible ? "true" : "false",
        commission_rate: isCommissionEligible ? "20" : "0",
        commission_structure: isCommissionEligible ? "20% first year, 2% ongoing" : "Not applicable",
        commission_exclusion_reason: !isCommissionEligible ? "Usage upgrades, donations, and investments are excluded" : "",
      },
      subscription_data: mode === "subscription" ? {
        metadata: {
          user_id: user.id,
          referrer_code: referrerCode || "",
          product_type: productType || "",
          // Commission tracking for subscription
          commission_eligible: isCommissionEligible ? "true" : "false",
          commission_rate: isCommissionEligible ? "20" : "0",
        },
      } : undefined,
    };

    const session = await stripe.checkout.sessions.create(sessionOptions);
    logStep("Checkout session created", { sessionId: session.id, url: session.url });

    return new Response(
      JSON.stringify({ url: session.url, sessionId: session.id }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200,
      }
    );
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
