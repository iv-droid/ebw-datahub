import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-sync-key, x-api-key',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Validate caller secret
    // Preferred: x-sync-key (shared 40-char ecosystem key)
    // Legacy: x-api-key (older integrations)
    const syncKey = (req.headers.get('x-sync-key') ?? '').trim();
    const apiKey = (req.headers.get('x-api-key') ?? '').trim();

    const expectedSyncKey = (Deno.env.get('SYNC_API_KEY') ?? '').trim();
    const expectedLegacyApiKey = (Deno.env.get('LITE_ASSESSMENT_API_KEY') ?? '').trim();

    const syncKeyOk = !!syncKey && !!expectedSyncKey && syncKey === expectedSyncKey;
    const legacyOk = !!apiKey && !!expectedLegacyApiKey && apiKey === expectedLegacyApiKey;

    if (!syncKeyOk && !legacyOk) {
      console.error('[fetch-expert-profile] Invalid or missing auth key', {
        hasSyncKey: !!syncKey,
        syncKeyLength: syncKey.length,
        hasApiKey: !!apiKey,
        apiKeyLength: apiKey.length,
        expectedSyncKeyConfigured: !!expectedSyncKey,
        expectedSyncKeyLength: expectedSyncKey.length,
      });
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const SUPABASE_URL = Deno.env.get("SUPABASE_URL");
    const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    const supabase = createClient(SUPABASE_URL!, SUPABASE_SERVICE_ROLE_KEY!);

    const url = new URL(req.url);
    
    // Support both GET params and POST body for flexibility
    let email = url.searchParams.get('email');
    let userId = url.searchParams.get('user_id');
    let listAll = url.searchParams.get('list') === 'true';
    let directory = url.searchParams.get('directory'); // 'ambassador', 'marketplace', or null
    let action: string | null = null;
    
    // Parse POST body if present
    if (req.method === 'POST') {
      try {
        const body = await req.json();
        action = body.action;
        email = body.email || email;
        userId = body.user_id || userId;
        directory = body.directory || directory;
        
        // Handle action patterns from satellites
        if (action === 'list_all' || action === 'fetch_experts') {
          listAll = true;
        }
      } catch {
        // No body or invalid JSON, continue with query params
      }
    }

    console.log(`[fetch-expert-profile] Request: email=${email}, user_id=${userId}, list=${listAll}, directory=${directory}, action=${action}`);

    // If listing all experts
    if (listAll) {
      let query = supabase
        .from('experts')
        .select('*')
        .eq('is_available', true)
        .order('name');
      
      // Filter for ambassadors if directory specified
      if (directory === 'ambassador') {
        query = query.eq('is_ambassador', true);
      }

      const { data: experts, error } = await query;

      if (error) {
        console.error('[fetch-expert-profile] Error fetching experts:', error);
        throw error;
      }

      // Format experts for ONE Board consumption
      const formattedExperts = experts?.map(exp => {
        // Format credentials as string (not array)
        const credentialsFormatted = Array.isArray(exp.credentials) 
          ? exp.credentials.join(', ') 
          : exp.credentials;
        
        return {
          ...exp,
          // Add badge field (same as badge_level for ONE Board compatibility)
          badge: exp.badge_level || null,
          // Format credentials as string
          credentials: credentialsFormatted,
          // Ensure rating is null if not set (don't default to 4.5)
          rating: exp.rating ?? null,
          // Omit hourly_rate for ambassador directory
          ...(directory === 'ambassador' ? { hourly_rate: null } : {}),
        };
      }) || [];

      console.log(`[fetch-expert-profile] Returning ${formattedExperts.length} experts (directory: ${directory || 'marketplace'})`);
      return new Response(JSON.stringify({ success: true, experts: formattedExperts }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Find user by email or user_id
    let targetUserId = userId;
    
    if (email && !userId) {
      const { data: profile } = await supabase
        .from('profiles')
        .select('id')
        .eq('email', email.toLowerCase())
        .maybeSingle();
      
      if (profile) {
        targetUserId = profile.id;
      }
    }

    if (!targetUserId) {
      return new Response(JSON.stringify({ 
        error: 'User not found',
        message: 'Provide email or user_id parameter'
      }), {
        status: 404,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Fetch all relevant data in parallel
    const [
      { data: expert },
      { data: profile },
      { data: networkProfile },
      { data: assessment },
      { data: walletBalance }
    ] = await Promise.all([
      supabase.from('experts').select('*').eq('user_id', targetUserId).maybeSingle(),
      supabase.from('profiles').select('*').eq('id', targetUserId).maybeSingle(),
      supabase.from('network_profiles').select('*').eq('user_id', targetUserId).maybeSingle(),
      supabase.from('assessment_data').select('*').eq('user_id', targetUserId).maybeSingle(),
      supabase.from('wallet_balances').select('credits, lifetime_credits').eq('user_id', targetUserId).maybeSingle()
    ]);

    // Format credentials as string for display
    const credentialsFormatted = Array.isArray(expert?.credentials) 
      ? expert.credentials.join(', ') 
      : expert?.credentials || null;

    // Compose comprehensive profile response
    const expertProfile = {
      // Core identity
      user_id: targetUserId,
      name: expert?.name || profile?.full_name || null,
      email: expert?.email || profile?.email || null,
      display_name: networkProfile?.display_name || null,
      
      // Expert marketplace fields
      title: expert?.title || null,
      company: expert?.company || assessment?.business_name || networkProfile?.business_name || null,
      bio: expert?.bio || networkProfile?.bio || null,
      expertise: expert?.expertise || [],
      industry: expert?.industry || (Array.isArray(assessment?.industry) ? assessment.industry[0] : assessment?.industry) || null,
      industries: networkProfile?.industry || assessment?.industry || [],
      location: expert?.location || networkProfile?.location || assessment?.location || null,
      hourly_rate: expert?.hourly_rate || null,
      rate_currency: expert?.rate_currency || 'USD', // Currency for hourly_rate
      website_url: expert?.website_url || assessment?.website_url || null,
      is_available: expert?.is_available ?? true,
      
      // BANXX acceptance (for marketplace display)
      accepts_banxx: expert?.accepts_banxx || false,
      max_banxx_credits: expert?.max_banxx_credits || null,
      banxx_only_rate: expert?.banxx_only_rate || null,
      
      // Primary role (e.g., "DealMaker", "Mentor")
      primary_role: expert?.primary_role || null,
      
      // Badge & Certification — use effective_* for investor/ONE Board discovery
      badge: networkProfile?.effective_badge_level || expert?.badge_level || null,
      badge_level: networkProfile?.effective_badge_level || expert?.badge_level || null,
      belt_color: networkProfile?.effective_belt_color || expert?.belt_color || null,
      badge_image_url: expert?.badge_image_url || networkProfile?.badge_image_url || null,
      certification_status: networkProfile?.certification_status || 'general',
      is_verified: networkProfile?.is_verified || false,
      prior_experience_level: networkProfile?.prior_experience_level || null,
      user_type: networkProfile?.user_type || null,
      
      // Social proof
      testimonials: expert?.testimonials || [],
      // FIX: Return null if no rating (don't default to 4.5)
      rating: expert?.rating ?? null,
      sessions_completed: expert?.sessions_completed || 0,
      // FIX: Format credentials as string, not array
      credentials: credentialsFormatted,
      verified_achievements: expert?.verified_achievements || [],
      
      // Media
      image_url: expert?.image_url || null,
      video_intro_url: expert?.video_intro_url || null,
      case_studies: expert?.case_studies || [],
      featured_work: expert?.featured_work || [],
      
      // NEW: Social links
      linkedin_url: expert?.linkedin_url || null,
      twitter_url: expert?.twitter_url || null,
      instagram_url: expert?.instagram_url || null,
      facebook_url: expert?.facebook_url || null,
      youtube_url: expert?.youtube_url || null,
      
      // Assessment insights
      assessment_score: networkProfile?.assessment_score || assessment?.overall_score || null,
      headline: assessment?.headline || null,
      vision: assessment?.vision || null,
      business_description: assessment?.business_description || null,
      strengths: assessment?.strengths || [],
      growth_areas: assessment?.growth_areas || [],
      goals_12_months: assessment?.goals_12_months || null,
      goals_5_years: assessment?.goals_5_years || null,
      legacy_statement: assessment?.legacy_statement || null,
      the_one: assessment?.the_one || null,
      
      // Assessment scores (spider graph dimensions)
      scores: {
        overall: assessment?.overall_score || null,
        vision: assessment?.vision_score || null,
        deal_maker: assessment?.deal_maker_score || null,
        current_state: assessment?.current_state_score || null,
        access_level: assessment?.access_level_score || null,
        coachability: assessment?.coachability_score || null,
        funding_readiness: assessment?.funding_readiness_score || null,
        business_development: assessment?.business_development_score || null,
      },
      
      // Network profile extras
      looking_for: networkProfile?.looking_for || [],
      can_offer: networkProfile?.can_offer || [],
      interests: networkProfile?.interests || [],
      
      // Wallet/engagement
      credits: walletBalance?.credits || 0,
      lifetime_credits: walletBalance?.lifetime_credits || 0,
      
      // Metadata
      affiliate_code: expert?.affiliate_code || null,
      is_ambassador: expert?.is_ambassador || false,
      show_pricing: expert?.show_pricing ?? true,
      show_in_ambassador_directory: expert?.show_in_ambassador_directory ?? true,
      created_at: expert?.created_at || profile?.created_at || null,
      updated_at: expert?.updated_at || null,
    };

    console.log(`[fetch-expert-profile] Found profile for ${expertProfile.name}`);

    return new Response(JSON.stringify({ 
      success: true, 
      profile: expertProfile 
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error) {
    console.error('[fetch-expert-profile] Error:', error);
    return new Response(JSON.stringify({ 
      error: error instanceof Error ? error.message : 'Unknown error' 
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
