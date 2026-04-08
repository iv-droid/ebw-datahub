import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

const logStep = (step: string, details?: Record<string, unknown>) => {
  const detailsStr = details ? ` - ${JSON.stringify(details)}` : '';
  console.log(`[TEXT-TO-SPEECH] ${step}${detailsStr}`);
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders })
  }

  try {
    logStep('Function started');
    
    const OPENAI_API_KEY = Deno.env.get('OPENAI_API_KEY')
    if (!OPENAI_API_KEY) {
      throw new Error('OPENAI_API_KEY is not configured')
    }

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    // Get authenticated user
    const authHeader = req.headers.get('Authorization');
    let userId: string | null = null;

    if (authHeader) {
      const token = authHeader.replace('Bearer ', '');
      const { data: userData } = await supabase.auth.getUser(token);
      userId = userData.user?.id || null;
    }

    logStep('User check', { userId: userId || 'anonymous' });

    const { text, voice = 'nova' } = await req.json();
    
    if (!text) {
      throw new Error('No text provided');
    }

    logStep('Text received', { textLength: text.length, voice });

    // Get credit cost from ecosystem_config
    let creditCost = 1; // Default
    const { data: configData } = await supabase
      .from('ecosystem_config')
      .select('config_value')
      .eq('config_key', 'credit_burn_voice_output')
      .maybeSingle();
    
    if (configData?.config_value?.amount !== undefined) {
      creditCost = configData.config_value.amount;
    }
    logStep('Credit cost', { creditCost });

    // Deduct credits if user is authenticated and cost > 0
    if (userId && creditCost > 0) {
      const { data: wallet } = await supabase
        .from('wallet_balances')
        .select('credits')
        .eq('user_id', userId)
        .maybeSingle();

      const currentCredits = wallet?.credits ?? 0;
      logStep('Current balance', { currentCredits });

      if (currentCredits < creditCost) {
        logStep('Insufficient credits');
        return new Response(
          JSON.stringify({ 
            error: 'Insufficient credits for voice output',
            required: creditCost,
            current: currentCredits
          }),
          { status: 402, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      // Deduct credits
      const newBalance = currentCredits - creditCost;
      await supabase
        .from('wallet_balances')
        .update({ credits: newBalance, updated_at: new Date().toISOString() })
        .eq('user_id', userId);

      // Record transaction
      await supabase
        .from('wallet_transactions')
        .insert({
          user_id: userId,
          type: 'credit_spend',
          amount: 0,
          credits: -creditCost,
          description: 'Voice Output (Text-to-Speech)',
          reference_type: 'voice_output',
          claimed: true,
          claimed_at: new Date().toISOString(),
        });

      logStep('Credits deducted', { deducted: creditCost, newBalance });
    }

    const response = await fetch('https://api.openai.com/v1/audio/speech', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${OPENAI_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'tts-1',
        input: text,
        voice: voice,
        response_format: 'mp3',
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('OpenAI TTS error:', response.status, errorText);
      throw new Error(`OpenAI TTS error: ${response.status}`);
    }

    // Return base64 encoded audio for easier client handling
    const audioBuffer = await response.arrayBuffer();
    const base64Audio = btoa(String.fromCharCode(...new Uint8Array(audioBuffer)));
    
    logStep('Audio generated', { size: audioBuffer.byteLength });

    return new Response(
      JSON.stringify({ audioContent: base64Audio }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    const err = error instanceof Error ? error : new Error('Unknown error');
    console.error('Error in text-to-speech function:', err);
    return new Response(
      JSON.stringify({ error: err.message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
