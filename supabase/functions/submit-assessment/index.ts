import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-api-key',
};

interface AssessmentSubmission {
  assessment_id: string;
  user_identifier?: string;
  responses: Record<string, any>;
  score?: number;
}

Deno.serve(async (req) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Get API key from header
    const apiKey = req.headers.get('x-api-key');
    
    if (!apiKey) {
      console.error('Missing API key');
      return new Response(
        JSON.stringify({ error: 'Missing x-api-key header' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Create Supabase client with service role for backend operations
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Validate API key and get organization
    console.log('Validating API key...');
    const { data: org, error: orgError } = await supabase
      .from('organizations')
      .select('id, name, slug')
      .eq('api_key', apiKey)
      .maybeSingle();

    if (orgError) {
      console.error('Database error:', orgError);
      return new Response(
        JSON.stringify({ error: 'Database error' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    if (!org) {
      console.error('Invalid API key');
      return new Response(
        JSON.stringify({ error: 'Invalid API key' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log(`Authenticated organization: ${org.name} (${org.slug})`);

    // Parse request body
    const body: AssessmentSubmission = await req.json();

    // Validate required fields
    if (!body.assessment_id) {
      return new Response(
        JSON.stringify({ error: 'assessment_id is required' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    if (!body.responses || typeof body.responses !== 'object') {
      return new Response(
        JSON.stringify({ error: 'responses object is required' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Verify assessment exists and is active
    const { data: assessment, error: assessmentError } = await supabase
      .from('assessments')
      .select('id, title, is_active')
      .eq('id', body.assessment_id)
      .maybeSingle();

    if (assessmentError || !assessment) {
      console.error('Assessment not found:', body.assessment_id);
      return new Response(
        JSON.stringify({ error: 'Assessment not found' }),
        { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    if (!assessment.is_active) {
      return new Response(
        JSON.stringify({ error: 'Assessment is not active' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Insert the assessment response
    console.log(`Submitting response for assessment: ${assessment.title}`);
    const { data: response, error: insertError } = await supabase
      .from('assessment_responses')
      .insert({
        assessment_id: body.assessment_id,
        organization_id: org.id,
        responses: body.responses,
        score: body.score || null,
        completed_at: new Date().toISOString(),
      })
      .select('id, created_at')
      .single();

    if (insertError) {
      console.error('Insert error:', insertError);
      return new Response(
        JSON.stringify({ error: 'Failed to submit response' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log(`Response submitted successfully: ${response.id}`);

    return new Response(
      JSON.stringify({
        success: true,
        data: {
          response_id: response.id,
          organization: org.slug,
          assessment: assessment.title,
          submitted_at: response.created_at,
        }
      }),
      { status: 201, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Unexpected error:', error);
    return new Response(
      JSON.stringify({ error: 'Internal server error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});