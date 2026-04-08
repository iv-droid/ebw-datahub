import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-hub-api-key, x-sync-key',
};

const logStep = (step: string, details?: Record<string, unknown>) => {
  console.log(`[hub-contacts-push] ${step}`, details ? JSON.stringify(details) : '');
};

// Validate API key
const validateApiKey = (apiKey: string | null): { valid: boolean; error?: string } => {
  const expectedKey = Deno.env.get('HUB_SYNC_API_KEY');
  
  if (!apiKey || !expectedKey) {
    return { valid: false, error: 'Missing API key' };
  }
  
  if (apiKey.trim() !== expectedKey.trim()) {
    return { valid: false, error: 'Invalid API key' };
  }
  
  return { valid: true };
};

// Hash API key for logging
const hashApiKey = (key: string): string => {
  return key ? `${key.substring(0, 8)}...${key.substring(key.length - 4)}` : 'none';
};

// Normalize email
const normalizeEmail = (email: string | null): string | null => {
  if (!email) return null;
  return email.trim().toLowerCase();
};

// Normalize phone to E.164-ish
const normalizePhone = (phone: string | null): string | null => {
  if (!phone) return null;
  const digits = phone.replace(/[^0-9+]/g, '');
  if (!digits) return null;
  return digits.startsWith('+') ? digits : '+1' + digits;
};

interface ContactInput {
  external_contact_id?: string;
  type?: 'person' | 'company';
  name: string;
  email?: string | null;
  phone?: string | null;
  company?: string | null;
  title?: string | null;
  tags?: string[];
  source?: string;
  notes?: string | null;
  org_id?: string | null;
  user_id?: string | null;
}

