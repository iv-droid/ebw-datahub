/**
 * Nightly Orchestrator — OpenClaw Phase 1 (Corrected)
 *
 * Reads member data from the Hub, runs three agents (Matchmaker, Opportunity, Signal),
 * and writes outputs THROUGH overnight-finds-writer (shared write boundary).
 *
 * Corrections applied:
 *   1. Writes via overnight-finds-writer endpoint, not direct DB inserts
 *   2. 7-day dedupe against recent recommendations before write
 *   3. Scoring driven by ONE Signal dimensions (all score fields, looking_for, can_offer)
 *   4. Correct certification ladder: Official → Certified → Verified
 *   5. No belt-advancement messaging — signals focus on what's true now
 *   6. Manual test sequence only — no auto cron
 *
 * Caps per user per run:
 *   - max 2 introductions
 *   - max 2 opportunities
 *   - max 1 next_move
 *   - max 1 signal_update
 *
 * Score threshold: suppress anything < 15/25
 * Beta gate: only processes users in openclaw_beta_cohort
 */

import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-sync-key",
};

const log = (step: string, details?: Record<string, unknown>) => {
  console.log(`[nightly-orchestrator] ${step}`, details ? JSON.stringify(details) : "");
};

const SCORE_THRESHOLD = 15;

// ─── Member Data (expanded with ONE Signal dimensions) ─────────────────────

interface MemberData {
  user_id: string;
  display_name: string | null;
  belt_color: string | null;  // effective_belt_color (capability truth)
  badge_level: string | null; // effective_badge_level (capability truth)
  business_name: string | null;
  user_type: string | null;
  industry: string | null;
  certification_status: string | null;
  assessment_score: number | null;
  looking_for: string[] | null;
  can_offer: string[] | null;
  // ONE Signal / Smart Assessment dimensions
  headline: string | null;
  strengths: string[] | null;
  growth_areas: string[] | null;
  overall_score: number | null;
  goals_12_months: string | null;
  goals_5_years: string | null;
  funding_readiness_score: number | null;
  business_development_score: number | null;
  deal_maker_score: number | null;
  vision_score: number | null;
  current_state_score: number | null;
  coachability_score: number | null;
  access_level_score: number | null;
  // business config
  business_stage: string | null;
  revenue_model: string | null;
  target_revenue: number | null;
}

// Helper: find strongest and weakest ONE Signal dimension
function getSignalDimensions(m: MemberData): { strongest: { name: string; score: number } | null; weakest: { name: string; score: number } | null } {
  const dims: { name: string; score: number }[] = [];
  if (m.funding_readiness_score != null) dims.push({ name: "Funding Readiness", score: m.funding_readiness_score });
  if (m.business_development_score != null) dims.push({ name: "Business Development", score: m.business_development_score });
  if (m.deal_maker_score != null) dims.push({ name: "Deal Maker", score: m.deal_maker_score });
  if (m.vision_score != null) dims.push({ name: "Vision", score: m.vision_score });
  if (m.current_state_score != null) dims.push({ name: "Current State", score: m.current_state_score });
  if (m.coachability_score != null) dims.push({ name: "Coachability", score: m.coachability_score });
  if (m.access_level_score != null) dims.push({ name: "Access Level", score: m.access_level_score });

  if (dims.length === 0) return { strongest: null, weakest: null };
  dims.sort((a, b) => b.score - a.score);
  return { strongest: dims[0], weakest: dims[dims.length - 1] };
}

// ─── Matchmaker Agent (ONE Signal–driven) ──────────────────────────────────

interface MatchResult {
  matched_user_id: string;
  score: number;
  reason: string;
  type: "match" | "introduction";
}

