import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-hub-api-key',
};

serve(async (req) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  console.log('[hub-health] Health check requested');

  return new Response(
    JSON.stringify({
      ok: true,
      service: 'hub',
      version: '2026.01.19',
      timestamp: new Date().toISOString(),
      endpoints: [
        'hub-health',
        'hub-contacts-pull',
        'hub-contacts-push'
      ]
    }),
    { 
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 200 
    }
  );
});
