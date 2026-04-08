import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-api-key',
};

serve(async (req) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Validate API key
    const apiKey = req.headers.get('x-api-key');
    const expectedApiKey = Deno.env.get('LITE_ASSESSMENT_API_KEY');

    if (!apiKey || apiKey !== expectedApiKey) {
      const debug = {
        hasKeyHeader: Boolean(apiKey),
        receivedLength: apiKey?.length ?? 0,
        expectedKeyConfigured: Boolean(expectedApiKey),
        expectedLength: expectedApiKey?.length ?? 0,
      };

      console.error('Invalid or missing API key', debug);

      return new Response(
        JSON.stringify({ error: 'Unauthorized - Invalid API key', debug }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Initialize Supabase client
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    const url = new URL(req.url);
    const email = url.searchParams.get('email');

    // GET - Fetch user's LITE assessment data by email
    if (req.method === 'GET') {
      if (!email) {
        return new Response(
          JSON.stringify({ error: 'Email parameter is required' }),
          { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      console.log(`Fetching LITE assessment data for email: ${email}`);

      // Find user profile by email
      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('id, email, full_name, credentials')
        .eq('email', email)
        .maybeSingle();

      if (profileError) {
        console.error('Error fetching profile:', profileError);
        return new Response(
          JSON.stringify({ error: 'Failed to fetch profile' }),
          { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      if (!profile) {
        return new Response(
          JSON.stringify({ error: 'User not found', email }),
          { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      // Fetch network profile data
      const { data: networkProfile, error: networkError } = await supabase
        .from('network_profiles')
        .select('badge_level, belt_color, badge_image_url, assessment_score, user_type, prior_experience_level')
        .eq('user_id', profile.id)
        .maybeSingle();

      if (networkError) {
        console.error('Error fetching network profile:', networkError);
      }

      // Fetch assessment responses
      const { data: assessments, error: assessmentError } = await supabase
        .from('assessment_responses')
        .select('id, responses, score, completed_at, created_at')
        .eq('user_id', profile.id)
        .order('created_at', { ascending: false });

      if (assessmentError) {
        console.error('Error fetching assessments:', assessmentError);
      }

      // Fetch BANXX wallet data
      const { data: wallet, error: walletError } = await supabase
        .from('wallet_balances')
        .select('credits, cash_balance, lifetime_credits, lifetime_earnings, created_at, updated_at')
        .eq('user_id', profile.id)
        .maybeSingle();

      if (walletError) {
        console.error('Error fetching wallet:', walletError);
      }

      // Fetch stored assessment_data (Hub's central record)
      const { data: assessmentData, error: assessmentDataError } = await supabase
        .from('assessment_data')
        .select('*')
        .eq('user_id', profile.id)
        .maybeSingle();

      if (assessmentDataError) {
        console.error('Error fetching assessment_data:', assessmentDataError);
      }

      // Fetch Blueprint (P2) assessment data (live pull for freshest data)
      const allAssessments = [...(assessments || [])];
      const BLUEPRINT_API_URL = 'https://nukywyqebgswlsccpoae.supabase.co/functions/v1/provide-assessment-data';
      const BLUEPRINT_API_KEY = Deno.env.get('BLUEPRINT_SYNC_API_KEY');

      if (BLUEPRINT_API_KEY) {
        try {
          console.log(`Fetching Blueprint assessment data for: ${email}`);
          const blueprintResponse = await fetch(BLUEPRINT_API_URL, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'x-api-key': BLUEPRINT_API_KEY,
            },
            body: JSON.stringify({ email }),
          });

          if (blueprintResponse.ok) {
            const blueprintData = await blueprintResponse.json();
            if (blueprintData.success) {
              console.log('Blueprint data fetched successfully');
              allAssessments.push({
                source: 'p2-blueprint',
                ...blueprintData.assessment_data,
                ...blueprintData.scores,
                ...blueprintData.profile,
              });
            }
          } else {
            console.log(`Blueprint returned status: ${blueprintResponse.status}`);
          }
        } catch (blueprintError) {
          console.error('Error fetching Blueprint data:', blueprintError);
          // Continue without Blueprint data - don't fail the whole request
        }
      } else {
        console.log('BLUEPRINT_SYNC_API_KEY not configured, skipping Blueprint fetch');
      }

      // Generate badge_image_url if not already set
      let badgeImageUrl = networkProfile?.badge_image_url || null;
      
      if (!badgeImageUrl && networkProfile?.belt_color) {
        // Use deployed frontend URL for now (will switch to Supabase Storage when 2026 badges uploaded)
        const BADGE_BASE_URL = 'https://hub.ebw.one/badges';
        const beltColor = networkProfile.belt_color;
        const priorLevel = networkProfile.prior_experience_level;
        
        // Map 'blue' to 'teal' for badge image naming
        const mapColorToImageKey = (color: string) => color === 'blue' ? 'teal' : color;
        
        const primaryColor = mapColorToImageKey(beltColor);
        
        // Determine badge filename
        // If prior_experience_level differs from belt_color, use striped badge
        if (priorLevel && priorLevel !== beltColor) {
          const secondaryColor = mapColorToImageKey(priorLevel);
          badgeImageUrl = `${BADGE_BASE_URL}/${secondaryColor}_${primaryColor}.png`;
        } else {
          // Solid badge
          badgeImageUrl = `${BADGE_BASE_URL}/${primaryColor}.png`;
        }
        
        console.log(`Generated badge_image_url: ${badgeImageUrl}`);
      }

      const response = {
        user: {
          id: profile.id,
          email: profile.email,
          full_name: profile.full_name,
          credentials: profile.credentials || null,
        },
        network_profile: networkProfile ? {
          badge_level: networkProfile.badge_level,
          belt_color: networkProfile.belt_color,
          badge_image_url: badgeImageUrl,
          assessment_score: networkProfile.assessment_score,
          user_type: networkProfile.user_type,
          prior_experience_level: networkProfile.prior_experience_level,
        } : null,
        banxx_wallet: wallet || null,
        assessment_data: assessmentData || null, // Hub's stored assessment record
        assessments: allAssessments, // Live pulls + local records
      };

      console.log(`Successfully fetched data for ${email}`);
      return new Response(
        JSON.stringify(response),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // PUT/PATCH - Update user's badge level and assessment scores
    if (req.method === 'PUT' || req.method === 'PATCH') {
      const body = await req.json();
      const { email: bodyEmail, badge_level, assessment_score, belt_color } = body;
      
      const targetEmail = bodyEmail || email;
      
      if (!targetEmail) {
        return new Response(
          JSON.stringify({ error: 'Email is required in body or query parameter' }),
          { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      console.log(`Updating assessment data for email: ${targetEmail}`, { badge_level, assessment_score, belt_color });

      // Find user profile by email
      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('id')
        .eq('email', targetEmail)
        .maybeSingle();

      if (profileError || !profile) {
        console.error('Error finding user:', profileError);
        return new Response(
          JSON.stringify({ error: 'User not found', email: targetEmail }),
          { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      // Build update object
      const updateData: Record<string, any> = {};
      if (badge_level !== undefined) updateData.badge_level = badge_level;
      if (assessment_score !== undefined) updateData.assessment_score = assessment_score;
      if (belt_color !== undefined) updateData.belt_color = belt_color;
      updateData.updated_at = new Date().toISOString();

      if (Object.keys(updateData).length === 1) {
        return new Response(
          JSON.stringify({ error: 'No valid fields to update. Provide badge_level, assessment_score, or belt_color' }),
          { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      // Check if network profile exists
      const { data: existingProfile } = await supabase
        .from('network_profiles')
        .select('id')
        .eq('user_id', profile.id)
        .maybeSingle();

      let result;
      if (existingProfile) {
        // Update existing profile
        const { data, error } = await supabase
          .from('network_profiles')
          .update(updateData)
          .eq('user_id', profile.id)
          .select()
          .single();
        
        result = { data, error };
      } else {
        // Create new network profile with minimal required fields
        const { data, error } = await supabase
          .from('network_profiles')
          .insert({
            user_id: profile.id,
            user_type: 'entrepreneur_first_time', // Default type
            ...updateData,
          })
          .select()
          .single();
        
        result = { data, error };
      }

      if (result.error) {
        console.error('Error updating network profile:', result.error);
        return new Response(
          JSON.stringify({ error: 'Failed to update profile', details: result.error.message }),
          { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      console.log(`Successfully updated profile for ${targetEmail}`);
      return new Response(
        JSON.stringify({ 
          success: true, 
          message: 'Profile updated successfully',
          updated_profile: result.data 
        }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    return new Response(
      JSON.stringify({ error: 'Method not allowed. Use GET, PUT, or PATCH' }),
      { status: 405, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Unexpected error:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return new Response(
      JSON.stringify({ error: 'Internal server error', details: errorMessage }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
