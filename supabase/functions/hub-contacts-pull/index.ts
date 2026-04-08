import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-hub-api-key, x-sync-key',
};

const logStep = (step: string, details?: Record<string, unknown>) => {
  console.log(`[hub-contacts-pull] ${step}`, details ? JSON.stringify(details) : '');
};

// Validate API key with scopes
const validateApiKey = (apiKey: string | null, requiredScopes: string[]): { valid: boolean; error?: string } => {
  const expectedKey = Deno.env.get('HUB_SYNC_API_KEY');
  
  if (!apiKey || !expectedKey) {
    return { valid: false, error: 'Missing API key' };
  }
  
  if (apiKey.trim() !== expectedKey.trim()) {
    return { valid: false, error: 'Invalid API key' };
  }
  
  // For now, all valid keys have all scopes
  // Future: parse key metadata for scope checking
  return { valid: true };
};

// Hash API key for logging (don't log full key)
const hashApiKey = (key: string): string => {
  return key ? `${key.substring(0, 8)}...${key.substring(key.length - 4)}` : 'none';
};

serve(async (req) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  const startTime = Date.now();
  logStep('Request received', { method: req.method });

  try {
    // Only allow POST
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
    
    const authResult = validateApiKey(apiKey, ['contacts:read']);
    if (!authResult.valid) {
      logStep('Auth failed', { error: authResult.error });
      return new Response(
        JSON.stringify({ error: 'Unauthorized', details: authResult.error }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    logStep('Auth validated');

    // Parse request body
    const body = await req.json();
    const {
      since = null,
      limit = 500,
      cursor = null,
      include_deleted = false,
      org_id = null,
      user_id = null
    } = body;

    // Validate limit
    const safeLimit = Math.min(Math.max(1, limit), 500);
    
    logStep('Parsed request', { since, limit: safeLimit, cursor, include_deleted, org_id, user_id });

    // Initialize Supabase client with service role
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    // Build query
    let query = supabase
      .from('hub_contacts')
      .select('*')
      .order('updated_at', { ascending: true })
      .limit(safeLimit);

    // Filter by since timestamp
    if (since) {
      query = query.gte('updated_at', since);
    }

    // Filter by status
    if (!include_deleted) {
      query = query.neq('status', 'deleted');
    }

    // Filter by org_id if provided
    if (org_id) {
      query = query.eq('org_id', org_id);
    }

    // Filter by user_id if provided
    if (user_id) {
      query = query.eq('user_id', user_id);
    }

    // Cursor-based pagination
    if (cursor) {
      query = query.gt('updated_at', cursor);
    }

    const { data: contacts, error } = await query;

    if (error) {
      logStep('Query error', { error: error.message });
      return new Response(
        JSON.stringify({ error: 'Database error', details: error.message }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Determine next cursor
    const nextCursor = contacts && contacts.length === safeLimit 
      ? contacts[contacts.length - 1]?.updated_at 
      : null;

    // Transform contacts to response format with full classification
    const responseContacts = (contacts || []).map(c => ({
      hub_contact_id: c.id,
      org_id: c.org_id,
      user_id: c.user_id,
      type: c.type,
      name: c.name,
      email: c.email,
      phone: c.phone,
      company: c.company,
      title: c.title,
      tags: c.tags || [],
      source: c.source,
      status: c.status,
      // Classification fields
      contact_category: c.contact_category,
      sub_categories: c.sub_categories || [],
      investment_stages: c.investment_stages || [],
      industries: c.industries || [],
      focus_areas: c.focus_areas || [],
      firm_name: c.firm_name,
      check_size_min: c.check_size_min,
      check_size_max: c.check_size_max,
      // Metadata
      metadata: c.metadata,
      created_at: c.created_at,
      updated_at: c.updated_at
    }));

    // Audit log
    await supabase.from('hub_contact_sync_log').insert({
      operation: 'pull',
      source_system: 'iv_command_center',
      contact_count: responseContacts.length,
      success_count: responseContacts.length,
      request_payload: { since, limit: safeLimit, cursor, include_deleted },
      response_summary: { count: responseContacts.length, has_more: !!nextCursor },
      api_key_hash: hashApiKey(apiKey || ''),
    });

    logStep('Pull complete', { 
      count: responseContacts.length, 
      hasMore: !!nextCursor,
      duration: Date.now() - startTime 
    });

    return new Response(
      JSON.stringify({
        contacts: responseContacts,
        next_cursor: nextCursor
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
