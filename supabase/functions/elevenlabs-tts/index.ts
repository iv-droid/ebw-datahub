import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import { encode as base64Encode } from "https://deno.land/std@0.168.0/encoding/base64.ts"

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

const logStep = (step: string, details?: Record<string, unknown>) => {
  const detailsStr = details ? ` - ${JSON.stringify(details)}` : '';
  console.log(`[ELEVENLABS-TTS] ${step}${detailsStr}`);
};

// Default voice: George - professional, warm voice
const DEFAULT_VOICE_ID = 'JBFqnCBsd6RMkjVDRZzb';

// Voice mapping from OpenAI-style names to ElevenLabs voice IDs
const VOICE_MAP: Record<string, string> = {
  'nova': 'EXAVITQu4vr4xnSDxMaL',      // Sarah - similar warm female voice
  'alloy': 'onwK4e9ZLuTAKqWW03F9',     // Daniel - neutral male
  'echo': 'cjVigY5qzO86Huf0OWal',      // Eric - clear male
  'fable': 'XrExE9yKIg1WjnnlVkGX',     // Matilda - expressive female
  'onyx': 'nPczCjzI2devNBz1zQrb',      // Brian - deep male
  'shimmer': 'pFZP5JQG7iQjIQuC4Bku',   // Lily - soft female
  // Direct ElevenLabs voice IDs also supported
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders })
  }

  try {
    logStep('Function started');
    
    const ELEVENLABS_API_KEY = Deno.env.get('ELEVENLABS_API_KEY')
    if (!ELEVENLABS_API_KEY) {
      throw new Error('ELEVENLABS_API_KEY is not configured')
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
          description: 'Voice Output (ElevenLabs TTS)',
          reference_type: 'voice_output',
          claimed: true,
          claimed_at: new Date().toISOString(),
        });

      logStep('Credits deducted', { deducted: creditCost, newBalance });
    }

    // Resolve voice ID - check if it's a mapped name or direct ID
    const voiceId = VOICE_MAP[voice.toLowerCase()] || voice || DEFAULT_VOICE_ID;
    logStep('Using voice', { voiceId });

    const response = await fetch(
      `https://api.elevenlabs.io/v1/text-to-speech/${voiceId}?output_format=mp3_44100_128`,
      {
        method: 'POST',
        headers: {
          'xi-api-key': ELEVENLABS_API_KEY,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          text,
          model_id: 'eleven_multilingual_v2',
          voice_settings: {
            stability: 0.5,
            similarity_boost: 0.75,
            style: 0.5,
            use_speaker_boost: true,
          },
        }),
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      console.error('ElevenLabs TTS error:', response.status, errorText);
      
      // Refund credits on failure
      if (userId && creditCost > 0) {
        const { data: wallet } = await supabase
          .from('wallet_balances')
          .select('credits')
          .eq('user_id', userId)
          .maybeSingle();
        
        const currentCredits = wallet?.credits ?? 0;
        await supabase
          .from('wallet_balances')
          .update({ credits: currentCredits + creditCost, updated_at: new Date().toISOString() })
          .eq('user_id', userId);
        
        await supabase
          .from('wallet_transactions')
          .insert({
            user_id: userId,
            type: 'credit_refund',
            amount: 0,
            credits: creditCost,
            description: 'Voice Output Refund (Service Error)',
            reference_type: 'voice_output_refund',
            claimed: true,
            claimed_at: new Date().toISOString(),
          });
        
        logStep('Credits refunded due to failure', { refunded: creditCost });
      }
      
      throw new Error(`ElevenLabs TTS error: ${response.status}`);
    }

    // Return base64 encoded audio for easier client handling
    const audioBuffer = await response.arrayBuffer();
    const base64Audio = base64Encode(audioBuffer);
    
    logStep('Audio generated', { size: audioBuffer.byteLength });

    return new Response(
      JSON.stringify({ audioContent: base64Audio }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    const err = error instanceof Error ? error : new Error('Unknown error');
    console.error('Error in elevenlabs-tts function:', err);
    return new Response(
      JSON.stringify({ error: err.message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
