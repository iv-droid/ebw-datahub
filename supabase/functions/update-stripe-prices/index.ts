import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@18.5.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const logStep = (step: string, details?: any) => {
  const detailsStr = details ? ` - ${JSON.stringify(details)}` : '';
  console.log(`[UPDATE-STRIPE-PRICES] ${step}${detailsStr}`);
};

interface PriceUpdate {
  tier: 'gold' | 'rose' | 'black' | 'full_assessment' | 'enterprise';
  newAmountCents: number;
  currentPriceId?: string;
  isRecurring?: boolean; // false for one-time products like full_assessment
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  const supabaseAdmin = createClient(
    Deno.env.get('SUPABASE_URL') ?? '',
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
    { auth: { persistSession: false } }
  );

  try {
    logStep("Function started");

    // Authenticate user
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      throw new Error('No authorization header');
    }

    const token = authHeader.replace('Bearer ', '');
    const { data: userData, error: userError } = await supabaseAdmin.auth.getUser(token);
    if (userError || !userData.user) {
      throw new Error('Authentication failed');
    }

    // Verify user is hub_admin
    const { data: roleData } = await supabaseAdmin
      .from('user_roles')
      .select('role')
      .eq('user_id', userData.user.id)
      .eq('role', 'hub_admin')
      .maybeSingle();

    if (!roleData) {
      throw new Error('Unauthorized: hub_admin role required');
    }
    logStep("User authorized", { userId: userData.user.id });

    const stripeKey = Deno.env.get('STRIPE_SECRET_KEY');
    if (!stripeKey) {
      throw new Error('STRIPE_SECRET_KEY not configured');
    }

    const stripe = new Stripe(stripeKey, { apiVersion: "2025-08-27.basil" });
    
    const { updates, action } = await req.json() as { 
      updates: PriceUpdate[];
      action: 'sync' | 'create' | 'verify';
    };

    logStep("Request received", { action, updateCount: updates?.length });

