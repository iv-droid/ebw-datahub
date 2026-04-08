import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-hub-api-key, x-sync-key',
};

const logStep = (step: string, details?: Record<string, unknown>) => {
  console.log(`[hub-members-pull] ${step}`, details ? JSON.stringify(details) : '');
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  logStep('Request received', { method: req.method });

  try {
    if (req.method !== 'POST') {
      return new Response(
        JSON.stringify({ error: 'Method not allowed' }),
        { status: 405, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Validate API key
    const apiKey = req.headers.get('authorization')?.replace('Bearer ', '') ||
                   req.headers.get('x-hub-api-key') ||
                   req.headers.get('x-sync-key');

    const expectedKey = Deno.env.get('HUB_SYNC_API_KEY');
    if (!apiKey || !expectedKey || apiKey.trim() !== expectedKey.trim()) {
      logStep('Auth failed');
      return new Response(
        JSON.stringify({ error: 'Unauthorized' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    logStep('Auth validated');

    const body = await req.json();
    const {
      limit = 50,
      display_names = null,   // optional: filter by specific display_names
      has_assessment = false, // optional: only return profiles with assessment data
    } = body;

    const safeLimit = Math.min(Math.max(1, limit), 200);

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    // Build profile query
    let profileQuery = supabase
      .from('network_profiles')
      .select(`
        user_id, display_name, user_type, badge_level, belt_color,
        prior_experience_level, prior_experience_type, assessment_score,
        business_name, industry, location, country, bio, is_verified,
        expertise, can_offer, looking_for, certification_status,
        site_template_type, site_generated_at
      `)
      .not('display_name', 'is', null)
      .order('updated_at', { ascending: false })
      .limit(safeLimit);

    // Filter by specific display_names if provided
    if (display_names && Array.isArray(display_names) && display_names.length > 0) {
      profileQuery = profileQuery.in('display_name', display_names);
    }

    const { data: profiles, error: profileError } = await profileQuery;

    if (profileError) {
      logStep('Profile query error', { error: profileError.message });
      return new Response(
        JSON.stringify({ error: 'Database error', details: profileError.message }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    if (!profiles || profiles.length === 0) {
      return new Response(
        JSON.stringify({ members: [], count: 0 }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Fetch assessment data for these members
    const userIds = profiles.map(p => p.user_id);
    const { data: assessments } = await supabase
      .from('assessment_data')
      .select(`
        user_id, headline, vision, strengths, growth_areas, overall_score,
        vision_score, current_state_score, funding_readiness_score,
        business_development_score, deal_maker_score, coachability_score,
        business_description, goals_12_months, goals_5_years, the_one,
        industry, raising_amount, target_revenue, prior_raise
      `)
      .in('user_id', userIds)
      .order('created_at', { ascending: false });

    // Fetch business configs
    const { data: businessConfigs } = await supabase
      .from('business_config')
      .select(`
        user_id, business_name, business_type, business_stage,
        revenue_model, current_revenue, target_revenue, target_timeline
      `)
      .in('user_id', userIds)
      .eq('is_active', true);

    // Fetch full names from profiles
    const { data: names } = await supabase
      .from('profiles')
      .select('id, full_name, email')
      .in('id', userIds);

    // Build assessment map (latest per user)
    const assessmentMap = new Map();
    for (const a of (assessments || [])) {
      if (!assessmentMap.has(a.user_id)) {
        assessmentMap.set(a.user_id, a);
      }
    }

    // Build business config map
    const bizMap = new Map();
    for (const b of (businessConfigs || [])) {
      if (!bizMap.has(b.user_id)) {
        bizMap.set(b.user_id, b);
      }
    }

    // Build name map
    const nameMap = new Map();
    for (const n of (names || [])) {
      nameMap.set(n.id, n);
    }

    // Compose response
    const members = profiles
      .map(p => {
        const assessment = assessmentMap.get(p.user_id) || null;
        const biz = bizMap.get(p.user_id) || null;
        const nameRecord = nameMap.get(p.user_id) || null;

        // Skip if has_assessment filter is on and no assessment
        if (has_assessment && !assessment) return null;

        return {
          user_id: p.user_id,
          display_name: p.display_name,
          full_name: nameRecord?.full_name || null,
          email: nameRecord?.email || null,
          user_type: p.user_type,
          belt_color: p.belt_color,
          badge_level: p.badge_level,
          business_name: p.business_name || biz?.business_name || null,
          industry: p.industry,
          location: p.location,
          country: p.country,
          bio: p.bio,
          expertise: p.expertise || [],
          can_offer: p.can_offer || [],
          looking_for: p.looking_for || [],
          is_verified: p.is_verified,
          site_already_generated: !!p.site_generated_at,
          site_template_type: p.site_template_type,
          assessment: assessment ? {
            headline: assessment.headline,
            vision: assessment.vision,
            the_one: assessment.the_one,
            strengths: assessment.strengths || [],
            growth_areas: assessment.growth_areas || [],
            overall_score: assessment.overall_score,
            business_description: assessment.business_description,
            goals_12_months: assessment.goals_12_months,
            goals_5_years: assessment.goals_5_years,
            raising_amount: assessment.raising_amount,
            target_revenue: assessment.target_revenue,
            scores: {
              vision: assessment.vision_score,
              current_state: assessment.current_state_score,
              funding_readiness: assessment.funding_readiness_score,
              business_development: assessment.business_development_score,
              deal_maker: assessment.deal_maker_score,
              coachability: assessment.coachability_score,
            },
          } : null,
          business_config: biz ? {
            business_type: biz.business_type,
            business_stage: biz.business_stage,
            revenue_model: biz.revenue_model,
            current_revenue: biz.current_revenue,
            target_revenue: biz.target_revenue,
            target_timeline: biz.target_timeline,
          } : null,
        };
      })
      .filter(Boolean);

    logStep('Pull complete', { count: members.length });

    return new Response(
      JSON.stringify({ members, count: members.length }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (err) {
    const errorMessage = err instanceof Error ? err.message : String(err);
    logStep('Error', { error: errorMessage });
    return new Response(
      JSON.stringify({ error: 'Internal server error', details: errorMessage }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
