import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const logStep = (step: string, details?: any) => {
  const detailsStr = details ? ` - ${JSON.stringify(details)}` : '';
  console.log(`[SPEND-CREDITS] ${step}${detailsStr}`);
};

// Fetch the credit cost for a specific action from ecosystem_config
async function getActionCost(
  supabase: any,
  action: string,
  subAction?: string
): Promise<{ cost: number; margin_pct: number | null; platform_cost_cents: number | null }> {
  // Try exact match first: credit_burn_{action}
  const configKey = `credit_burn_${action}`;
  const { data, error } = await supabase
    .from('ecosystem_config')
    .select('config_value')
    .eq('config_key', configKey)
    .maybeSingle();

  if (error) {
    logStep('WARNING: ecosystem_config lookup failed', { configKey, error: error.message });
  }

  if (data?.config_value) {
    const val = data.config_value as any;
    // Support sub-action costs (e.g., onetv_hosting with frequency)
    if (subAction && val[subAction] !== undefined) {
      return {
        cost: val[subAction],
        margin_pct: val.margin_pct ?? null,
        platform_cost_cents: val.platform_cost_cents ?? null,
      };
    }
    return {
      cost: val.amount ?? 0,
      margin_pct: val.margin_pct ?? null,
      platform_cost_cents: val.platform_cost_cents ?? null,
    };
  }

  logStep('WARNING: No ecosystem_config entry found, action blocked', { configKey });
  return { cost: -1, margin_pct: null, platform_cost_cents: null }; // -1 signals "not configured"
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    logStep('Function started');

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    // Get authenticated user
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      throw new Error('No authorization header provided');
    }

    const token = authHeader.replace('Bearer ', '');
    const { data: userData, error: userError } = await supabase.auth.getUser(token);
    
    if (userError || !userData.user) {
      throw new Error('User not authenticated');
    }

    const userId = userData.user.id;
    logStep('User authenticated', { userId });

    // Parse request body
    const { action, frequency, referenceId, referenceType, description: customDescription } = await req.json();
    logStep('Request received', { action, frequency, referenceId, referenceType });

    if (!action) {
      throw new Error('Action is required');
    }

    // Fetch cost dynamically from ecosystem_config
    const { cost: creditCost, margin_pct, platform_cost_cents } = await getActionCost(supabase, action, frequency);

    if (creditCost === -1) {
      return new Response(
        JSON.stringify({
          success: false,
          error: `Action "${action}" is not configured in the system. Contact support.`,
        }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    if (creditCost === 0) {
      logStep('Free action, no credits needed', { action });
      return new Response(
        JSON.stringify({ success: true, creditsSpent: 0, message: 'No credits required for this action' }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Margin check: if margin is configured and below 70%, log critical alert
    if (margin_pct !== null && margin_pct < 70) {
      logStep('CRITICAL: Low margin action detected', { action, margin_pct, platform_cost_cents });
      // Still allow but log — could block in future
    }

    // Get current wallet balance
    const { data: wallet, error: walletError } = await supabase
      .from('wallet_balances')
      .select('credits')
      .eq('user_id', userId)
      .maybeSingle();

    if (walletError) {
      throw new Error(`Failed to fetch wallet: ${walletError.message}`);
    }

    const currentCredits = wallet?.credits ?? 0;
    logStep('Current balance', { currentCredits });

    if (currentCredits < creditCost) {
      logStep('Insufficient credits', { currentCredits, required: creditCost, shortfall: creditCost - currentCredits });
      return new Response(
        JSON.stringify({ 
          success: false, 
          error: 'Insufficient credits',
          currentCredits,
          required: creditCost,
          shortfall: creditCost - currentCredits
        }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Deduct credits from wallet
    const newBalance = currentCredits - creditCost;
    const { error: updateError } = await supabase
      .from('wallet_balances')
      .update({ 
        credits: newBalance,
        updated_at: new Date().toISOString()
      })
      .eq('user_id', userId);

    if (updateError) {
      throw new Error(`Failed to update wallet: ${updateError.message}`);
    }

    logStep('Credits deducted', { previousBalance: currentCredits, deducted: creditCost, newBalance });

    // Build description
    const txDescription = customDescription || `${action}${frequency ? ` (${frequency})` : ''} - ${creditCost} BANXX`;

    // Record the transaction
    const { error: txError } = await supabase
      .from('wallet_transactions')
      .insert({
        user_id: userId,
        type: 'debit',
        amount: 0,
        credits: creditCost,
        description: txDescription,
        reference_type: referenceType || action,
        reference_id: referenceId || null,
        claimed: true,
        claimed_at: new Date().toISOString(),
      });

    if (txError) {
      // Rollback the credit deduction if transaction recording fails
      logStep('CRITICAL: Transaction record failed, rolling back', { txError: txError.message });
      await supabase
        .from('wallet_balances')
        .update({ credits: currentCredits })
        .eq('user_id', userId);
      
      throw new Error(`Failed to record transaction: ${txError.message}`);
    }

    logStep('Transaction recorded successfully', { action, creditCost, newBalance });

    return new Response(
      JSON.stringify({ 
        success: true, 
        creditsSpent: creditCost,
        newBalance,
        message: `Successfully spent ${creditCost} BANXX credits for ${action}`
      }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    logStep('ERROR', { message: errorMessage });
    
    return new Response(
      JSON.stringify({ success: false, error: errorMessage }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
