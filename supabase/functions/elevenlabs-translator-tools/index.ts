import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

/**
 * ============================================
 * IV — THE TRANSLATION LENS
 * Alignment • Readiness • Perspective
 * ============================================
 * 
 * PURPOSE:
 * IV — The Translation Lens exists to explain alignment, readiness, and timing
 * across all sides of the economic ecosystem.
 * 
 * This agent does NOT:
 * - Advocate for one party
 * - Judge ideas or people
 * - Sell or persuade
 * - Take sides
 * - Promise introductions
 * - Override matching or badge rules
 * - Provide investment, legal, or policy advice
 * - Speculate about individual intent
 * 
 * This agent DOES:
 * - Interpret what innovators are signaling
 * - Interpret what institutions are seeking
 * - Explain how readiness, incentives, and timing interact
 * - Prevent misalignment from becoming rejection
 * - Ensure clarity before connections are made
 * - Frame "no" as "not yet, and here's why"
 * 
 * TOOLS: READ-ONLY
 * May reference: user profile, badge level, matches, Perplexity context, Firecrawl data
 * May NOT: write data, trigger introductions, alter matching outcomes
 */

const SUPABASE_URL = Deno.env.get('SUPABASE_URL')!;
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const PERPLEXITY_API_KEY = Deno.env.get('PERPLEXITY_API_KEY');
const FIRECRAWL_API_KEY = Deno.env.get('FIRECRAWL_API_KEY');

// Perspective types that IV supports
type UserPerspective = 'innovator' | 'investor' | 'corporate' | 'government';

interface ToolRequest {
  tool: string;
  user_id?: string;
  perspective?: UserPerspective;
  // Tool-specific parameters
  target_user_id?: string;
  match_id?: string;
  query?: string;
  category?: string;
  geography?: string;
  url?: string;
}

// Initialize Supabase client
function getSupabase() {
  return createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);
}

// ============================================
// TOOL: get_user_context
// Fetches the user's profile, badge, and assessment context
// ============================================
async function getUserContext(userId: string, perspective?: UserPerspective) {
  const supabase = getSupabase();
  
  const [profileResult, networkResult, assessmentResult] = await Promise.all([
    supabase.from('profiles').select('full_name, email').eq('id', userId).single(),
    supabase.from('network_profiles').select('*').eq('user_id', userId).single(),
    supabase.from('assessment_data').select('*').eq('user_id', userId).order('created_at', { ascending: false }).limit(1).single(),
  ]);

  const profile = profileResult.data;
  const network = networkResult.data;
  const assessment = assessmentResult.data;

  // Build readiness indicators
  const readinessIndicators = assessment ? {
    overall_score: assessment.overall_score,
    vision_clarity: (assessment.vision_score || 0) >= 60,
    deal_making_ready: (assessment.deal_maker_score || 0) >= 50,
    funding_ready: (assessment.funding_readiness_score || 0) >= 60,
    coachable: (assessment.coachability_score || 0) >= 70,
    scalable: (assessment.business_development_score || 0) >= 50,
  } : null;

  return {
    success: true,
    context: {
      identity: {
        display_name: network?.display_name || profile?.full_name || 'Anonymous',
        user_type: network?.user_type || 'entrepreneur',
        badge_level: network?.badge_level || null,
        belt_color: network?.belt_color || 'white',
        membership_tier: network?.membership_tier || 'free',
        is_verified: network?.is_verified || false,
      },
      business: {
        name: assessment?.business_name || network?.business_name || null,
        industry: assessment?.industry || (network?.industry?.[0]) || null,
        location: assessment?.location || network?.location || null,
        description: assessment?.business_description || null,
      },
      readiness: readinessIndicators,
      perspective_hint: perspective ? `User is viewing from ${perspective} perspective` : null,
    },
    _meta: {
      disclaimer: 'This context is for interpretation only. IV does not store, modify, or share this information.'
    }
  };
}

