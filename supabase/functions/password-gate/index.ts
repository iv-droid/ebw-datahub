import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { gate, password } = await req.json();

    console.log(`[password-gate] Validating gate: ${gate}`);

    if (!gate || !password) {
      return new Response(
        JSON.stringify({ ok: false, error: 'Missing gate or password' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    let expectedPassword: string | undefined;

    switch (gate) {
      case 'site':
        expectedPassword = Deno.env.get('EBW_SITE_ACCESS_CODE');
        break;
      case 'admin':
        expectedPassword = Deno.env.get('ADMIN_GATE_PASSWORD');
        break;
      default:
        return new Response(
          JSON.stringify({ ok: false, error: 'Invalid gate type' }),
          { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
    }

    if (!expectedPassword) {
      console.error(`[password-gate] Secret not configured for gate: ${gate}`);
      return new Response(
        JSON.stringify({ ok: false, error: 'Gate not configured' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const isValid = password === expectedPassword;

    console.log(`[password-gate] Gate ${gate} validation: ${isValid ? 'SUCCESS' : 'FAILED'}`);

    return new Response(
      JSON.stringify({ ok: isValid }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('[password-gate] Error:', error);
    return new Response(
      JSON.stringify({ ok: false, error: 'Internal server error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