interface ContactResult {
  external_contact_id: string;
  hub_contact_id: string | null;
  action: 'created' | 'updated' | 'deduped' | 'skipped' | 'error';
  matched_on: 'email' | 'phone' | 'name_company' | null;
  error?: string;
}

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
    
    const authResult = validateApiKey(apiKey);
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
      contacts = [],
      dedupe_strategy = 'email_then_phone_then_name_company',
      default_org_id = null,
      default_user_id = null
    } = body;

    if (!Array.isArray(contacts) || contacts.length === 0) {
      return new Response(
        JSON.stringify({ error: 'No contacts provided' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Limit batch size
    if (contacts.length > 500) {
      return new Response(
        JSON.stringify({ error: 'Batch size exceeded. Maximum 500 contacts per request.' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    logStep('Parsed request', { count: contacts.length, dedupe_strategy });

    // Initialize Supabase client with service role
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    const results: ContactResult[] = [];
    let successCount = 0;
    let dedupeCount = 0;
    let errorCount = 0;

    // Process each contact
    for (const contact of contacts as ContactInput[]) {
      const externalId = contact.external_contact_id || `auto_${Date.now()}_${Math.random().toString(36).substring(7)}`;
      
      try {
        if (!contact.name || contact.name.trim() === '') {
          results.push({
            external_contact_id: externalId,
            hub_contact_id: null,
            action: 'skipped',
            matched_on: null,
            error: 'Name is required'
          });
          errorCount++;
          continue;
        }

        const emailNorm = normalizeEmail(contact.email || null);
        const phoneNorm = normalizePhone(contact.phone || null);

        // Check for existing contact based on dedupe strategy
        let existingContact = null;
        let matchedOn: 'email' | 'phone' | 'name_company' | null = null;

        // Try email first
        if (emailNorm && dedupe_strategy.includes('email')) {
          const { data } = await supabase
            .from('hub_contacts')
            .select('id, name, email, phone, company')
            .eq('email_normalized', emailNorm)
            .eq('status', 'active')
            .maybeSingle();
          
          if (data) {
            existingContact = data;
            matchedOn = 'email';
          }
        }

        // Try phone if no email match
        if (!existingContact && phoneNorm && dedupe_strategy.includes('phone')) {
          const { data } = await supabase
            .from('hub_contacts')
            .select('id, name, email, phone, company')
            .eq('phone_normalized', phoneNorm)
            .eq('status', 'active')
            .maybeSingle();
          
          if (data) {
            existingContact = data;
            matchedOn = 'phone';
          }
        }

        // Try name + company if no other match
        if (!existingContact && contact.company && dedupe_strategy.includes('name_company')) {
          const { data } = await supabase
            .from('hub_contacts')
            .select('id, name, email, phone, company')
            .ilike('name', contact.name.trim())
            .ilike('company', contact.company.trim())
            .eq('status', 'active')
            .maybeSingle();
          
          if (data) {
            existingContact = data;
            matchedOn = 'name_company';
          }
        }

        if (existingContact) {
          // Update existing contact
          const { error: updateError } = await supabase
            .from('hub_contacts')
            .update({
              name: contact.name.trim(),
              email: contact.email || existingContact.email,
              phone: contact.phone || existingContact.phone,
              company: contact.company || existingContact.company,
              title: contact.title,
              tags: contact.tags || [],
              notes: contact.notes,
              updated_at: new Date().toISOString()
            })
            .eq('id', existingContact.id);

          if (updateError) {
            throw updateError;
          }

          results.push({
            external_contact_id: externalId,
            hub_contact_id: existingContact.id,
            action: 'deduped',
            matched_on: matchedOn
          });
          dedupeCount++;
          successCount++;
        } else {
          // Create new contact
          const { data: newContact, error: insertError } = await supabase
            .from('hub_contacts')
            .insert({
              external_contact_id: externalId,
              type: contact.type || 'person',
              name: contact.name.trim(),
              email: contact.email,
              phone: contact.phone,
              company: contact.company,
              title: contact.title,
              tags: contact.tags || [],
              source: (['ebw.one','upload','manual','partner','iv_command_center','other','investor_sources','network_profiles','experts','command_center_pro'].includes(contact.source || '') ? contact.source : 'iv_command_center') || 'iv_command_center',
              notes: contact.notes,
              org_id: contact.org_id || default_org_id,
              user_id: contact.user_id || default_user_id,
              status: 'active'
            })
            .select('id')
            .single();

          if (insertError) {
            throw insertError;
          }

          results.push({
            external_contact_id: externalId,
            hub_contact_id: newContact.id,
            action: 'created',
            matched_on: null
          });
          successCount++;
        }

      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : (typeof err === 'object' && err !== null ? JSON.stringify(err) : String(err));
        logStep('Contact error', { externalId, error: errorMessage });
        results.push({
          external_contact_id: externalId,
          hub_contact_id: null,
          action: 'error',
          matched_on: null,
          error: errorMessage
        });
        errorCount++;
      }
    }

    // Audit log
    await supabase.from('hub_contact_sync_log').insert({
      operation: 'push',
      source_system: 'iv_command_center',
      contact_count: contacts.length,
      success_count: successCount,
      dedupe_count: dedupeCount,
      error_count: errorCount,
      request_payload: { 
        contact_count: contacts.length,
        dedupe_strategy,
        has_default_org: !!default_org_id,
        has_default_user: !!default_user_id
      },
      response_summary: { 
        success: successCount,
        deduped: dedupeCount,
        errors: errorCount
      },
      api_key_hash: hashApiKey(apiKey || ''),
    });

    logStep('Push complete', { 
      total: contacts.length,
      success: successCount,
      deduped: dedupeCount,
      errors: errorCount,
      duration: Date.now() - startTime 
    });

    return new Response(
      JSON.stringify({
        results,
        summary: {
          total: contacts.length,
          created: results.filter(r => r.action === 'created').length,
          deduped: dedupeCount,
          updated: results.filter(r => r.action === 'updated').length,
          skipped: results.filter(r => r.action === 'skipped').length,
          errors: errorCount
        }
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
