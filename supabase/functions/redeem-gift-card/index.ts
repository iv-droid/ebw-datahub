import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const logStep = (step: string, details?: any) => {
  const detailsStr = details ? ` - ${JSON.stringify(details)}` : '';
  console.log(`[REDEEM-GIFT-CARD] ${step}${detailsStr}`);
};

// Get pack name based on amount in cents
const getPackName = (amountCents: number): string => {
  if (amountCents <= 2500) return 'Starter Pack';
  if (amountCents <= 5000) return 'Boost Pack';
  if (amountCents <= 10000) return 'Power Pack';
  if (amountCents <= 25000) return 'Elite Pack';
  return 'Premium Pack';
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    logStep("Function started");

    const { code } = await req.json();
    
    if (!code) {
      throw new Error("Gift card code is required");
    }

    // Get authenticated user
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      throw new Error("Authentication required");
    }

    const supabaseClient = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_ANON_KEY") ?? ""
    );

    const token = authHeader.replace("Bearer ", "");
    const { data: userData, error: userError } = await supabaseClient.auth.getUser(token);
    
    if (userError || !userData.user) {
      throw new Error("Invalid authentication");
    }

    const userId = userData.user.id;
    logStep("User authenticated", { userId });

    // Use service role for database operations
    const supabaseAdmin = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
    );

    // Look up the gift card
    const { data: giftCard, error: lookupError } = await supabaseAdmin
      .from('gift_cards')
      .select('*')
      .eq('code', code.toUpperCase())
      .single();

    if (lookupError || !giftCard) {
      logStep("Gift card not found", { code });
      throw new Error("Invalid gift card code");
    }

    logStep("Gift card found", { id: giftCard.id, status: giftCard.status });

    // Validate gift card status
    if (giftCard.status === 'redeemed') {
      throw new Error("This gift card has already been redeemed");
    }

    if (giftCard.status === 'expired') {
      throw new Error("This gift card has expired");
    }

    if (giftCard.status !== 'active') {
      throw new Error("This gift card is not valid");
    }

    // Check expiration
    if (giftCard.expires_at && new Date(giftCard.expires_at) < new Date()) {
      // Update status to expired
      await supabaseAdmin
        .from('gift_cards')
        .update({ status: 'expired' })
        .eq('id', giftCard.id);
      throw new Error("This gift card has expired");
    }

    // Credit calculation based on pack tier - internal calculation only
    const creditsToAdd = Math.round(giftCard.amount_cents / 20); // Pack tier multiplier
    
    // Determine pack name (use stored or generate based on amount)
    const packName = giftCard.pack_name || getPackName(giftCard.amount_cents);

    // Start transaction: Update gift card status
    const { error: updateError } = await supabaseAdmin
      .from('gift_cards')
      .update({
        status: 'redeemed',
        redeemed_by: userId,
        redeemed_at: new Date().toISOString(),
      })
      .eq('id', giftCard.id)
      .eq('status', 'active'); // Ensure it's still active (prevent race condition)

    if (updateError) {
      logStep("Failed to update gift card", { error: updateError });
      throw new Error("Failed to redeem gift card. Please try again.");
    }

    // Add credits to user's wallet
    const { data: wallet, error: walletError } = await supabaseAdmin
      .from('wallet_balances')
      .select('*')
      .eq('user_id', userId)
      .single();

    if (walletError || !wallet) {
      // Create wallet if it doesn't exist
      await supabaseAdmin
        .from('wallet_balances')
        .insert({
          user_id: userId,
          credits: creditsToAdd,
          lifetime_credits: creditsToAdd,
          cash_balance: 0,
          lifetime_earnings: 0,
        });
    } else {
      // Update existing wallet
      await supabaseAdmin
        .from('wallet_balances')
        .update({
          credits: wallet.credits + creditsToAdd,
          lifetime_credits: wallet.lifetime_credits + creditsToAdd,
        })
        .eq('user_id', userId);
    }

    // Record the transaction - Use pack name, NO dollar amounts (maintain abstraction)
    await supabaseAdmin
      .from('wallet_transactions')
      .insert({
        user_id: userId,
        type: 'credit',
        amount: 0,
        credits: creditsToAdd,
        description: `${packName} from ${giftCard.sender_name} ❤️`,
        reference_type: 'gift_card_redemption',
        reference_id: giftCard.id,
        claimed: true,
        claimed_at: new Date().toISOString(),
      });

    logStep("Gift card redeemed successfully", { 
      giftCardId: giftCard.id, 
      userId, 
      creditsAdded: creditsToAdd 
    });

    return new Response(JSON.stringify({ 
      success: true,
      credits: creditsToAdd,
      packName: packName,
      senderName: giftCard.sender_name,
      message: giftCard.gift_message,
    }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    logStep("ERROR", { message: errorMessage });
    return new Response(JSON.stringify({ error: errorMessage }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 400,
    });
  }
});
