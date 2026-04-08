import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const PERPLEXITY_API_KEY = Deno.env.get('PERPLEXITY_API_KEY');

interface MarketLandscapeRequest {
  action: 'get_market_landscape_summary' | 'compare_positioning_language';
  query?: string;
  geography?: string;
  timeframe?: string;
  user_description?: string;
  category?: string;
}

// Bounded, templated queries - no free-form browsing
function buildMarketLandscapePrompt(query: string, geography?: string, timeframe?: string): string {
  const geoContext = geography ? ` in ${geography}` : '';
  const timeContext = timeframe || 'current/recent';
  
  return `You are a neutral market research assistant. Analyze the following category or solution area and provide ONLY factual, observable patterns from the market. Do NOT provide advice, recommendations, or judgments.

Category/Solution: "${query}"${geoContext}
Timeframe: ${timeContext}

Provide a structured analysis with:
1. A brief neutral summary (2-3 sentences) of how this space is typically described in the market
2. List 5-7 common descriptors or phrases used by companies in this space
3. List 2-3 potential differentiation gaps (areas that seem underserved or less commonly addressed)

IMPORTANT GUARDRAILS:
- Present all findings as "observed patterns" or "commonly seen" language
- Do NOT claim anything as fact or guarantee
- Do NOT provide investment, legal, or financial advice
- Do NOT make claims about market leadership or first-mover status
- Frame everything as context for the user to consider

Format your response as JSON with this structure:
{
  "summary": "string",
  "common_descriptors": ["string"],
  "differentiation_gaps": ["string"]
}`;
}

function buildPositioningComparisonPrompt(userDescription: string, category: string): string {
  return `You are a neutral positioning analyst. Compare the following user's description against common market language in their category. Do NOT judge or advise - only observe and report patterns.

User's Description: "${userDescription}"
Category: "${category}"

Analyze and identify:
1. Overlaps: What parts of the user's description sound similar to common market language?
2. Distinct Elements: What parts stand out as different or unique?
3. Clarity Suggestions: Neutral phrasing alternatives that might improve clarity (not recommendations, just options)

IMPORTANT GUARDRAILS:
- Present findings neutrally without judgment
- Do NOT claim the user's approach is better or worse
- Do NOT provide strategic advice
- Frame suggestions as "alternatives to consider" not "you should"
- Defer to the user's lived experience and data

Format your response as JSON with this structure:
{
  "overlaps": ["string"],
  "distinct_elements": ["string"],
  "suggestions_for_clarity": ["string"]
}`;
}

async function queryPerplexity(prompt: string): Promise<any> {
  const response = await fetch('https://api.perplexity.ai/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${PERPLEXITY_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'sonar',
      messages: [
        { 
          role: 'system', 
          content: 'You are a neutral market intelligence assistant. You provide factual observations about market patterns, never advice or judgments. Always respond in valid JSON format.' 
        },
        { role: 'user', content: prompt }
      ],
      search_recency_filter: 'month', // Focus on recent market context
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    console.error('Perplexity API error:', response.status, errorText);
    throw new Error(`Perplexity API error: ${response.status}`);
  }

  const data = await response.json();
  const content = data.choices?.[0]?.message?.content;
  
  if (!content) {
    throw new Error('No content in Perplexity response');
  }

  // Parse JSON from response, handling potential markdown code blocks
  let jsonContent = content;
  if (content.includes('```json')) {
    jsonContent = content.split('```json')[1].split('```')[0].trim();
  } else if (content.includes('```')) {
    jsonContent = content.split('```')[1].split('```')[0].trim();
  }

  try {
    return JSON.parse(jsonContent);
  } catch (e) {
    console.error('Failed to parse Perplexity response as JSON:', content);
    // Return a structured fallback
    return {
      summary: content,
      common_descriptors: [],
      differentiation_gaps: [],
      parse_error: true
    };
  }
}

serve(async (req) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    if (!PERPLEXITY_API_KEY) {
      throw new Error('PERPLEXITY_API_KEY is not configured');
    }

    const body: MarketLandscapeRequest = await req.json();
    const { action, query, geography, timeframe, user_description, category } = body;

    console.log(`Perplexity market intelligence request: ${action}`, { query, category });

    let result;

    switch (action) {
      case 'get_market_landscape_summary':
        if (!query) {
          throw new Error('Query is required for market landscape summary');
        }
        const landscapePrompt = buildMarketLandscapePrompt(query, geography, timeframe);
        result = await queryPerplexity(landscapePrompt);
        break;

      case 'compare_positioning_language':
        if (!user_description || !category) {
          throw new Error('user_description and category are required for positioning comparison');
        }
        const positioningPrompt = buildPositioningComparisonPrompt(user_description, category);
        result = await queryPerplexity(positioningPrompt);
        break;

      default:
        throw new Error(`Unknown action: ${action}`);
    }

    console.log('Perplexity market intelligence result:', JSON.stringify(result).substring(0, 200));

    return new Response(JSON.stringify({
      success: true,
      action,
      data: result,
      _meta: {
        source: 'perplexity',
        disclaimer: 'This is market context only, not advice. Always defer to your own experience and data.'
      }
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error) {
    console.error('Perplexity market intelligence error:', error);
    return new Response(JSON.stringify({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
