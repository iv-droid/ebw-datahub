import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const NO_SHOW_CREDIT_PENALTY = 50;

serve(async (req) => {
  // Handle CORS preflight
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    console.log("Starting no-show processing...");

    // Create admin client for processing
    const supabaseAdmin = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
      { auth: { persistSession: false } }
    );

    // Get current date/time for comparison
    const now = new Date();
    const currentDay = now.toLocaleDateString('en-US', { weekday: 'long' });
    const currentTime = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
    
    console.log(`Current: ${currentDay} ${currentTime}`);

    // Find all RSVPs that:
    // 1. Are not cancelled
    // 2. Were not attended
    // 3. Haven't been processed yet
    // 4. The show has already ended (we'll check shows from past days or earlier today)
    const { data: rsvps, error: fetchError } = await supabaseAdmin
      .from("show_rsvps")
      .select("*")
      .is("cancelled_at", null)
      .eq("attended", false)
      .eq("no_show_processed", false);

    if (fetchError) {
      console.error("Error fetching RSVPs:", fetchError);
      throw fetchError;
    }

    console.log(`Found ${rsvps?.length || 0} unprocessed RSVPs to check`);

    // Day order for comparison
    const dayOrder = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
    const currentDayIndex = dayOrder.indexOf(currentDay);

    // Process each RSVP
    const results = {
      processed: 0,
      skipped: 0,
      errors: 0,
      details: [] as string[],
    };

    for (const rsvp of rsvps || []) {
      try {
        // Check if the show has ended
        const showDayIndex = dayOrder.indexOf(rsvp.show_day);
        
        // Simple check: if the show day is before today, it's a no-show
        // For same day, we'd need more sophisticated time parsing
        // For now, we'll process shows from previous days
        const isShowPast = showDayIndex < currentDayIndex || 
          (showDayIndex === currentDayIndex && isTimePast(rsvp.show_time, currentTime));

        if (!isShowPast) {
          console.log(`Skipping ${rsvp.show_title} - show hasn't ended yet (${rsvp.show_day} ${rsvp.show_time})`);
          results.skipped++;
          continue;
        }

        console.log(`Processing no-show for user ${rsvp.user_id} - ${rsvp.show_title}`);

        // Get user's current credit balance
        const { data: wallet, error: walletError } = await supabaseAdmin
          .from("wallet_balances")
          .select("credits")
          .eq("user_id", rsvp.user_id)
          .single();

        if (walletError) {
          console.error(`Error fetching wallet for user ${rsvp.user_id}:`, walletError);
          results.errors++;
          continue;
        }

        // Deduct credits (allow negative balance as a penalty)
        const newBalance = (wallet?.credits || 0) - NO_SHOW_CREDIT_PENALTY;

        const { error: updateWalletError } = await supabaseAdmin
          .from("wallet_balances")
          .update({ 
            credits: newBalance,
            updated_at: new Date().toISOString()
          })
          .eq("user_id", rsvp.user_id);

        if (updateWalletError) {
          console.error(`Error updating wallet for user ${rsvp.user_id}:`, updateWalletError);
          results.errors++;
          continue;
        }

        // Record the transaction
        const { error: transactionError } = await supabaseAdmin
          .from("wallet_transactions")
          .insert({
            user_id: rsvp.user_id,
            type: "debit",
            amount: 0,
            credits: -NO_SHOW_CREDIT_PENALTY,
            description: `No-show penalty for ${rsvp.show_title} - ${rsvp.show_day}`,
            reference_type: "no_show_penalty",
            reference_id: rsvp.id,
            claimed: true,
            claimed_at: new Date().toISOString(),
          });

        if (transactionError) {
          console.error(`Error recording transaction for user ${rsvp.user_id}:`, transactionError);
          results.errors++;
          continue;
        }

        // Mark the RSVP as processed
        const { error: updateRsvpError } = await supabaseAdmin
          .from("show_rsvps")
          .update({
            no_show_processed: true,
            no_show_processed_at: new Date().toISOString(),
          })
          .eq("id", rsvp.id);

        if (updateRsvpError) {
          console.error(`Error updating RSVP ${rsvp.id}:`, updateRsvpError);
          results.errors++;
          continue;
        }

        results.processed++;
        results.details.push(`Deducted ${NO_SHOW_CREDIT_PENALTY} credits from user ${rsvp.user_id} for missing ${rsvp.show_title}`);
        console.log(`Successfully processed no-show for ${rsvp.show_title}`);

      } catch (err) {
        console.error(`Error processing RSVP ${rsvp.id}:`, err);
        results.errors++;
      }
    }

    console.log(`Processing complete: ${results.processed} processed, ${results.skipped} skipped, ${results.errors} errors`);

    return new Response(
      JSON.stringify({
        success: true,
        message: `Processed ${results.processed} no-shows`,
        ...results,
      }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200,
      }
    );

  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    console.error("Error in process-no-shows:", errorMessage);
    return new Response(
      JSON.stringify({ error: errorMessage }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 500,
      }
    );
  }
});

// Helper function to compare times (simple AM/PM comparison)
function isTimePast(showTime: string, currentTime: string): boolean {
  try {
    // Parse times like "10:00 AM" or "2:30 PM"
    const parseTime = (timeStr: string): number => {
      const match = timeStr.match(/(\d{1,2}):(\d{2})\s*(AM|PM)/i);
      if (!match) return 0;
      
      let hours = parseInt(match[1]);
      const minutes = parseInt(match[2]);
      const isPM = match[3].toUpperCase() === "PM";
      
      if (isPM && hours !== 12) hours += 12;
      if (!isPM && hours === 12) hours = 0;
      
      return hours * 60 + minutes;
    };

    // Add 1 hour buffer after show time to allow for late check-ins
    const showMinutes = parseTime(showTime) + 60;
    const currentMinutes = parseTime(currentTime);

    return currentMinutes > showMinutes;
  } catch {
    return false;
  }
}
