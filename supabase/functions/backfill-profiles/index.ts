import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-sync-key',
};

const log = (step: string, d?: Record<string, unknown>) =>
  console.log(`[backfill-profiles] ${step}`, d ? JSON.stringify(d) : '');

// --------------- eligibility ---------------
function isEligible(a: any): { eligible: boolean; reason: string } {
  // Must have an overall_score (proves assessment was actually scored)
  if (!a.overall_score || a.overall_score < 1) {
    return { eligible: false, reason: 'no_overall_score' };
  }
  const hasName = !!a.business_name?.trim();
  const hasHeadline = !!a.headline?.trim();
  const hasVision = !!a.vision?.trim();
  const hasDescription = !!a.business_description?.trim();
  const hasTheOne = !!a.the_one?.trim();
  const hasStrengths = Array.isArray(a.strengths) && a.strengths.length > 0;
  // Need at least 2 of 6 quality signals for page generation
  const signals = [hasName, hasHeadline, hasVision, hasDescription, hasTheOne, hasStrengths].filter(Boolean).length;
  if (signals < 2) {
    return { eligible: false, reason: `low_data_quality (${signals}/6 signals)` };
  }
  return { eligible: true, reason: `ok (${signals}/6 signals)` };
}

// --------------- slug generator ---------------
function makeSlug(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

// --------------- derive belt color from ONE Signal spec ---------------
function deriveBeltColor(overallScore: number | null): string {
  if (!overallScore || overallScore < 60) return 'white';
  if (overallScore < 80) return 'yellow';
  return 'green';
}

// --------------- effective belt/badge using reviewed override hierarchy ---------------
// Priority: reviewed_* (manual review) > stored value > derived/default
function getEffectiveBelt(assessment: any, storedBelt: string | null): string {
  if (assessment.reviewed_belt_color) return assessment.reviewed_belt_color;
  if (storedBelt) return storedBelt;
  return deriveBeltColor(assessment.overall_score);
}

function getEffectiveBadgeLevel(assessment: any, storedLevel: string | null): string {
  if (assessment.reviewed_badge_level) return assessment.reviewed_badge_level;
  if (storedLevel) return storedLevel;
  return 'emerging';
}

// --------------- determine template ---------------
function pickTemplate(a: any): string {
  const industry = (a.industry || '').toLowerCase();
  if (/coach|consult|freelanc|adviso/i.test(industry)) return 'consultant';
  if (/tech|saas|software|app/i.test(industry)) return 'product';
  if (/media|design|creative|content|art/i.test(industry)) return 'creative';
  return 'professional';
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  const start = Date.now();

  try {
    // Auth: accept x-sync-key OR authenticated hub_admin
    const apiKey = req.headers.get('x-sync-key');
    const expectedKey = Deno.env.get('HUB_SYNC_API_KEY');
    const authHeader = req.headers.get('authorization');
    let authorized = false;

    // Method 1: x-sync-key header (CLI/cron usage)
    if (apiKey && expectedKey && apiKey.trim() === expectedKey.trim()) {
      authorized = true;
    }

    // Method 2: Supabase JWT — verify hub_admin role
    if (!authorized && authHeader) {
      const supabaseAuth = createClient(
        Deno.env.get('SUPABASE_URL')!,
        Deno.env.get('SUPABASE_ANON_KEY')!,
      );
      const token = authHeader.replace('Bearer ', '');
      const { data: { user: authUser } } = await supabaseAuth.auth.getUser(token);
      if (authUser) {
        const adminCheck = createClient(
          Deno.env.get('SUPABASE_URL')!,
          Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
        );
        const { data: roleData } = await adminCheck
          .from('user_roles')
          .select('role')
          .eq('user_id', authUser.id)
          .eq('role', 'hub_admin')
          .maybeSingle();
        if (roleData) authorized = true;
      }
    }

    if (!authorized) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const body = await req.json();
    const {
      batch_size = 5,          // default 5
      dry_run = true,          // default safe
      generate_pages = true,   // call enrich-site-content
      offset = 0,              // for pagination
      user_ids = null,         // optional: filter to specific user_ids
    } = body;

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
    );

    // -------- Step 1: Audit — fetch all full assessments --------
    // Full assessments are stored under sources: brilliant-legacy, p2-blueprint, full
    let query = supabase
      .from('assessment_data')
      .select('id, user_id, business_name, business_description, headline, vision, strengths, growth_areas, the_one, goals_12_months, industry, location, website_url, overall_score, funding_readiness_score, business_development_score, deal_maker_score, vision_score, current_state_score, status, completed_at, source, action_items, reviewed_belt_color, reviewed_badge_level, reviewed_prior_experience_level, reviewed_status_source')
      .in('source', ['brilliant-legacy', 'p2-blueprint', 'full'])
      .order('overall_score', { ascending: false, nullsFirst: false });

    // If specific user_ids provided, filter to those; otherwise paginate
    if (Array.isArray(user_ids) && user_ids.length > 0) {
      query = query.in('user_id', user_ids);
    } else {
      query = query.range(offset, offset + batch_size - 1);
    }

    const { data: assessments, error: aErr } = await query;

    if (aErr) {
      log('Assessment query error', { error: aErr.message });
      return new Response(JSON.stringify({ error: 'Failed to query assessments', details: aErr.message }), {
        status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    if (!assessments || assessments.length === 0) {
      return new Response(JSON.stringify({
        message: 'No assessments found at this offset',
        offset,
        batch_size,
      }), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
    }

    log('Assessments fetched', { count: assessments.length, offset });

    // Collect all user_ids
    const userIds = assessments.map((a: any) => a.user_id);

    // -------- Step 2: Fetch existing profiles + wallets in parallel --------
    const [profilesRes, walletsRes, profilesTableRes] = await Promise.all([
      supabase.from('network_profiles').select('user_id, display_name, generated_site_content, site_template_type').in('user_id', userIds),
      supabase.from('wallet_balances').select('user_id, credits, lifetime_credits').in('user_id', userIds),
      supabase.from('profiles').select('id, full_name, email').in('id', userIds),
    ]);

    const existingProfiles = new Map((profilesRes.data || []).map((p: any) => [p.user_id, p]));
    const existingWallets = new Set((walletsRes.data || []).map((w: any) => w.user_id));
    const profileNames = new Map((profilesTableRes.data || []).map((p: any) => [p.id, p]));

    // -------- Step 3: Classify & process each user --------
    const results: any[] = [];

    for (const assessment of assessments) {
      const userId = assessment.user_id;
      const profileInfo = profileNames.get(userId);
      const displayName = profileInfo?.full_name || assessment.business_name || 'Entrepreneur';

      // Eligibility check
      const { eligible, reason } = isEligible(assessment);
      if (!eligible) {
        results.push({ user_id: userId, name: displayName, status: 'skipped', reason });
        continue;
      }

      const hasProfile = existingProfiles.has(userId);
      const existingProfile = existingProfiles.get(userId);
      const hasPage = !!(existingProfile?.generated_site_content);
      const hasWallet = existingWallets.has(userId);

      const classification = {
        has_assessment: true,
        has_profile: hasProfile,
        has_page: hasPage,
        has_wallet: hasWallet,
      };

      log('Processing user', { user_id: userId, name: displayName, classification });

      if (dry_run) {
        results.push({
          user_id: userId,
          name: displayName,
          email: profileInfo?.email,
          status: 'audit_only',
          classification,
          eligibility: { eligible, reason },
          assessment_quality: {
            has_business_name: !!assessment.business_name,
            has_headline: !!assessment.headline,
            has_vision: !!assessment.vision,
            has_description: !!assessment.business_description,
            overall_score: assessment.overall_score,
            strengths_count: assessment.strengths?.length || 0,
            growth_areas_count: assessment.growth_areas?.length || 0,
          },
        });
        continue;
      }

      // ---- WRITE MODE ----
      try {
        const slug = makeSlug(displayName);
        const template = pickTemplate(assessment);

        // 3a-pre: Ensure auth.users record exists (needed for FK on network_profiles)
        const { data: existingAuthUser } = await supabase.auth.admin.getUserById(userId);
        if (!existingAuthUser?.user) {
          // Look up email from hub_contacts or use a placeholder
          const { data: contactData } = await supabase.from('hub_contacts')
            .select('email, name')
            .or(`name.ilike.%${displayName}%,company.ilike.%${assessment.business_name}%`)
            .not('email', 'is', null)
            .limit(1)
            .maybeSingle();

          const authEmail = contactData?.email || `${slug}@backfill.ebw.one`;
          log('Creating auth user', { user_id: userId, email: authEmail });

          const { error: authErr } = await supabase.auth.admin.createUser({
            id: userId,
            email: authEmail,
            email_confirm: true,
            user_metadata: { full_name: displayName },
          });

          if (authErr) {
            log('Auth user creation failed', { user_id: userId, error: authErr.message });
            results.push({ user_id: userId, name: displayName, status: 'failed', reason: `auth_create: ${authErr.message}` });
            continue;
          }

          // Wait briefly for triggers (handle_new_user creates profiles row)
          await new Promise(r => setTimeout(r, 500));
        }

        // 3a: Create or update network_profile
        if (!hasProfile) {
          const { error: insertErr } = await supabase.from('network_profiles').insert({
            user_id: userId,
            display_name: slug,
            user_type: 'entrepreneur_first_time',
            belt_color: getEffectiveBelt(assessment, null),
            badge_level: getEffectiveBadgeLevel(assessment, null),
            reviewed_belt_color: assessment.reviewed_belt_color || null,
            reviewed_badge_level: assessment.reviewed_badge_level || null,
            business_name: assessment.business_name,
            industry: assessment.industry ? [assessment.industry] : null,
            location: assessment.location,
            bio: assessment.vision || assessment.business_description,
            is_active: true,
            membership_tier: 'certified',
            certification_status: 'certified',
            is_certified: true,
            onboarding_step: 'backfill_complete',
            site_template_type: template,
          });

          if (insertErr) {
            results.push({ user_id: userId, name: displayName, status: 'failed', reason: `profile_insert: ${insertErr.message}` });
            continue;
          }
        } else if (!existingProfile?.display_name) {
          // Update slug if missing
          await supabase.from('network_profiles')
            .update({ display_name: slug, updated_at: new Date().toISOString() })
            .eq('user_id', userId);
        }

        // 3b: Generate page content if missing and requested
        let pageGenerated = false;
        if (!hasPage && generate_pages) {
          try {
            const enrichPayload = {
              assessmentData: {
                name: displayName,
                company: assessment.business_name,
                site_headline: assessment.headline || assessment.the_one,
                what_they_do: assessment.business_description,
                ideal_customer: null,
                differentiator: assessment.strengths?.join(', '),
                primary_services: null,
                superpower: assessment.strengths?.[0],
                biggest_challenge: assessment.growth_areas?.[0],
                journey_stage: assessment.status,
                primary_cta: 'contact',
              },
              badge: 'emerging',
              tone: 'professional',
            };

            const enrichUrl = `${Deno.env.get('SUPABASE_URL')}/functions/v1/enrich-site-content`;
            const enrichResp = await fetch(enrichUrl, {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${Deno.env.get('SUPABASE_ANON_KEY')}`,
              },
              body: JSON.stringify(enrichPayload),
            });

            if (enrichResp.ok) {
              const enrichResult = await enrichResp.json();
              if (enrichResult.site_content) {
                await supabase.from('network_profiles').update({
                  generated_site_content: enrichResult.site_content,
                  site_template_type: template,
                  site_generated_at: new Date().toISOString(),
                  site_generated_by: 'backfill',
                  updated_at: new Date().toISOString(),
                }).eq('user_id', userId);
                pageGenerated = true;
              }
            } else {
              log('Enrich failed for user', { user_id: userId, status: enrichResp.status });
            }
          } catch (enrichErr) {
            log('Enrich error', { user_id: userId, error: String(enrichErr) });
          }
        }

        // 3c: Ensure wallet exists
        let walletCreated = false;
        if (!hasWallet) {
          const { error: walletErr } = await supabase.from('wallet_balances').insert({
            user_id: userId,
            credits: 50,
            lifetime_credits: 50,
            cash_balance: 0,
            lifetime_earnings: 0,
          });
          if (!walletErr) {
            walletCreated = true;
            // Record transaction
            await supabase.from('wallet_transactions').insert({
              user_id: userId,
              type: 'credit',
              amount: 0,
              credits: 50,
              description: 'BANXX Account Created (backfill)',
              reference_type: 'banxx_account_setup',
              claimed: true,
              claimed_at: new Date().toISOString(),
            });
          }
        }

        const status = hasProfile && hasPage && hasWallet ? 'already_complete' :
          hasProfile ? 'updated' : 'created';

        results.push({
          user_id: userId,
          name: displayName,
          status,
          actions: {
            profile: hasProfile ? 'existed' : 'created',
            slug: existingProfile?.display_name || slug,
            page: hasPage ? 'existed' : (pageGenerated ? 'generated' : 'skipped'),
            wallet: hasWallet ? 'existed' : (walletCreated ? 'created' : 'failed'),
          },
        });
      } catch (userErr) {
        results.push({
          user_id: userId,
          name: displayName,
          status: 'failed',
          reason: String(userErr),
        });
      }
    }

    // -------- Step 4: Summary --------
    const summary = {
      total_processed: results.length,
      created: results.filter(r => r.status === 'created').length,
      updated: results.filter(r => r.status === 'updated').length,
      skipped: results.filter(r => r.status === 'skipped').length,
      failed: results.filter(r => r.status === 'failed').length,
      already_complete: results.filter(r => r.status === 'already_complete').length,
      audit_only: results.filter(r => r.status === 'audit_only').length,
    };

    // Audit log (only on real writes)
    if (!dry_run) {
      await supabase.from('hub_contact_sync_log').insert({
        operation: 'backfill_profiles',
        source_system: 'backfill',
        contact_count: results.length,
        success_count: summary.created + summary.updated,
        error_count: summary.failed,
        request_payload: { batch_size, offset, dry_run, generate_pages },
        response_summary: summary,
      });
    }

    log('Backfill complete', { ...summary, duration: Date.now() - start });

    return new Response(JSON.stringify({
      dry_run,
      batch_size,
      offset,
      summary,
      results,
    }), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } });

  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    log('Fatal error', { error: msg });
    return new Response(JSON.stringify({ error: 'Internal server error', details: msg }), {
      status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
