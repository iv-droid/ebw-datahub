import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@18.5.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const logStep = (step: string, details?: any) => {
  const detailsStr = details ? ` - ${JSON.stringify(details)}` : '';
  console.log(`[CREATE-BOOKING-CHECKOUT] ${step}${detailsStr}`);
};

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    logStep("Function started");

    const stripeKey = Deno.env.get("STRIPE_SECRET_KEY");
    if (!stripeKey) {
      throw new Error("STRIPE_SECRET_KEY is not set");
    }
    logStep("Stripe key verified");

    const stripe = new Stripe(stripeKey, { apiVersion: "2025-08-27.basil" });

    const body = await req.json();
    logStep("Request body received", body);

    const {
      expertName,
      expertEmail,
      expertImageUrl,
      stripeConnectAccountId,
      rate,
      currency = "USD",
      duration,
      customerEmail,
      isBundle = false,
      bundleId,
      bundleName,
      sessionCount,
      successUrl,
      cancelUrl,
    } = body;

    if (!expertName || !rate || !customerEmail) {
      throw new Error("Missing required fields: expertName, rate, or customerEmail");
    }

    logStep("Creating checkout session", {
      expertName,
      expertEmail,
      rate,
      currency,
      customerEmail,
      isBundle,
      stripeConnectAccountId,
    });

    // Calculate the platform fee (20% commission for EBW.ONE)
    const platformFeePercent = 20;
    const platformFee = Math.round(rate * (platformFeePercent / 100));
    
    // Convert rate to cents for Stripe
    const amountInCents = rate * 100;
    const platformFeeInCents = platformFee * 100;

    // Create product description
    const productDescription = isBundle
      ? `${bundleName || "Session Bundle"} with ${expertName} (${sessionCount} sessions)`
      : `${duration}-minute session with ${expertName}`;

    logStep("Session details", {
      amountInCents,
      platformFeeInCents,
      productDescription,
    });

    // Build checkout session options
    const sessionOptions: Stripe.Checkout.SessionCreateParams = {
      mode: "payment",
      customer_email: customerEmail,
      line_items: [
        {
          price_data: {
            currency: currency.toLowerCase(),
            product_data: {
              name: `Session with ${expertName}`,
              description: productDescription,
              images: expertImageUrl ? [expertImageUrl] : undefined,
            },
            unit_amount: amountInCents,
          },
          quantity: 1,
        },
      ],
      success_url: successUrl || `${req.headers.get("origin")}/booking-success`,
      cancel_url: cancelUrl || `${req.headers.get("origin")}/one-board`,
      metadata: {
        expertName,
        expertEmail: expertEmail || "",
        duration: duration?.toString() || "",
        isBundle: isBundle.toString(),
        bundleId: bundleId || "",
        bundleName: bundleName || "",
        sessionCount: sessionCount?.toString() || "",
      },
    };

    // If expert has Stripe Connect account, use destination charges with 80/20 split
    if (stripeConnectAccountId) {
      logStep("Using destination charges with Connect account", { 
        stripeConnectAccountId,
        applicationFee: platformFeeInCents 
      });
      
      sessionOptions.payment_intent_data = {
        application_fee_amount: platformFeeInCents,
        transfer_data: {
          destination: stripeConnectAccountId,
        },
      };
    } else {
      logStep("No Connect account - payment goes to platform");
    }

    const session = await stripe.checkout.sessions.create(sessionOptions);
    logStep("Checkout session created", { sessionId: session.id, url: session.url });

    return new Response(
      JSON.stringify({ 
        url: session.url,
        sessionId: session.id 
      }),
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
