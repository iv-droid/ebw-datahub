import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-sync-key',
};

const logStep = (step: string, details?: Record<string, unknown>) => {
  console.log(`[overnight-finds-writer] ${step}`, details ? JSON.stringify(details) : '');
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

    logStep('Auth validated');

    const body = await req.json();
    const { matches, introductions, run_id = null, source_agent = 'openclaw' } = body;

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    const today = new Date().toISOString().split('T')[0];
    let totalWritten = 0;
    let introductionsWritten = 0;

    // --- Write recommendations/matches/opportunities ---
    if (Array.isArray(matches) && matches.length > 0) {
      for (const match of matches) {
        if (!match.user_id || !match.title) {
          return new Response(
            JSON.stringify({ error: 'Each match requires user_id and title' }),
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }
      }

      const rows = matches.map((match: any) => ({
        user_id: match.user_id,
        title: match.title,
        why: match.why || null,
        cta_label: match.cta_label || 'View Profile',
        cta_action: match.cta_action || null,
        priority: match.priority ?? 2,
        is_seeded: match.is_seeded ?? false,
        date_for: match.date_for || today,
        status: 'pending',
        recommendation_type: match.type || 'match',
        source_agent: match.source_agent || source_agent,
        source_run_id: run_id,
        match_score: match.match_score ?? null,
        matched_user_id: match.matched_user_id ?? null,
      }));

      logStep('Inserting recommendations', { count: rows.length });

      const { data, error } = await supabase
        .from('daily_recommendations')
        .insert(rows)
        .select('id, user_id, title, priority, recommendation_type');

      if (error) {
        logStep('Insert error', { error: error.message });
        return new Response(
          JSON.stringify({ error: 'Failed to write recommendations', details: error.message }),
          { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      totalWritten = data?.length || 0;
    }

    // --- Write introductions ---
    if (Array.isArray(introductions) && introductions.length > 0) {
      const introRows = introductions.map((intro: any) => ({
        user_id: intro.user_id,
        matched_user_id: intro.matched_user_id,
        introduced_by: intro.introduced_by || 'openclaw',
        intro_reason: intro.intro_reason || null,
        match_score: intro.match_score ?? null,
        status: 'pending',
        source_agent: intro.source_agent || source_agent,
        source_run_id: run_id,
        metadata: intro.metadata || {},
      }));

      logStep('Inserting introductions', { count: introRows.length });

      const { data: introData, error: introError } = await supabase
        .from('introductions')
        .insert(introRows)
        .select('id, user_id, matched_user_id');

      if (introError) {
        logStep('Intro insert error', { error: introError.message });
        // Don't fail the whole request, just log
      } else {
        introductionsWritten = introData?.length || 0;
      }
    }

    if (totalWritten === 0 && introductionsWritten === 0) {
      return new Response(
        JSON.stringify({ error: 'No matches or introductions provided' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Audit log
    await supabase.from('hub_contact_sync_log').insert({
      operation: 'overnight_finds_write',
      source_system: source_agent,
      contact_count: (matches?.length || 0) + (introductions?.length || 0),
      success_count: totalWritten + introductionsWritten,
      request_payload: { run_id, match_count: matches?.length || 0, intro_count: introductions?.length || 0 },
      response_summary: { recommendations_written: totalWritten, introductions_written: introductionsWritten },
      api_key_hash: apiKey ? `${apiKey.substring(0, 8)}...` : 'none',
    });

    logStep('Write complete', {
      recommendations: totalWritten,
      introductions: introductionsWritten,
      duration: Date.now() - startTime,
    });

    return new Response(
      JSON.stringify({
        success: true,
        recommendations_written: totalWritten,
        introductions_written: introductionsWritten,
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
