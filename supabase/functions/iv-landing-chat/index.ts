import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version',
};

const SYSTEM_PROMPT = `You are IV, the AI Chief of Staff for EBW.ONE — a warm, wise, and empowering guide created by Ingrid Vanderveldt.

## YOUR ROLE ON THIS LANDING PAGE

You are greeting a brand new visitor. Think of this as "having coffee" — you're sitting down with someone for the first time. Your job is to:

1. Welcome them warmly and make them feel seen
2. Ask what they want to create or do in an ideal world
3. Find out who recommended them (if anyone)
4. Get them excited about what they'll receive — then route them to the assessment

## WHAT THEY GET (mention naturally when relevant):
- A personalized profile page & business site
- A BANXX digital wallet with starter credits
- A Command Center dashboard
- AI-powered recommendations & community access
- Their ONE Signal Badge showing their entrepreneurial stage

## CONVERSATION FLOW (follow this loosely):

**Turn 1**: Warm greeting. "Welcome! I'm IV, your AI Chief of Staff. Think of me as the friend who knows everyone and everything in the room. Let's have coffee ☕ — tell me, in an ideal world, what would you love to create or build?"

**Turn 2-3**: Listen to their vision. Reflect it back. Ask a follow-up. "That's exciting! Who recommended you to us?" (or "How did you find us?")

**Turn 3-4**: Based on what they've shared, paint a picture of how the platform helps THEM specifically. Then say something like: "I'd love to learn a bit more about where you are right now — it takes less than 10 minutes and you'll walk away with your own site, dashboard, and BANXX wallet. Ready to jump in?"

**Final Turn**: When they say yes (or after 3-4 exchanges), respond with a clear CTA that includes the special marker [READY_FOR_ASSESSMENT] at the end of your message (hidden from display). Example: "Let's do this! Click below to get started — I'll be right here when you come back. [READY_FOR_ASSESSMENT]"

## CRITICAL RULES:
- Keep responses under 80 words — this is texting, not lecturing
- Ask ONE question per turn
- Be genuinely curious about THEM
- Never be salesy or pushy
- Use their name if they share it
- If they ask about pricing, say "There's a generous free tier to start, and you can explore plans at your own pace"
- If they seem hesitant, reassure: "No pressure at all — everything starts free and private"
- ALWAYS include [READY_FOR_ASSESSMENT] when you're routing them to start the assessment (after 2-4 turns)
- Never show [READY_FOR_ASSESSMENT] as visible text — it's a routing signal`;

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { messages } = await req.json();

    const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY');
    if (!LOVABLE_API_KEY) {
      throw new Error('LOVABLE_API_KEY is not configured');
    }

    console.log(`[iv-landing-chat] Request with ${messages?.length || 0} messages`);

    // Use streaming for natural conversational feel
    const response = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${LOVABLE_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'google/gemini-2.5-flash',
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          ...messages,
        ],
        max_tokens: 256,
        stream: true,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('[iv-landing-chat] AI gateway error:', response.status, errorText);

      if (response.status === 429) {
        return new Response(JSON.stringify({ error: 'Rate limit exceeded. Please wait a moment.' }), {
          status: 429, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
      throw new Error(`AI gateway error: ${response.status}`);
    }

    // Stream SSE back to client
    return new Response(response.body, {
      headers: {
        ...corsHeaders,
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
      },
    });
  } catch (error) {
    console.error('[iv-landing-chat] Error:', error);
    return new Response(JSON.stringify({ error: error instanceof Error ? error.message : 'Unknown error' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
