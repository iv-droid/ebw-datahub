import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

const logStep = (step: string, details?: Record<string, unknown>) => {
  const detailsStr = details ? ` - ${JSON.stringify(details)}` : '';
  console.log(`[ELEVENLABS-STT] ${step}${detailsStr}`);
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

    // Get credit cost from ecosystem_config
    let creditCost = 2; // Default for STT
    const { data: configData } = await supabase
      .from('ecosystem_config')
      .select('config_value')
      .eq('config_key', 'credit_burn_voice_input')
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
            error: 'Insufficient credits for voice input',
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
          description: 'Voice Input (ElevenLabs STT)',
          reference_type: 'voice_input',
          claimed: true,
          claimed_at: new Date().toISOString(),
        });

      logStep('Credits deducted', { deducted: creditCost, newBalance });
    }

    // Parse the request body - can be FormData or JSON with base64 audio
    let audioBlob: Blob;
    let audioFormat = 'webm';
    const contentType = req.headers.get('content-type') || '';
    
    if (contentType.includes('multipart/form-data')) {
      const formData = await req.formData();
      const audioFile = formData.get('audio') as File;
      if (!audioFile) {
        throw new Error('No audio file provided');
      }
      audioBlob = audioFile;
      // Detect format from file type
      if (audioFile.type.includes('mp4') || audioFile.type.includes('m4a')) {
        audioFormat = 'mp4';
      } else if (audioFile.type.includes('ogg')) {
        audioFormat = 'ogg';
      }
    } else {
      // JSON with base64 audio
      const body = await req.json();
      const { audio, mimeType } = body;
      if (!audio) {
        throw new Error('No audio data provided');
      }
      // Detect format from mime type
      if (mimeType?.includes('mp4') || mimeType?.includes('m4a')) {
        audioFormat = 'mp4';
      } else if (mimeType?.includes('ogg')) {
        audioFormat = 'ogg';
      }
      // Decode base64 to blob
      const binaryString = atob(audio);
      const bytes = new Uint8Array(binaryString.length);
      for (let i = 0; i < binaryString.length; i++) {
        bytes[i] = binaryString.charCodeAt(i);
      }
      const detectedMimeType = mimeType || `audio/${audioFormat}`;
      audioBlob = new Blob([bytes], { type: detectedMimeType });
    }

    logStep('Audio received', { size: audioBlob.size, format: audioFormat });

    // Prepare the request to ElevenLabs Speech-to-Text
    const elevenLabsFormData = new FormData();
    const fileExtension = audioFormat === 'mp4' ? 'm4a' : audioFormat;
    elevenLabsFormData.append('file', audioBlob, `audio.${fileExtension}`);
    elevenLabsFormData.append('model_id', 'scribe_v1');
    elevenLabsFormData.append('tag_audio_events', 'false');
    elevenLabsFormData.append('diarize', 'false');

    // Send to ElevenLabs with retry for rate limits
    let response: Response | null = null;
    let lastError: string | null = null;
    const maxRetries = 5;
    
    for (let attempt = 0; attempt < maxRetries; attempt++) {
      if (attempt > 0) {
        // Wait before retry (exponential backoff: 3s, 6s, 12s, 24s)
        const waitMs = Math.pow(2, attempt) * 3000;
        logStep('Rate limited, retrying', { attempt, waitMs, maxRetries });
        await new Promise(resolve => setTimeout(resolve, waitMs));
      }
      
      // Re-create FormData for each attempt (required by fetch)
      const retryFormData = new FormData();
      retryFormData.append('file', audioBlob, `audio.${fileExtension}`);
      retryFormData.append('model_id', 'scribe_v1');
      retryFormData.append('tag_audio_events', 'false');
      retryFormData.append('diarize', 'false');
      
      response = await fetch('https://api.elevenlabs.io/v1/speech-to-text', {
        method: 'POST',
        headers: {
          'xi-api-key': ELEVENLABS_API_KEY,
        },
        body: retryFormData,
      });

      if (response.ok) {
        break;
      }
      
      if (response.status === 429) {
        lastError = 'Rate limited';
        continue; // Retry on rate limit
      }
      
      // Other errors - don't retry
      const errorText = await response.text();
      console.error('ElevenLabs STT error:', response.status, errorText);
      throw new Error(`ElevenLabs STT error: ${response.status}`);
    }

    if (!response || !response.ok) {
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
            description: 'Voice Input Refund (Service Unavailable)',
            reference_type: 'voice_input_refund',
            claimed: true,
            claimed_at: new Date().toISOString(),
          });
        
        logStep('Credits refunded due to failure', { refunded: creditCost });
      }
      
      throw new Error('Voice service is temporarily busy. Please try again in a moment.');
    }

    const data = await response.json();
    logStep('Transcription complete', { textLength: data.text?.length });

    return new Response(
      JSON.stringify({ text: data.text }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    const err = error instanceof Error ? error : new Error('Unknown error');
    console.error('Error in elevenlabs-stt function:', err);
    return new Response(
      JSON.stringify({ error: err.message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