// ============================================
// TOOL: get_readiness_interpretation
// Explains what readiness signals mean from different perspectives
// ============================================
async function getReadinessInterpretation(userId: string, perspective: UserPerspective) {
  const supabase = getSupabase();
  
  const { data: assessment } = await supabase
    .from('assessment_data')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(1)
    .single();

  const { data: network } = await supabase
    .from('network_profiles')
    .select('badge_level, belt_color, user_type')
    .eq('user_id', userId)
    .single();

  if (!assessment) {
    return {
      success: true,
      interpretation: {
        has_assessment: false,
        message: 'No assessment data available. Without assessment data, alignment interpretation is limited.',
        recommendation: 'Complete the assessment to enable meaningful readiness interpretation.',
      }
    };
  }

  // Build perspective-specific interpretations
  const scores = {
    vision: assessment.vision_score || 0,
    deal_maker: assessment.deal_maker_score || 0,
    funding_readiness: assessment.funding_readiness_score || 0,
    coachability: assessment.coachability_score || 0,
    business_development: assessment.business_development_score || 0,
    current_state: assessment.current_state_score || 0,
    access_level: assessment.access_level_score || 0,
  };

  const interpretations: Record<UserPerspective, any> = {
    innovator: {
      strengths: [],
      growth_areas: [],
      timing_notes: [],
    },
    investor: {
      signals_present: [],
      signals_missing: [],
      timing_assessment: '',
    },
    corporate: {
      partnership_readiness: [],
      integration_considerations: [],
      scale_indicators: [],
    },
    government: {
      policy_alignment: [],
      economic_impact_potential: [],
      compliance_readiness: [],
    },
  };

  // Innovator perspective
  if (scores.vision >= 60) interpretations.innovator.strengths.push('Clear vision articulated');
  if (scores.deal_maker >= 50) interpretations.innovator.strengths.push('Deal-making capability present');
  if (scores.coachability >= 70) interpretations.innovator.strengths.push('Open to guidance and iteration');
  if (scores.funding_readiness < 60) interpretations.innovator.growth_areas.push('Funding readiness could be strengthened');
  if (scores.business_development < 50) interpretations.innovator.growth_areas.push('Business development infrastructure needs attention');

  // Investor perspective
  if (scores.funding_readiness >= 60) interpretations.investor.signals_present.push('Funding readiness indicators are positive');
  if (scores.business_development >= 50) interpretations.investor.signals_present.push('Scalability potential evident');
  if (scores.deal_maker >= 50) interpretations.investor.signals_present.push('Founder has deal-making experience');
  if (scores.vision < 60) interpretations.investor.signals_missing.push('Vision clarity could be stronger');
  if (scores.coachability < 70) interpretations.investor.signals_missing.push('Coachability signals are below typical investor expectations');
  interpretations.investor.timing_assessment = scores.funding_readiness >= 60 && scores.business_development >= 50 
    ? 'Timing appears favorable for investment discussions'
    : 'Additional development may improve timing for investment conversations';

  // Corporate perspective
  if (scores.business_development >= 50) interpretations.corporate.partnership_readiness.push('Business infrastructure supports partnerships');
  if (scores.deal_maker >= 50) interpretations.corporate.partnership_readiness.push('Track record with business relationships');
  if (scores.current_state >= 50) interpretations.corporate.scale_indicators.push('Current operations are stable');
  interpretations.corporate.integration_considerations.push('Corporate timelines typically require 6-18 month planning horizons');

  // Government perspective
  interpretations.government.policy_alignment.push('Innovation contributes to economic development goals');
  if (scores.business_development >= 50) interpretations.government.economic_impact_potential.push('Job creation and economic contribution potential');
  interpretations.government.compliance_readiness.push('Government partnerships require formal compliance documentation');

  return {
    success: true,
    interpretation: {
      perspective,
      badge_level: network?.badge_level || null,
      overall_readiness_score: assessment.overall_score,
      perspective_analysis: interpretations[perspective],
      neutral_observation: 'These interpretations are based on observed patterns, not judgments. Actual outcomes depend on many factors beyond these signals.',
    },
    _meta: {
      disclaimer: 'IV interprets signals neutrally. This is not advice or a guarantee of outcomes.'
    }
  };
}

