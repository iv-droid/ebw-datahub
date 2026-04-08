import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-sync-key',
};

Deno.serve(async (req) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Validate sync key
    const rawSyncKey = req.headers.get('x-sync-key');
    const rawExpectedKey = Deno.env.get('SYNC_API_KEY');

    const syncKey = (rawSyncKey ?? '').trim();
    const expectedKey = (rawExpectedKey ?? '').trim();

    if (!syncKey || !expectedKey || syncKey !== expectedKey) {
      console.error('Invalid or missing sync key', {
        hasSyncKeyHeader: !!rawSyncKey,
        syncKeyLength: syncKey.length,
        expectedKeyConfigured: !!expectedKey,
        expectedKeyLength: expectedKey.length,
      });
      return new Response(
        JSON.stringify({ error: 'Unauthorized' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    const body = await req.json();
    console.log('Received sync request:', JSON.stringify(body, null, 2));

    const action: string | undefined = body?.action;
    if (!action) {
      return new Response(
        JSON.stringify({ error: 'Missing action' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const isUuid = (value: unknown): value is string =>
      typeof value === 'string' &&
      /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);

    const normalizeLower = (value: unknown) => (typeof value === 'string' ? value.trim().toLowerCase() : undefined);

    const allowedBeltColors = new Set(['white', 'yellow', 'orange', 'green', 'blue', 'purple', 'black']);
    const allowedBadgeLevels = new Set([
      'emerging',
      'rising',
      'established',
      'leading',
      'visionary',
      'pioneer',
      'trailblazer',
    ]);

    // Map belt colors to badge levels (used when badge_level is sent as a belt color)
    const beltToBadgeMap: Record<string, string> = {
      white: 'emerging',
      yellow: 'rising',
      orange: 'growing',
      green: 'owning',
      blue: 'deal_making',
      purple: 'scaling',
      black: 'proven',
    };

    const mapUserType = (value: unknown) => {
      const v = normalizeLower(value);
      if (!v) return undefined;
      if (v === 'capital_partner' || v === 'capitalpartner' || v === 'capital partner') return 'investor';
      if (v === 'investor' || v === 'government' || v === 'corporate_leader' || v === 'mentor_advisor' || v === 'service_provider') return v;
      // If it's already one of the entrepreneur_* enums, let it through
      if (v.startsWith('entrepreneur_')) return v;
      return undefined;
    };

    const coerceStringArray = (value: unknown): string[] | null => {
      if (Array.isArray(value)) return value.map(String).filter(Boolean);
      if (typeof value === 'string' && value.trim()) return [value.trim()];
      return null;
    };

    // Helper: Check if a credit of this reference_type has already been awarded to user
    const hasCreditBeenAwarded = async (userId: string, referenceType: string): Promise<boolean> => {
      const { data, error } = await supabase
        .from('wallet_transactions')
        .select('id')
        .eq('user_id', userId)
        .eq('reference_type', referenceType)
        .limit(1);
      
      if (error) {
        console.warn(`Error checking existing credits for ${referenceType}:`, error.message);
        return false; // Allow award on error to avoid blocking
      }
      return data && data.length > 0;
    };

    const resolveProfileId = async (params: { userIdRaw?: unknown; email?: unknown; fullName?: unknown }) => {
      const userIdRaw = params.userIdRaw;
      const emailRaw = params.email;

      if (isUuid(userIdRaw)) return userIdRaw;

      const email = typeof emailRaw === 'string' && emailRaw.includes('@') ? emailRaw.trim().toLowerCase() : undefined;
      if (!email && typeof userIdRaw === 'string' && userIdRaw.includes('@')) {
        // Some callers send email in the user_id field
        return await resolveProfileId({ userIdRaw: undefined, email: userIdRaw, fullName: params.fullName });
      }

      if (!email) {
        throw new Error('Missing user_id (uuid) or email to resolve profile');
      }

      const { data: existing, error: existingErr } = await supabase
        .from('profiles')
        .select('id, email')
        .eq('email', email)
        .maybeSingle();

      if (existingErr) throw existingErr;
      if (existing?.id) return existing.id;

      // Create a real auth user so profiles.id foreign key is satisfied.
      const fullName = typeof params.fullName === 'string' ? params.fullName : null;

      const { data: created, error: createErr } = await supabase.auth.admin.createUser({
        email,
        password: crypto.randomUUID(),
        email_confirm: true,
        user_metadata: fullName ? { full_name: fullName } : undefined,
      });

      if (createErr) {
        console.error('Failed to create auth user for synced profile', { email, message: createErr.message });
        throw createErr;
      }

      const newId = created.user?.id;
      if (!newId) {
        throw new Error('Auth user creation succeeded but no user id was returned');
      }

      // Ensure public profile row exists (some projects may not have a signup trigger installed)
      const { error: upsertErr } = await supabase
        .from('profiles')
        .upsert(
          {
            id: newId,
            email,
            full_name: fullName,
            updated_at: new Date().toISOString(),
          },
          { onConflict: 'id' }
        );

      if (upsertErr) throw upsertErr;
      return newId;
    };

    // Support both payload shapes:
    // A) { action, data: {...} }
    // B) { action, user_id, email, profile_data: {...} }
    const baseData = (body?.data && typeof body.data === 'object') ? body.data : undefined;
    const profileData = (body?.profile_data && typeof body.profile_data === 'object') ? body.profile_data : undefined;

    if (action === 'upsert_profile') {
      const merged = {
        ...(baseData ?? {}),
        ...(profileData ?? {}),
        user_id: (baseData as any)?.user_id ?? body?.user_id,
        email: (baseData as any)?.email ?? body?.email,
      } as Record<string, unknown>;

      const resolvedUserId = await resolveProfileId({
        userIdRaw: merged.user_id,
        email: merged.email,
        fullName: merged.display_name ?? body?.full_name,
      });

      let beltColorInput = normalizeLower(merged.belt_color);
      const badgeLevelRaw = normalizeLower(merged.badge_level);
      const priorExperienceLevel = normalizeLower(merged.prior_experience_level);

      // If badge_level is actually a belt color (e.g., "yellow"), use it as the belt_color source
      if (!beltColorInput && badgeLevelRaw && allowedBeltColors.has(badgeLevelRaw)) {
        beltColorInput = badgeLevelRaw;
        console.log(`Using badge_level "${badgeLevelRaw}" as belt_color since belt_color was not provided`);
      }

      const safeBeltColor = beltColorInput && allowedBeltColors.has(beltColorInput) ? beltColorInput : null;
      
      // If badge_level is a valid badge, use it; otherwise try to map from belt color
      let safeBadgeLevel: string | null = null;
      if (badgeLevelRaw && allowedBadgeLevels.has(badgeLevelRaw)) {
        safeBadgeLevel = badgeLevelRaw;
      } else if (badgeLevelRaw && allowedBeltColors.has(badgeLevelRaw)) {
        // Caller sent a belt color as badge_level - auto-map it
        safeBadgeLevel = beltToBadgeMap[badgeLevelRaw] ?? null;
        console.log(`Mapped belt color "${badgeLevelRaw}" to badge level "${safeBadgeLevel}"`);
      } else if (safeBeltColor) {
        // Fallback: derive badge from belt_color if badge_level wasn't provided
        safeBadgeLevel = beltToBadgeMap[safeBeltColor] ?? null;
      }
      
      const safePriorLevel = priorExperienceLevel && allowedBeltColors.has(priorExperienceLevel) ? priorExperienceLevel : null;

      const userType = mapUserType(merged.user_type) ?? 'investor';

      // Upsert network profile
      const { error: profileError } = await supabase
        .from('network_profiles')
        .upsert(
          {
            user_id: resolvedUserId,
            user_type: userType,
            badge_level: safeBadgeLevel,
            belt_color: safeBeltColor,
            assessment_score: typeof merged.assessment_score === 'number' ? merged.assessment_score : null,
            display_name: typeof merged.display_name === 'string' ? merged.display_name : null,
            anonymous_alias: typeof merged.anonymous_alias === 'string' ? merged.anonymous_alias : null,
            bio: typeof merged.bio === 'string' ? merged.bio : null,
            business_name: typeof merged.business_name === 'string' ? merged.business_name : null,
            industry: coerceStringArray(merged.industry),
            location: typeof merged.location === 'string' ? merged.location : null,
            country: typeof merged.country === 'string' ? merged.country : null,
            expertise: coerceStringArray(merged.expertise),
            interests: coerceStringArray(merged.interests),
            looking_for: coerceStringArray(merged.looking_for),
            can_offer: coerceStringArray(merged.can_offer),
            investor_focus: coerceStringArray(merged.investor_focus),
            investment_range_min: typeof merged.investment_range_min === 'number' ? merged.investment_range_min : null,
            investment_range_max: typeof merged.investment_range_max === 'number' ? merged.investment_range_max : null,
            corporate_company: typeof merged.corporate_company === 'string' ? merged.corporate_company : null,
            government_level: typeof merged.government_level === 'string' ? merged.government_level : null,
            prior_experience_type: typeof merged.prior_experience_type === 'string' ? merged.prior_experience_type : null,
            prior_experience_level: safePriorLevel,
            badge_image_url: typeof merged.badge_image_url === 'string' ? merged.badge_image_url : null,
            is_active: typeof merged.is_active === 'boolean' ? merged.is_active : true,
            is_verified: typeof merged.is_verified === 'boolean' ? merged.is_verified : false,
            updated_at: new Date().toISOString(),
          },
          { onConflict: 'user_id' }
        );

      // Also update profiles table with assessment timestamps and credentials if provided
      const profileUpdates: Record<string, unknown> = {
        updated_at: new Date().toISOString(),
      };
      if (typeof merged.credentials === 'string') {
        profileUpdates.credentials = merged.credentials;
      }
      if (typeof merged.assessment_completed_at === 'string') {
        profileUpdates.assessment_completed_at = merged.assessment_completed_at;
      }
      if (typeof merged.renewal_date === 'string') {
        profileUpdates.renewal_date = merged.renewal_date;
      }

      if (Object.keys(profileUpdates).length > 1) {
        await supabase
          .from('profiles')
          .update(profileUpdates)
          .eq('id', resolvedUserId);
        console.log('Updated profiles with assessment timestamps for user:', resolvedUserId);
      }

      // Handle credits_to_award and credit_reasons if provided
      const creditsToAward = typeof merged.credits_to_award === 'number' ? merged.credits_to_award : 0;
      const creditReasons = Array.isArray(merged.credit_reasons) ? merged.credit_reasons : [];

      // Reference types that should be auto-claimed (credits added immediately)
      const AUTO_CLAIM_TYPES = ['signup_bonus', 'lite_assessment', 'banxx_account_setup', 'full_assessment'];
      // Reference types that should only be awarded ONCE per user (prevent duplicates)
      const ONCE_ONLY_TYPES = ['signup_bonus', 'lite_assessment', 'banxx_account_setup', 'full_assessment', 'assessment_bonus'];

      if (creditsToAward > 0 || creditReasons.length > 0) {
        // Get current wallet balance
        const { data: walletData } = await supabase
          .from('wallet_balances')
          .select('credits, lifetime_credits')
          .eq('user_id', resolvedUserId)
          .maybeSingle();

        // Calculate auto-claim vs manual-claim credits
        let autoClaimCredits = 0;
        let manualClaimCredits = 0;

        if (creditReasons.length > 0) {
          for (const reason of creditReasons) {
            if (typeof reason.credits === 'number' && reason.credits > 0) {
              const refType = typeof reason.reference_type === 'string' ? reason.reference_type : 'assessment_bonus';
              const isAutoClaim = AUTO_CLAIM_TYPES.includes(refType);
              
              // Check for duplicates on once-only types
              if (ONCE_ONLY_TYPES.includes(refType)) {
                const alreadyAwarded = await hasCreditBeenAwarded(resolvedUserId, refType);
                if (alreadyAwarded) {
                  console.log(`Skipping duplicate ${refType} credit for user ${resolvedUserId}`);
                  continue; // Skip this credit - already awarded
                }
              }
              
              if (isAutoClaim) {
                autoClaimCredits += reason.credits;
              } else {
                manualClaimCredits += reason.credits;
              }

              // Insert transaction with appropriate claimed status
              await supabase
                .from('wallet_transactions')
                .insert({
                  user_id: resolvedUserId,
                  type: 'credit',
                  amount: 0,
                  credits: reason.credits,
                  description: typeof reason.reason === 'string' ? reason.reason : 'Assessment bonus',
                  reference_type: refType,
                  claimed: isAutoClaim,
                  claimed_at: isAutoClaim ? new Date().toISOString() : null,
                });
            }
          }
        } else if (creditsToAward > 0) {
          // Single transaction - check for duplicate before awarding
          const alreadyAwarded = await hasCreditBeenAwarded(resolvedUserId, 'assessment_bonus');
          if (!alreadyAwarded) {
            autoClaimCredits = creditsToAward;
            await supabase
              .from('wallet_transactions')
              .insert({
                user_id: resolvedUserId,
                type: 'credit',
                amount: 0,
                credits: creditsToAward,
                description: 'Assessment completion bonus',
                reference_type: 'assessment_bonus',
                claimed: true,
                claimed_at: new Date().toISOString(),
              });
          } else {
            console.log(`Skipping duplicate assessment_bonus credit for user ${resolvedUserId}`);
          }
        }

        // Only add auto-claim credits to wallet balance immediately
        if (walletData && autoClaimCredits > 0) {
          await supabase
            .from('wallet_balances')
            .update({ 
              credits: (walletData.credits || 0) + autoClaimCredits,
              lifetime_credits: (walletData.lifetime_credits || 0) + autoClaimCredits,
              updated_at: new Date().toISOString(),
            })
            .eq('user_id', resolvedUserId);
          
          console.log(`Auto-claimed ${autoClaimCredits} credits to user ${resolvedUserId}`);
        }

        if (manualClaimCredits > 0) {
          console.log(`${manualClaimCredits} credits pending manual claim for user ${resolvedUserId}`);
        }
      }

      if (profileError) {
        console.error('Error upserting profile:', profileError);
        return new Response(
          JSON.stringify({ error: 'Failed to sync profile', details: profileError.message }),
          { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      // Auto-create profile_privacy row if it doesn't exist
      const { error: privacyError } = await supabase
        .from('profile_privacy')
        .upsert(
          {
            user_id: resolvedUserId,
            visibility_level: 'network_only',
            show_name: true,
            show_business_name: true,
            show_location: true,
            show_industry: true,
            show_badge: true,
            show_email: false,
            show_phone: false,
            safety_mode: false,
          },
          { onConflict: 'user_id', ignoreDuplicates: true }
        );

      if (privacyError) {
        console.warn('Failed to create profile_privacy (non-fatal):', privacyError.message);
      } else {
        console.log('Profile privacy settings ensured for user:', resolvedUserId);
      }

      // AUTO-PROVISION EXPERT RECORD - Everyone who joins the network is an expert at their level
      // Check if expert record already exists for this user
      const { data: existingExpert } = await supabase
        .from('experts')
        .select('id')
        .eq('user_id', resolvedUserId)
        .maybeSingle();

      if (!existingExpert) {
        // Create expert record with sensible defaults
        const expertName = typeof merged.display_name === 'string' && merged.display_name.trim()
          ? merged.display_name.trim()
          : (typeof merged.email === 'string' ? merged.email.split('@')[0] : 'New Member');
        
        const expertIndustry = Array.isArray(merged.industry) && merged.industry.length > 0
          ? merged.industry[0]
          : (typeof merged.industry === 'string' ? merged.industry : null);

        const expertEmail = typeof merged.email === 'string' ? merged.email.trim().toLowerCase() : null;

        const { error: expertError } = await supabase
          .from('experts')
          .insert({
            user_id: resolvedUserId,
            name: expertName,
            email: expertEmail,
            industry: expertIndustry,
            location: typeof merged.location === 'string' ? merged.location : null,
            bio: typeof merged.bio === 'string' ? merged.bio : null,
            expertise: coerceStringArray(merged.expertise),
            badge_level: safeBadgeLevel,
            belt_color: safeBeltColor,
            is_available: true, // Default: show on ONE Board
            is_ambassador: false, // Default: not an ambassador
            show_pricing: false, // Default: don't show pricing
            show_in_ambassador_directory: false, // Default: opt-in required
            certification_status: 'general', // Will be updated to 'certified' after full assessment
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          });

        if (expertError) {
          console.warn('Failed to auto-create expert record (non-fatal):', expertError.message);
        } else {
          console.log('Auto-provisioned expert record for user:', resolvedUserId);
        }
      } else {
        console.log('Expert record already exists for user:', resolvedUserId);
      }

      console.log('Profile synced successfully for user:', resolvedUserId);
      return new Response(
        JSON.stringify({ success: true, message: 'Profile synced', user_id: resolvedUserId }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    if (action === 'upsert_user') {
      const merged = {
        ...(baseData ?? {}),
        user_id: (baseData as any)?.id ?? (baseData as any)?.user_id ?? body?.id ?? body?.user_id,
        email: (baseData as any)?.email ?? body?.email,
        full_name: (baseData as any)?.full_name ?? body?.full_name,
      } as Record<string, unknown>;

      const resolvedUserId = await resolveProfileId({
        userIdRaw: merged.user_id,
        email: merged.email,
        fullName: merged.full_name,
      });

      // Upsert basic profile info
      const { error: userError } = await supabase
        .from('profiles')
        .upsert(
          {
            id: resolvedUserId,
            email: typeof merged.email === 'string' ? merged.email.trim().toLowerCase() : null,
            full_name: typeof merged.full_name === 'string' ? merged.full_name : null,
            credentials: typeof merged.credentials === 'string' ? merged.credentials : null,
            updated_at: new Date().toISOString(),
          },
          { onConflict: 'id' }
        );

      if (userError) {
        console.error('Error upserting user:', userError);
        return new Response(
          JSON.stringify({ error: 'Failed to sync user', details: userError.message }),
          { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      console.log('User synced successfully:', resolvedUserId);
      return new Response(
        JSON.stringify({ success: true, message: 'User synced', user_id: resolvedUserId }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // NEW: Certify profile action for Profile Builder full assessment completion
    if (action === 'certify_profile') {
      // CertifyProfileData interface fields:
      // display_name?, badge_level?, assessment_score?, assessment_completed_at?, 
      // renewal_date?, credits_to_award?, credit_reasons?: Array<{ reason, credits }>
      
      const merged = {
        ...(baseData ?? {}),
        ...(profileData ?? {}),
        user_id: (baseData as any)?.user_id ?? body?.user_id,
        email: (baseData as any)?.email ?? body?.email,
      } as Record<string, unknown>;

      const resolvedUserId = await resolveProfileId({
        userIdRaw: merged.user_id,
        email: merged.email,
        fullName: merged.display_name ?? body?.full_name,
      });

      // Process belt/badge if provided with the certification
      // Accept belt_color OR badge_image_path (from Project 1/2 which may use either field name)
      const beltColorRaw = merged.belt_color ?? merged.badge_image_path ?? body?.badge_image_path;
      const beltColor = normalizeLower(beltColorRaw);
      const badgeLevelRaw = normalizeLower(merged.badge_level);
      const priorExperienceLevel = normalizeLower(merged.prior_experience_level);

      const safeBeltColor = beltColor && allowedBeltColors.has(beltColor) ? beltColor : null;
      const safePriorLevel = priorExperienceLevel && allowedBeltColors.has(priorExperienceLevel)
        ? priorExperienceLevel
        : null;
      
      let safeBadgeLevel: string | null = null;
      if (badgeLevelRaw && allowedBadgeLevels.has(badgeLevelRaw)) {
        safeBadgeLevel = badgeLevelRaw;
      } else if (badgeLevelRaw && allowedBeltColors.has(badgeLevelRaw)) {
        safeBadgeLevel = beltToBadgeMap[badgeLevelRaw] ?? null;
      } else if (safeBeltColor) {
        safeBadgeLevel = beltToBadgeMap[safeBeltColor] ?? null;
      }

      // Build update object for network_profiles - always set certification_status to 'certified'
      const networkUpdateData: Record<string, unknown> = {
        certification_status: 'certified',
        updated_at: new Date().toISOString(),
      };

      // Optionally update badge/belt if provided
      const userType = mapUserType(merged.user_type);
      if (userType) networkUpdateData.user_type = userType;

      if (safeBadgeLevel) networkUpdateData.badge_level = safeBadgeLevel;
      if (safeBeltColor) networkUpdateData.belt_color = safeBeltColor;
      if (safePriorLevel) networkUpdateData.prior_experience_level = safePriorLevel;
      if (typeof merged.prior_experience_type === 'string') {
        networkUpdateData.prior_experience_type = merged.prior_experience_type;
      }

      if (typeof merged.assessment_score === 'number') networkUpdateData.assessment_score = merged.assessment_score;
      if (typeof merged.display_name === 'string') networkUpdateData.display_name = merged.display_name;
      if (typeof merged.bio === 'string') networkUpdateData.bio = merged.bio;
      if (typeof merged.business_name === 'string') networkUpdateData.business_name = merged.business_name;
      if (coerceStringArray(merged.industry)) networkUpdateData.industry = coerceStringArray(merged.industry);
      if (typeof merged.location === 'string') networkUpdateData.location = merged.location;
      if (typeof merged.country === 'string') networkUpdateData.country = merged.country;
      if (typeof merged.badge_image_url === 'string') networkUpdateData.badge_image_url = merged.badge_image_url;
      if (coerceStringArray(merged.expertise)) networkUpdateData.expertise = coerceStringArray(merged.expertise);
      if (coerceStringArray(merged.interests)) networkUpdateData.interests = coerceStringArray(merged.interests);
      if (coerceStringArray(merged.looking_for)) networkUpdateData.looking_for = coerceStringArray(merged.looking_for);
      if (coerceStringArray(merged.can_offer)) networkUpdateData.can_offer = coerceStringArray(merged.can_offer);

      // Update the network profile
      const { error: certifyError } = await supabase
        .from('network_profiles')
        .update(networkUpdateData)
        .eq('user_id', resolvedUserId);

      if (certifyError) {
        console.error('Error certifying profile:', certifyError);
        return new Response(
          JSON.stringify({ error: 'Failed to certify profile', details: certifyError.message }),
          { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      // Update profiles table with assessment_completed_at and renewal_date
      const profilesUpdateData: Record<string, unknown> = {
        updated_at: new Date().toISOString(),
      };
      
      if (typeof merged.assessment_completed_at === 'string') {
        profilesUpdateData.assessment_completed_at = merged.assessment_completed_at;
      }
      if (typeof merged.renewal_date === 'string') {
        profilesUpdateData.renewal_date = merged.renewal_date;
      }

      // Update profiles table
      const { error: profilesError } = await supabase
        .from('profiles')
        .update(profilesUpdateData)
        .eq('id', resolvedUserId);

      if (profilesError) {
        console.error('Error updating profiles with certification dates:', profilesError);
        // Non-fatal - continue with credits
      }

      // Also update the experts table certification_status to 'certified'
      const { error: expertCertifyError } = await supabase
        .from('experts')
        .update({ 
          certification_status: 'certified',
          updated_at: new Date().toISOString(),
        })
        .eq('user_id', resolvedUserId);

      if (expertCertifyError) {
        console.warn('Failed to update expert certification_status (non-fatal):', expertCertifyError.message);
      } else {
        console.log('Updated expert certification_status to certified for user:', resolvedUserId);
      }

      // Determine credits to award - use provided value or default to 50
      const creditsToAward = typeof merged.credits_to_award === 'number' ? merged.credits_to_award : 50;
      const creditReasons = Array.isArray(merged.credit_reasons) ? merged.credit_reasons : null;

      // Check if full_assessment credits have already been awarded (prevent duplicates)
      const alreadyCertified = await hasCreditBeenAwarded(resolvedUserId, 'full_assessment');
      
      if (alreadyCertified) {
        console.log(`Skipping duplicate full_assessment credits for user ${resolvedUserId} - already certified`);
      } else {
        // Award credits for completing full assessment
        const { data: walletData } = await supabase
          .from('wallet_balances')
          .select('credits, lifetime_credits')
          .eq('user_id', resolvedUserId)
          .maybeSingle();

        if (walletData && creditsToAward > 0) {
          await supabase
            .from('wallet_balances')
            .update({ 
              credits: (walletData.credits || 0) + creditsToAward,
              lifetime_credits: (walletData.lifetime_credits || 0) + creditsToAward,
              updated_at: new Date().toISOString(),
            })
            .eq('user_id', resolvedUserId);
          
          console.log(`Awarded ${creditsToAward} credits to user`, resolvedUserId);
        }

        // Log the transaction(s)
        if (creditReasons && creditReasons.length > 0) {
          // Log individual credit reasons as separate transactions
          for (const creditReason of creditReasons) {
            if (typeof creditReason === 'object' && creditReason !== null) {
              const reason = (creditReason as { reason?: string; credits?: number }).reason || 'Assessment Bonus';
              const credits = (creditReason as { reason?: string; credits?: number }).credits || 0;
              
              if (credits > 0) {
                await supabase
                  .from('wallet_transactions')
                  .insert({
                    user_id: resolvedUserId,
                    type: 'credit',
                    amount: 0,
                    credits: credits,
                    description: reason,
                    reference_type: 'full_assessment',
                  });
              }
            }
          }
        } else if (creditsToAward > 0) {
          // Single transaction for total credits
          await supabase
            .from('wallet_transactions')
            .insert({
              user_id: resolvedUserId,
              type: 'credit',
              amount: 0,
              credits: creditsToAward,
              description: 'Full Assessment Completion Bonus - Certified Founder! 🎓',
              reference_type: 'full_assessment',
            });
        }
      }

      console.log('Profile certified successfully for user:', resolvedUserId);
      return new Response(
        JSON.stringify({ 
          success: true, 
          message: 'Profile certified', 
          user_id: resolvedUserId,
          certification_status: 'certified',
          credits_awarded: creditsToAward,
          assessment_completed_at: merged.assessment_completed_at || null,
          renewal_date: merged.renewal_date || null,
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // NEW: Activate badge action - called by Project 1 when user submits with invite code
    // This turns on the Orange badge (first activation step)
    if (action === 'activate_badge') {
      const merged = {
        ...(baseData ?? {}),
        ...(profileData ?? {}),
        user_id: (baseData as any)?.user_id ?? body?.user_id,
        email: (baseData as any)?.email ?? body?.email,
      } as Record<string, unknown>;

      const resolvedUserId = await resolveProfileId({
        userIdRaw: merged.user_id,
        email: merged.email,
        fullName: merged.display_name ?? body?.full_name,
      });

      // Check current belt_color - only activate if not already set to something higher
      const { data: existingProfile } = await supabase
        .from('network_profiles')
        .select('belt_color, certification_status')
        .eq('user_id', resolvedUserId)
        .maybeSingle();

      // If user already has a belt_color set (from full assessment), don't downgrade to orange
      const currentBelt = existingProfile?.belt_color;
      const currentCertStatus = existingProfile?.certification_status;
      
      // Don't downgrade if they already have a colored badge or are certified
      if (currentBelt && currentBelt !== 'white' && currentCertStatus === 'certified') {
        console.log('User already has certified badge, skipping activation:', resolvedUserId);
        return new Response(
          JSON.stringify({ 
            success: true, 
            message: 'User already certified, badge not changed',
            user_id: resolvedUserId,
            belt_color: currentBelt,
          }),
          { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      // Activate the badge with orange color
      const activationData: Record<string, unknown> = {
        belt_color: 'orange',
        badge_level: 'established', // Orange maps to 'established'
        certification_status: 'activated', // New status: activated but not yet certified
        updated_at: new Date().toISOString(),
      };

      // Also update user_type if provided
      const userType = mapUserType(merged.user_type);
      if (userType) activationData.user_type = userType;
      if (typeof merged.display_name === 'string') activationData.display_name = merged.display_name;
      if (typeof merged.business_name === 'string') activationData.business_name = merged.business_name;
      if (coerceStringArray(merged.industry)) activationData.industry = coerceStringArray(merged.industry);
      if (typeof merged.location === 'string') activationData.location = merged.location;

      const { error: activateError } = await supabase
        .from('network_profiles')
        .update(activationData)
        .eq('user_id', resolvedUserId);

      if (activateError) {
        console.error('Error activating badge:', activateError);
        return new Response(
          JSON.stringify({ error: 'Failed to activate badge', details: activateError.message }),
          { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      console.log('Badge activated (orange) for user:', resolvedUserId);
      return new Response(
        JSON.stringify({ 
          success: true, 
          message: 'Badge activated with orange color',
          user_id: resolvedUserId,
          belt_color: 'orange',
          certification_status: 'activated',
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // NEW: Activate Ambassador status - awards 100 credits and sets is_ambassador = true
    if (action === 'activate_ambassador') {
      const merged = {
        ...(baseData ?? {}),
        ...(profileData ?? {}),
        user_id: (baseData as any)?.user_id ?? body?.user_id,
        email: (baseData as any)?.email ?? body?.email,
      } as Record<string, unknown>;

      const resolvedUserId = await resolveProfileId({
        userIdRaw: merged.user_id,
        email: merged.email,
        fullName: merged.display_name ?? body?.full_name,
      });

      // Check if already an ambassador
      const { data: existingProfile } = await supabase
        .from('profiles')
        .select('is_ambassador')
        .eq('id', resolvedUserId)
        .maybeSingle();

      if (existingProfile?.is_ambassador === true) {
        console.log('User is already an ambassador:', resolvedUserId);
        return new Response(
          JSON.stringify({ 
            success: true, 
            message: 'User is already an ambassador',
            user_id: resolvedUserId,
            is_ambassador: true,
          }),
          { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      // Set ambassador status
      const { error: ambassadorError } = await supabase
        .from('profiles')
        .update({ 
          is_ambassador: true,
          updated_at: new Date().toISOString(),
        })
        .eq('id', resolvedUserId);

      if (ambassadorError) {
        console.error('Error activating ambassador status:', ambassadorError);
        return new Response(
          JSON.stringify({ error: 'Failed to activate ambassador', details: ambassadorError.message }),
          { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      // Award 100 credits for becoming an ambassador (only once)
      const AMBASSADOR_CREDITS = 100;
      const alreadyAwardedCredits = await hasCreditBeenAwarded(resolvedUserId, 'ambassador_activated');
      
      if (!alreadyAwardedCredits) {
        // Get current wallet balance
        const { data: walletData } = await supabase
          .from('wallet_balances')
          .select('credits, lifetime_credits')
          .eq('user_id', resolvedUserId)
          .maybeSingle();

        if (walletData) {
          await supabase
            .from('wallet_balances')
            .update({ 
              credits: (walletData.credits || 0) + AMBASSADOR_CREDITS,
              lifetime_credits: (walletData.lifetime_credits || 0) + AMBASSADOR_CREDITS,
              updated_at: new Date().toISOString(),
            })
            .eq('user_id', resolvedUserId);
        }

        // Log the transaction
        await supabase
          .from('wallet_transactions')
          .insert({
            user_id: resolvedUserId,
            type: 'credit',
            amount: 0,
            credits: AMBASSADOR_CREDITS,
            description: 'Ambassador Activation Bonus - Welcome to the Ambassador Program! 🌟',
            reference_type: 'ambassador_activated',
            claimed: true,
            claimed_at: new Date().toISOString(),
          });

        console.log(`Awarded ${AMBASSADOR_CREDITS} ambassador credits to user:`, resolvedUserId);
      } else {
        console.log('Ambassador credits already awarded, skipping:', resolvedUserId);
      }

      console.log('Ambassador status activated for user:', resolvedUserId);
      return new Response(
        JSON.stringify({ 
          success: true, 
          message: 'Ambassador status activated',
          user_id: resolvedUserId,
          is_ambassador: true,
          credits_awarded: alreadyAwardedCredits ? 0 : AMBASSADOR_CREDITS,
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    if (action === 'get_stats') {
      // Return network stats for other projects to display
      const { count: profileCount } = await supabase
        .from('network_profiles')
        .select('*', { count: 'exact', head: true });

      const { count: userCount } = await supabase
        .from('profiles')
        .select('*', { count: 'exact', head: true });

      return new Response(
        JSON.stringify({ 
          success: true, 
          stats: {
            total_profiles: profileCount || 0,
            total_users: userCount || 0,
          }
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // STORE_MTIP: Store MTIP data from Lite Assessment
    if (action === 'store_mtip') {
      const merged = {
        ...(baseData ?? {}),
        ...(profileData ?? {}),
        user_id: (baseData as any)?.user_id ?? body?.user_id,
        email: (baseData as any)?.email ?? body?.email,
      } as Record<string, unknown>;

      const resolvedUserId = await resolveProfileId({
        userIdRaw: merged.user_id,
        email: merged.email,
        fullName: merged.display_name ?? body?.full_name,
      });

      // MTIP fields
      const whatWouldYouDo = coerceStringArray(merged.what_would_you_do);
      const whoWouldYouBecome = coerceStringArray(merged.who_would_you_become);
      const howFarWouldYouGo = coerceStringArray(merged.how_far_would_you_go);
      const personaClassification = typeof merged.persona_classification === 'string' 
        ? merged.persona_classification 
        : null;

      const mtipData: Record<string, unknown> = {
        updated_at: new Date().toISOString(),
      };

      if (whatWouldYouDo) mtipData.what_would_you_do = whatWouldYouDo;
      if (whoWouldYouBecome) mtipData.who_would_you_become = whoWouldYouBecome;
      if (howFarWouldYouGo) mtipData.how_far_would_you_go = howFarWouldYouGo;
      if (personaClassification) mtipData.persona_classification = personaClassification;

      const { error: mtipError } = await supabase
        .from('network_profiles')
        .update(mtipData)
        .eq('user_id', resolvedUserId);

      if (mtipError) {
        console.error('Error storing MTIP data:', mtipError);
        return new Response(
          JSON.stringify({ error: 'Failed to store MTIP data', details: mtipError.message }),
          { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      console.log('MTIP data stored for user:', resolvedUserId);
      return new Response(
        JSON.stringify({ 
          success: true, 
          message: 'MTIP data stored',
          user_id: resolvedUserId,
          persona_classification: personaClassification,
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // SYNC_ASSESSMENT: Store full assessment data from Blueprint
    if (action === 'sync_assessment') {
      const merged = {
        ...(baseData ?? {}),
        user_id: (baseData as any)?.user_id ?? body?.user_id,
        email: (baseData as any)?.email ?? body?.email,
      } as Record<string, unknown>;

      const resolvedUserId = await resolveProfileId({
        userIdRaw: merged.user_id,
        email: merged.email,
        fullName: merged.display_name ?? body?.full_name,
      });

      // ─── ALWAYS capture raw_data as backup before field extraction ───
      const rawBackup = { ...merged, _ingested_at: new Date().toISOString() };

      // Build assessment_data upsert object
      const assessmentData: Record<string, unknown> = {
        user_id: resolvedUserId,
        source: typeof merged.source === 'string' ? merged.source : 'p2-blueprint',
        updated_at: new Date().toISOString(),
        raw_data: rawBackup, // Always persist full payload
      };

      // Core scores — write if present (including 0)
      if (typeof merged.overall_score === 'number') assessmentData.overall_score = merged.overall_score;
      if (typeof merged.vision_score === 'number') assessmentData.vision_score = merged.vision_score;
      if (typeof merged.deal_maker_score === 'number') assessmentData.deal_maker_score = merged.deal_maker_score;
      if (typeof merged.current_state_score === 'number') assessmentData.current_state_score = merged.current_state_score;
      if (typeof merged.access_level_score === 'number') assessmentData.access_level_score = merged.access_level_score;
      if (typeof merged.coachability_score === 'number') assessmentData.coachability_score = merged.coachability_score;
      if (typeof merged.funding_readiness_score === 'number') assessmentData.funding_readiness_score = merged.funding_readiness_score;
      if (typeof merged.business_development_score === 'number') assessmentData.business_development_score = merged.business_development_score;

      // ─── Narrative / qualitative fields — write if present (even empty string to allow explicit clear) ───
      const NARRATIVE_FIELDS = [
        'the_one', 'legacy_statement', 'business_name', 'business_description',
        'headline', 'industry', 'location', 'website_url', 'vision',
        'goals_12_months', 'goals_5_years', 'target_revenue', 'prior_raise',
        'raising_amount', 'target_timeline', 'status',
      ];
      const populatedNarratives: string[] = [];
      const missingNarratives: string[] = [];

      for (const field of NARRATIVE_FIELDS) {
        if (typeof merged[field] === 'string') {
          assessmentData[field] = merged[field];
          if ((merged[field] as string).trim()) populatedNarratives.push(field);
          else missingNarratives.push(field);
        } else {
          missingNarratives.push(field);
        }
      }

      // Array fields
      const ARRAY_FIELDS = ['strengths', 'growth_areas', 'action_items'];
      for (const field of ARRAY_FIELDS) {
        const coerced = coerceStringArray(merged[field]);
        if (coerced && coerced.length > 0) {
          assessmentData[field] = coerced;
          populatedNarratives.push(field);
        } else {
          missingNarratives.push(field);
        }
      }

      // Numeric non-score fields
      if (typeof merged.progress_percentage === 'number') assessmentData.progress_percentage = merged.progress_percentage;
      if (typeof merged.completed_at === 'string') assessmentData.completed_at = merged.completed_at;

      // ─── Ingestion validation log ───
      const validationOutcome = {
        populated: populatedNarratives,
        missing: missingNarratives,
        populated_count: populatedNarratives.length,
        missing_count: missingNarratives.length,
        quality: populatedNarratives.length >= 10 ? 'complete' : populatedNarratives.length >= 5 ? 'partial' : 'minimal',
      };
      console.log(`[sync_assessment] Validation for ${resolvedUserId}:`, JSON.stringify(validationOutcome));

      // Upsert into assessment_data table
      const { error: assessmentError } = await supabase
        .from('assessment_data')
        .upsert(assessmentData, { onConflict: 'user_id' });

      if (assessmentError) {
        console.error('Error syncing assessment data:', assessmentError);
        return new Response(
          JSON.stringify({ error: 'Failed to sync assessment data', details: assessmentError.message }),
          { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      console.log('Assessment data synced for user:', resolvedUserId);
      return new Response(
        JSON.stringify({ 
          success: true, 
          message: 'Assessment data synced',
          user_id: resolvedUserId,
          validation: validationOutcome,
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // GET_PROFILE: Look up user by email, return their full profile data including MTIP
    if (action === 'get_profile') {
      const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : null;
      
      if (!email) {
        return new Response(
          JSON.stringify({ error: 'Missing email parameter' }),
          { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      // Look up user in profiles table
      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('id, email, full_name, created_at, assessment_completed_at, renewal_date, referred_by')
        .eq('email', email)
        .maybeSingle();

      if (profileError) {
        console.error('Error fetching profile:', profileError);
        return new Response(
          JSON.stringify({ error: 'Failed to fetch profile', details: profileError.message }),
          { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      if (!profile) {
        return new Response(
          JSON.stringify({ success: true, found: false, profile: null }),
          { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      // Get network profile data including MTIP fields
      const { data: networkProfile } = await supabase
        .from('network_profiles')
        .select(`
          *,
          what_would_you_do,
          who_would_you_become,
          how_far_would_you_go,
          persona_classification
        `)
        .eq('user_id', profile.id)
        .maybeSingle();

      // Get wallet balance
      const { data: wallet } = await supabase
        .from('wallet_balances')
        .select('credits, lifetime_credits, cash_balance, lifetime_earnings')
        .eq('user_id', profile.id)
        .maybeSingle();

      // Get assessment_data (full Blueprint data)
      const { data: assessmentData } = await supabase
        .from('assessment_data')
        .select('*')
        .eq('user_id', profile.id)
        .maybeSingle();

      // Get referral stats
      const { count: referralCount } = await supabase
        .from('referrals')
        .select('*', { count: 'exact', head: true })
        .eq('referrer_id', profile.id);

      // Get unclaimed transactions
      const { data: unclaimedTx } = await supabase
        .from('wallet_transactions')
        .select('id, credits, description, reference_type, created_at')
        .eq('user_id', profile.id)
        .eq('claimed', false);

      console.log('Full profile lookup successful for:', email);
      return new Response(
        JSON.stringify({ 
          success: true, 
          found: true,
          profile: {
            ...profile,
            network_profile: networkProfile || null,
            wallet: wallet || null,
            assessment_data: assessmentData || null,
            referral_count: referralCount || 0,
            unclaimed_transactions: unclaimedTx || [],
          }
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }


    // =========== ACTION: upsert_expert ===========
    // Upserts a record in the experts table for ONE Board marketplace
    // IMPORTANT: Only updates fields that have actual data - preserves existing values for null/empty fields
    if (action === 'upsert_expert') {
      const merged = {
        ...(baseData ?? {}),
        ...(profileData ?? {}),
        user_id: (baseData as any)?.user_id ?? body?.user_id,
        email: (baseData as any)?.email ?? body?.email,
      } as Record<string, unknown>;

      // Resolve user_id from email if needed
      let resolvedUserId: string | null = null;
      try {
        resolvedUserId = await resolveProfileId({
          userIdRaw: merged.user_id,
          email: merged.email,
          fullName: merged.name ?? merged.display_name,
        });
      } catch (err) {
        console.warn('Could not resolve user_id for expert upsert:', err);
      }

      // Build expert record - name is the only required field
      const expertName = typeof merged.name === 'string' ? merged.name.trim() : null;
      if (!expertName) {
        return new Response(
          JSON.stringify({ error: 'Missing required field: name' }),
          { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      // Fetch existing expert record to preserve values not being updated
      let existingExpert: Record<string, unknown> | null = null;
      if (resolvedUserId) {
        const { data: existing } = await supabase
          .from('experts')
          .select('*')
          .eq('user_id', resolvedUserId)
          .maybeSingle();
        existingExpert = existing;
      } else {
        // Try email lookup if no user_id
        const emailLookup = typeof merged.email === 'string' ? merged.email.trim().toLowerCase() : null;
        if (emailLookup) {
          const { data: existing } = await supabase
            .from('experts')
            .select('*')
            .eq('email', emailLookup)
            .maybeSingle();
          existingExpert = existing;
        }
      }

      // Helper: only use new value if it's truthy, otherwise keep existing
      const mergeField = <T>(newVal: T | null | undefined, existingVal: T | null | undefined): T | null | undefined => {
        // For booleans, accept false as a valid value
        if (typeof newVal === 'boolean') return newVal;
        // For numbers, accept 0 as valid
        if (typeof newVal === 'number') return newVal;
        // For strings, only use if non-empty
        if (typeof newVal === 'string' && newVal.trim()) return newVal;
        // For arrays, only use if non-empty
        if (Array.isArray(newVal) && newVal.length > 0) return newVal;
        // Fall back to existing
        return existingVal;
      };

      const normalizeUrl = (value: unknown): string | null => {
        if (typeof value !== 'string') return null;
        const trimmed = value.trim();
        if (!trimmed) return null;
        // If user saved "domain.com" without a scheme, normalize to https://domain.com
        if (/^https?:\/\//i.test(trimmed)) return trimmed;
        return `https://${trimmed}`;
      };

      const expertRecord: Record<string, unknown> = {
        name: expertName,
        updated_at: new Date().toISOString(),
      };

      // Core required fields
      if (resolvedUserId) expertRecord.user_id = resolvedUserId;
      expertRecord.email = mergeField(
        typeof merged.email === 'string' ? merged.email.trim().toLowerCase() : null,
        existingExpert?.email as string | null
      );

      // Text fields - preserve existing if incoming is null/empty
      expertRecord.title = mergeField(merged.title as string, existingExpert?.title as string);
      expertRecord.company = mergeField(merged.company as string, existingExpert?.company as string);
      expertRecord.bio = mergeField(merged.bio as string, existingExpert?.bio as string);
      expertRecord.image_url = mergeField(merged.image_url as string, existingExpert?.image_url as string);
      expertRecord.industry = mergeField(merged.industry as string, existingExpert?.industry as string);
      expertRecord.location = mergeField(merged.location as string, existingExpert?.location as string);
      expertRecord.website_url = mergeField(normalizeUrl(merged.website_url), existingExpert?.website_url as string);
      expertRecord.video_intro_url = mergeField(normalizeUrl(merged.video_intro_url), existingExpert?.video_intro_url as string);
      expertRecord.affiliate_code = mergeField(merged.affiliate_code as string, existingExpert?.affiliate_code as string);
      
      // NEW: primary_role field (e.g., "DealMaker", "Mentor")
      expertRecord.primary_role = mergeField(merged.primary_role as string, existingExpert?.primary_role as string);
      
      // NEW: badge_image_url (full URL to badge image)
      expertRecord.badge_image_url = mergeField(merged.badge_image_url as string, existingExpert?.badge_image_url as string);

      // NEW: Social URLs
      expertRecord.linkedin_url = mergeField(merged.linkedin_url as string, existingExpert?.linkedin_url as string);
      expertRecord.twitter_url = mergeField(merged.twitter_url as string, existingExpert?.twitter_url as string);
      expertRecord.instagram_url = mergeField(merged.instagram_url as string, existingExpert?.instagram_url as string);
      expertRecord.facebook_url = mergeField(merged.facebook_url as string, existingExpert?.facebook_url as string);
      expertRecord.youtube_url = mergeField(merged.youtube_url as string, existingExpert?.youtube_url as string);

      // NEW: rate_currency (e.g., "USD", "EUR", "GBP")
      expertRecord.rate_currency = mergeField(merged.rate_currency as string, existingExpert?.rate_currency as string) || 'USD';

      // NEW: Stripe Connect account ID for automated payouts
      expertRecord.stripe_connect_account_id = mergeField(
        merged.stripe_connect_account_id as string, 
        existingExpert?.stripe_connect_account_id as string
      );

      // Numeric fields - preserve if incoming is undefined (but allow 0)
      if (typeof merged.hourly_rate === 'number') {
        expertRecord.hourly_rate = merged.hourly_rate;
      } else if (existingExpert?.hourly_rate !== undefined) {
        expertRecord.hourly_rate = existingExpert.hourly_rate;
      }
      
      if (typeof merged.rating === 'number') {
        expertRecord.rating = merged.rating;
      } else if (existingExpert?.rating !== undefined) {
        expertRecord.rating = existingExpert.rating;
      }
      
      if (typeof merged.sessions_completed === 'number') {
        expertRecord.sessions_completed = merged.sessions_completed;
      } else if (existingExpert?.sessions_completed !== undefined) {
        expertRecord.sessions_completed = existingExpert.sessions_completed;
      }

      // Boolean fields - preserve if not explicitly set
      if (typeof merged.is_available === 'boolean') {
        expertRecord.is_available = merged.is_available;
      } else if (existingExpert?.is_available !== undefined) {
        expertRecord.is_available = existingExpert.is_available;
      }
      
      // Ambassador flag - can be passed directly or auto-detected from profiles table
      if (typeof merged.is_ambassador === 'boolean') {
        expertRecord.is_ambassador = merged.is_ambassador;
      } else if (existingExpert?.is_ambassador !== undefined) {
        expertRecord.is_ambassador = existingExpert.is_ambassador;
      } else if (resolvedUserId) {
        // Auto-detect from profiles table if not explicitly passed
        const { data: profileCheck } = await supabase
          .from('profiles')
          .select('is_ambassador, foundhers50')
          .eq('id', resolvedUserId)
          .maybeSingle();
        if (profileCheck?.is_ambassador || profileCheck?.foundhers50) {
          expertRecord.is_ambassador = true;
        }
      }
      
      // Array fields - expertise
      const newExpertise = Array.isArray(merged.expertise) 
        ? merged.expertise.map(String).filter(Boolean) 
        : null;
      expertRecord.expertise = mergeField(newExpertise, existingExpert?.expertise as string[]);

      // IMPORTANT: also persist expertise onto network_profiles so Profile Builder + Hub views stay consistent
      if (resolvedUserId && newExpertise && newExpertise.length > 0) {
        const { error: npError } = await supabase
          .from('network_profiles')
          .update({ expertise: newExpertise, updated_at: new Date().toISOString() })
          .eq('user_id', resolvedUserId);

        if (npError) {
          console.warn('Failed to sync expertise to network_profiles (non-fatal):', npError.message);
        }
      }
      
      // Credentials - stored as TEXT[] (array) in database
      // Accept both string and array input, normalize to array
      let credentialsArray: string[] | null = null;
      if (typeof merged.credentials === 'string' && merged.credentials.trim()) {
        // Split comma-separated string into array: "M.Arch, MBA" -> ["M.Arch", "MBA"]
        credentialsArray = merged.credentials.split(',').map(s => s.trim()).filter(Boolean);
      } else if (Array.isArray(merged.credentials) && merged.credentials.length > 0) {
        credentialsArray = merged.credentials.map(String).filter(Boolean);
      }
      expertRecord.credentials = mergeField(credentialsArray, existingExpert?.credentials as string[]);
      
      // JSON fields - preserve if not provided
      expertRecord.testimonials = merged.testimonials ?? existingExpert?.testimonials ?? [];
      expertRecord.case_studies = merged.case_studies ?? existingExpert?.case_studies ?? [];
      expertRecord.featured_work = merged.featured_work ?? existingExpert?.featured_work ?? [];
      expertRecord.verified_achievements = merged.verified_achievements ?? existingExpert?.verified_achievements ?? [];

      // Badge/belt fields
      const beltColorInput = normalizeLower(merged.belt_color);
      const badgeLevelRaw = normalizeLower(merged.badge_level);
      
      if (beltColorInput && allowedBeltColors.has(beltColorInput)) {
        expertRecord.belt_color = beltColorInput;
      } else if (existingExpert?.belt_color) {
        expertRecord.belt_color = existingExpert.belt_color;
      }
      
      if (badgeLevelRaw && allowedBadgeLevels.has(badgeLevelRaw)) {
        expertRecord.badge_level = badgeLevelRaw;
      } else if (beltColorInput && allowedBeltColors.has(beltColorInput)) {
        expertRecord.badge_level = beltToBadgeMap[beltColorInput] ?? null;
      } else if (existingExpert?.badge_level) {
        expertRecord.badge_level = existingExpert.badge_level;
      }

      // Remove any undefined values to avoid overwriting with undefined
      Object.keys(expertRecord).forEach(key => {
        if (expertRecord[key] === undefined) {
          delete expertRecord[key];
        }
      });

      console.log('Upserting expert with merged record:', JSON.stringify(expertRecord, null, 2));

      // Upsert based on user_id if we have one, otherwise insert new
      let upsertResult;
      if (resolvedUserId) {
        upsertResult = await supabase
          .from('experts')
          .upsert(expertRecord, { onConflict: 'user_id' });
      } else {
        // No user_id - just insert (will create new expert)
        upsertResult = await supabase
          .from('experts')
          .insert(expertRecord);
      }

      if (upsertResult.error) {
        console.error('Error upserting expert:', upsertResult.error);
        return new Response(
          JSON.stringify({ error: 'Failed to upsert expert', details: upsertResult.error.message }),
          { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      console.log('Expert upserted successfully:', expertName, 'user_id:', resolvedUserId);
      return new Response(
        JSON.stringify({ 
          success: true, 
          message: 'Expert profile synced', 
          user_id: resolvedUserId,
          name: expertName,
          fields_updated: Object.keys(expertRecord).length,
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    return new Response(
      JSON.stringify({ error: 'Unknown action' }),
      { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error: unknown) {
    console.error('Sync error:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return new Response(
      JSON.stringify({ error: 'Internal server error', details: errorMessage }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