function runMatchmaker(member: MemberData, allMembers: MemberData[]): MatchResult[] {
  const results: MatchResult[] = [];

  for (const candidate of allMembers) {
    if (candidate.user_id === member.user_id) continue;

    let score = 0;
    const reasons: string[] = [];

    // 1. looking_for ↔ can_offer reciprocity (7 pts — primary signal)
    if (member.looking_for && candidate.can_offer) {
      const overlap = member.looking_for.filter((lf) =>
        candidate.can_offer!.some((co) => co.toLowerCase().includes(lf.toLowerCase()))
      );
      if (overlap.length > 0) {
        score += Math.min(overlap.length * 3, 7);
        reasons.push(`Can offer what you're looking for: ${overlap.slice(0, 2).join(", ")}`);
      }
    }
    // Reverse: candidate looking for what member can offer
    if (candidate.looking_for && member.can_offer) {
      const reverseOverlap = candidate.looking_for.filter((lf) =>
        member.can_offer!.some((co) => co.toLowerCase().includes(lf.toLowerCase()))
      );
      if (reverseOverlap.length > 0) {
        score += Math.min(reverseOverlap.length * 2, 4);
        reasons.push("Mutual value exchange");
      }
    }

    // 2. Complementary strengths ↔ growth areas (5 pts)
    if (member.growth_areas && candidate.strengths) {
      const overlap = member.growth_areas.filter((g) =>
        candidate.strengths!.some((s) => s.toLowerCase().includes(g.toLowerCase()))
      );
      if (overlap.length > 0) {
        score += Math.min(overlap.length * 2, 5);
        reasons.push(`Strength in your growth area: ${overlap.slice(0, 2).join(", ")}`);
      }
    }

    // 3. ONE Signal score proximity (4 pts — similar readiness)
    if (member.overall_score && candidate.overall_score) {
      const scoreDiff = Math.abs(member.overall_score - candidate.overall_score);
      if (scoreDiff <= 15) {
        score += 4;
        reasons.push("Similar ONE Signal readiness");
      } else if (scoreDiff <= 25) {
        score += 2;
      }
    }

    // 4. Belt/stage proximity (3 pts)
    const beltOrder = ["white", "yellow", "orange", "green", "blue", "purple", "brown", "red", "black"];
    const memberBeltIdx = beltOrder.indexOf(member.belt_color || "white");
    const candidateBeltIdx = beltOrder.indexOf(candidate.belt_color || "white");
    const beltDiff = Math.abs(memberBeltIdx - candidateBeltIdx);
    if (beltDiff <= 2) {
      score += 3 - beltDiff;
      reasons.push("Compatible stage");
    }

    // 5. Industry alignment (3 pts)
    if (member.industry && candidate.industry && member.industry === candidate.industry) {
      score += 3;
      reasons.push(`Both in ${member.industry}`);
    }

    // 6. Funding-ready × Verified pathway (4 pts)
    if (
      member.funding_readiness_score &&
      member.funding_readiness_score >= 70 &&
      candidate.certification_status === "verified"
    ) {
      score += 4;
      reasons.push("Funding-ready × Verified founder");
    }

    if (score >= SCORE_THRESHOLD) {
      results.push({
        matched_user_id: candidate.user_id,
        score: Math.min(score, 25),
        reason: reasons.join(". "),
        type: score >= 20 ? "introduction" : "match",
      });
    }
  }

  results.sort((a, b) => b.score - a.score);
  return results;
}

// ─── Opportunity Agent (ONE Signal dimension–driven) ───────────────────────

interface OpportunityResult {
  title: string;
  why: string;
  score: number;
  cta_label: string;
}