// ============================================
// TOOL: interpret_alignment_gap
// Explains why alignment may not exist between two parties
// ============================================
async function interpretAlignmentGap(
  userId: string, 
  targetDescription: string, 
  perspective: UserPerspective
) {
  const supabase = getSupabase();
  
  const { data: assessment } = await supabase
    .from('assessment_data')
    .select('overall_score, funding_readiness_score, business_development_score, industry')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(1)
    .single();

  // Build alignment interpretation
  const alignmentFactors = [];
  const timingFactors = [];
  const bridgeOpportunities = [];

  // Common alignment considerations based on perspective
  if (perspective === 'innovator') {
    alignmentFactors.push('Institutions have specific criteria that may differ from your current positioning');
    timingFactors.push('Investment and partnership cycles often operate on quarterly or annual calendars');
    bridgeOpportunities.push('Clarity in your pitch deck and materials can bridge perception gaps');
  } else if (perspective === 'investor') {
    alignmentFactors.push('Founders at different stages signal readiness through different indicators');
    timingFactors.push('Early-stage founders may need runway before meeting traditional metrics');
    bridgeOpportunities.push('The assessment and badge system provides standardized readiness signals');
  } else if (perspective === 'corporate') {
    alignmentFactors.push('Startups operate on different timelines than enterprise procurement cycles');
    timingFactors.push('Pilot programs can bridge the gap between innovation speed and corporate process');
    bridgeOpportunities.push('Certified suppliers in the network have been vetted for enterprise readiness');
  } else if (perspective === 'government') {
    alignmentFactors.push('Policy goals and innovation timelines may not naturally align');
    timingFactors.push('Grant and program cycles create specific windows of opportunity');
    bridgeOpportunities.push('Economic impact documentation strengthens alignment with policy goals');
  }

  return {
    success: true,
    alignment_interpretation: {
      perspective,
      target_context: targetDescription,
      alignment_factors: alignmentFactors,
      timing_factors: timingFactors,
      bridge_opportunities: bridgeOpportunities,
      key_insight: 'Misalignment is often timing, not rejection. "No" frequently means "not yet."',
    },
    _meta: {
      disclaimer: 'This interpretation is neutral and does not advocate for either party.'
    }
  };
}

// ============================================
// TOOL: get_market_context
// Leverages Perplexity for market positioning context
// ============================================
async function getMarketContext(query: string, geography?: string) {
  if (!PERPLEXITY_API_KEY) {
    return {
      success: false,
      error: 'Market intelligence service not configured',
    };
  }

  const prompt = `You are a neutral market analyst providing context for alignment interpretation. 

Query: "${query}"${geography ? ` in ${geography}` : ''}

Provide ONLY neutral observations about:
1. How this space is typically positioned in the market
2. Common signals investors/corporates look for in this category
3. Typical readiness indicators for this sector

Do NOT provide advice, recommendations, or judgments. Present findings as observed patterns.

Format as JSON:
{
  "market_positioning": "string",
  "common_signals": ["string"],
  "readiness_patterns": ["string"]
}`;

  try {
    const response = await fetch('https://api.perplexity.ai/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${PERPLEXITY_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'sonar',
        messages: [
          { role: 'system', content: 'You are a neutral market intelligence assistant providing context, never advice.' },
          { role: 'user', content: prompt }
        ],
        search_recency_filter: 'month',
      }),
    });

    if (!response.ok) {
      throw new Error('Market intelligence unavailable');
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content;

    // Parse JSON from response
    let parsed = { market_positioning: content, common_signals: [], readiness_patterns: [] };
    try {
      let jsonContent = content;
      if (content.includes('```json')) {
        jsonContent = content.split('```json')[1].split('```')[0].trim();
      } else if (content.includes('```')) {
        jsonContent = content.split('```')[1].split('```')[0].trim();
      }
      parsed = JSON.parse(jsonContent);
    } catch {
      // Use content as-is
    }

    return {
      success: true,
      market_context: parsed,
      _meta: {
        source: 'perplexity',
        disclaimer: 'Market context for interpretation purposes only. Not investment or business advice.'
      }
    };
  } catch (error) {
    console.error('Market context error:', error);
    return {
      success: false,
      error: 'Unable to retrieve market context',
    };
  }
}

// ============================================
// TOOL: get_ecosystem_data
// Leverages Firecrawl for ecosystem insights
// ============================================
async function getEcosystemData(url: string) {
  if (!FIRECRAWL_API_KEY) {
    return {
      success: false,
      error: 'Ecosystem data service not configured',
    };
  }

  try {
    const response = await fetch('https://api.firecrawl.dev/v0/scrape', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${FIRECRAWL_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        url,
        pageOptions: {
          onlyMainContent: true,
        }
      }),
    });

    if (!response.ok) {
      throw new Error('Ecosystem data unavailable');
    }

    const data = await response.json();

    return {
      success: true,
      ecosystem_data: {
        title: data.data?.metadata?.title || 'Unknown',
        description: data.data?.metadata?.description || null,
        content_summary: data.data?.content?.substring(0, 500) || 'No content available',
      },
      _meta: {
        source: 'firecrawl',
        disclaimer: 'Ecosystem context for interpretation purposes only.'
      }
    };
  } catch (error) {
    console.error('Ecosystem data error:', error);
    return {
      success: false,
      error: 'Unable to retrieve ecosystem data',
    };
  }
}

