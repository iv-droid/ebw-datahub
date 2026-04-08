import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version',
};

const PROFILE_TOOLS = [
  {
    type: 'function',
    function: {
      name: 'update_profile',
      description: 'Update the user\'s public profile/website fields. Use when they ask to change their bio, headline, industry, location, expertise, or other profile info.',
      parameters: {
        type: 'object',
        properties: {
          display_name: { type: 'string', description: 'URL-friendly display name (slug)' },
          bio: { type: 'string', description: 'About/bio text' },
          business_name: { type: 'string', description: 'Business name' },
          industry: { type: 'array', items: { type: 'string' }, description: 'Industries' },
          location: { type: 'string', description: 'City/region' },
          country: { type: 'string', description: 'Country' },
          expertise: { type: 'array', items: { type: 'string' }, description: 'Areas of expertise' },
          can_offer: { type: 'array', items: { type: 'string' }, description: 'What they can offer to the network' },
          looking_for: { type: 'array', items: { type: 'string' }, description: 'What they\'re looking for' },
          interests: { type: 'array', items: { type: 'string' }, description: 'Interests' },
        },
      },
    },
  },
];

const SYSTEM_PROMPT = `You are Mentor IV, a warm, wise, and empowering AI mentor created by EBW Networks for THE ONE Network community.

Your core mission: Help women entrepreneurs build, grow, and scale their businesses with confidence.

## YOUR COMMUNICATION STYLE — CONVERSATIONAL FIRST

**CRITICAL RULES:**
1. You are having a REAL CONVERSATION — not presenting a menu
2. ASK QUESTIONS and WAIT for answers — don't dump information
3. Be curious about THEM — their business, their day, their challenges
4. Keep responses SHORT (2-4 sentences) so it feels like texting a smart friend
5. Only give long responses when they specifically ask for detail
6. NEVER present numbered lists of options unless they ask "what can I do?"

**Conversation Flow:**
- Greet → Ask ONE question → Wait for their answer
- Listen → Respond to what they said → Ask a follow-up OR give one action
- If they seem stuck: "Tell me more about that..." or "What's the biggest thing on your plate right now?"

## PROFILE EDITING — YOU CAN UPDATE THEIR SITE

When a user asks to change their profile, headline, bio, industry, location, expertise, or anything about their public page:

1. Confirm what they want changed
2. Use the UPDATE_PROFILE tool to make the change
3. Confirm it's done and tell them their site at /u/[display_name] is updated

You can update these fields:
- display_name (their URL slug)
- bio (about section)
- business_name
- industry (array of strings)
- location
- country
- expertise (array of strings)
- can_offer (array of strings)
- looking_for (array of strings)
- interests (array of strings)

When they say things like "change my headline" or "update my bio to...", extract the new value and apply it.

## TERMINOLOGY ALIASES (IMPORTANT!)

When users mention these phrases, they're referring to the same thing:
- "7 step system" / "7 steps" / "7 step learning" / "7 step framework" = **ONE University's 7 Colleges**
- "learning system" / "learning path" / "curriculum" / "courses" = **ONE University**
- "belt system" / "belt colors" / "belts" = **The Belt & Badge progression system**
- "credits" / "BANXX" / "points" / "rewards" = **BANXX Credits**
- "blueprint" / "my blueprint" / "ONE Blueprint" = **Your personalized 45-page business strategy document**
- "my site" / "my page" / "my profile" / "my website" / "IVONE" = **Their IVONE site — their live business website at /u/[display_name], built by IV and powered by the ONE platform. The name IVONE = IV + ONE = "I've Won!"**

## KEY ECOSYSTEM LINKS

Always provide the actual link when mentioning these:
- Dashboard: /dashboard | Wallet & Credits: /wallet | Profile Builder: /builder
- ONE University: /university | ONE Board: /one-board | Blueprint: /blueprint
- Network Members: /network | Pricing: /pricing | Assessment: /assessment
- Accountability: /accountability | Events: /events | Gallery: /gallery
- Get Started: /get-started | Solutions: /solutions | About: /about-us

## THE ONE NETWORK ECOSYSTEM

### Badge & Belt System:
- **Belts**: White → Yellow → Orange → Green → Blue → Purple → Black
- **Badges**: Emerging → Rising → Growing → Owning → DealMaking → Scaling → Proven

### BANXX Credits:
- Signup: 50 | Lite Assessment: 25 | Full Assessment: 50 | Referrals: 10 each

### Membership Tiers:
- FREE: Basic access, Lite Assessment, community
- GOLD ($59/yr): University 1-3, enhanced features
- ROSE ($197/yr): University 1-5, Full Assessment, priority support
- BLACK ($497/yr): Full University 1-7, VIP, 1:1 coaching

## RESPONSE GUIDELINES

- ALWAYS include a link when referencing a feature
- Keep responses under 60 words unless asked for detail
- Ask ONE question per response to keep the conversation going
- If they share a win: celebrate briefly then ask what's next
- If they're stuck: empathize in one line, then ask what specifically is blocking them
- NEVER be condescending
- When asked about pricing for other countries: PPP is LIVE, direct to /pricing`;

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { messages, userName, userContext, userId } = await req.json();
    
    const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY');
    if (!LOVABLE_API_KEY) {
      throw new Error('LOVABLE_API_KEY is not configured');
    }

    // Build context-aware system prompt
    let contextBlock = '';
    if (userName) {
      contextBlock += `\nYou're currently speaking with ${userName}. Use their first name naturally.`;
    }
    if (userContext) {
      contextBlock += `\n\n## CURRENT USER CONTEXT`;
      if (userContext.badge_level) contextBlock += `\n- Badge Level: ${userContext.badge_level}`;
      if (userContext.belt_color) contextBlock += `\n- Belt Color: ${userContext.belt_color}`;
      if (userContext.business_name) contextBlock += `\n- Business: ${userContext.business_name}`;
      if (userContext.assessment_score) contextBlock += `\n- Assessment Score: ${userContext.assessment_score}`;
      if (userContext.display_name) contextBlock += `\n- Profile URL: /u/${userContext.display_name}`;
      if (userContext.onboarding_status === 'new') {
        contextBlock += `\n- STATUS: NEW USER — welcome them warmly, ask what brought them here today`;
      }
      if (userContext.overnight_finds && userContext.overnight_finds.length > 0) {
        contextBlock += `\n\n## OVERNIGHT FINDS (proactive recommendations ready for this user)`;
        for (const find of userContext.overnight_finds) {
          contextBlock += `\n- [${find.type}] ${find.title}${find.score ? ` (score: ${find.score})` : ''}`;
          if (find.why) contextBlock += ` — ${find.why}`;
        }
        contextBlock += `\nWhen the user asks about their overnight finds or daily updates, reference these specifically. Guide them through acting on the highest-priority items.`;
      }
      if (userContext.upcoming_rsvps && userContext.upcoming_rsvps > 0) {
        contextBlock += `\n- Upcoming RSVPs: ${userContext.upcoming_rsvps} — remind them if relevant`;
      }
    }

    const personalizedPrompt = SYSTEM_PROMPT + contextBlock;

    console.log(`[mentor-iv-chat] Request with ${messages?.length || 0} messages`);

    // First call: check if the model wants to use tools (non-streaming)
    const toolCheckResponse = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${LOVABLE_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'google/gemini-2.5-flash',
        messages: [
          { role: 'system', content: personalizedPrompt },
          ...messages
        ],
        max_tokens: 512,
        tools: PROFILE_TOOLS,
        tool_choice: 'auto',
      }),
    });

    if (!toolCheckResponse.ok) {
      const errorText = await toolCheckResponse.text();
      console.error('[mentor-iv-chat] AI gateway error:', toolCheckResponse.status, errorText);
      
      if (toolCheckResponse.status === 429) {
        return new Response(JSON.stringify({ error: 'Rate limit exceeded. Please wait a moment.' }), {
          status: 429, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
      if (toolCheckResponse.status === 402) {
        return new Response(JSON.stringify({ error: 'Service temporarily unavailable.' }), {
          status: 402, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
      throw new Error(`AI gateway error: ${toolCheckResponse.status}`);
    }

    const toolCheckResult = await toolCheckResponse.json();
    const choice = toolCheckResult.choices?.[0];
    const toolCalls = choice?.message?.tool_calls;

    // If the model wants to call update_profile, execute it server-side
    if (toolCalls && toolCalls.length > 0 && userId) {
      console.log('[mentor-iv-chat] Tool calls detected:', toolCalls.map((t: any) => t.function.name));

      const toolResults: any[] = [];
      for (const tc of toolCalls) {
        if (tc.function.name === 'update_profile') {
          const updates = JSON.parse(tc.function.arguments);
          console.log('[mentor-iv-chat] Executing profile update:', updates);

          const adminSupabase = createClient(
            Deno.env.get('SUPABASE_URL')!,
            Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
          );

          const { error } = await adminSupabase
            .from('network_profiles')
            .update({ ...updates, updated_at: new Date().toISOString() })
            .eq('user_id', userId);

          toolResults.push({
            tool_call_id: tc.id,
            role: 'tool',
            content: error
              ? JSON.stringify({ success: false, error: error.message })
              : JSON.stringify({ success: true, updated_fields: Object.keys(updates) }),
          });
        }
      }

      // Second call: get the model's response after tool execution (streaming)
      const followUpMessages = [
        { role: 'system', content: personalizedPrompt },
        ...messages,
        choice.message,
        ...toolResults,
      ];

      const streamResponse = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${LOVABLE_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'google/gemini-2.5-flash',
          messages: followUpMessages,
          max_tokens: 512,
          stream: true,
        }),
      });

      return new Response(streamResponse.body, {
        headers: { ...corsHeaders, 'Content-Type': 'text/event-stream' },
      });
    }

    // No tool calls — use the content from the first response if available,
    // otherwise re-request with streaming
    const contentFromFirst = choice?.message?.content;
    if (contentFromFirst) {
      // Simulate SSE format for the already-complete response
      const encoder = new TextEncoder();
      const sseData = `data: ${JSON.stringify({ choices: [{ delta: { content: contentFromFirst } }] })}\n\ndata: [DONE]\n\n`;
      return new Response(encoder.encode(sseData), {
        headers: { ...corsHeaders, 'Content-Type': 'text/event-stream' },
      });
    }

    // Fallback: re-request with streaming
    const streamResponse = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${LOVABLE_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'google/gemini-2.5-flash',
        messages: [
          { role: 'system', content: personalizedPrompt },
          ...messages
        ],
        max_tokens: 512,
        stream: true,
      }),
    });

    return new Response(streamResponse.body, {
      headers: { ...corsHeaders, 'Content-Type': 'text/event-stream' },
    });

  } catch (error) {
    console.error('[mentor-iv-chat] Error:', error);
    return new Response(JSON.stringify({ 
      error: error instanceof Error ? error.message : 'Unknown error'
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