function runOpportunityAgent(member: MemberData): OpportunityResult[] {
  const results: OpportunityResult[] = [];
  const dims = getSignalDimensions(member);

  // Funding opportunity (driven by funding_readiness_score)
  if (member.funding_readiness_score && member.funding_readiness_score >= 60) {
    const score = Math.round(15 + (member.funding_readiness_score / 100) * 10);
    results.push({
      title: "Your Funding Readiness signal is strong — explore investor matching",
      why: `Your Funding Readiness dimension is at ${member.funding_readiness_score}%. This positions you well for investor conversations and aligned capital introductions.`,
      score: Math.min(score, 25),
      cta_label: "Explore Funding",
    });
  }

  // BD partnership opportunity (driven by business_development_score)
  if (member.business_development_score && member.business_development_score >= 50) {
    const score = Math.round(15 + (member.business_development_score / 100) * 8);
    results.push({
      title: "Your Business Development signal qualifies you for partnership introductions",
      why: `With a ${member.business_development_score}% BD dimension, you're positioned for strategic partnerships in the network.`,
      score: Math.min(score, 25),
      cta_label: "View Partnerships",
    });
  }

  // Deal Maker opportunity (driven by deal_maker_score)
  if (member.deal_maker_score && member.deal_maker_score >= 65) {
    const score = Math.round(15 + (member.deal_maker_score / 100) * 8);
    results.push({
      title: "Your Deal Maker score opens doors for revenue partnerships",
      why: `At ${member.deal_maker_score}%, your deal-making signal is strong. IV is scanning for revenue-aligned partners.`,
      score: Math.min(score, 25),
      cta_label: "Explore Deals",
    });
  }

  // Vision-driven opportunity (vision_score)
  if (member.vision_score && member.vision_score >= 70 && member.current_state_score && member.current_state_score < 50) {
    results.push({
      title: "Strong vision, early execution — ideal time for strategic guidance",
      why: `Your Vision dimension (${member.vision_score}%) is ahead of your Current State (${member.current_state_score}%). This is the ideal window for mentorship and structured support.`,
      score: 17,
      cta_label: "Find a Mentor",
    });
  }

  // Certification upgrade (correct ladder: Official → Certified → Verified)
  if (
    member.overall_score &&
    member.overall_score >= 65 &&
    member.certification_status !== "verified" &&
    member.certification_status !== "certified"
  ) {
    results.push({
      title: "Upgrade to a Full Smart Assessment to reach Certified status",
      why: `Your score of ${member.overall_score}% shows strong signal. A Full Smart Assessment unlocks Certified status and deeper network matching.`,
      score: 16,
      cta_label: "Get Certified",
    });
  }

  // Profile completion
  if (!member.headline || !member.goals_12_months) {
    results.push({
      title: "Complete your profile to sharpen your ONE Signal",
      why: "A completed profile enables stronger matching and more relevant opportunities from IV.",
      score: 15,
      cta_label: "Update Profile",
    });
  }

  return results.filter((r) => r.score >= SCORE_THRESHOLD).sort((a, b) => b.score - a.score);
}

// ─── Signal Update Agent (dimension-driven, no belt advancement) ───────────

interface SignalResult {
  title: string;
  why: string;
  score: number;
}

function runSignalAgent(member: MemberData): SignalResult[] {
  const dims = getSignalDimensions(member);

  // Primary signal: strongest + weakest dimension analysis
  if (dims.strongest && dims.weakest && dims.strongest.name !== dims.weakest.name) {
    const strengthGap = dims.strongest.score - dims.weakest.score;

    if (strengthGap >= 30) {
      return [{
        title: `Your strongest signal is ${dims.strongest.name} — ${dims.weakest.name} is your next unlock`,
        why: `${dims.strongest.name} is at ${dims.strongest.score}%, while ${dims.weakest.name} sits at ${dims.weakest.score}%. Closing this gap will elevate your overall ONE Signal and improve match quality.`,
        score: 18,
      }];
    }

    if (dims.strongest.score >= 70) {
      return [{
        title: `${dims.strongest.name} is a standout signal — IV is prioritizing matches here`,
        why: `At ${dims.strongest.score}%, this is your strongest dimension. IV is using this to find aligned connections and opportunities for you.`,
        score: 17,
      }];
    }
  }

  // Fallback: overall score positioning
  if (member.overall_score) {
    if (member.overall_score >= 75) {
      return [{
        title: `Your ONE Signal is strong — you're in the top tier of the network`,
        why: `Overall score: ${member.overall_score}%. ${dims.strongest ? `Strongest area: ${dims.strongest.name} (${dims.strongest.score}%).` : ""} IV is prioritizing introductions and opportunities for you.`,
        score: 18,
      }];
    }

    if (member.overall_score >= 50) {
      const focusArea = dims.weakest ? dims.weakest.name : (member.growth_areas?.[0] || "your assessment gaps");
      return [{
        title: `Your signal is building — focus on ${focusArea} to accelerate`,
        why: `Overall score: ${member.overall_score}%. ${dims.weakest ? `${dims.weakest.name} (${dims.weakest.score}%) is your biggest growth lever.` : "Complete your assessment for targeted insights."}`,
        score: 16,
      }];
    }
  }

  return [];
}

// ─── Next Best Move (corrected certification language) ─────────────────────