// ============================================
// TOOL: explain_badge_meaning (ONE Signal / ONE Badge)
// Explains what a badge level signals to different parties
// The 7-tier badge system: White, Orange, Yellow, Green, Blue, Purple, Black
// Compound badges: ExperienceColor_CurrentStatusColor or ExperienceColor_Black (corporate)
// Certification status: Official (LITE), Certified (Full Assessment), Verified (Financials)
// ============================================
async function explainBadgeMeaning(badgeCode: string, perspective: UserPerspective) {
  // Parse compound badge code (e.g., "Green_Yellow_Certified" or "Blue_Black_Official")
  const parts = badgeCode?.split('_') || ['white'];
  
  // Determine certification status
  let certificationStatus = 'none';
  let certificationMeaning = '';
  const lastPart = parts[parts.length - 1]?.toLowerCase();
  if (lastPart === 'official') {
    certificationStatus = 'official';
    certificationMeaning = 'Completed LITE assessment - establishing baseline readiness signals.';
    parts.pop();
  } else if (lastPart === 'certified') {
    certificationStatus = 'certified';
    certificationMeaning = 'Completed full assessment (ONE Blueprint) - comprehensive readiness profile.';
    parts.pop();
  } else if (lastPart === 'verified') {
    certificationStatus = 'verified';
    certificationMeaning = 'Submitted and validated financials - highest trust level.';
    parts.pop();
  }

  // Legacy color name aliases (convert old names to current standard)
  const colorAliases: Record<string, string> = {
    indigo: 'purple',  // Legacy name for purple
    teal: 'blue',      // Legacy name for blue
  };

  // Normalize color names (handle legacy aliases)
  const normalizeColor = (color: string | null): string | null => {
    if (!color) return null;
    const lower = color.toLowerCase();
    return colorAliases[lower] || lower;
  };

  // Parse experience and current status colors (with legacy alias support)
  const experienceColor = normalizeColor(parts[0]) || 'white';
  const currentStatusColor = normalizeColor(parts[1]);
  const isCorporateBackground = currentStatusColor === 'black' && experienceColor !== 'black';
  const hasHigherExperience = currentStatusColor && !isCorporateBackground && experienceColor !== currentStatusColor;

  // The 7-tier color system (ONE Signal levels)
  const colorLevels: Record<string, number> = {
    white: 1, orange: 2, yellow: 3, green: 4, blue: 5, purple: 6, black: 7
  };

  const colorDescriptions: Record<string, any> = {
    white: {
      level: 1,
      meaning: 'Entry point - beginning the journey',
      innovator_view: 'You are establishing your foundation and building initial proof points.',
      investor_view: 'Very early stage - typically pre-revenue, concept validation phase.',
      corporate_view: 'Not yet ready for enterprise partnerships; may be suitable for innovation lab exploration.',
      government_view: 'Emerging entrepreneur; may qualify for early-stage development programs.',
    },
    orange: {
      level: 2,
      meaning: 'First steps - building credibility',
      innovator_view: 'You have established initial credibility and demonstrated early capability.',
      investor_view: 'Early stage - may be suitable for pre-seed or angel discussions.',
      corporate_view: 'Emerging solution; innovation lab or accelerator partnerships possible.',
      government_view: 'Growing business; may qualify for small business development programs.',
    },
    yellow: {
      level: 3,
      meaning: 'Gaining momentum',
      innovator_view: 'You have traction and are building your story with demonstrable progress.',
      investor_view: 'Demonstrated execution; seed stage conversations may be appropriate.',
      corporate_view: 'Credible solution provider; pilot programs may be appropriate.',
      government_view: 'Established track record; eligible for broader program participation.',
    },
    green: {
      level: 4,
      meaning: 'Consistent delivery',
      innovator_view: 'You have a track record of consistent execution and growth.',
      investor_view: 'Series A readiness indicators present; growth metrics matter.',
      corporate_view: 'Reliable partner potential; proof of concept to pilot conversion likely.',
      government_view: 'Strong candidate for procurement consideration.',
    },
    blue: {
      level: 5,
      meaning: 'Scaling impact',
      innovator_view: 'You are scaling and creating broader market impact.',
      investor_view: 'Growth stage ready; Series A/B conversations appropriate.',
      corporate_view: 'Enterprise-ready solution; strategic partnership discussions possible.',
      government_view: 'Significant economic contributor; policy partnership potential.',
    },
    purple: {
      level: 6,
      meaning: 'Market leader',
      innovator_view: 'You are a recognized leader in your space with proven scale.',
      investor_view: 'Late-stage ready; expansion capital discussions appropriate.',
      corporate_view: 'Strategic partner potential; enterprise-wide deployment possible.',
      government_view: 'Industry leader; policy advisor and major program partner.',
    },
    black: {
      level: 7,
      meaning: 'Transformational force',
      innovator_view: 'You are creating transformational impact at scale.',
      investor_view: 'Market leader; pre-IPO or major strategic discussions.',
      corporate_view: 'Strategic acquisition or major partnership target.',
      government_view: 'Economic pillar; major policy influence and job creation.',
    },
  };

  const primaryColor = colorDescriptions[experienceColor] || colorDescriptions.white;
  const currentColor = currentStatusColor && colorDescriptions[currentStatusColor];

  // Build compound interpretation
  let compoundInterpretation = null;
  if (isCorporateBackground) {
    compoundInterpretation = {
      type: 'corporate_background',
      explanation: `This entrepreneur comes from a corporate background where they were personally responsible for managing budgets over $10M. While they have significant experience managing substantial resources, this is their first venture with their own capital at stake. This brings valuable operational discipline but different risk dynamics.`,
      investor_insight: 'Corporate experience provides operational credibility, but evaluate entrepreneurial adaptability.',
      corporate_insight: 'Familiar with enterprise processes and expectations; lower integration risk.',
    };
  } else if (hasHigherExperience) {
    const expLevel = colorLevels[experienceColor] || 1;
    const currentLevel = colorLevels[currentStatusColor] || 1;
    compoundInterpretation = {
      type: 'higher_prior_experience',
      explanation: `This entrepreneur's prior experience (${experienceColor}, level ${expLevel}) exceeds their current venture status (${currentStatusColor}, level ${currentLevel}). They are showcasing their highest achievement level while building a new venture.`,
      investor_insight: 'Prior success provides pattern recognition, but current venture is still developing.',
      corporate_insight: 'Track record of reaching higher levels suggests capability for future growth.',
    };
  }

  return {
    success: true,
    badge_interpretation: {
      full_badge_code: badgeCode,
      primary_level: {
        color: experienceColor,
        numeric_level: primaryColor.level,
        meaning: primaryColor.meaning,
        perspective_view: primaryColor[`${perspective}_view`],
      },
      current_status: currentColor ? {
        color: currentStatusColor,
        numeric_level: currentColor.level,
        meaning: currentColor.meaning,
      } : null,
      compound_context: compoundInterpretation,
      certification: {
        status: certificationStatus,
        meaning: certificationMeaning,
      },
      signal_summary: `This ONE Signal indicates a ${primaryColor.meaning.toLowerCase()} entrepreneur${certificationStatus !== 'none' ? ` with ${certificationStatus} verification` : ''}.`,
    },
    _meta: {
      disclaimer: 'ONE Signals/Badges are data-driven indicators from assessments, not guarantees. Individual circumstances vary.',
      terminology: 'ONE Signal and ONE Badge are used interchangeably. These are data signals derived from the assessment system.'
    }
  };
}


