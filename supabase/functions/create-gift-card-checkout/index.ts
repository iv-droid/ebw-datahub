import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@18.5.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const logStep = (step: string, details?: any) => {
  const detailsStr = details ? ` - ${JSON.stringify(details)}` : '';
  console.log(`[CREATE-GIFT-CARD-CHECKOUT] ${step}${detailsStr}`);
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
    
    const { amount, priceId, recipientEmail, recipientName, senderName, giftMessage } = await req.json();
    logStep("Request body", { amount, priceId, recipientEmail, recipientName, senderName });

    if (!amount || amount < 500) { // Minimum $5 in cents
      throw new Error("Minimum gift card amount is $5");
    }

    if (!recipientEmail || !recipientName || !senderName) {
      throw new Error("Recipient email, recipient name, and sender name are required");
    }

    const stripeKey = Deno.env.get("STRIPE_SECRET_KEY");
    if (!stripeKey) throw new Error("STRIPE_SECRET_KEY is not set");
    
    const stripe = new Stripe(stripeKey, { apiVersion: "2025-08-27.basil" });

    // Get user info if authenticated (optional for gift cards)
    let buyerEmail: string | undefined;
    const authHeader = req.headers.get("Authorization");
    if (authHeader) {
      const token = authHeader.replace("Bearer ", "");
      const { data } = await supabaseClient.auth.getUser(token);
      if (data.user?.email) {
        buyerEmail = data.user.email;
        logStep("Authenticated user", { email: buyerEmail });
      }
    }

    // Check for existing customer if we have email
    let customerId: string | undefined;
    if (buyerEmail) {
      const customers = await stripe.customers.list({ email: buyerEmail, limit: 1 });
      if (customers.data.length > 0) {
        customerId = customers.data[0].id;
        logStep("Found existing customer", { customerId });
      }
    }

    const origin = req.headers.get("origin") || "https://hub.ebw.one";
    const amountInDollars = amount / 100;
    
    // Determine pack name based on amount (5x credit multiplier)
    const packName = amount <= 2500 ? 'Starter Pack' : 
                     amount <= 5000 ? 'Boost Pack' :
                     amount <= 10000 ? 'Power Pack' :
                     amount <= 25000 ? 'Elite Pack' : 'Premium Pack';
    const creditsAmount = Math.round(amount / 20); // 5x multiplier

    let lineItems: Stripe.Checkout.SessionCreateParams.LineItem[];

    if (priceId) {
      // Use existing price for preset amounts
      lineItems = [{ price: priceId, quantity: 1 }];
      logStep("Using preset price", { priceId });
    } else {
      // Create price_data for custom amounts - show pack name, not dollars
      lineItems = [{
        price_data: {
          currency: 'usd',
          product_data: {
            name: `BANXX ${packName}`,
            description: `${creditsAmount} BANXX Credits - Give the gift of opportunity.`,
          },
          unit_amount: amount,
        },
        quantity: 1,
      }];
      logStep("Using custom amount", { amount: amountInDollars });
    }

    // Generate a unique gift card code
    const giftCardCode = `BANXX-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`;

    const session = await stripe.checkout.sessions.create({
      customer: customerId,
      customer_email: customerId ? undefined : buyerEmail,
      line_items: lineItems,
      mode: "payment",
      success_url: `${origin}/gift-card-success?pack=${encodeURIComponent(packName)}&credits=${creditsAmount}&recipient=${encodeURIComponent(recipientName)}`,
      cancel_url: `${origin}/pricing`,
      metadata: {
        type: 'gift_card',
        pack_name: packName,
        credits: creditsAmount.toString(),
        gift_card_code: giftCardCode,
        recipient_email: recipientEmail,
        recipient_name: recipientName,
        sender_name: senderName,
        gift_message: giftMessage || '',
        // Commission tracking - gift cards are NOT commission-eligible
        // Commissions apply when the gift card is redeemed for a membership/assessment
        commission_eligible: 'false',
        commission_rate: '0',
        commission_exclusion_reason: 'Gift card purchase - commission applies upon redemption for eligible products',
      },
    });

    logStep("Checkout session created", { sessionId: session.id, giftCardCode });

    // Send emails in the background after payment is confirmed via webhook
    // For now, we store the data and emails will be sent via stripe webhook
    // But we can also set up a background task to poll for completion

    return new Response(JSON.stringify({ url: session.url, giftCardCode }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    logStep("ERROR", { message: errorMessage });
    return new Response(JSON.stringify({ error: errorMessage }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 500,
    });
  }
});
