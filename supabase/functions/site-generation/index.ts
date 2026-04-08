import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-sync-key',
};

const logStep = (step: string, details?: Record<string, unknown>) => {
  console.log(`[site-generation] ${step}`, details ? JSON.stringify(details) : '');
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
    const apiKey = req.headers.get('x-sync-key');
    const expectedKey = Deno.env.get('HUB_SYNC_API_KEY');

    if (!apiKey || !expectedKey || apiKey.trim() !== expectedKey.trim()) {
      logStep('Auth failed');
      return new Response(
        JSON.stringify({ error: 'Unauthorized' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const body = await req.json();
    const {
      user_id,
      username,
      site_url,
      template_used,
      pages_generated = [],
      status = 'published',
      metadata = {},
    } = body;

    if (!user_id || !username) {
      return new Response(
        JSON.stringify({ error: 'user_id and username are required' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    logStep('Processing site generation callback', { user_id, username, status });

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    // Update network_profile with site info
    const { error: profileError } = await supabase
      .from('network_profiles')
      .update({
        website_url: site_url || null,
        updated_at: new Date().toISOString(),
      })
      .eq('user_id', user_id);

    if (profileError) {
      logStep('Profile update error', { error: profileError.message });
      // Non-fatal — continue even if profile update fails
    }

    // Update expert record if exists
    const { error: expertError } = await supabase
      .from('experts')
      .update({
        website_url: site_url || null,
        updated_at: new Date().toISOString(),
      })
      .eq('user_id', user_id);

    if (expertError) {
      logStep('Expert update info', { message: 'No expert record or update failed — non-fatal' });
    }

    // Create a daily recommendation to notify the user their site is ready
    await supabase.from('daily_recommendations').insert({
      user_id,
      title: '🌐 Your website is live!',
      why: `Your site has been generated${template_used ? ` using the ${template_used} template` : ''}. ${pages_generated.length} page(s) created. Visit your new site to review and customize.`,
      cta_label: 'View Your Site',
      cta_action: { route: site_url || `/u/${username}`, external: !!site_url },
      priority: 1,
      is_seeded: false,
      status: 'pending',
    });

    // Audit log
    await supabase.from('hub_contact_sync_log').insert({
      operation: 'site_generation_callback',
      source_system: 'openclaw_website_builder',
      contact_count: 1,
      success_count: 1,
      request_payload: {
        user_id,
        username,
        template_used,
        pages_generated,
        status,
      },
      response_summary: { site_url, profile_updated: !profileError },
    });

    logStep('Site generation recorded', {
      user_id,
      site_url,
      duration: Date.now() - startTime,
    });

    return new Response(
      JSON.stringify({
        success: true,
        message: 'Site generation recorded and user notified',
        site_url,
        username,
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
