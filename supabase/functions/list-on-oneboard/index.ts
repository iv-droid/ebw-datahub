import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
    const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

    // Validate auth
    const authHeader = req.headers.get("authorization");
    if (!authHeader) {
      return new Response(JSON.stringify({ error: "No authorization header" }), {
        status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const supabaseAuth = createClient(SUPABASE_URL, Deno.env.get("SUPABASE_ANON_KEY")!, {
      global: { headers: { Authorization: authHeader } },
    });
    const { data: { user }, error: authError } = await supabaseAuth.auth.getUser();
    if (authError || !user) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const body = await req.json();
    const { hourly_rate, session_duration_minutes, is_available } = body;

    const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

    // 1. Fetch the user's network_profile (WOW profile = source of truth)
    const { data: np, error: npError } = await supabase
      .from('network_profiles')
      .select('*')
      .eq('user_id', user.id)
      .single();

    if (npError || !np) {
      return new Response(JSON.stringify({ error: "Network profile not found" }), {
        status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // 2. Get profile for email
    const { data: profile } = await supabase
      .from('profiles')
      .select('email, full_name')
      .eq('id', user.id)
      .single();

    // 3. Extract WOW content for the listing
    const siteContent = np.generated_site_content as any;
    const heroData = siteContent?.hero || {};
    const expertiseFromSite = siteContent?.expertise?.items || [];

    // Build display name from network_profile
    const displayName = np.display_name || '';
    const fullName = profile?.full_name || displayName.replace(/-/g, ' ');

    // Build expertise array from site content + network_profile signals
    const expertiseTags: string[] = [];
    if (np.can_offer && Array.isArray(np.can_offer)) {
      expertiseTags.push(...np.can_offer);
    }
    if (expertiseFromSite.length > 0) {
      for (const item of expertiseFromSite) {
        if (typeof item === 'string') expertiseTags.push(item);
        else if (item?.title) expertiseTags.push(item.title);
      }
    }
    if (np.industry && Array.isArray(np.industry)) {
      expertiseTags.push(...np.industry);
    }
    // Deduplicate
    const uniqueExpertise = [...new Set(expertiseTags)].slice(0, 10);

    // 4. Upsert into experts table (sync WOW → ONE Board listing)
    const expertData = {
      user_id: user.id,
      name: fullName,
      email: profile?.email || user.email,
      title: heroData.tagline || heroData.headline || np.business_name || null,
      bio: heroData.description || np.bio || null,
      image_url: np.photo_url || heroData.image_url || null,
      location: np.location || null,
      industry: Array.isArray(np.industry) ? np.industry[0] : np.industry || null,
      expertise: uniqueExpertise.length > 0 ? uniqueExpertise : null,
      badge_level: np.display_belt_color ? undefined : np.effective_badge_level || np.badge_level || 'emerging',
      belt_color: np.display_belt_color || np.effective_belt_color || np.belt_color || 'white',
      primary_role: np.user_type || null,
      hourly_rate: hourly_rate ?? null,
      default_session_duration: session_duration_minutes ?? 15,
      is_available: is_available ?? true,
      wants_to_list_oneboard: true,
      show_in_ambassador_directory: true,
      show_pricing: hourly_rate != null,
      updated_at: new Date().toISOString(),
    };

    // Remove undefined values
    const cleanData = Object.fromEntries(
      Object.entries(expertData).filter(([_, v]) => v !== undefined)
    );

    const { data: expert, error: upsertError } = await supabase
      .from('experts')
      .upsert(cleanData, { onConflict: 'user_id' })
      .select('id')
      .single();

    if (upsertError) {
      console.error("Upsert error:", upsertError);
      return new Response(JSON.stringify({ error: "Failed to create listing", detail: upsertError.message }), {
        status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // 5. Update network_profiles marketplace flags
    await supabase
      .from('network_profiles')
      .update({
        one_board_visible: true,
        one_board_status: 'listed',
        marketplace_ready: true,
        updated_at: new Date().toISOString(),
      })
      .eq('user_id', user.id);

    // 6. Award 25 BANXX for first listing (idempotent — check if already awarded)
    const { data: existingTx } = await supabase
      .from('wallet_transactions')
      .select('id')
      .eq('user_id', user.id)
      .eq('reference_type', 'oneboard_listing')
      .limit(1);

    let banxxAwarded = false;
    if (!existingTx || existingTx.length === 0) {
      // Award credits
      // Direct approach: award credits

      // Direct approach: insert transaction + update balance
      await supabase.from('wallet_transactions').insert({
        user_id: user.id,
        type: 'credit',
        amount: 0,
        credits: 25,
        description: '🎉 Listed on The ONE Board! Keep building momentum.',
        reference_type: 'oneboard_listing',
        claimed: true,
        claimed_at: new Date().toISOString(),
      });

      // Increment wallet balance
      const { data: wallet } = await supabase
        .from('wallet_balances')
        .select('credits, lifetime_credits')
        .eq('user_id', user.id)
        .single();

      if (wallet) {
        await supabase
          .from('wallet_balances')
          .update({
            credits: (wallet.credits || 0) + 25,
            lifetime_credits: (wallet.lifetime_credits || 0) + 25,
          })
          .eq('user_id', user.id);
      }

      banxxAwarded = true;
    }

    return new Response(JSON.stringify({
      success: true,
      expert_id: expert?.id,
      banxx_awarded: banxxAwarded,
      banxx_amount: banxxAwarded ? 25 : 0,
      message: banxxAwarded
        ? "You're listed on The ONE Board! +25 BANXX 🎉"
        : "Your ONE Board listing has been updated!",
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error) {
    console.error("Error in list-on-oneboard:", error);
    return new Response(JSON.stringify({
      error: error instanceof Error ? error.message : 'Unknown error',
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
