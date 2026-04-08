import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-hub-api-key, x-sync-key',
};

const logStep = (step: string, details?: Record<string, unknown>) => {
  console.log(`[hub-site-generate] ${step}`, details ? JSON.stringify(details) : '');
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  const startTime = Date.now();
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
      user_id,
      display_name,
      template_type,  // consultant | product | creative | professional
      site_content,   // { hero, about, offer, cta, contact, priorities, recommendations }
      generated_by = 'iv',
    } = body;

    // Must have either user_id or display_name to find the profile
    if (!user_id && !display_name) {
      return new Response(
        JSON.stringify({ error: 'Missing user_id or display_name' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    if (!site_content) {
      return new Response(
        JSON.stringify({ error: 'Missing site_content' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Validate template_type
    const validTemplates = ['consultant', 'product', 'creative', 'professional'];
    if (template_type && !validTemplates.includes(template_type)) {
      return new Response(
        JSON.stringify({ error: `Invalid template_type. Must be one of: ${validTemplates.join(', ')}` }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Initialize Supabase
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    // Find the profile
    let query = supabase.from('network_profiles').select('id, user_id, display_name');
    if (user_id) {
      query = query.eq('user_id', user_id);
    } else {
      query = query.ilike('display_name', display_name);
    }

    const { data: profiles, error: findError } = await query.limit(1);

    if (findError || !profiles?.length) {
      logStep('Profile not found', { user_id, display_name, error: findError?.message });
      return new Response(
        JSON.stringify({ error: 'Profile not found' }),
        { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const profile = profiles[0];

    // Validate site_content structure
    const expectedSections = ['hero', 'about', 'offer', 'cta'];
    const missingSections = expectedSections.filter(s => !site_content[s]);
    if (missingSections.length > 0) {
      logStep('Missing sections', { missingSections });
      // Warning only — allow partial content
    }

    // Update the profile with generated site content
    const { error: updateError } = await supabase
      .from('network_profiles')
      .update({
        generated_site_content: site_content,
        site_template_type: template_type || 'professional',
        site_generated_at: new Date().toISOString(),
        site_generated_by: generated_by,
      })
      .eq('id', profile.id);

    if (updateError) {
      logStep('Update error', { error: updateError.message });
      return new Response(
        JSON.stringify({ error: 'Failed to save site content', details: updateError.message }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const siteUrl = `https://hub.ebw.one/u/${profile.display_name || profile.user_id}`;

    logStep('Site generated', {
      profileId: profile.id,
      template: template_type,
      sections: Object.keys(site_content),
      duration: Date.now() - startTime,
    });

    return new Response(
      JSON.stringify({
        success: true,
        profile_id: profile.id,
        display_name: profile.display_name,
        template_type: template_type || 'professional',
        site_url: siteUrl,
        sections_written: Object.keys(site_content),
      }),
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
