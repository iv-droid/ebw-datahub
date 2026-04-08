import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@18.5.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const logStep = (step: string, details?: any) => {
  const detailsStr = details ? ` - ${JSON.stringify(details)}` : '';
  console.log(`[GENERATE-PAYMENT-LINK] ${step}${detailsStr}`);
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

    const supabaseClient = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
      { auth: { persistSession: false } }
    );

    // Get the authenticated user
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      throw new Error("No authorization header provided");
    }

    const token = authHeader.replace("Bearer ", "");
    const { data: userData, error: userError } = await supabaseClient.auth.getUser(token);
    if (userError) throw new Error(`Authentication error: ${userError.message}`);
    
    const user = userData.user;
    if (!user?.email) throw new Error("User not authenticated or email not available");
    logStep("User authenticated", { userId: user.id, email: user.email });

    const body = await req.json();
    const { 
      action = "create",
      productName,
      productDescription,
      amount, // in dollars
      currency = "USD",
      productType = "service", // service, product, session, course
    } = body;

    logStep("Request received", { action, productName, amount, currency, productType });

    const stripe = new Stripe(stripeKey, { apiVersion: "2025-08-27.basil" });
    const origin = req.headers.get("origin") || "https://hub.ebw.one";

    // Get the expert record with their Stripe Connect account
    const { data: expert, error: expertError } = await supabaseClient
      .from("experts")
      .select("id, name, email, stripe_connect_account_id, image_url, title")
      .eq("email", user.email)
      .single();

    if (expertError && expertError.code !== "PGRST116") {
      throw new Error(`Error fetching expert: ${expertError.message}`);
    }

    if (!expert) {
      throw new Error("Expert profile not found. Please complete your profile first.");
    }

    if (!expert.stripe_connect_account_id) {
      throw new Error("Stripe Connect account not set up. Please connect your Stripe account first.");
    }

    // Verify the Connect account is fully set up
    const account = await stripe.accounts.retrieve(expert.stripe_connect_account_id);
    if (!account.charges_enabled || !account.payouts_enabled) {
      throw new Error("Your Stripe Connect account setup is incomplete. Please finish the onboarding process.");
    }

    logStep("Expert verified", { 
      expertId: expert.id, 
      connectAccountId: expert.stripe_connect_account_id,
      chargesEnabled: account.charges_enabled 
    });

    if (action === "create") {
      // Create a Stripe Product
      const product = await stripe.products.create({
        name: productName,
        description: productDescription || `${productType} by ${expert.name}`,
        images: expert.image_url ? [expert.image_url] : undefined,
        metadata: {
          expert_id: expert.id,
          expert_email: expert.email || "",
          expert_name: expert.name,
          product_type: productType,
        },
      });
      logStep("Product created", { productId: product.id });

      // Create a Price for the product
      const amountInCents = Math.round(amount * 100);
      const price = await stripe.prices.create({
        product: product.id,
        unit_amount: amountInCents,
        currency: currency.toLowerCase(),
        metadata: {
          expert_id: expert.id,
        },
      });
      logStep("Price created", { priceId: price.id, amount: amountInCents });

      // Calculate the 20% platform fee
      const platformFeePercent = 20;
      const platformFeeInCents = Math.round(amountInCents * (platformFeePercent / 100));

      // Create the Payment Link with 80/20 split
      const paymentLink = await stripe.paymentLinks.create({
        line_items: [{ price: price.id, quantity: 1 }],
        application_fee_percent: platformFeePercent,
        transfer_data: {
          destination: expert.stripe_connect_account_id,
        },
        after_completion: {
          type: "redirect",
          redirect: {
            url: `${origin}/purchase-success?expert=${encodeURIComponent(expert.name)}&product=${encodeURIComponent(productName)}`,
          },
        },
        metadata: {
          expert_id: expert.id,
          expert_email: expert.email || "",
          expert_name: expert.name,
          product_name: productName,
          product_type: productType,
          platform_fee_cents: platformFeeInCents.toString(),
        },
      });
      logStep("Payment link created", { 
        paymentLinkId: paymentLink.id, 
        url: paymentLink.url,
        platformFee: platformFeeInCents 
      });

      return new Response(
        JSON.stringify({
          success: true,
          paymentLink: {
            id: paymentLink.id,
            url: paymentLink.url,
            productId: product.id,
            priceId: price.id,
            productName,
            amount,
            currency,
            productType,
            platformFee: platformFeePercent,
            expertShare: 100 - platformFeePercent,
          },
        }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    if (action === "list") {
      // List all payment links for this expert
      const paymentLinks = await stripe.paymentLinks.list({ limit: 100 });
      
      // Filter to only this expert's links
      const expertLinks = paymentLinks.data.filter(
        (link: Stripe.PaymentLink) => link.metadata?.expert_id === expert.id
      );

      // Get product details for each link
      const linksWithDetails = await Promise.all(
        expertLinks.map(async (link: Stripe.PaymentLink) => {
          try {
            const lineItems = await stripe.paymentLinks.listLineItems(link.id, { limit: 1 });
            const lineItem = lineItems.data[0];
            
            return {
              id: link.id,
              url: link.url,
              active: link.active,
              productName: link.metadata?.product_name || "Product",
              productType: link.metadata?.product_type || "service",
              amount: lineItem?.price?.unit_amount ? lineItem.price.unit_amount / 100 : 0,
              currency: lineItem?.price?.currency?.toUpperCase() || "USD",
              createdAt: new Date(link.created * 1000).toISOString(),
            };
          } catch (err) {
            console.error("Error getting link details:", err);
            return null;
          }
        })
      );

      return new Response(
        JSON.stringify({
          success: true,
          paymentLinks: linksWithDetails.filter(Boolean),
        }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    if (action === "deactivate") {
      const { paymentLinkId } = body;
      if (!paymentLinkId) {
        throw new Error("Payment link ID is required");
      }

      // Verify this link belongs to the expert
      const link = await stripe.paymentLinks.retrieve(paymentLinkId);
      if (link.metadata?.expert_id !== expert.id) {
        throw new Error("You don't have permission to modify this payment link");
      }

      const updatedLink = await stripe.paymentLinks.update(paymentLinkId, {
        active: false,
      });

      return new Response(
        JSON.stringify({
          success: true,
          paymentLink: { id: updatedLink.id, active: updatedLink.active },
        }),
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
