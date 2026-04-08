import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const log = (step: string, d?: Record<string, unknown>) =>
  console.log(`[repair-assessments] ${step}`, d ? JSON.stringify(d) : '');

// Required narrative fields for a "good" full Smart Assessment
const REQUIRED_NARRATIVE_FIELDS = [
  'vision', 'business_description', 'strengths', 'growth_areas',
  'the_one', 'goals_12_months', 'action_items',
];

const ALL_NARRATIVE_FIELDS = [
  ...REQUIRED_NARRATIVE_FIELDS,
  'headline', 'business_name', 'industry', 'location', 'website_url',
  'legacy_statement', 'goals_5_years', 'target_revenue', 'prior_raise',
  'raising_amount', 'target_timeline',
];

const SCORE_FIELDS = [
  'overall_score', 'vision_score', 'deal_maker_score', 'current_state_score',
  'access_level_score', 'coachability_score', 'funding_readiness_score',
  'business_development_score',
];

const STRING_FIELDS = [
  'vision', 'business_description', 'the_one', 'goals_12_months',
  'headline', 'business_name', 'industry', 'location', 'website_url',
  'legacy_statement', 'goals_5_years', 'target_revenue', 'prior_raise',
  'raising_amount', 'target_timeline', 'status',
];

const ARRAY_FIELDS = ['strengths', 'growth_areas', 'action_items'];

function coerceStringArray(val: unknown): string[] | null {
  if (Array.isArray(val)) return val.filter((v) => typeof v === 'string' && v.trim());
  if (typeof val === 'string') return val.split(',').map((s) => s.trim()).filter(Boolean);
  return null;
}

