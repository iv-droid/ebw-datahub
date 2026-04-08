import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  // Handle CORS preflight
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const ELEVENLABS_API_KEY = Deno.env.get("ELEVENLABS_API_KEY");
    const SUPABASE_URL = Deno.env.get("SUPABASE_URL");
    const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

    if (!ELEVENLABS_API_KEY) {
      throw new Error("ELEVENLABS_API_KEY not configured");
    }

    // Get auth token from request
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      throw new Error("No authorization header");
    }

    // Create Supabase client with user's auth
    const supabase = createClient(SUPABASE_URL!, SUPABASE_SERVICE_ROLE_KEY!);

    // Parse request body
    const formData = await req.formData();
    const audioFile = formData.get("audio") as File;
    const transcriptId = formData.get("transcriptId") as string;
    const userId = formData.get("userId") as string;

    if (!audioFile) {
      throw new Error("No audio file provided");
    }

    console.log(`Processing transcription for ${audioFile.name}, size: ${audioFile.size}`);

    // Update status to processing
    if (transcriptId) {
      await supabase
        .from("video_transcripts")
        .update({ status: "processing" })
        .eq("id", transcriptId);
    }

    // Prepare form data for ElevenLabs
    const apiFormData = new FormData();
    apiFormData.append("file", audioFile);
    apiFormData.append("model_id", "scribe_v2");
    apiFormData.append("tag_audio_events", "true");
    apiFormData.append("diarize", "true");

    // Call ElevenLabs Speech-to-Text API
    const response = await fetch("https://api.elevenlabs.io/v1/speech-to-text", {
      method: "POST",
      headers: {
        "xi-api-key": ELEVENLABS_API_KEY,
      },
      body: apiFormData,
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("ElevenLabs API error:", response.status, errorText);
      
      // Update status to failed
      if (transcriptId) {
        await supabase
          .from("video_transcripts")
          .update({ 
            status: "failed",
            error_message: `Transcription failed: ${response.status}`
          })
          .eq("id", transcriptId);
      }
      
      throw new Error(`ElevenLabs API error: ${response.status}`);
    }

    const transcriptionData = await response.json();
    console.log("Transcription complete, text length:", transcriptionData.text?.length);

    // Extract key points and summary from the transcript
    const transcript = transcriptionData.text || "";
    
    // Simple key point extraction (words with timestamps)
    const keyPoints = transcriptionData.words?.slice(0, 20).map((w: any) => ({
      text: w.text,
      start: w.start,
      end: w.end,
      speaker: w.speaker,
    })) || [];

    // Update the transcript record with results
    if (transcriptId) {
      await supabase
        .from("video_transcripts")
        .update({
          status: "completed",
          transcript: transcript,
          key_points: keyPoints,
          processed_at: new Date().toISOString(),
        })
        .eq("id", transcriptId);
    }

    return new Response(
      JSON.stringify({
        success: true,
        transcript: transcript,
        words: transcriptionData.words,
        keyPoints: keyPoints,
        audioEvents: transcriptionData.audio_events,
      }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  } catch (error) {
    console.error("Transcription error:", error);
    
    return new Response(
      JSON.stringify({
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
      }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});
