import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-hub-api-key, x-sync-key',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Accept GET (query params) or POST (body)
    let displayName: string | null = null;
    let profileId: string | null = null;

    if (req.method === 'GET') {
      const url = new URL(req.url);
      displayName = url.searchParams.get('display_name');
      profileId = url.searchParams.get('profile_id');
    } else {
      const body = await req.json();
      displayName = body.display_name;
      profileId = body.profile_id;
    }

    if (!displayName && !profileId) {
      return new Response(
        JSON.stringify({ error: 'Missing display_name or profile_id' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Validate API key
    const apiKey = req.headers.get('authorization')?.replace('Bearer ', '') ||
                   req.headers.get('x-hub-api-key') ||
                   req.headers.get('x-sync-key');

    const expectedKey = Deno.env.get('HUB_SYNC_API_KEY');
    if (!apiKey || !expectedKey || apiKey.trim() !== expectedKey.trim()) {
      return new Response(
        JSON.stringify({ error: 'Unauthorized' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    let query = supabase
      .from('network_profiles')
      .select(`
        id, display_name, profile_type,
        generated_site_content, site_template_type,
        site_generated_at, site_generated_by,
        site_version_a_with_photo, site_version_b_no_photo,
        preferred_site_version, photo_url,
        effective_belt_color, effective_badge_level,
        headline, tagline, bio, business_name, industry, location
      `);

    if (profileId) {
      query = query.eq('id', profileId);
    } else {
      query = query.ilike('display_name', displayName!);
    }

    const { data, error } = await query.maybeSingle();

    if (error || !data) {
      return new Response(
        JSON.stringify({ error: 'Profile not found' }),
        { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    return new Response(
      JSON.stringify({
        success: true,
        profile: data,
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (err) {
    const errorMessage = err instanceof Error ? err.message : String(err);
    return new Response(
      JSON.stringify({ error: 'Internal server error', details: errorMessage }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
