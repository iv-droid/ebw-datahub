import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-sync-key',
};

const logStep = (step: string, details?: Record<string, unknown>) => {
  console.log(`[badge-matching] ${step}`, details ? JSON.stringify(details) : '');
};

// Belt order for distance calculation
const BELT_ORDER = ['white', 'yellow', 'green', 'brown', 'black', 'red'];

const getBeltIndex = (belt: string | null): number => {
  if (!belt) return 0;
  const idx = BELT_ORDER.indexOf(belt.toLowerCase());
  return idx >= 0 ? idx : 0;
};

// Known complementary industry pairs
const COMPLEMENTARY_INDUSTRIES: [string, string][] = [
  ['technology', 'finance'],
  ['healthcare', 'technology'],
  ['education', 'technology'],
  ['real estate', 'finance'],
  ['media', 'technology'],
  ['retail', 'marketing'],
];

const areIndustriesCompatible = (a: string | null, b: string | null): boolean => {
  if (!a || !b) return false;
  const aLower = a.toLowerCase();
  const bLower = b.toLowerCase();

  // Same industry
  if (aLower === bLower) return true;

  // Complementary
  return COMPLEMENTARY_INDUSTRIES.some(
    ([x, y]) => (aLower === x && bLower === y) || (aLower === y && bLower === x)
  );
};

// Check if strengths/gaps have overlap
const hasStrengthsGapsOverlap = (
  strengthsA: string[],
  gapsB: string[],
  strengthsB: string[],
  gapsA: string[],
  minOverlap: number = 1
): boolean => {
  const aFillsB = strengthsA.filter(s =>
    gapsB.some(g => g.toLowerCase().includes(s.toLowerCase()) || s.toLowerCase().includes(g.toLowerCase()))
  ).length;

  const bFillsA = strengthsB.filter(s =>
    gapsA.some(g => g.toLowerCase().includes(s.toLowerCase()) || s.toLowerCase().includes(g.toLowerCase()))
  ).length;

  return (aFillsB + bFillsA) >= minOverlap;
};

interface MemberProfile {
  user_id: string;
  full_name: string;
  username: string;
  belt_color: string | null;
  industry: string | null;
  strengths: string[];
  growth_areas: string[];
  headline: string | null;
  badge_level: string | null;
  overall_score: number | null;
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  const startTime = Date.now();
  logStep('Request received');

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
      return new Response(
        JSON.stringify({ error: 'Unauthorized' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const body = await req.json();
    const {
      members = [],
      max_belt_distance = 2,
      min_strengths_overlap = 1,
      lookback_days = 30,
      limit = 100,
    } = body;

    if (!Array.isArray(members) || members.length < 2) {
      return new Response(
        JSON.stringify({ error: 'At least 2 members required' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    logStep('Processing members', { count: members.length });

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    // Get recent recommendations to skip repeat matches
    const lookbackDate = new Date();
    lookbackDate.setDate(lookbackDate.getDate() - lookback_days);

    const { data: recentRecs } = await supabase
      .from('daily_recommendations')
      .select('user_id, title')
      .gte('created_at', lookbackDate.toISOString());

    // Build a set of recent match pairs (extract user mentions from titles)
    const recentPairKeys = new Set<string>();
    if (recentRecs) {
      // We store pair keys as "userA::userB" (sorted) to check both directions
      for (const rec of recentRecs) {
        // The title format is "🤝 Match Found: Name — reason"
        // We'll use user_id + title as a loose dedup key
        recentPairKeys.add(`${rec.user_id}::${rec.title}`);
      }
    }

    // Generate all candidate pairs and filter
    const compatiblePairs: Array<{
      member_a: MemberProfile;
      member_b: MemberProfile;
      compatibility_score: number;
      reasons: string[];
    }> = [];

    for (let i = 0; i < members.length; i++) {
      for (let j = i + 1; j < members.length; j++) {
        const a: MemberProfile = members[i];
        const b: MemberProfile = members[j];
        const reasons: string[] = [];
        let score = 0;

        // Rule 1: Belt compatibility
        const beltDistance = Math.abs(getBeltIndex(a.belt_color) - getBeltIndex(b.belt_color));
        if (beltDistance > max_belt_distance) continue;
        if (beltDistance <= 1) {
          score += 2;
          reasons.push('Similar business stage');
        } else {
          score += 1;
          reasons.push('Compatible business stage');
        }

        // Rule 2: Industry affinity
        if (areIndustriesCompatible(a.industry, b.industry)) {
          score += 2;
          reasons.push(
            a.industry?.toLowerCase() === b.industry?.toLowerCase()
              ? `Same industry: ${a.industry}`
              : `Complementary industries: ${a.industry} ↔ ${b.industry}`
          );
        }

        // Rule 3: Strengths ↔ Gaps overlap
        const aStrengths = a.strengths || [];
        const aGaps = a.growth_areas || [];
        const bStrengths = b.strengths || [];
        const bGaps = b.growth_areas || [];

        if (hasStrengthsGapsOverlap(aStrengths, bGaps, bStrengths, aGaps, min_strengths_overlap)) {
          score += 3;
          reasons.push('Complementary strengths and growth areas');
        } else {
          continue; // Hard requirement — skip if no overlap
        }

        // Rule 4: No repeat matches (loose check)
        const pairKey = [a.user_id, b.user_id].sort().join('::');
        if (recentPairKeys.has(pairKey)) {
          continue;
        }

        compatiblePairs.push({
          member_a: a,
          member_b: b,
          compatibility_score: score,
          reasons,
        });
      }
    }

    // Sort by score descending, limit results
    compatiblePairs.sort((a, b) => b.compatibility_score - a.compatibility_score);
    const topPairs = compatiblePairs.slice(0, limit);

    logStep('Matching complete', {
      totalPairs: (members.length * (members.length - 1)) / 2,
      compatiblePairs: compatiblePairs.length,
      returned: topPairs.length,
      duration: Date.now() - startTime,
    });

    return new Response(
      JSON.stringify({
        pairs: topPairs.map(p => ({
          member_a: {
            user_id: p.member_a.user_id,
            full_name: p.member_a.full_name,
            username: p.member_a.username,
            belt_color: p.member_a.belt_color,
            industry: p.member_a.industry,
            headline: p.member_a.headline,
            strengths: p.member_a.strengths,
            growth_areas: p.member_a.growth_areas,
          },
          member_b: {
            user_id: p.member_b.user_id,
            full_name: p.member_b.full_name,
            username: p.member_b.username,
            belt_color: p.member_b.belt_color,
            industry: p.member_b.industry,
            headline: p.member_b.headline,
            strengths: p.member_b.strengths,
            growth_areas: p.member_b.growth_areas,
          },
          compatibility_score: p.compatibility_score,
          reasons: p.reasons,
        })),
        meta: {
          total_members: members.length,
          total_possible_pairs: (members.length * (members.length - 1)) / 2,
          compatible_pairs: compatiblePairs.length,
          returned: topPairs.length,
          filters_applied: {
            max_belt_distance,
            min_strengths_overlap,
            lookback_days,
          },
        },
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