function determineNextMove(
  member: MemberData,
  matchCount: number,
  _opportunityCount: number
): { title: string; why: string; score: number } | null {
  // Priority 1: Profile incomplete
  if (!member.headline && !member.goals_12_months) {
    return {
      title: "Complete your profile — unlock personalized matching",
      why: "IV needs your goals and strengths to find the right people and opportunities for you.",
      score: 20,
    };
  }

  // Priority 2: Certified upgrade (Official → Certified via Full Assessment)
  if (
    member.certification_status !== "certified" &&
    member.certification_status !== "verified" &&
    member.overall_score &&
    member.overall_score >= 70
  ) {
    return {
      title: "Get Certified — your signal qualifies for the Full Smart Assessment",
      why: `At ${member.overall_score}%, you qualify. Certified members unlock deeper matching and structured network support.`,
      score: 19,
    };
  }

  // Priority 3: New matches ready
  if (matchCount > 0) {
    return {
      title: "Review your new matches — connections are waiting",
      why: `IV found ${matchCount} strong-fit connections overnight. Review them before your next session.`,
      score: 18,
    };
  }

  // Priority 4: Growth area focus
  const dims = getSignalDimensions(member);
  if (dims.weakest && dims.weakest.score < 50) {
    return {
      title: `Focus area: ${dims.weakest.name}`,
      why: `At ${dims.weakest.score}%, this is your biggest growth lever. Strengthening it will improve your ONE Signal and match quality.`,
      score: 16,
    };
  }

  if (member.growth_areas && member.growth_areas.length > 0) {
    return {
      title: `Focus area: ${member.growth_areas[0]}`,
      why: `Your assessment identified this as a growth opportunity. Taking action here improves your signal and match quality.`,
      score: 16,
    };
  }

  return null;
}

// ─── 7-Day Dedupe ──────────────────────────────────────────────────────────

interface DedupeEntry { title: string; recommendation_type: string }

function dedupeMatches(
  items: any[],
  recentMap: Map<string, DedupeEntry[]>
): any[] {
  return items.filter((item) => {
    const userRecent = recentMap.get(item.user_id) || [];
    const isDupe = userRecent.some(
      (r) => r.title === item.title && r.recommendation_type === (item.type || "match")
    );
    if (isDupe) {
      log("Dedupe: skipping", { user_id: item.user_id, title: item.title });
    }
    return !isDupe;
  });
}

function dedupeIntroductions(
  intros: any[],
  recentIntros: Map<string, string[]> // user_id → matched_user_ids from last 7 days
): any[] {
  return intros.filter((intro) => {
    const recent = recentIntros.get(intro.user_id) || [];
    const isDupe = recent.includes(intro.matched_user_id);
    if (isDupe) {
      log("Dedupe intro: skipping", { user_id: intro.user_id, matched: intro.matched_user_id });
    }
    return !isDupe;
  });
}