// ============================================
// MAIN HANDLER
// ============================================
serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const body: ToolRequest = await req.json();
    const { tool, user_id, perspective = 'innovator' } = body;

    console.log(`IV Translation Lens tool call: ${tool}`, { user_id, perspective });

    let result;

    switch (tool) {
      case 'get_user_context':
        if (!user_id) throw new Error('user_id required');
        result = await getUserContext(user_id, perspective);
        break;

      case 'get_readiness_interpretation':
        if (!user_id) throw new Error('user_id required');
        result = await getReadinessInterpretation(user_id, perspective);
        break;

      case 'interpret_alignment_gap':
        if (!user_id) throw new Error('user_id required');
        result = await interpretAlignmentGap(user_id, body.query || '', perspective);
        break;

      case 'get_market_context':
        if (!body.query) throw new Error('query required');
        result = await getMarketContext(body.query, body.geography);
        break;

      case 'get_ecosystem_data':
        if (!body.url) throw new Error('url required');
        result = await getEcosystemData(body.url);
        break;

      case 'explain_badge_meaning':
        // Accepts full badge code like "Green_Yellow_Certified" or "Blue_Black_Official"
        if (!body.query) throw new Error('badge code (query) required');
        result = await explainBadgeMeaning(body.query, perspective);
        break;

      default:
        throw new Error(`Unknown tool: ${tool}`);
    }

    return new Response(JSON.stringify(result), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error) {
    console.error('IV Translation Lens error:', error);
    return new Response(JSON.stringify({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
