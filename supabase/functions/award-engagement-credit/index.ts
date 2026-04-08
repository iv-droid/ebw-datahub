import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Default credit amounts - these are overridden by ecosystem_config
const DEFAULT_CREDIT_AMOUNTS: Record<string, number> = {
  daily_login: 5,
  mentor_chat: 2,
  video_watched: 5,
  session_attended: 15,
  first_connection: 10,
  testimonial_given: 25,
  weekly_streak: 25,
  milestone_badge: 50,
  profile_complete: 10,
  challenge_complete: 20,
};

// Mapping from credit_type to ecosystem_config key
const CONFIG_KEY_MAP: Record<string, string> = {
  daily_login: "credit_award_daily_login",
  mentor_chat: "credit_award_mentor_chat_bonus",
  video_watched: "credit_award_video_watch",
  session_attended: "credit_award_session_attended",
  first_connection: "credit_award_first_connection",
  testimonial_given: "credit_award_testimonial",
  weekly_streak: "credit_award_weekly_streak",
  milestone_badge: "credit_award_milestone_badge",
  profile_complete: "credit_award_profile_complete",
};

// Types that can only be awarded once ever
const ONCE_ONLY_TYPES = ['first_connection', 'testimonial_given'];

// Types that can only be awarded once per day
const DAILY_LIMIT_TYPES = ['daily_login'];

// Types that can only be awarded once per week
const WEEKLY_LIMIT_TYPES = ['weekly_streak'];

interface AwardRequest {
  credit_type: string;
  reference_id?: string;
  description?: string;
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Get the authorization header to identify the user
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      return new Response(
        JSON.stringify({ error: 'Authorization required' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Verify the JWT and get the user
    const token = authHeader.replace('Bearer ', '');
    const { data: { user }, error: authError } = await supabase.auth.getUser(token);
    
    if (authError || !user) {
      return new Response(
        JSON.stringify({ error: 'Invalid authorization' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const body: AwardRequest = await req.json();
    const { credit_type, reference_id, description } = body;

    console.log(`[award-engagement-credit] User ${user.id} requesting ${credit_type}`);

    // Validate credit type exists
    if (!DEFAULT_CREDIT_AMOUNTS[credit_type]) {
      return new Response(
        JSON.stringify({ error: `Invalid credit type: ${credit_type}` }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Fetch credit amount from ecosystem_config (dynamic)
    let credits = DEFAULT_CREDIT_AMOUNTS[credit_type];
    const configKey = CONFIG_KEY_MAP[credit_type];
    
    if (configKey) {
      const { data: configData } = await supabase
        .from('ecosystem_config')
        .select('config_value')
        .eq('config_key', configKey)
        .maybeSingle();
      
      if (configData?.config_value) {
        const configValue = configData.config_value as { amount?: number };
        if (configValue.amount !== undefined) {
          credits = configValue.amount;
          console.log(`[award-engagement-credit] Using dynamic credit amount: ${credits} for ${credit_type}`);
        }
      }
    }

    // Check for duplicate awards based on type restrictions
    if (ONCE_ONLY_TYPES.includes(credit_type)) {
      const { data: existing } = await supabase
        .from('wallet_transactions')
        .select('id')
        .eq('user_id', user.id)
        .eq('type', credit_type)
        .limit(1);

      if (existing && existing.length > 0) {
        console.log(`[award-engagement-credit] ${credit_type} already awarded to ${user.id}`);
        return new Response(
          JSON.stringify({ 
            success: false, 
            message: `${credit_type} credit already awarded`,
            already_awarded: true 
          }),
          { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
    }

    if (DAILY_LIMIT_TYPES.includes(credit_type)) {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      
      const { data: existing } = await supabase
        .from('wallet_transactions')
        .select('id')
        .eq('user_id', user.id)
        .eq('type', credit_type)
        .gte('created_at', today.toISOString())
        .limit(1);

      if (existing && existing.length > 0) {
        console.log(`[award-engagement-credit] ${credit_type} already awarded today to ${user.id}`);
        return new Response(
          JSON.stringify({ 
            success: false, 
            message: `${credit_type} credit already awarded today`,
            already_awarded: true 
          }),
          { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
    }

    if (WEEKLY_LIMIT_TYPES.includes(credit_type)) {
      const weekAgo = new Date();
      weekAgo.setDate(weekAgo.getDate() - 7);
      
      const { data: existing } = await supabase
        .from('wallet_transactions')
        .select('id')
        .eq('user_id', user.id)
        .eq('type', credit_type)
        .gte('created_at', weekAgo.toISOString())
        .limit(1);

      if (existing && existing.length > 0) {
        console.log(`[award-engagement-credit] ${credit_type} already awarded this week to ${user.id}`);
        return new Response(
          JSON.stringify({ 
            success: false, 
            message: `${credit_type} credit already awarded this week`,
            already_awarded: true 
          }),
          { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
    }

    // Check for reference_id duplicates (e.g., same video watched twice)
    if (reference_id) {
      const { data: existing } = await supabase
        .from('wallet_transactions')
        .select('id')
        .eq('user_id', user.id)
        .eq('type', credit_type)
        .eq('reference_id', reference_id)
        .limit(1);

      if (existing && existing.length > 0) {
        console.log(`[award-engagement-credit] ${credit_type} with ref ${reference_id} already awarded`);
        return new Response(
          JSON.stringify({ 
            success: false, 
            message: `Credit already awarded for this ${credit_type}`,
            already_awarded: true 
          }),
          { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
    }

    // Create the transaction (unclaimed so user must manually claim)
    const transactionDescription = description || getDefaultDescription(credit_type);
    
    const { data: transaction, error: txError } = await supabase
      .from('wallet_transactions')
      .insert({
        user_id: user.id,
        type: credit_type,
        credits: credits,
        amount: 0,
        description: transactionDescription,
        reference_id: reference_id || null,
        reference_type: 'engagement',
        claimed: false, // Manual claim required!
      })
      .select()
      .single();

    if (txError) {
      console.error(`[award-engagement-credit] Transaction error:`, txError);
      throw txError;
    }

    console.log(`[award-engagement-credit] Created unclaimed transaction: ${transaction.id} for ${credits} credits`);

    return new Response(
      JSON.stringify({
        success: true,
        message: `${credits} credits earned! Claim them in your wallet.`,
        credits_awarded: credits,
        transaction_id: transaction.id,
        requires_claim: true,
      }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('[award-engagement-credit] Error:', error);
    const message = error instanceof Error ? error.message : 'Unknown error';
    return new Response(
      JSON.stringify({ error: message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});

function getDefaultDescription(creditType: string): string {
  const descriptions: Record<string, string> = {
    daily_login: 'Daily login bonus',
    mentor_chat: 'Mentor IV coaching session',
    video_watched: 'Completed learning video',
    session_attended: 'Attended live session',
    first_connection: 'Made your first connection',
    testimonial_given: 'Shared your testimonial',
    weekly_streak: '7-day activity streak',
    milestone_badge: 'Unlocked milestone badge',
    profile_complete: 'Completed profile section',
    challenge_complete: 'Completed challenge',
  };
  return descriptions[creditType] || `Earned ${creditType} credits`;
}