function assessQuality(record: Record<string, unknown>) {
  const populated: string[] = [];
  const missing: string[] = [];

  for (const f of STRING_FIELDS) {
    if (typeof record[f] === 'string' && (record[f] as string).trim()) populated.push(f);
    else missing.push(f);
  }
  for (const f of ARRAY_FIELDS) {
    if (Array.isArray(record[f]) && (record[f] as unknown[]).length > 0) populated.push(f);
    else missing.push(f);
  }

  const requiredPresent = REQUIRED_NARRATIVE_FIELDS.filter((f) => populated.includes(f));
  const requiredMissing = REQUIRED_NARRATIVE_FIELDS.filter((f) => !populated.includes(f));

  return {
    populated,
    missing,
    populated_count: populated.length,
    missing_count: missing.length,
    required_present: requiredPresent,
    required_missing: requiredMissing,
    quality: requiredMissing.length === 0 ? 'complete' : requiredPresent.length >= 4 ? 'partial' : 'minimal',
  };
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Auth: Supabase JWT with hub_admin role
    const authHeader = req.headers.get('authorization');
    if (!authHeader) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const supabaseAuth = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_ANON_KEY')!,
    );
    const token = authHeader.replace('Bearer ', '');
    const { data: { user: authUser } } = await supabaseAuth.auth.getUser(token);
    if (!authUser) {
      return new Response(JSON.stringify({ error: 'Invalid token' }), {
        status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
    );

    const { data: roleData } = await supabase
      .from('user_roles').select('role')
      .eq('user_id', authUser.id).eq('role', 'hub_admin').maybeSingle();

    if (!roleData) {
      return new Response(JSON.stringify({ error: 'hub_admin required' }), {
        status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const body = await req.json();
    const {
      action = 'audit',        // 'audit' | 'repair'
      batch_size = 25,
      user_ids = null,         // optional: target specific user_ids
      payload = null,          // for single-user repair: full narrative payload
    } = body;

    // ═══════════════════════════════════════════
    // ACTION: AUDIT — show data quality for all assessments
    // ═══════════════════════════════════════════
    if (action === 'audit') {
      let query = supabase
        .from('assessment_data')
        .select('*')
        .in('source', ['brilliant-legacy', 'p2-blueprint', 'full'])
        .order('overall_score', { ascending: false, nullsFirst: false })
        .limit(batch_size);

      if (user_ids && Array.isArray(user_ids)) {
        query = query.in('user_id', user_ids);
      }

      const { data: assessments, error } = await query;
      if (error) {
        return new Response(JSON.stringify({ error: error.message }), {
          status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      const results = (assessments || []).map((a: any) => {
        const quality = assessQuality(a);
        return {
          user_id: a.user_id,
          source: a.source,
          overall_score: a.overall_score,
          has_raw_data: !!a.raw_data,
          quality,
        };
      });

      const summary = {
        total: results.length,
        complete: results.filter((r: any) => r.quality.quality === 'complete').length,
        partial: results.filter((r: any) => r.quality.quality === 'partial').length,
        minimal: results.filter((r: any) => r.quality.quality === 'minimal').length,
        has_raw_backup: results.filter((r: any) => r.has_raw_data).length,
      };

      return new Response(JSON.stringify({ action: 'audit', summary, results }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // ═══════════════════════════════════════════
    // ACTION: REPAIR — enrich incomplete records
    // ═══════════════════════════════════════════
    if (action === 'repair') {
      if (!payload || typeof payload !== 'object') {
        return new Response(JSON.stringify({
          error: 'Missing payload object',
          required_shape: {
            user_id: 'uuid (required)',
            vision: 'string',
            business_description: 'string',
            strengths: 'string[]',
            growth_areas: 'string[]',
            the_one: 'string',
            goals_12_months: 'string',
            action_items: 'string[]',
            headline: 'string (optional)',
            business_name: 'string (optional)',
            '...': 'any other assessment_data columns',
          },
        }), {
          status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      const targetUserId = payload.user_id;
      if (!targetUserId) {
        return new Response(JSON.stringify({ error: 'payload.user_id is required' }), {
          status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      // Fetch existing record
      const { data: existing, error: fetchErr } = await supabase
        .from('assessment_data')
        .select('*')
        .eq('user_id', targetUserId)
        .maybeSingle();

      if (fetchErr) {
        return new Response(JSON.stringify({ error: fetchErr.message }), {
          status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      const beforeQuality = existing ? assessQuality(existing) : null;

      // Build update: only fill in fields that are currently empty/null
      // This protects existing good data
      const updateData: Record<string, unknown> = {
        updated_at: new Date().toISOString(),
      };

      // Always update raw_data with the repair payload merged with any existing raw
      const mergedRaw = {
        ...(existing?.raw_data || {}),
        ...payload,
        _repaired_at: new Date().toISOString(),
        _repaired_by: authUser.id,
      };
      updateData.raw_data = mergedRaw;

      const fieldsRepaired: string[] = [];
      const fieldsProtected: string[] = [];

      // String fields: only overwrite if current value is null/empty
      for (const field of STRING_FIELDS) {
        if (typeof payload[field] === 'string' && payload[field].trim()) {
          const currentVal = existing?.[field];
          if (!currentVal || (typeof currentVal === 'string' && !currentVal.trim())) {
            updateData[field] = payload[field];
            fieldsRepaired.push(field);
          } else {
            fieldsProtected.push(field);
          }
        }
      }

      // Array fields: only overwrite if current value is null/empty
      for (const field of ARRAY_FIELDS) {
        const coerced = coerceStringArray(payload[field]);
        if (coerced && coerced.length > 0) {
          const currentVal = existing?.[field];
          if (!currentVal || !Array.isArray(currentVal) || currentVal.length === 0) {
            updateData[field] = coerced;
            fieldsRepaired.push(field);
          } else {
            fieldsProtected.push(field);
          }
        }
      }

      // Score fields: only overwrite if current is null
      for (const field of SCORE_FIELDS) {
        if (typeof payload[field] === 'number') {
          if (existing?.[field] == null) {
            updateData[field] = payload[field];
            fieldsRepaired.push(field);
          } else {
            fieldsProtected.push(field);
          }
        }
      }

      // Upsert (insert if no record exists yet)
      if (!existing) {
        updateData.user_id = targetUserId;
        updateData.source = payload.source || 'p2-blueprint';
        const { error: insertErr } = await supabase.from('assessment_data').insert(updateData);
        if (insertErr) {
          return new Response(JSON.stringify({ error: insertErr.message }), {
            status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          });
        }
      } else {
        const { error: updateErr } = await supabase
          .from('assessment_data')
          .update(updateData)
          .eq('user_id', targetUserId);
        if (updateErr) {
          return new Response(JSON.stringify({ error: updateErr.message }), {
            status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          });
        }
      }

      // Re-fetch to validate
      const { data: afterRecord } = await supabase
        .from('assessment_data')
        .select('*')
        .eq('user_id', targetUserId)
        .maybeSingle();

      const afterQuality = afterRecord ? assessQuality(afterRecord) : null;

      // Audit log
      await supabase.from('hub_contact_sync_log').insert({
        operation: 'repair_assessment',
        source_system: 'repair',
        contact_count: 1,
        success_count: fieldsRepaired.length > 0 ? 1 : 0,
        error_count: 0,
        request_payload: { target_user_id: targetUserId, fields_in_payload: Object.keys(payload) },
        response_summary: {
          fields_repaired: fieldsRepaired,
          fields_protected: fieldsProtected,
          before_quality: beforeQuality?.quality,
          after_quality: afterQuality?.quality,
        },
      });

      log('Repair complete', {
        user_id: targetUserId,
        repaired: fieldsRepaired,
        protected: fieldsProtected,
      });

      return new Response(JSON.stringify({
        success: true,
        user_id: targetUserId,
        fields_repaired: fieldsRepaired,
        fields_protected: fieldsProtected,
        before_quality: beforeQuality,
        after_quality: afterQuality,
      }), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
    }

    // ═══════════════════════════════════════════
    // ACTION: BATCH_REPAIR — replay multiple records at once
    // ═══════════════════════════════════════════
    if (action === 'batch_repair') {
      const payloads: Record<string, unknown>[] = body.payloads;
      if (!Array.isArray(payloads) || payloads.length === 0) {
        return new Response(JSON.stringify({
          error: 'Missing payloads array',
          expected: '[{ user_id, vision, business_description, strengths, growth_areas, the_one, goals_12_months, action_items }]',
        }), { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
      }

      if (payloads.length > 10) {
        return new Response(JSON.stringify({ error: 'Max 10 payloads per batch for safety' }), {
          status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      const batchResults: Record<string, unknown>[] = [];

      for (const singlePayload of payloads) {
        const targetUserId = singlePayload.user_id as string;
        if (!targetUserId) {
          batchResults.push({ user_id: null, success: false, error: 'Missing user_id' });
          continue;
        }

        try {
          const { data: existing, error: fetchErr } = await supabase
            .from('assessment_data').select('*').eq('user_id', targetUserId).maybeSingle();
          if (fetchErr) { batchResults.push({ user_id: targetUserId, success: false, error: fetchErr.message }); continue; }

          const beforeQuality = existing ? assessQuality(existing) : null;
          const updateData: Record<string, unknown> = { updated_at: new Date().toISOString() };

          const mergedRaw = { ...(existing?.raw_data || {}), ...singlePayload, _repaired_at: new Date().toISOString(), _repaired_by: authUser.id };
          updateData.raw_data = mergedRaw;

          const fieldsRepaired: string[] = [];
          const fieldsProtected: string[] = [];

          for (const field of STRING_FIELDS) {
            if (typeof singlePayload[field] === 'string' && (singlePayload[field] as string).trim()) {
              const currentVal = existing?.[field];
              if (!currentVal || (typeof currentVal === 'string' && !currentVal.trim())) { updateData[field] = singlePayload[field]; fieldsRepaired.push(field); }
              else { fieldsProtected.push(field); }
            }
          }
          for (const field of ARRAY_FIELDS) {
            const coerced = coerceStringArray(singlePayload[field]);
            if (coerced && coerced.length > 0) {
              const currentVal = existing?.[field];
              if (!currentVal || !Array.isArray(currentVal) || currentVal.length === 0) { updateData[field] = coerced; fieldsRepaired.push(field); }
              else { fieldsProtected.push(field); }
            }
          }
          for (const field of SCORE_FIELDS) {
            if (typeof singlePayload[field] === 'number') {
              if (existing?.[field] == null) { updateData[field] = singlePayload[field]; fieldsRepaired.push(field); }
              else { fieldsProtected.push(field); }
            }
          }

          if (!existing) {
            updateData.user_id = targetUserId;
            updateData.source = (singlePayload.source as string) || 'p2-blueprint';
            const { error: insertErr } = await supabase.from('assessment_data').insert(updateData);
            if (insertErr) { batchResults.push({ user_id: targetUserId, success: false, error: insertErr.message }); continue; }
          } else {
            const { error: updateErr } = await supabase.from('assessment_data').update(updateData).eq('user_id', targetUserId);
            if (updateErr) { batchResults.push({ user_id: targetUserId, success: false, error: updateErr.message }); continue; }
          }

          const { data: afterRecord } = await supabase.from('assessment_data').select('*').eq('user_id', targetUserId).maybeSingle();
          const afterQuality = afterRecord ? assessQuality(afterRecord) : null;

          await supabase.from('hub_contact_sync_log').insert({
            operation: 'batch_repair_assessment', source_system: 'repair', contact_count: 1,
            success_count: fieldsRepaired.length > 0 ? 1 : 0, error_count: 0,
            request_payload: { target_user_id: targetUserId, fields_in_payload: Object.keys(singlePayload) },
            response_summary: { fields_repaired: fieldsRepaired, fields_protected: fieldsProtected, before_quality: beforeQuality?.quality, after_quality: afterQuality?.quality },
          });

          batchResults.push({
            user_id: targetUserId, success: true,
            fields_repaired: fieldsRepaired, fields_protected: fieldsProtected,
            before_quality: beforeQuality?.quality, after_quality: afterQuality?.quality,
          });
        } catch (e: any) {
          batchResults.push({ user_id: targetUserId, success: false, error: e.message || String(e) });
        }
      }

      const summary = {
        total: batchResults.length,
        succeeded: batchResults.filter((r: any) => r.success).length,
        failed: batchResults.filter((r: any) => !r.success).length,
      };

      log('Batch repair complete', summary);
      return new Response(JSON.stringify({ action: 'batch_repair', summary, results: batchResults }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    return new Response(JSON.stringify({ error: 'Unknown action. Use "audit", "repair", or "batch_repair".' }), {
      status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    log('Fatal error', { error: msg });
    return new Response(JSON.stringify({ error: msg }), {
      status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
