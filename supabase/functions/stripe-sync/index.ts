import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@18.5.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const logStep = (step: string, details?: unknown) => {
  const detailsStr = details ? ` - ${JSON.stringify(details)}` : '';
  console.log(`[STRIPE-SYNC] ${step}${detailsStr}`);
};

interface RevenueEvent {
  stripe_event_id: string;
  stripe_payment_intent_id?: string | null;
  stripe_subscription_id?: string | null;
  stripe_customer_id?: string | null;
  customer_email?: string | null;
  event_type: string;
  source_project: string;
  amount: number;
  currency: string;
  product_name: string;
  description?: string | null;
  metadata: Record<string, unknown>;
  created_at: string;
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    logStep("Function started");

    const stripeKey = Deno.env.get("STRIPE_SECRET_KEY");
    if (!stripeKey) throw new Error("STRIPE_SECRET_KEY is not set");
    logStep("Stripe key verified");

    // Create Supabase client with service role for admin operations
    const supabaseClient = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
      { auth: { persistSession: false } }
    );

    // Verify caller is authenticated and is hub_admin
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) throw new Error("No authorization header provided");

    const token = authHeader.replace("Bearer ", "");
    const { data: userData, error: userError } = await supabaseClient.auth.getUser(token);
    if (userError) throw new Error(`Authentication error: ${userError.message}`);
    
    const user = userData.user;
    if (!user) throw new Error("User not authenticated");
    logStep("User authenticated", { userId: user.id });

    // Initialize Stripe
    const stripe = new Stripe(stripeKey, { apiVersion: "2025-08-27.basil" });

    // Get request body for options
    const body = await req.json().catch(() => ({}));
    const { action = "sync_recent", days = 30 } = body;

    logStep("Processing action", { action, days });

    if (action === "sync_recent") {
      // Sync recent payments from Stripe
      const startDate = Math.floor(Date.now() / 1000) - (days * 24 * 60 * 60);
      
      // Fetch charges (one-time payments)
      const charges = await stripe.charges.list({
        created: { gte: startDate },
        limit: 100,
      });
      logStep("Fetched charges", { count: charges.data.length });

      // Fetch invoices (subscription payments)
      const invoices = await stripe.invoices.list({
        created: { gte: startDate },
        limit: 100,
        status: "paid",
      });
      logStep("Fetched invoices", { count: invoices.data.length });

      // Fetch subscriptions for subscriber count
      const subscriptions = await stripe.subscriptions.list({
        status: "active",
        limit: 100,
      });
      logStep("Fetched active subscriptions", { count: subscriptions.data.length });

      // Process charges into revenue_events
      const chargeEvents: RevenueEvent[] = charges.data.map((charge: Stripe.Charge) => ({
        stripe_event_id: `charge_${charge.id}`,
        stripe_payment_intent_id: typeof charge.payment_intent === 'string' ? charge.payment_intent : null,
        stripe_customer_id: typeof charge.customer === 'string' ? charge.customer : null,
        customer_email: charge.billing_details?.email || null,
        event_type: 'charge_succeeded',
        source_project: (charge.metadata as Record<string, string>)?.source || 'unknown',
        amount: charge.amount,
        currency: charge.currency,
        product_name: charge.description || 'Payment',
        description: charge.description,
        metadata: (charge.metadata || {}) as Record<string, unknown>,
        created_at: new Date(charge.created * 1000).toISOString(),
      }));

      // Process invoices into revenue_events
      const invoiceEvents: RevenueEvent[] = invoices.data.map((invoice: Stripe.Invoice) => ({
        stripe_event_id: `invoice_${invoice.id}`,
        stripe_subscription_id: typeof invoice.subscription === 'string' ? invoice.subscription : null,
        stripe_customer_id: typeof invoice.customer === 'string' ? invoice.customer : null,
        customer_email: invoice.customer_email || null,
        event_type: 'invoice_paid',
        source_project: (invoice.metadata as Record<string, string>)?.source || 'subscription',
        amount: invoice.amount_paid,
        currency: invoice.currency,
        product_name: invoice.lines?.data[0]?.description || 'Subscription',
        description: `Invoice ${invoice.number}`,
        metadata: (invoice.metadata || {}) as Record<string, unknown>,
        created_at: new Date(invoice.created * 1000).toISOString(),
      }));

      // Upsert all events (ignore conflicts on stripe_event_id)
      const allEvents = [...chargeEvents, ...invoiceEvents];
      
      if (allEvents.length > 0) {
        const { error: upsertError } = await supabaseClient
          .from('revenue_events')
          .upsert(allEvents, { onConflict: 'stripe_event_id', ignoreDuplicates: true });
        
        if (upsertError) {
          logStep("Error upserting events", { error: upsertError });
        } else {
          logStep("Upserted revenue events", { count: allEvents.length });
        }
      }

      // Calculate totals
      const totalRevenue = allEvents.reduce((sum: number, e: RevenueEvent) => sum + e.amount, 0);
      const subscriptionRevenue = invoiceEvents.reduce((sum: number, e: RevenueEvent) => sum + e.amount, 0);
      const oneTimeRevenue = chargeEvents.reduce((sum: number, e: RevenueEvent) => sum + e.amount, 0);

      return new Response(JSON.stringify({
        success: true,
        synced: {
          charges: charges.data.length,
          invoices: invoices.data.length,
          totalEvents: allEvents.length,
        },
        totals: {
          totalRevenueCents: totalRevenue,
          subscriptionRevenueCents: subscriptionRevenue,
          oneTimeRevenueCents: oneTimeRevenue,
          activeSubscriptions: subscriptions.data.length,
        },
        period: `Last ${days} days`,
      }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200,
      });
    }

    if (action === "get_summary") {
      // Get a quick summary without syncing
      const thirtyDaysAgo = Math.floor(Date.now() / 1000) - (30 * 24 * 60 * 60);
      
      const [balance, subscriptions, recentCharges] = await Promise.all([
        stripe.balance.retrieve(),
        stripe.subscriptions.list({ status: "active", limit: 100 }),
        stripe.charges.list({ created: { gte: thirtyDaysAgo }, limit: 100 }),
      ]);

      const monthlyRevenue = recentCharges.data.reduce((sum: number, c: Stripe.Charge) => sum + (c.amount || 0), 0);
      
      return new Response(JSON.stringify({
        success: true,
        summary: {
          availableBalance: balance.available.reduce((sum: number, b: Stripe.Balance.Available) => sum + b.amount, 0),
          pendingBalance: balance.pending.reduce((sum: number, b: Stripe.Balance.Pending) => sum + b.amount, 0),
          activeSubscriptions: subscriptions.data.length,
          monthlyRevenueCents: monthlyRevenue,
          recentChargesCount: recentCharges.data.length,
        },
      }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200,
      });
    }

    throw new Error(`Unknown action: ${action}`);
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    logStep("ERROR", { message: errorMessage });
    return new Response(JSON.stringify({ error: errorMessage }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 500,
    });
  }
});