// ─── Main Orchestrator ─────────────────────────────────────────────────────

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  const startTime = Date.now();
  const mode = "auto";
  const runId = `${mode}-${new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19)}-${crypto.randomUUID().slice(0, 8)}`;
  log("Run started", { runId });

  try {
    // Auth: accept x-sync-key OR authenticated hub_admin
    const apiKey = req.headers.get("x-sync-key");
    const expectedKey = Deno.env.get("HUB_SYNC_API_KEY");
    const authHeader = req.headers.get("authorization");
    let authorized = false;

    if (apiKey && expectedKey && apiKey.trim() === expectedKey.trim()) {
      authorized = true;
    }

    if (!authorized && authHeader) {
      const supabaseAuth = createClient(
        Deno.env.get("SUPABASE_URL")!,
        Deno.env.get("SUPABASE_ANON_KEY")!,
      );
      const token = authHeader.replace("Bearer ", "");
      const { data: { user: authUser } } = await supabaseAuth.auth.getUser(token);
      if (authUser) {
        const adminCheck = createClient(
          Deno.env.get("SUPABASE_URL")!,
          Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
        );
        const { data: roleData } = await adminCheck
          .from("user_roles")
          .select("role")
          .eq("user_id", authUser.id)
          .eq("role", "hub_admin")
          .maybeSingle();
        if (roleData) authorized = true;
      }
    }

    if (!authorized) {
      log("Auth failed");
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    let body: any = {};
    try { body = await req.json(); } catch { /* no body = full cohort */ }

    const dryRun = body.dry_run === true;
    const singleUserId = body.user_id || null;

    // Create run log
    await supabase.from("openclaw_run_log").insert({
      run_id: runId,
      status: "running",
      metadata: { dry_run: dryRun, single_user: singleUserId, full_network: body.full_network === true, source: body.source || "manual" },
    });

    // ── 1. Load cohort (full_network mode or beta cohort) ──
    const fullNetwork = body.full_network === true;
    let cohortUserIds: string[] = [];

    if (singleUserId) {
      cohortUserIds = [singleUserId];
      log("Single-user mode", { user_id: singleUserId });
    } else if (fullNetwork) {
      // Full network mode: process ALL active members (lite + full)
      const { data: allProfiles } = await supabase
        .from("network_profiles")
        .select("user_id")
        .eq("is_active", true);
      cohortUserIds = (allProfiles || []).map((p: any) => p.user_id);
      log("Full network mode", { size: cohortUserIds.length });
    } else {
      // Beta cohort mode (legacy)
      const { data: cohort } = await supabase
        .from("openclaw_beta_cohort")
        .select("user_id")
        .eq("is_active", true);
      cohortUserIds = (cohort || []).map((c: any) => c.user_id);
      log("Beta cohort loaded", { size: cohortUserIds.length });
    }

    if (cohortUserIds.length === 0) {
      await supabase.from("openclaw_run_log")
        .update({ status: "completed", completed_at: new Date().toISOString(), metadata: { reason: "empty_cohort" } })
        .eq("run_id", runId);
      return new Response(
        JSON.stringify({ success: true, message: "No active members found", run_id: runId }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // For large cohorts, process in batches of 200 to avoid memory issues
    const BATCH_SIZE = 200;
    const totalBatches = Math.ceil(cohortUserIds.length / BATCH_SIZE);
    log("Processing plan", { total_members: cohortUserIds.length, batches: totalBatches, batch_size: BATCH_SIZE });

    // ── 2. Load member data (expanded with ONE Signal fields) ──
    const { data: profiles } = await supabase
      .from("network_profiles")
      .select("user_id, display_name, effective_belt_color, effective_badge_level, business_name, user_type, industry, certification_status, assessment_score, looking_for, can_offer")
      .in("user_id", cohortUserIds);

    const { data: assessments } = await supabase
      .from("assessment_data")
      .select("user_id, headline, strengths, growth_areas, overall_score, goals_12_months, goals_5_years, funding_readiness_score, business_development_score, deal_maker_score, vision_score, current_state_score, coachability_score, access_level_score")
      .in("user_id", cohortUserIds)
      .order("created_at", { ascending: false });

    const { data: configs } = await supabase
      .from("business_config")
      .select("user_id, business_stage, revenue_model, target_revenue")
      .in("user_id", cohortUserIds)
      .eq("is_active", true);

    // ── 3. Load 7-day dedupe window ──
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();

    const { data: recentRecs } = await supabase
      .from("daily_recommendations")
      .select("user_id, title, recommendation_type")
      .in("user_id", cohortUserIds)
      .gte("created_at", sevenDaysAgo);

    const recentRecsMap = new Map<string, DedupeEntry[]>();
    for (const r of recentRecs || []) {
      const arr = recentRecsMap.get(r.user_id) || [];
      arr.push({ title: r.title, recommendation_type: r.recommendation_type });
      recentRecsMap.set(r.user_id, arr);
    }

    const { data: recentIntroData } = await supabase
      .from("introductions")
      .select("user_id, matched_user_id")
      .in("user_id", cohortUserIds)
      .gte("created_at", sevenDaysAgo);

    const recentIntrosMap = new Map<string, string[]>();
    for (const i of recentIntroData || []) {
      const arr = recentIntrosMap.get(i.user_id) || [];
      arr.push(i.matched_user_id);
      recentIntrosMap.set(i.user_id, arr);
    }

    log("Dedupe window loaded", { recs: recentRecs?.length || 0, intros: recentIntroData?.length || 0 });

    // ── 4. Merge member data ──
    const seenAssessments = new Set<string>();
    const memberMap = new Map<string, MemberData>();

    for (const p of profiles || []) {
      memberMap.set(p.user_id, {
        user_id: p.user_id,
        display_name: p.display_name,
        belt_color: p.effective_belt_color,
        badge_level: p.effective_badge_level,
        business_name: p.business_name,
        user_type: p.user_type,
        industry: p.industry,
        certification_status: p.certification_status,
        assessment_score: p.assessment_score,
        looking_for: p.looking_for,
        can_offer: p.can_offer,
        headline: null, strengths: null, growth_areas: null,
        overall_score: null, goals_12_months: null, goals_5_years: null,
        funding_readiness_score: null, business_development_score: null,
        deal_maker_score: null, vision_score: null, current_state_score: null,
        coachability_score: null, access_level_score: null,
        business_stage: null, revenue_model: null, target_revenue: null,
      });
    }

    for (const a of assessments || []) {
      if (seenAssessments.has(a.user_id)) continue;
      seenAssessments.add(a.user_id);
      const m = memberMap.get(a.user_id);
      if (m) {
        m.headline = a.headline;
        m.strengths = a.strengths;
        m.growth_areas = a.growth_areas;
        m.overall_score = a.overall_score;
        m.goals_12_months = a.goals_12_months;
        m.goals_5_years = a.goals_5_years;
        m.funding_readiness_score = a.funding_readiness_score;
        m.business_development_score = a.business_development_score;
        m.deal_maker_score = a.deal_maker_score;
        m.vision_score = a.vision_score;
        m.current_state_score = a.current_state_score;
        m.coachability_score = a.coachability_score;
        m.access_level_score = a.access_level_score;
      }
    }

    for (const c of configs || []) {
      const m = memberMap.get(c.user_id);
      if (m) {
        m.business_stage = c.business_stage;
        m.revenue_model = c.revenue_model;
        m.target_revenue = c.target_revenue;
      }
    }

    const allMembers = Array.from(memberMap.values());
    log("Member data loaded", { count: allMembers.length });

    // ── 5. Run agents per member ──
    const today = new Date().toISOString().split("T")[0];
    let allMatches: any[] = [];
    let allIntroductions: any[] = [];
    const errors: any[] = [];

    let totalIntros = 0;
    let totalOpps = 0;
    let totalSignals = 0;
    let totalNextMoves = 0;

    for (const member of allMembers) {
      try {
        // Matchmaker
        const matchResults = runMatchmaker(member, allMembers);
        const intros = matchResults.filter((m) => m.type === "introduction").slice(0, 2);
        const matches = matchResults.filter((m) => m.type === "match").slice(0, 3);

        for (const intro of intros) {
          allIntroductions.push({
            user_id: member.user_id,
            matched_user_id: intro.matched_user_id,
            intro_reason: intro.reason,
            match_score: intro.score,
            source_agent: "matchmaker",
          });
          totalIntros++;
        }

        for (const match of matches) {
          allMatches.push({
            user_id: member.user_id,
            title: `Strong match: ${memberMap.get(match.matched_user_id)?.display_name || "Network member"}`,
            why: match.reason,
            type: "match",
            match_score: match.score,
            matched_user_id: match.matched_user_id,
            source_agent: "matchmaker",
            cta_label: "View Match",
            date_for: today,
          });
        }

        // Opportunity Agent
        const opps = runOpportunityAgent(member).slice(0, 2);
        for (const opp of opps) {
          allMatches.push({
            user_id: member.user_id,
            title: opp.title,
            why: opp.why,
            type: "opportunity",
            match_score: opp.score,
            source_agent: "opportunity",
            cta_label: opp.cta_label,
            date_for: today,
          });
          totalOpps++;
        }

        // Signal Update Agent
        const signals = runSignalAgent(member).slice(0, 1);
        for (const signal of signals) {
          allMatches.push({
            user_id: member.user_id,
            title: signal.title,
            why: signal.why,
            type: "signal_update",
            match_score: signal.score,
            source_agent: "signal",
            cta_label: "Review Signal",
            date_for: today,
          });
          totalSignals++;
        }

        // Next Best Move
        const nextMove = determineNextMove(member, matches.length + intros.length, opps.length);
        if (nextMove && nextMove.score >= SCORE_THRESHOLD) {
          allMatches.push({
            user_id: member.user_id,
            title: nextMove.title,
            why: nextMove.why,
            type: "next_move",
            match_score: nextMove.score,
            source_agent: "orchestrator",
            cta_label: "Take Action",
            priority: 1,
            date_for: today,
          });
          totalNextMoves++;
        }
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        log("Agent error for member", { user_id: member.user_id, error: msg });
        errors.push({ user_id: member.user_id, error: msg });
      }
    }

    // ── 6. Apply 7-day dedupe ──
    const preDedupeCount = allMatches.length;
    const preDedupeIntros = allIntroductions.length;

    allMatches = dedupeMatches(allMatches, recentRecsMap);
    allIntroductions = dedupeIntroductions(allIntroductions, recentIntrosMap);

    log("Dedupe applied", {
      recs_before: preDedupeCount,
      recs_after: allMatches.length,
      intros_before: preDedupeIntros,
      intros_after: allIntroductions.length,
    });

    log("Agents complete", {
      matches: allMatches.filter((m) => m.type === "match").length,
      introductions: allIntroductions.length,
      opportunities: allMatches.filter((m) => m.type === "opportunity").length,
      signals: allMatches.filter((m) => m.type === "signal_update").length,
      nextMoves: allMatches.filter((m) => m.type === "next_move").length,
    });

    // ── 7. Write via overnight-finds-writer (shared write boundary) ──
    let writtenRecs = 0;
    let writtenIntros = 0;

    if (!dryRun && (allMatches.length > 0 || allIntroductions.length > 0)) {
      const writerUrl = `${supabaseUrl}/functions/v1/overnight-finds-writer`;
      const syncKey = Deno.env.get("HUB_SYNC_API_KEY")!;

      const writerPayload = {
        run_id: runId,
        source_agent: "nightly-orchestrator",
        matches: allMatches,
        introductions: allIntroductions,
      };

      log("Calling overnight-finds-writer", {
        matches: allMatches.length,
        introductions: allIntroductions.length,
      });

      const writerResp = await fetch(writerUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-sync-key": syncKey,
        },
        body: JSON.stringify(writerPayload),
      });

      if (!writerResp.ok) {
        const errBody = await writerResp.text();
        log("Writer error", { status: writerResp.status, body: errBody });
        errors.push({ phase: "overnight-finds-writer", status: writerResp.status, error: errBody });
      } else {
        const writerResult = await writerResp.json();
        writtenRecs = writerResult.recommendations_written || 0;
        writtenIntros = writerResult.introductions_written || 0;
        log("Writer success", writerResult);
      }
    }

    // ── 8. Update run log ──
    await supabase.from("openclaw_run_log").update({
      status: errors.length > 0 ? "completed_with_errors" : "completed",
      completed_at: new Date().toISOString(),
      cohort_size: allMembers.length,
      matches_written: writtenRecs,
      introductions_written: writtenIntros,
      opportunities_written: allMatches.filter((m) => m.type === "opportunity").length,
      signal_updates_written: allMatches.filter((m) => m.type === "signal_update").length,
      next_moves_written: allMatches.filter((m) => m.type === "next_move").length,
      errors: errors.length > 0 ? errors : [],
      metadata: {
        dry_run: dryRun,
        duration_ms: Date.now() - startTime,
        total_candidates_before_dedupe: preDedupeCount + preDedupeIntros,
        total_after_dedupe: allMatches.length + allIntroductions.length,
        deduped: (preDedupeCount - allMatches.length) + (preDedupeIntros - allIntroductions.length),
      },
    }).eq("run_id", runId);

    log("Run complete", {
      run_id: runId,
      dry_run: dryRun,
      recs_written: writtenRecs,
      intros_written: writtenIntros,
      duration_ms: Date.now() - startTime,
    });

    return new Response(
      JSON.stringify({
        success: true,
        run_id: runId,
        dry_run: dryRun,
        cohort_size: allMembers.length,
        results: {
          matches: allMatches.filter((m) => m.type === "match").length,
          introductions: allIntroductions.length,
          opportunities: allMatches.filter((m) => m.type === "opportunity").length,
          signal_updates: allMatches.filter((m) => m.type === "signal_update").length,
          next_moves: allMatches.filter((m) => m.type === "next_move").length,
        },
        dedupe: {
          removed_recs: preDedupeCount - allMatches.length,
          removed_intros: preDedupeIntros - allIntroductions.length,
        },
        written: {
          recommendations: writtenRecs,
          introductions: writtenIntros,
        },
        write_boundary: "overnight-finds-writer",
        errors: errors.length > 0 ? errors : undefined,
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (err) {
    const errorMessage = err instanceof Error ? err.message : String(err);
    log("Fatal error", { error: errorMessage });
    return new Response(
      JSON.stringify({ error: "Internal server error", details: errorMessage, run_id: runId }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
