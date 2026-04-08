const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-sync-key',
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const body = await req.json();

    const action: string | undefined = body?.action;

    const isUuid = (value: unknown): value is string =>
      typeof value === 'string' &&
      /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);

    const normalizeLower = (value: unknown) => (typeof value === 'string' ? value.trim().toLowerCase() : undefined);

    const allowedBeltColors = ['white', 'yellow', 'orange', 'green', 'blue', 'purple', 'black'];
    const allowedBadgeLevels = [
      'emerging',
      'rising',
      'established',
      'leading',
      'visionary',
      'pioneer',
      'trailblazer',
    ];

    // Map belt colors to badge levels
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
      if (!v) return { original: value, normalized: undefined, valid: false, reason: 'empty or not a string' };
      if (v === 'capital_partner' || v === 'capitalpartner' || v === 'capital partner') {
        return { original: value, normalized: 'investor', valid: true, mapped: true };
      }
      const validTypes = ['investor', 'government', 'corporate_leader', 'mentor_advisor', 'service_provider'];
      if (validTypes.includes(v)) return { original: value, normalized: v, valid: true };
      if (v.startsWith('entrepreneur_')) return { original: value, normalized: v, valid: true };
      return { original: value, normalized: undefined, valid: false, reason: `unknown user_type: ${v}` };
    };

    const coerceStringArray = (value: unknown): { original: unknown; normalized: string[] | null } => {
      if (Array.isArray(value)) return { original: value, normalized: value.map(String).filter(Boolean) };
      if (typeof value === 'string' && value.trim()) return { original: value, normalized: [value.trim()] };
      return { original: value, normalized: null };
    };

    const validateBadgeLevel = (value: unknown, beltColorValue: unknown) => {
      const v = normalizeLower(value);
      const belt = normalizeLower(beltColorValue);
      
      if (!v) {
        // No badge_level provided - try to derive from belt_color
        if (belt && allowedBeltColors.includes(belt)) {
          const mapped = beltToBadgeMap[belt];
          return { original: value, normalized: mapped, valid: true, derived_from_belt: true };
        }
        return { original: value, normalized: null, valid: true, reason: 'empty (will be null)' };
      }
      
      if (allowedBadgeLevels.includes(v)) {
        return { original: value, normalized: v, valid: true };
      }
      
      // Check if they sent a belt color as badge_level - auto-map it
      if (allowedBeltColors.includes(v)) {
        const mapped = beltToBadgeMap[v];
        return { original: value, normalized: mapped, valid: true, auto_mapped_from_belt: true, note: `"${v}" is a belt color, auto-mapped to badge "${mapped}"` };
      }
      
      return { original: value, normalized: null, valid: false, reason: `badge_level "${v}" not in allowed: ${allowedBadgeLevels.join(', ')}` };
    };

    const validateEnum = (value: unknown, allowed: string[], name: string) => {
      const v = normalizeLower(value);
      if (!v) return { original: value, normalized: null, valid: true, reason: 'empty (will be null)' };
      if (allowed.includes(v)) return { original: value, normalized: v, valid: true };
      return { original: value, normalized: null, valid: false, reason: `${name} "${v}" not in allowed: ${allowed.join(', ')}` };
    };

    // Support both payload shapes
    const baseData = (body?.data && typeof body.data === 'object') ? body.data : undefined;
    const profileData = (body?.profile_data && typeof body.profile_data === 'object') ? body.profile_data : undefined;

    const merged = {
      ...(baseData ?? {}),
      ...(profileData ?? {}),
      user_id: (baseData as any)?.user_id ?? body?.user_id,
      email: (baseData as any)?.email ?? body?.email,
    } as Record<string, unknown>;

    const userIdRaw = merged.user_id;
    const emailRaw = merged.email;

    const userIdResolution = {
      raw_user_id: userIdRaw,
      raw_email: emailRaw,
      is_uuid: isUuid(userIdRaw),
      email_in_user_id_field: typeof userIdRaw === 'string' && userIdRaw.includes('@'),
      resolved_email: typeof emailRaw === 'string' && emailRaw.includes('@') 
        ? emailRaw.trim().toLowerCase() 
        : (typeof userIdRaw === 'string' && userIdRaw.includes('@') ? userIdRaw.trim().toLowerCase() : null),
      would_create_auth_user: !isUuid(userIdRaw),
    };

    const beltColorResult = validateEnum(merged.belt_color, allowedBeltColors, 'belt_color');
    const badgeLevelResult = validateBadgeLevel(merged.badge_level, merged.belt_color);
    const priorExpLevelResult = validateEnum(merged.prior_experience_level, allowedBeltColors, 'prior_experience_level');
    const userTypeResult = mapUserType(merged.user_type);

    const normalizedProfile = {
      user_type: userTypeResult.normalized ?? 'investor',
      badge_level: badgeLevelResult.normalized,
      belt_color: beltColorResult.normalized,
      assessment_score: typeof merged.assessment_score === 'number' ? merged.assessment_score : null,
      display_name: typeof merged.display_name === 'string' ? merged.display_name : null,
      anonymous_alias: typeof merged.anonymous_alias === 'string' ? merged.anonymous_alias : null,
      bio: typeof merged.bio === 'string' ? merged.bio : null,
      business_name: typeof merged.business_name === 'string' ? merged.business_name : null,
      industry: coerceStringArray(merged.industry).normalized,
      location: typeof merged.location === 'string' ? merged.location : null,
      country: typeof merged.country === 'string' ? merged.country : null,
      expertise: coerceStringArray(merged.expertise).normalized,
      interests: coerceStringArray(merged.interests).normalized,
      looking_for: coerceStringArray(merged.looking_for).normalized,
      can_offer: coerceStringArray(merged.can_offer).normalized,
      investor_focus: coerceStringArray(merged.investor_focus).normalized,
      investment_range_min: typeof merged.investment_range_min === 'number' ? merged.investment_range_min : null,
      investment_range_max: typeof merged.investment_range_max === 'number' ? merged.investment_range_max : null,
      corporate_company: typeof merged.corporate_company === 'string' ? merged.corporate_company : null,
      government_level: typeof merged.government_level === 'string' ? merged.government_level : null,
      prior_experience_type: typeof merged.prior_experience_type === 'string' ? merged.prior_experience_type : null,
      prior_experience_level: priorExpLevelResult.normalized,
      is_active: typeof merged.is_active === 'boolean' ? merged.is_active : true,
      is_verified: typeof merged.is_verified === 'boolean' ? merged.is_verified : false,
    };

    const validationIssues: string[] = [];
    if (!userTypeResult.valid) validationIssues.push(`user_type: ${userTypeResult.reason}`);
    if (!beltColorResult.valid) validationIssues.push(`belt_color: ${beltColorResult.reason}`);
    if (!badgeLevelResult.valid) validationIssues.push(`badge_level: ${badgeLevelResult.reason}`);
    if (!priorExpLevelResult.valid) validationIssues.push(`prior_experience_level: ${priorExpLevelResult.reason}`);
    if (!userIdResolution.is_uuid && !userIdResolution.resolved_email) {
      validationIssues.push('Cannot resolve user: no valid UUID or email provided');
    }

    const result = {
      received: {
        action,
        payload_shape: baseData ? 'data object' : profileData ? 'profile_data object' : 'flat',
        raw_body: body,
      },
      user_id_resolution: userIdResolution,
      field_validations: {
        user_type: userTypeResult,
        belt_color: beltColorResult,
        badge_level: badgeLevelResult,
        prior_experience_level: priorExpLevelResult,
      },
      normalized_profile: normalizedProfile,
      validation_issues: validationIssues,
      would_succeed: validationIssues.length === 0,
    };

    return new Response(
      JSON.stringify(result, null, 2),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return new Response(
      JSON.stringify({ error: 'Failed to parse payload', details: errorMessage }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
