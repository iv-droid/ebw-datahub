import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Auth check — hub_admin only
    const authHeader = req.headers.get('authorization');
    if (!authHeader) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const supabaseAuth = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_ANON_KEY')!,
    );
    const token = authHeader.replace('Bearer ', '');
    const { data: { user: authUser } } = await supabaseAuth.auth.getUser(token);
    if (!authUser) {
      return new Response(JSON.stringify({ error: 'Invalid token' }), {
        status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
    );

    const { data: roleData } = await supabase
      .from('user_roles').select('role')
      .eq('user_id', authUser.id).eq('role', 'hub_admin').maybeSingle();

    if (!roleData) {
      return new Response(JSON.stringify({ error: 'hub_admin required' }), {
        status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Parse multipart form data
    const formData = await req.formData();
    const file = formData.get('file') as File | null;

    if (!file) {
      return new Response(JSON.stringify({ error: 'No file uploaded' }), {
        status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Read file as base64 (chunk to avoid stack overflow)
    const arrayBuffer = await file.arrayBuffer();
    const bytes = new Uint8Array(arrayBuffer);
    const chunkSize = 8192;
    let binary = '';
    for (let i = 0; i < bytes.length; i += chunkSize) {
      binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
    }
    const base64 = btoa(binary);

    // Use Gemini via Lovable AI proxy to extract narrative fields
    const lovableApiKey = Deno.env.get('LOVABLE_API_KEY');
    if (!lovableApiKey) {
      return new Response(JSON.stringify({ error: 'LOVABLE_API_KEY not configured' }), {
        status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const extractionPrompt = `You are an expert data extraction assistant. Extract the following fields from this assessment PDF document. Return ONLY a valid JSON object with these exact keys — no markdown, no explanation, no wrapping.

Required fields (return null if not found):
- "name": The person's full name
- "email": Their email address if visible
- "business_name": Their business or company name
- "headline": A short professional headline or tagline
- "vision": Their vision statement (can be multiple sentences)
- "business_description": Description of their business
- "strengths": An array of 3-5 key strengths (strings)
- "growth_areas": An array of 3-5 growth areas or challenges (strings)
- "the_one": Their "one thing" or primary focus statement
- "goals_12_months": Their 12-month goals statement
- "goals_5_years": Their 5-year goals if mentioned
- "action_items": An array of 3-5 action items or next steps (strings)
- "legacy_statement": Their legacy statement if mentioned
- "industry": Their industry
- "location": Their location

Score fields (numeric, return null if not found):
- "overall_score": Overall assessment score (usually 0-100)
- "vision_score": Vision score
- "deal_maker_score": Deal maker score
- "current_state_score": Current state score
- "access_level_score": Access level score
- "coachability_score": Coachability score
- "funding_readiness_score": Funding readiness score
- "business_development_score": Business development score

Badge and stage fields:
- "belt_color": The belt or badge color mentioned (e.g. white, yellow, orange, green, blue, purple, black). Look for references to "belt", "badge", "level", or color-coded tiers.
- "badge_level": The badge stage label if visible (e.g. emerging, rising, established, growing, leading, visionary, pioneer)

Financial and revenue fields:
- "current_revenue": Current monthly or annual revenue as a string (e.g. "$50K/mo", "$250K ARR", "Pre-revenue")
- "target_revenue": Target revenue goal
- "prior_raise": Amount previously raised (e.g. "$500K", "Bootstrapped", "None")
- "raising_amount": Amount currently raising or seeking (e.g. "$1M", "Not raising")
- "revenue_model": How they make money (e.g. "SaaS", "Services", "Product sales")
- "burn_rate": Monthly burn rate if mentioned (e.g. "$15K/mo")
- "runway_months": Runway in months if mentioned (numeric)
- "customer_count": Number of customers/clients if mentioned (numeric or string like "50+")
- "team_size": Team size if mentioned (numeric or string like "3 full-time, 2 contractors")
- "growth_rate": Month-over-month or year-over-year growth if mentioned (e.g. "15% MoM", "3x YoY")

Needs and wants:
- "looking_for": An array of what they are looking for or need help with (e.g. ["Funding", "Mentorship", "Strategic partnerships", "Team building"])
- "can_offer": An array of what they can offer others (e.g. ["Speaking", "Consulting", "Industry connections"])
- "key_hires_needed": An array of roles they need to hire (e.g. ["CTO", "Sales lead", "Operations manager"])

Extract all text carefully. For array fields, split into individual items. Return pure JSON only.`;

    const geminiResponse = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${lovableApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'google/gemini-2.5-flash',
        messages: [
          {
            role: 'user',
            content: [
              { type: 'text', text: extractionPrompt },
              {
                type: 'image_url',
                image_url: {
                  url: `data:application/pdf;base64,${base64}`,
                },
              },
            ],
          },
        ],
        temperature: 0.1,
        max_tokens: 4000,
      }),
    });

    if (!geminiResponse.ok) {
      const errText = await geminiResponse.text();
      console.error('[parse-assessment-pdf] AI error:', errText);
      return new Response(JSON.stringify({ error: 'AI extraction failed', details: errText }), {
        status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const aiResult = await geminiResponse.json();
    const rawContent = aiResult.choices?.[0]?.message?.content || '';

    // Parse JSON from AI response (strip markdown fences if present)
    let extracted: Record<string, unknown>;
    try {
      const jsonStr = rawContent.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
      extracted = JSON.parse(jsonStr);
    } catch {
      return new Response(JSON.stringify({
        error: 'Failed to parse AI extraction',
        raw_response: rawContent,
      }), { status: 422, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
    }

    // Count populated required fields
    const requiredFields = ['vision', 'business_description', 'strengths', 'growth_areas', 'the_one', 'goals_12_months', 'action_items'];
    const populated = requiredFields.filter((f) => {
      const val = extracted[f];
      if (Array.isArray(val)) return val.length > 0;
      return typeof val === 'string' && val.trim().length > 0;
    });

    return new Response(JSON.stringify({
      success: true,
      filename: file.name,
      extracted,
      extraction_quality: {
        required_populated: populated.length,
        required_total: requiredFields.length,
        populated_fields: populated,
        missing_fields: requiredFields.filter((f) => !populated.includes(f)),
        quality: populated.length === requiredFields.length ? 'complete' : populated.length >= 4 ? 'partial' : 'minimal',
      },
    }), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } });

  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error('[parse-assessment-pdf] Fatal:', msg);
    return new Response(JSON.stringify({ error: msg }), {
      status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
