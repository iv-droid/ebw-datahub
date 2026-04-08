import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY is not configured");

    const { assessmentData, badge, tone } = await req.json();

    const systemPrompt = `You are a premium brand copywriter for EBW.ONE, a business intelligence platform for entrepreneurs. 
Your job: transform raw assessment answers into polished, emotionally compelling landing page copy.

TONE: ${tone || 'professional'}
- Professional = clean, authoritative, trustworthy
- Bold = confident, direct, high-energy
- Warm = approachable, empathetic, inviting
- Elegant = refined, sophisticated, luxurious
- Creative = imaginative, expressive, unique
- Minimal = concise, powerful, less-is-more
- Premium = exclusive, high-end, aspirational

RULES:
- Write like a top copywriter, not a chatbot
- Be specific to the person's actual business—never generic
- Headlines should be memorable and compelling, not just descriptive
- Every section should feel intentional and polished
- Use the person's name and business details naturally
- The "about" body should be 2-3 sentences max, punchy and human
- Offer items need real names and compelling 1-sentence descriptions
- The differentiators section should feel like genuine competitive advantages
- CTA should match the user's desired action and feel urgent but not pushy

Return a JSON object using the tool provided.`;

    const userPrompt = `Create premium landing page copy for this entrepreneur:

NAME: ${assessmentData.name || 'Entrepreneur'}
BUSINESS: ${assessmentData.company || 'Their business'}
HEADLINE INPUT: ${assessmentData.site_headline || 'none provided'}
WHAT THEY DO: ${assessmentData.what_they_do || assessmentData.differentiator || 'not specified'}
WHO THEY SERVE: ${assessmentData.ideal_customer || 'not specified'}
WHAT MAKES THEM DIFFERENT: ${assessmentData.differentiator || 'not specified'}
PRIMARY SERVICES: ${assessmentData.primary_services || 'not specified'}
SUPERPOWER: ${assessmentData.superpower || 'not specified'}
BADGE LEVEL: ${badge || 'emerging'}
DESIRED CTA: ${assessmentData.primary_cta || 'contact'}
BIGGEST CHALLENGE: ${assessmentData.biggest_challenge || 'not specified'}
JOURNEY STAGE: ${assessmentData.journey_stage || 'not specified'}`;

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
        tools: [
          {
            type: "function",
            function: {
              name: "generate_site_content",
              description: "Generate structured premium landing page content",
              parameters: {
                type: "object",
                properties: {
                  hero: {
                    type: "object",
                    properties: {
                      headline: { type: "string", description: "Compelling 5-10 word headline" },
                      subheadline: { type: "string", description: "1-2 sentence value proposition" },
                      cta_text: { type: "string", description: "CTA button text, 2-4 words" },
                      image_prompt: { type: "string", description: "A vivid 1-sentence visual description for generating a hero background image that represents the entrepreneur's business. Should be professional and aspirational." },
                    },
                    required: ["headline", "subheadline", "cta_text"],
                  },
                  about: {
                    type: "object",
                    properties: {
                      title: { type: "string", description: "Section title, e.g. 'The Mission'" },
                      body: { type: "string", description: "2-3 punchy sentences about who they are and what they do" },
                      highlights: {
                        type: "array",
                        items: { type: "string" },
                        description: "3-4 short highlight phrases (strengths, credentials, differentiators)",
                      },
                    },
                    required: ["title", "body", "highlights"],
                  },
                  offer: {
                    type: "object",
                    properties: {
                      title: { type: "string", description: "Section title for services/offers" },
                      description: { type: "string", description: "Brief intro to their services" },
                      items: {
                        type: "array",
                        items: {
                          type: "object",
                          properties: {
                            name: { type: "string", description: "Polished service/offer name" },
                            description: { type: "string", description: "1 sentence compelling description" },
                          },
                          required: ["name", "description"],
                        },
                        description: "2-4 service/offer items",
                      },
                    },
                    required: ["title", "items"],
                  },
                  differentiators: {
                    type: "object",
                    properties: {
                      title: { type: "string", description: "Section title like 'Why Work With Me'" },
                      items: {
                        type: "array",
                        items: {
                          type: "object",
                          properties: {
                            title: { type: "string", description: "Short differentiator title" },
                            description: { type: "string", description: "1 sentence explanation" },
                          },
                          required: ["title", "description"],
                        },
                        description: "3-4 differentiator items",
                      },
                    },
                    required: ["title", "items"],
                  },
                  cta: {
                    type: "object",
                    properties: {
                      headline: { type: "string", description: "Compelling closing headline" },
                      body: { type: "string", description: "1-2 sentences that create urgency" },
                      button_text: { type: "string", description: "CTA button text" },
                    },
                    required: ["headline", "body", "button_text"],
                  },
                },
                required: ["hero", "about", "offer", "differentiators", "cta"],
                additionalProperties: false,
              },
            },
          },
        ],
        tool_choice: { type: "function", function: { name: "generate_site_content" } },
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: "Rate limited, please try again shortly" }), {
          status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (response.status === 402) {
        return new Response(JSON.stringify({ error: "AI credits exhausted" }), {
          status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const text = await response.text();
      console.error("AI gateway error:", response.status, text);
      return new Response(JSON.stringify({ error: "AI enrichment failed", fallback: true }), {
        status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const result = await response.json();
    const toolCall = result.choices?.[0]?.message?.tool_calls?.[0];

    if (!toolCall?.function?.arguments) {
      console.error("No tool call in response:", JSON.stringify(result));
      return new Response(JSON.stringify({ error: "AI did not return structured content", fallback: true }), {
        status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const siteContent = JSON.parse(toolCall.function.arguments);

    return new Response(JSON.stringify({ success: true, site_content: siteContent }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("enrich-site-content error:", e);
    return new Response(
      JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error", fallback: true }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