    if (action === 'verify') {
      // Verify Stripe connection and list existing products/prices
      const products = await stripe.products.list({ active: true, limit: 100 });
      const prices = await stripe.prices.list({ active: true, limit: 100 });
      
      logStep("Stripe verification complete", { 
        productCount: products.data.length, 
        priceCount: prices.data.length 
      });

      return new Response(JSON.stringify({
        success: true,
        products: products.data.map((p: any) => ({ 
          id: p.id, 
          name: p.name, 
          description: p.description 
        })),
        prices: prices.data.map((p: any) => ({
          id: p.id,
          product: p.product,
          unit_amount: p.unit_amount,
          currency: p.currency,
          recurring: p.recurring
        }))
      }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    if (action === 'create') {
      // Create new products and prices for each tier
      const results: Record<string, { productId: string; priceId: string }> = {};
      
      const tierConfig: Record<string, { name: string; description: string; credits: number; isRecurring: boolean; interval?: 'month' | 'year' }> = {
        gold: { name: 'EBW GOLD Membership', description: 'EBW.ONE GOLD tier monthly membership', credits: 200, isRecurring: true, interval: 'month' },
        rose: { name: 'EBW ROSE Membership', description: 'EBW.ONE ROSE tier monthly membership', credits: 500, isRecurring: true, interval: 'month' },
        black: { name: 'EBW BLACK Membership', description: 'EBW.ONE BLACK tier monthly membership', credits: 2500, isRecurring: true, interval: 'month' },
        full_assessment: { name: 'EBW Full Assessment', description: 'Comprehensive business assessment and blueprint', credits: 1000, isRecurring: false },
        enterprise: { name: 'EBW ENTERPRISE', description: 'EBW.ONE Enterprise annual plan with white-label features', credits: 10000, isRecurring: true, interval: 'year' },
      };
      
      for (const update of updates) {
        const config = tierConfig[update.tier];
        if (!config) {
          logStep(`Unknown tier: ${update.tier}, skipping`);
          continue;
        }
        
        // Check if product exists
        const existingProducts = await stripe.products.search({
          query: `name:'${config.name}'`
        });
        
        let productId: string;
        
        if (existingProducts.data.length > 0) {
          productId = existingProducts.data[0].id;
          logStep(`Using existing product for ${update.tier}`, { productId });
        } else {
          // Create new product
          const product = await stripe.products.create({
            name: config.name,
            description: config.description,
            metadata: { tier: update.tier }
          });
          productId = product.id;
          logStep(`Created new product for ${update.tier}`, { productId });
        }
        
        // Create new price
        const priceParams: any = {
          product: productId,
          unit_amount: update.newAmountCents,
          currency: 'usd',
          metadata: { tier: update.tier }
        };
        
        if (config.isRecurring && config.interval) {
          priceParams.recurring = { interval: config.interval };
        }
        
        const price = await stripe.prices.create(priceParams);
        
        logStep(`Created new price for ${update.tier}`, { priceId: price.id, amount: update.newAmountCents });
        
        results[update.tier] = { productId, priceId: price.id };
        
        // Determine config key
        const configKey = update.tier === 'full_assessment' ? 'pricing_full_assessment' : `pricing_tier_${update.tier}`;
        
        // Update ecosystem_config with new price ID
        await supabaseAdmin
          .from('ecosystem_config')
          .update({
            config_value: {
              amount_cents: update.newAmountCents,
              credits: config.credits,
              stripe_price_id: price.id,
              stripe_product_id: productId
            },
            last_updated_by: userData.user.id
          })
          .eq('config_key', configKey);
      }
      
      return new Response(JSON.stringify({
        success: true,
        results,
        message: `Created/updated ${Object.keys(results).length} pricing tiers in Stripe`
      }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    if (action === 'sync') {
      // Sync existing prices - archive old and create new if price changed
      const results: Record<string, { oldPriceId?: string; newPriceId: string }> = {};
      
      const tierConfig: Record<string, { isRecurring: boolean; interval?: 'month' | 'year' }> = {
        gold: { isRecurring: true, interval: 'month' },
        rose: { isRecurring: true, interval: 'month' },
        black: { isRecurring: true, interval: 'month' },
        full_assessment: { isRecurring: false },
        enterprise: { isRecurring: true, interval: 'year' },
      };
      
      for (const update of updates) {
        const config = tierConfig[update.tier];
        if (!config) {
          logStep(`Unknown tier: ${update.tier}, skipping`);
          continue;
        }
        
        if (update.currentPriceId) {
          // Archive old price
          await stripe.prices.update(update.currentPriceId, { active: false });
          logStep(`Archived old price`, { priceId: update.currentPriceId });
        }
        
        // Determine config key
        const configKey = update.tier === 'full_assessment' ? 'pricing_full_assessment' : `pricing_tier_${update.tier}`;
        
        // Get the product from config
        const { data: configData } = await supabaseAdmin
          .from('ecosystem_config')
          .select('config_value')
          .eq('config_key', configKey)
          .single();
        
        const productId = configData?.config_value?.stripe_product_id;
        
        if (!productId) {
          throw new Error(`No Stripe product found for tier: ${update.tier}. Run 'create' first.`);
        }
        
        // Create new price
        const priceParams: any = {
          product: productId,
          unit_amount: update.newAmountCents,
          currency: 'usd',
          metadata: { tier: update.tier }
        };
        
        if (config.isRecurring && config.interval) {
          priceParams.recurring = { interval: config.interval };
        }
        
        const newPrice = await stripe.prices.create(priceParams);
        
        logStep(`Created new price for ${update.tier}`, { priceId: newPrice.id });
        
        results[update.tier] = {
          oldPriceId: update.currentPriceId,
          newPriceId: newPrice.id
        };
        
        // Update config
        await supabaseAdmin
          .from('ecosystem_config')
          .update({
            config_value: {
              ...configData?.config_value,
              amount_cents: update.newAmountCents,
              stripe_price_id: newPrice.id
            },
            last_updated_by: userData.user.id
          })
          .eq('config_key', configKey);
      }
      
      return new Response(JSON.stringify({
        success: true,
        results,
        message: `Synced ${Object.keys(results).length} prices to Stripe`
      }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    throw new Error(`Unknown action: ${action}`);
    
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    logStep("ERROR", { message: errorMessage });
    
    return new Response(JSON.stringify({ 
      success: false, 
      error: errorMessage 
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 500,
    });
  }
});
