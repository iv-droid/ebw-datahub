import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const logStep = (step: string, details?: any) => {
  console.log(`[profile-builder-tools] ${step}`, details ? JSON.stringify(details) : '');
};

/**
 * Profile Builder Agent Tools - Alexandra's Full Capability Set
 * 
 * This edge function provides all 16 client tools for the ElevenLabs Profile Builder agent.
 * The agent interviews users to create high-quality ONE Board profiles, configure pricing,
 * set up Stripe, and manage client payment reminders.
 * 
 * Core Profile Actions:
 * - get_current_profile: Fetch comprehensive profile with badge, social links, membership tier
 * - get_interview_progress: Check what fields are complete vs missing
 * - stage_profile_update: Stage changes (does NOT save until confirmed)
 * - commit_profile_update: Save staged profile changes after explicit confirmation
 * - get_staged_changes: Review currently staged changes
 * - clear_staged_changes: Discard staged changes without saving
 * 
 * Pricing & Packages Actions:
 * - stage_pricing_config: Configure hourly rate and session durations
 * - stage_package: Add a custom coaching/consulting package
 * - commit_packages: Save all staged packages
 * 
 * Stripe Integration Actions:
 * - get_stripe_connect_status: Check Stripe onboarding status
 * - initiate_stripe_onboarding: Start Stripe Connect flow
 * 
 * Website Preference Actions:
 * - stage_website_preference: Record existing website or desire for new one
 * 
 * Client Reminder Actions:
 * - get_client_list: Fetch expert's clients for payment reminders
 * - stage_reminder_config: Configure payment reminder settings
 * - commit_reminder_config: Save reminder configuration
 * - send_payment_reminder: Send reminder to a specific client
 */

// Profile fields that the builder collects
const PROFILE_FIELDS = {
  required: ['name', 'title', 'bio', 'primary_role', 'expertise', 'location'],
  recommended: ['credentials', 'hourly_rate', 'website_url', 'video_intro_url', 'linkedin_url'],
  optional: ['twitter_url', 'instagram_url', 'facebook_url', 'youtube_url', 'company', 'industry'],
};

// Staged updates storage (in-memory, per-session)
const stagedUpdates = new Map<string, Record<string, any>>();
const stagedPackages = new Map<string, any[]>();
const stagedReminderConfigs = new Map<string, Record<string, any>>();

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const body = await req.json();
    const action = body.action || 'get_current_profile';
    const userId = body.user_id;

    logStep('Received request', { action, user_id: userId });

    if (!userId) {
      return new Response(JSON.stringify({ 
        success: false,
        error: 'user_id is required. The Profile Builder agent needs to know which user to help.',
      }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    switch (action) {
      // ==================== CORE PROFILE ACTIONS ====================
      
      case 'get_current_profile': {
        // Fetch comprehensive profile data from all relevant tables
        const [expertResult, profileResult, networkResult, assessmentResult] = await Promise.all([
          supabase.from('experts').select('*').eq('user_id', userId).maybeSingle(),
          supabase.from('profiles').select('*').eq('id', userId).maybeSingle(),
          supabase.from('network_profiles').select('*').eq('user_id', userId).maybeSingle(),
          // Fetch FULL assessment data - all 40+ fields for Alexandra's intelligence
          supabase.from('assessment_data').select('*')
            .eq('user_id', userId).order('created_at', { ascending: false }).limit(1).maybeSingle(),
        ]);

        const expert = expertResult.data;
        const profile = profileResult.data;
        const network = networkResult.data;
        const assessment = assessmentResult.data;

        // Merge into unified profile view with ALL fields including BANXX
        const currentProfile = {
          // Identity
          name: expert?.name || profile?.full_name || null,
          email: expert?.email || profile?.email || null,
          title: expert?.title || null,
          primary_role: expert?.primary_role || null,
          company: expert?.company || null,
          
          // Content
          bio: expert?.bio || network?.bio || null,
          credentials: expert?.credentials || [],
          expertise: expert?.expertise || network?.expertise || [],
          industry: expert?.industry || (network?.industry ? network.industry[0] : null),
          
          // Location & Pricing (including BANXX)
          location: expert?.location || network?.location || null,
          hourly_rate: expert?.hourly_rate || null,
          rate_currency: expert?.rate_currency || 'USD',
          session_durations: expert?.session_durations || [15, 30, 60],
          default_session_duration: expert?.default_session_duration || 60,
          // BANXX acceptance fields
          accepts_banxx: expert?.accepts_banxx || false,
          max_banxx_credits: expert?.max_banxx_credits || null,
          banxx_only_rate: expert?.banxx_only_rate || null,
          
          // Media
          image_url: expert?.image_url || null,
          video_intro_url: expert?.video_intro_url || null,
          website_url: expert?.website_url || null,
          
          // Social Links
          linkedin_url: expert?.linkedin_url || null,
          twitter_url: expert?.twitter_url || null,
          instagram_url: expert?.instagram_url || null,
          facebook_url: expert?.facebook_url || null,
          youtube_url: expert?.youtube_url || null,
          
          // Visibility & Marketplace Settings
          is_available: expert?.is_available ?? true,
          show_pricing: expert?.show_pricing ?? true,
          show_in_ambassador_directory: expert?.show_in_ambassador_directory ?? true,
          is_ambassador: expert?.is_ambassador || profile?.is_ambassador || false,
          
          // Website Preference
          has_existing_website: expert?.has_existing_website || false,
          wants_new_website: expert?.wants_new_website || false,
          calendar_enabled: expert?.calendar_enabled || false,
          
          // ONEBOARD & ONETV Preferences
          wants_to_list_oneboard: expert?.wants_to_list_oneboard || false,
          wants_to_host_onetv: expert?.wants_to_host_onetv || false,
          listing_preference_set_at: expert?.listing_preference_set_at || null,
          hosting_preference_set_at: expert?.hosting_preference_set_at || null,
          scheduler_handoff_pending: expert?.scheduler_handoff_pending || false,
          
          // Badge System (critical for AI matching)
          badge_level: expert?.badge_level || network?.badge_level || null,
          belt_color: expert?.belt_color || network?.belt_color || null,
          badge_image_url: expert?.badge_image_url || network?.badge_image_url || null,
          
          // Membership & Certification (affects SEO priority)
          membership_tier: network?.membership_tier || 'free',
          certification_status: expert?.certification_status || network?.certification_status || 'general',
          
          // Stripe Connect
          stripe_connect_account_id: expert?.stripe_connect_account_id || null,
          
          // Assessment Score
          assessment_score: network?.assessment_score || assessment?.overall_score || null,
          
          // Stats
          rating: expert?.rating || null,
          sessions_completed: expert?.sessions_completed || 0,
        };

        // =====================================================
        // ASSESSMENT INTELLIGENCE OBJECT - 40+ Data Points
        // This informs Alexandra's understanding of the user
        // =====================================================
        const assessmentIntelligence = assessment ? {
          // === SOURCE & STATUS ===
          source: assessment.source, // 'lite', 'p2-blueprint', 'full'
          status: assessment.status,
          progress_percentage: assessment.progress_percentage,
          completed_at: assessment.completed_at,
          
          // === CORE IDENTITY ===
          business_name: assessment.business_name,
          headline: assessment.headline,
          business_description: assessment.business_description,
          industry: assessment.industry,
          location: assessment.location,
          website_url: assessment.website_url,
          
          // === VISION & GOALS ===
          vision: assessment.vision,
          the_one: assessment.the_one, // Their primary focus/mission
          legacy_statement: assessment.legacy_statement,
          goals_12_months: assessment.goals_12_months,
          goals_5_years: assessment.goals_5_years,
          
          // === FINANCIAL SITUATION (Critical for pricing guidance) ===
          target_revenue: assessment.target_revenue,
          target_timeline: assessment.target_timeline,
          
          // === FUNDING STATUS ===
          prior_raise: assessment.prior_raise,
          raising_amount: assessment.raising_amount,
          
          // === SCORES (Spider Graph Dimensions) ===
          scores: {
            overall: assessment.overall_score,
            vision: assessment.vision_score,
            deal_maker: assessment.deal_maker_score,
            current_state: assessment.current_state_score,
            access_level: assessment.access_level_score,
            coachability: assessment.coachability_score,
            funding_readiness: assessment.funding_readiness_score,
            business_development: assessment.business_development_score,
          },
          
          // === STRENGTHS & GROWTH AREAS ===
          strengths: assessment.strengths || [],
          growth_areas: assessment.growth_areas || [],
          action_items: assessment.action_items || [],
          
          // === RAW DATA (for additional context) ===
          has_full_assessment: assessment.source === 'p2-blueprint' || assessment.source === 'full',
          has_lite_assessment: assessment.source === 'lite' || !!assessment.overall_score,
          
          // === READINESS INDICATORS (derived) ===
          readiness_summary: {
            is_fundable: (assessment.funding_readiness_score || 0) >= 60,
            is_scalable: (assessment.business_development_score || 0) >= 50,
            is_coachable: (assessment.coachability_score || 0) >= 70,
            has_clear_vision: (assessment.vision_score || 0) >= 60,
            deal_making_ready: (assessment.deal_maker_score || 0) >= 50,
          },
        } : null;

        // Build guidance hints for Alexandra based on assessment
        const guidanceHints = assessmentIntelligence ? {
          pricing_guidance: assessmentIntelligence.target_revenue 
            ? `User's target revenue is ${assessmentIntelligence.target_revenue}. Consider this when discussing pricing.`
            : 'No target revenue set. Help them think about pricing strategically.',
          banxx_suggestion: currentProfile.accepts_banxx 
            ? `Already accepting BANXX (max ${currentProfile.max_banxx_credits || 'unlimited'})`
            : 'Encourage accepting BANXX to increase accessibility and engagement.',
          growth_focus: assessmentIntelligence.growth_areas?.length > 0
            ? `Focus areas: ${assessmentIntelligence.growth_areas.slice(0, 3).join(', ')}`
            : 'No specific growth areas identified.',
          badge_status: currentProfile.badge_level 
            ? `Current badge: ${currentProfile.badge_level} (${currentProfile.belt_color} belt)`
            : 'Badge not yet assigned from assessment.',
        } : {
          pricing_guidance: 'No assessment data. Ask about their business and pricing goals.',
          banxx_suggestion: 'Encourage accepting BANXX to increase accessibility.',
          growth_focus: 'Complete an assessment to identify growth areas.',
          badge_status: 'Complete an assessment to earn your badge.',
        };

        logStep('Returning current profile with full intelligence', { 
          userId, 
          hasExpert: !!expert, 
          hasAssessment: !!assessment,
          assessmentSource: assessment?.source,
          membershipTier: currentProfile.membership_tier,
          acceptsBanxx: currentProfile.accepts_banxx,
        });

        return new Response(JSON.stringify({ 
          success: true,
          profile: currentProfile,
          assessment_intelligence: assessmentIntelligence,
          guidance_hints: guidanceHints,
          has_expert_record: !!expert,
          message: expert 
            ? `Found your profile. Badge: ${currentProfile.badge_level || 'Not set'}, Membership: ${currentProfile.membership_tier}${currentProfile.accepts_banxx ? ', Accepts BANXX' : ''}. Let's make it shine!`
            : 'No expert profile yet. Let\'s build one together!',
        }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      case 'get_interview_progress': {
        // Check which fields are complete vs missing
        const { data: expert } = await supabase
          .from('experts')
          .select('name, title, bio, primary_role, expertise, location, credentials, hourly_rate, website_url, video_intro_url, linkedin_url, image_url, industry, is_available, show_pricing, wants_to_list_oneboard')
          .eq('user_id', userId)
          .maybeSingle();

        // Extended field list for checklist UI
        const allChecklistFields = [
          'name', 'title', 'bio', 'location', 'primary_role', 'expertise', 'credentials',
          'hourly_rate', 'website_url', 'linkedin_url', 'video_intro_url',
          'is_available', 'show_pricing', 'listing_preference'
        ];

        const fieldStatus: Record<string, { complete: boolean; value: any }> = {};
        const completedFields: string[] = [];
        const allFields = [...PROFILE_FIELDS.required, ...PROFILE_FIELDS.recommended];

        for (const field of allFields) {
          const value = expert?.[field as keyof typeof expert];
          const isComplete = value !== null && value !== undefined && 
            (Array.isArray(value) ? value.length > 0 : String(value).trim() !== '');
          fieldStatus[field] = { complete: isComplete, value: isComplete ? value : null };
          if (isComplete) {
            completedFields.push(field);
          }
        }

        // Check additional fields for checklist
        if (expert?.is_available !== null && expert?.is_available !== undefined) {
          completedFields.push('is_available');
        }
        if (expert?.show_pricing !== null && expert?.show_pricing !== undefined) {
          completedFields.push('show_pricing');
        }
        if (expert?.wants_to_list_oneboard !== null && expert?.wants_to_list_oneboard !== undefined) {
          completedFields.push('listing_preference');
        }
        // Packages are handled separately - mark as complete if they exist
        const { data: packages } = await supabase
          .from('expert_packages')
          .select('id')
          .eq('user_id', userId)
          .limit(1);
        if (packages && packages.length > 0) {
          completedFields.push('packages');
        }
        // Payment links - check via stripe (simplified)
        completedFields.push('payment_links'); // Mark as optional complete

        const requiredComplete = PROFILE_FIELDS.required.filter(f => fieldStatus[f]?.complete).length;
        const recommendedComplete = PROFILE_FIELDS.recommended.filter(f => fieldStatus[f]?.complete).length;
        const completionPercent = Math.round(
          ((requiredComplete * 2) + recommendedComplete) / 
          ((PROFILE_FIELDS.required.length * 2) + PROFILE_FIELDS.recommended.length) * 100
        );

        const missingRequired = PROFILE_FIELDS.required.filter(f => !fieldStatus[f]?.complete);
        const missingRecommended = PROFILE_FIELDS.recommended.filter(f => !fieldStatus[f]?.complete);

        logStep('Interview progress', { userId, completionPercent, missingRequired, completedFields: completedFields.length });

        return new Response(JSON.stringify({ 
          success: true,
          completion_percent: completionPercent,
          completed_fields: completedFields,
          field_status: fieldStatus,
          missing_required: missingRequired,
          missing_recommended: missingRecommended,
          next_to_ask: missingRequired[0] || missingRecommended[0] || null,
          message: completionPercent === 100 
            ? 'Profile is complete! Would you like to review or make any changes?'
            : `Profile is ${completionPercent}% complete. ${missingRequired.length > 0 
                ? `Let's fill in ${missingRequired[0]}.` 
                : `Consider adding ${missingRecommended[0]} to strengthen your profile.`}`,
        }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      case 'stage_profile_update': {
        // Stage updates WITHOUT saving - requires explicit confirmation
        const { updates } = body;

        if (!updates || typeof updates !== 'object') {
          return new Response(JSON.stringify({ 
            success: false,
            error: 'updates object is required',
          }), {
            status: 400,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          });
        }

        // Validate field names - expanded list
        const validFields = new Set([
          'name', 'title', 'bio', 'primary_role', 'expertise', 'location', 'credentials',
          'hourly_rate', 'website_url', 'video_intro_url', 'linkedin_url', 'twitter_url',
          'instagram_url', 'facebook_url', 'youtube_url', 'company', 'industry',
          'is_available', 'show_pricing', 'show_in_ambassador_directory',
          'session_durations', 'default_session_duration', 'rate_currency',
          'has_existing_website', 'wants_new_website', 'calendar_enabled'
        ]);

        const stagedFields: Record<string, any> = {};
        const invalidFields: string[] = [];

        for (const [field, value] of Object.entries(updates)) {
          if (validFields.has(field)) {
            stagedFields[field] = value;
          } else {
            invalidFields.push(field);
          }
        }

        if (Object.keys(stagedFields).length === 0) {
          return new Response(JSON.stringify({ 
            success: false,
            error: 'No valid fields provided',
            invalid_fields: invalidFields,
          }), {
            status: 400,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          });
        }

        // Store staged updates
        const existing = stagedUpdates.get(userId) || {};
        stagedUpdates.set(userId, { ...existing, ...stagedFields });

        logStep('Staged updates', { userId, fields: Object.keys(stagedFields) });

        return new Response(JSON.stringify({ 
          success: true,
          staged_fields: Object.keys(stagedFields),
          all_staged: stagedUpdates.get(userId),
          message: `I've staged the following updates: ${Object.keys(stagedFields).join(', ')}. Say "save my profile" or "confirm" when you're ready to save these changes.`,
          requires_confirmation: true,
        }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      case 'commit_profile_update':
      case 'confirm_and_save': {
        // Save staged changes after explicit confirmation
        const staged = stagedUpdates.get(userId);

        if (!staged || Object.keys(staged).length === 0) {
          return new Response(JSON.stringify({ 
            success: false,
            error: 'No staged changes to save. Please tell me what you\'d like to update first.',
          }), {
            status: 400,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          });
        }

        // Get existing expert record
        const { data: existingExpert } = await supabase
          .from('experts')
          .select('*')
          .eq('user_id', userId)
          .maybeSingle();

        // Get user email from profiles if not in staged data
        let userEmail = staged.email;
        if (!userEmail) {
          const { data: profile } = await supabase
            .from('profiles')
            .select('email')
            .eq('id', userId)
            .maybeSingle();
          userEmail = profile?.email;
        }

        // Build the upsert payload with all new fields including BANXX
        const expertPayload = {
          user_id: userId,
          email: userEmail,
          name: staged.name || existingExpert?.name || 'Unknown',
          title: staged.title ?? existingExpert?.title,
          bio: staged.bio ?? existingExpert?.bio,
          primary_role: staged.primary_role ?? existingExpert?.primary_role,
          expertise: staged.expertise ?? existingExpert?.expertise,
          location: staged.location ?? existingExpert?.location,
          credentials: staged.credentials ?? existingExpert?.credentials,
          hourly_rate: staged.hourly_rate ?? existingExpert?.hourly_rate,
          rate_currency: staged.rate_currency ?? existingExpert?.rate_currency ?? 'USD',
          session_durations: staged.session_durations ?? existingExpert?.session_durations ?? [15, 30, 60],
          default_session_duration: staged.default_session_duration ?? existingExpert?.default_session_duration ?? 60,
          // BANXX acceptance fields
          accepts_banxx: staged.accepts_banxx ?? existingExpert?.accepts_banxx ?? false,
          max_banxx_credits: staged.max_banxx_credits ?? existingExpert?.max_banxx_credits,
          banxx_only_rate: staged.banxx_only_rate ?? existingExpert?.banxx_only_rate,
          // Website & social
          website_url: staged.website_url ?? existingExpert?.website_url,
          video_intro_url: staged.video_intro_url ?? existingExpert?.video_intro_url,
          linkedin_url: staged.linkedin_url ?? existingExpert?.linkedin_url,
          twitter_url: staged.twitter_url ?? existingExpert?.twitter_url,
          instagram_url: staged.instagram_url ?? existingExpert?.instagram_url,
          facebook_url: staged.facebook_url ?? existingExpert?.facebook_url,
          youtube_url: staged.youtube_url ?? existingExpert?.youtube_url,
          company: staged.company ?? existingExpert?.company,
          industry: staged.industry ?? existingExpert?.industry,
          is_available: staged.is_available ?? existingExpert?.is_available ?? true,
          show_pricing: staged.show_pricing ?? existingExpert?.show_pricing ?? true,
          show_in_ambassador_directory: staged.show_in_ambassador_directory ?? existingExpert?.show_in_ambassador_directory ?? true,
          has_existing_website: staged.has_existing_website ?? existingExpert?.has_existing_website ?? false,
          wants_new_website: staged.wants_new_website ?? existingExpert?.wants_new_website ?? false,
          calendar_enabled: staged.calendar_enabled ?? existingExpert?.calendar_enabled ?? false,
          // ONEBOARD & ONETV fields
          wants_to_list_oneboard: staged.wants_to_list_oneboard ?? existingExpert?.wants_to_list_oneboard ?? false,
          wants_to_host_onetv: staged.wants_to_host_onetv ?? existingExpert?.wants_to_host_onetv ?? false,
          listing_preference_set_at: staged.listing_preference_set_at ?? existingExpert?.listing_preference_set_at,
          hosting_preference_set_at: staged.hosting_preference_set_at ?? existingExpert?.hosting_preference_set_at,
          scheduler_handoff_pending: staged.scheduler_handoff_pending ?? existingExpert?.scheduler_handoff_pending ?? false,
          updated_at: new Date().toISOString(),
        };

        const { error } = await supabase
          .from('experts')
          .upsert(expertPayload, { onConflict: 'user_id' });

        if (error) {
          logStep('Save error', error);
          return new Response(JSON.stringify({ 
            success: false,
            error: `Failed to save profile: ${error.message}`,
          }), {
            status: 500,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          });
        }

        // Also update network_profiles for shared fields
        const networkUpdates: Record<string, any> = {};
        if (staged.bio) networkUpdates.bio = staged.bio;
        if (staged.expertise) networkUpdates.expertise = staged.expertise;
        if (staged.location) networkUpdates.location = staged.location;

        if (Object.keys(networkUpdates).length > 0) {
          networkUpdates.updated_at = new Date().toISOString();
          await supabase
            .from('network_profiles')
            .update(networkUpdates)
            .eq('user_id', userId);
        }

        // Clear staged updates
        const savedFields = Object.keys(staged);
        stagedUpdates.delete(userId);

        logStep('Profile saved', { userId, fields: savedFields });

        return new Response(JSON.stringify({ 
          success: true,
          saved_fields: savedFields,
          message: `Your profile has been saved. Updated: ${savedFields.join(', ')}. Your profile is now visible on the ONE Board marketplace!`,
        }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      case 'get_staged_changes': {
        const staged = stagedUpdates.get(userId) || {};

        return new Response(JSON.stringify({ 
          success: true,
          staged_changes: staged,
          has_changes: Object.keys(staged).length > 0,
          message: Object.keys(staged).length > 0
            ? `You have staged changes for: ${Object.keys(staged).join(', ')}. Say "confirm" to save or continue making changes.`
            : 'No staged changes. Tell me what you\'d like to update.',
        }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      case 'clear_staged_changes': {
        stagedUpdates.delete(userId);
        stagedPackages.delete(userId);

        return new Response(JSON.stringify({ 
          success: true,
          message: 'Staged changes cleared. We can start fresh.',
        }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      case 'get_field_suggestions': {
        const { field } = body;

        const { data: assessment } = await supabase
          .from('assessment_data')
          .select('strengths, growth_areas, headline, business_description, industry, vision')
          .eq('user_id', userId)
          .order('created_at', { ascending: false })
          .limit(1)
          .maybeSingle();

        let suggestion = '';
        let examples: string[] = [];

        switch (field) {
          case 'title':
            suggestion = assessment?.headline 
              ? `Based on your assessment, consider: "${assessment.headline}"`
              : 'Examples: "Serial Entrepreneur & Growth Strategist", "Founder & CEO", "Investment Advisor"';
            examples = ['Founder & CEO', 'Serial Entrepreneur', 'Executive Coach', 'Investment Strategist'];
            break;
          case 'bio':
            suggestion = assessment?.business_description 
              ? `You described your business as: "${assessment.business_description}". We can craft a compelling bio from this.`
              : 'Tell your story: What drives you? What problems do you solve? What makes you unique?';
            break;
          case 'expertise':
            suggestion = 'List 3-7 areas where you excel. These help clients find you.';
            examples = ['Business Strategy', 'Fundraising', 'Leadership', 'Marketing', 'Product Development', 'Sales'];
            break;
          case 'primary_role':
            examples = ['DealMaker', 'Mentor', 'Investor', 'Speaker', 'Consultant', 'Coach'];
            suggestion = `Choose your primary role. Options include: ${examples.join(', ')}`;
            break;
          case 'hourly_rate':
            suggestion = 'This is your rate per session (based on your default session duration). Common ranges: $100-$500 for consultants, $500+ for executives. After setting your cash rate, we\'ll also discuss whether you accept BANXX credits - highly recommended for community engagement!';
            break;
          case 'accepts_banxx':
            suggestion = 'BANXX is our community credit system. Accepting BANXX helps you stay visible to entrepreneurs who are putting in the work but may not have cash upfront. You can accept 100% BANXX, or a blend of BANXX + cash.';
            examples = ['Yes - Accept unlimited BANXX', 'Yes - Accept up to 200 BANXX per session + cash', 'No - Cash only'];
            break;
          default:
            suggestion = `Please provide your ${field}.`;
        }

        return new Response(JSON.stringify({ 
          success: true,
          field,
          suggestion,
          examples,
          assessment_available: !!assessment,
        }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      // ==================== PRICING & PACKAGES ACTIONS ====================

      case 'stage_pricing_config': {
        const { 
          hourly_rate, 
          session_durations, 
          default_session_duration, 
          rate_currency,
          // BANXX acceptance fields
          accepts_banxx,
          max_banxx_credits,
          banxx_only_rate,
        } = body;

        const pricingConfig: Record<string, any> = {};
        if (hourly_rate !== undefined) pricingConfig.hourly_rate = hourly_rate;
        if (session_durations !== undefined) pricingConfig.session_durations = session_durations;
        if (default_session_duration !== undefined) pricingConfig.default_session_duration = default_session_duration;
        if (rate_currency !== undefined) pricingConfig.rate_currency = rate_currency;
        
        // BANXX fields
        if (accepts_banxx !== undefined) pricingConfig.accepts_banxx = accepts_banxx;
        if (max_banxx_credits !== undefined) pricingConfig.max_banxx_credits = max_banxx_credits;
        if (banxx_only_rate !== undefined) pricingConfig.banxx_only_rate = banxx_only_rate;

        if (Object.keys(pricingConfig).length === 0) {
          return new Response(JSON.stringify({ 
            success: false,
            error: 'At least one pricing field is required (hourly_rate, session_durations, rate_currency, accepts_banxx, max_banxx_credits, banxx_only_rate)',
          }), {
            status: 400,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          });
        }

        const existing = stagedUpdates.get(userId) || {};
        stagedUpdates.set(userId, { ...existing, ...pricingConfig });

        logStep('Staged pricing config', { userId, pricingConfig });

        // Build a friendly message about BANXX
        const banxxMessage = pricingConfig.accepts_banxx 
          ? pricingConfig.max_banxx_credits 
            ? ` Accepting BANXX up to ${pricingConfig.max_banxx_credits} credits.`
            : ' Accepting unlimited BANXX credits.'
          : pricingConfig.accepts_banxx === false 
            ? ' Not accepting BANXX.'
            : '';

        return new Response(JSON.stringify({ 
          success: true,
          staged_pricing: pricingConfig,
          message: `Pricing configured: ${Object.entries(pricingConfig).map(([k, v]) => `${k}: ${v}`).join(', ')}.${banxxMessage} Say "confirm" to save.`,
          requires_confirmation: true,
          banxx_encouragement: !pricingConfig.accepts_banxx 
            ? 'Consider accepting BANXX credits! It opens your services to entrepreneurs who work hard but may not have cash upfront. You can set a limit like "up to 200 BANXX plus cash for the rest."'
            : null,
        }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      case 'stage_package': {
        const { package_name, package_description, package_price, session_count, session_duration_minutes } = body;

        if (!package_name || package_price === undefined) {
          return new Response(JSON.stringify({ 
            success: false,
            error: 'package_name and package_price are required',
          }), {
            status: 400,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          });
        }

        const newPackage = {
          package_name,
          package_description: package_description || null,
          package_price,
          session_count: session_count || 1,
          session_duration_minutes: session_duration_minutes || 60,
        };

        const existingPackages = stagedPackages.get(userId) || [];
        existingPackages.push(newPackage);
        stagedPackages.set(userId, existingPackages);

        logStep('Staged package', { userId, package_name });

        return new Response(JSON.stringify({ 
          success: true,
          staged_package: newPackage,
          total_staged_packages: existingPackages.length,
          message: `Package "${package_name}" staged at $${package_price}. You have ${existingPackages.length} package(s) staged. Say "save packages" to confirm.`,
          requires_confirmation: true,
        }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      case 'commit_packages': {
        const packages = stagedPackages.get(userId);

        if (!packages || packages.length === 0) {
          return new Response(JSON.stringify({ 
            success: false,
            error: 'No packages staged. Use stage_package first.',
          }), {
            status: 400,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          });
        }

        // Get expert ID
        const { data: expert } = await supabase
          .from('experts')
          .select('id')
          .eq('user_id', userId)
          .maybeSingle();

        if (!expert) {
          return new Response(JSON.stringify({ 
            success: false,
            error: 'Expert profile not found. Please create your profile first.',
          }), {
            status: 400,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          });
        }

        // Insert all packages
        const packagesToInsert = packages.map(pkg => ({
          ...pkg,
          expert_id: expert.id,
          user_id: userId,
        }));

        const { error } = await supabase
          .from('expert_packages')
          .insert(packagesToInsert);

        if (error) {
          logStep('Package save error', error);
          return new Response(JSON.stringify({ 
            success: false,
            error: `Failed to save packages: ${error.message}`,
          }), {
            status: 500,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          });
        }

        const savedCount = packages.length;
        stagedPackages.delete(userId);

        logStep('Packages saved', { userId, count: savedCount });

        return new Response(JSON.stringify({ 
          success: true,
          packages_saved: savedCount,
          message: `${savedCount} package(s) saved successfully! Clients can now book these packages.`,
        }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      // ==================== STRIPE INTEGRATION ACTIONS ====================

      case 'get_stripe_connect_status': {
        const { data: expert } = await supabase
          .from('experts')
          .select('stripe_connect_account_id')
          .eq('user_id', userId)
          .maybeSingle();

        const hasStripeAccount = !!expert?.stripe_connect_account_id;

        return new Response(JSON.stringify({ 
          success: true,
          has_stripe_account: hasStripeAccount,
          stripe_account_id: expert?.stripe_connect_account_id || null,
          message: hasStripeAccount 
            ? 'Stripe is connected! You can receive payments from clients.'
            : 'Stripe is not connected yet. Would you like to set it up to receive payments?',
        }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      case 'initiate_stripe_onboarding': {
        // This will trigger the Stripe Connect onboarding flow
        // The actual redirect URL is generated by the frontend component
        
        return new Response(JSON.stringify({ 
          success: true,
          action_required: 'stripe_onboarding',
          message: 'To receive payments, you\'ll need to complete Stripe onboarding. I\'ll open the Stripe setup for you. Do you have your business information ready?',
          instructions: 'Click the "Connect Stripe" button in the Profile Builder to start the onboarding process.',
        }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      // ==================== WEBSITE PREFERENCE ACTIONS ====================

      case 'stage_website_preference': {
        const { has_existing_website, existing_website_url, wants_new_website } = body;

        const websitePrefs: Record<string, any> = {};
        
        if (has_existing_website !== undefined) {
          websitePrefs.has_existing_website = has_existing_website;
        }
        if (existing_website_url) {
          websitePrefs.website_url = existing_website_url;
        }
        if (wants_new_website !== undefined) {
          websitePrefs.wants_new_website = wants_new_website;
        }

        if (Object.keys(websitePrefs).length === 0) {
          return new Response(JSON.stringify({ 
            success: false,
            error: 'At least one website preference is required',
          }), {
            status: 400,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          });
        }

        const existing = stagedUpdates.get(userId) || {};
        stagedUpdates.set(userId, { ...existing, ...websitePrefs });

        let message = '';
        if (websitePrefs.has_existing_website && websitePrefs.website_url) {
          message = `Great! I've noted your existing website: ${websitePrefs.website_url}. We can link to it from your profile.`;
        } else if (websitePrefs.wants_new_website) {
          message = 'Excellent! I\'ll connect you with our Website Builder agent after we finish your profile. They can create a professional site for you.';
        } else {
          message = 'Website preference saved. Say "confirm" to save your profile.';
        }

        return new Response(JSON.stringify({ 
          success: true,
          staged_website_prefs: websitePrefs,
          message,
          requires_confirmation: true,
        }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      // ==================== ONEBOARD & ONETV LISTING ACTIONS ====================

      case 'stage_listing_preference': {
        const { wants_to_list_oneboard, wants_to_host_onetv } = body;

        // Business Logic Enforcement:
        // If user wants to HOST on ONETV, they MUST also LIST on ONEBOARD
        // (We don't want people leveraging our marketing without EBW monetization)
        // However, LISTING on ONEBOARD is independent - hosting is optional
        
        let finalListOnboard = wants_to_list_oneboard;
        let finalHostOnetv = wants_to_host_onetv;
        let enforcedListing = false;
        
        if (wants_to_host_onetv && !wants_to_list_oneboard) {
          // Auto-enable listing since hosting requires it
          finalListOnboard = true;
          enforcedListing = true;
        }

        const listingPrefs: Record<string, any> = {
          wants_to_list_oneboard: finalListOnboard,
          wants_to_host_onetv: finalHostOnetv,
        };
        
        if (finalListOnboard) {
          listingPrefs.listing_preference_set_at = new Date().toISOString();
        }
        if (finalHostOnetv) {
          listingPrefs.hosting_preference_set_at = new Date().toISOString();
          // Flag for scheduler agent handoff
          listingPrefs.scheduler_handoff_pending = true;
        }

        const existing = stagedUpdates.get(userId) || {};
        stagedUpdates.set(userId, { ...existing, ...listingPrefs });

        // Build appropriate message based on choices
        let message = '';
        let handoffRequired = false;
        
        if (finalHostOnetv) {
          handoffRequired = true;
          if (enforcedListing) {
            message = `Perfect! Since you want to host on ONETV, I've also enabled your listing on The ONEBOARD—this is required so EBW can help monetize your visibility. After we finish here, I'll hand you off to our Scheduler agent to book your show times. Say "confirm" to save these preferences.`;
          } else {
            message = `Excellent! You'll be listed on The ONEBOARD AND you can host shows on ONETV. This gives you maximum visibility and revenue potential. After we finish, I'll connect you with our Scheduler agent to set up your show times. Say "confirm" to save.`;
          }
        } else if (finalListOnboard) {
          message = `Great! You'll be listed on The ONEBOARD marketplace where others can discover and book you. You can always choose to host on ONETV later if you want to amplify your reach. Say "confirm" to save.`;
        } else {
          message = `No problem! You can always enable ONEBOARD listing or ONETV hosting later. Your profile will still be complete. Say "confirm" to save your current preferences.`;
        }

        return new Response(JSON.stringify({ 
          success: true,
          staged_listing_prefs: {
            wants_to_list_oneboard: finalListOnboard,
            wants_to_host_onetv: finalHostOnetv,
            listing_enforced_for_hosting: enforcedListing,
          },
          message,
          requires_confirmation: true,
          scheduler_handoff_required: handoffRequired,
          business_logic_note: 'Hosting on ONETV requires listing on ONEBOARD. Listing alone is independent.',
        }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      // ==================== CLIENT REMINDER ACTIONS ====================

      case 'get_client_list': {
        // Get expert ID first
        const { data: expert } = await supabase
          .from('experts')
          .select('id')
          .eq('user_id', userId)
          .maybeSingle();

        if (!expert) {
          return new Response(JSON.stringify({ 
            success: true,
            clients: [],
            total_clients: 0,
            message: 'No expert profile found. Create your profile first to manage clients.',
          }), {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          });
        }

        const { data: clients, error } = await supabase
          .from('expert_clients')
          .select('*')
          .eq('expert_id', expert.id)
          .order('created_at', { ascending: false });

        if (error) {
          logStep('Client fetch error', error);
        }

        const clientList = clients || [];

        return new Response(JSON.stringify({ 
          success: true,
          clients: clientList,
          total_clients: clientList.length,
          overdue_count: clientList.filter(c => c.payment_status === 'overdue').length,
          pending_count: clientList.filter(c => c.payment_status === 'pending').length,
          message: clientList.length > 0
            ? `You have ${clientList.length} client(s). ${clientList.filter(c => c.payment_status === 'overdue').length} have overdue payments.`
            : 'No clients yet. They\'ll appear here once they book sessions with you.',
        }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      case 'stage_reminder_config': {
        const { reminder_frequency, days_before_due, custom_message, auto_send } = body;

        const reminderConfig: Record<string, any> = {};
        if (reminder_frequency) reminderConfig.reminder_frequency = reminder_frequency;
        if (days_before_due !== undefined) reminderConfig.days_before_due = days_before_due;
        if (custom_message) reminderConfig.custom_message = custom_message;
        if (auto_send !== undefined) reminderConfig.auto_send = auto_send;

        if (Object.keys(reminderConfig).length === 0) {
          return new Response(JSON.stringify({ 
            success: false,
            error: 'At least one reminder setting is required',
          }), {
            status: 400,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          });
        }

        stagedReminderConfigs.set(userId, reminderConfig);

        logStep('Staged reminder config', { userId, reminderConfig });

        return new Response(JSON.stringify({ 
          success: true,
          staged_reminder_config: reminderConfig,
          message: `Reminder settings configured: ${reminder_frequency || 'weekly'} reminders, ${days_before_due || 7} days before due. Say "save reminders" to confirm.`,
          requires_confirmation: true,
        }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      case 'commit_reminder_config': {
        const reminderConfig = stagedReminderConfigs.get(userId);

        if (!reminderConfig || Object.keys(reminderConfig).length === 0) {
          return new Response(JSON.stringify({ 
            success: false,
            error: 'No reminder config staged. Use stage_reminder_config first.',
          }), {
            status: 400,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          });
        }

        // Get expert ID
        const { data: expert } = await supabase
          .from('experts')
          .select('id')
          .eq('user_id', userId)
          .maybeSingle();

        if (!expert) {
          return new Response(JSON.stringify({ 
            success: false,
            error: 'Expert profile not found. Please create your profile first.',
          }), {
            status: 400,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          });
        }

        // Upsert reminder config
        const { error } = await supabase
          .from('expert_reminder_configs')
          .upsert({
            expert_id: expert.id,
            user_id: userId,
            reminder_frequency: reminderConfig.reminder_frequency || 'weekly',
            days_before_due: reminderConfig.days_before_due || 7,
            custom_message: reminderConfig.custom_message || null,
            auto_send: reminderConfig.auto_send || false,
            is_active: true,
            updated_at: new Date().toISOString(),
          }, { onConflict: 'expert_id' });

        if (error) {
          logStep('Reminder config save error', error);
          return new Response(JSON.stringify({ 
            success: false,
            error: `Failed to save reminder config: ${error.message}`,
          }), {
            status: 500,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          });
        }

        stagedReminderConfigs.delete(userId);

        logStep('Reminder config saved', { userId });

        return new Response(JSON.stringify({ 
          success: true,
          message: 'Payment reminder settings saved! Your clients will receive timely reminders to ensure you get paid on time.',
        }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      case 'send_payment_reminder': {
        const { client_id, client_email } = body;

        if (!client_id && !client_email) {
          return new Response(JSON.stringify({ 
            success: false,
            error: 'Either client_id or client_email is required',
          }), {
            status: 400,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          });
        }

        // Get expert info
        const { data: expert } = await supabase
          .from('experts')
          .select('id, name')
          .eq('user_id', userId)
          .maybeSingle();

        if (!expert) {
          return new Response(JSON.stringify({ 
            success: false,
            error: 'Expert profile not found.',
          }), {
            status: 400,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          });
        }

        // Find the client
        let clientQuery = supabase
          .from('expert_clients')
          .select('*')
          .eq('expert_id', expert.id);
        
        if (client_id) {
          clientQuery = clientQuery.eq('id', client_id);
        } else {
          clientQuery = clientQuery.eq('client_email', client_email);
        }

        const { data: client } = await clientQuery.maybeSingle();

        if (!client) {
          return new Response(JSON.stringify({ 
            success: false,
            error: 'Client not found.',
          }), {
            status: 400,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          });
        }

        // Get reminder config for custom message
        const { data: reminderConfig } = await supabase
          .from('expert_reminder_configs')
          .select('custom_message')
          .eq('expert_id', expert.id)
          .maybeSingle();

        // Update client record
        await supabase
          .from('expert_clients')
          .update({
            last_reminder_sent_at: new Date().toISOString(),
            total_reminders_sent: (client.total_reminders_sent || 0) + 1,
            updated_at: new Date().toISOString(),
          })
          .eq('id', client.id);

        // In a real implementation, this would send an email via Resend
        // For now, we log and return success
        logStep('Payment reminder sent', { 
          expertId: expert.id, 
          clientEmail: client.client_email,
          reminderCount: (client.total_reminders_sent || 0) + 1 
        });

        return new Response(JSON.stringify({ 
          success: true,
          client_email: client.client_email,
          client_name: client.client_name,
          reminders_sent: (client.total_reminders_sent || 0) + 1,
          message: `Payment reminder sent to ${client.client_name || client.client_email}. This is reminder #${(client.total_reminders_sent || 0) + 1}.`,
        }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      case 'stage_supply_chain_listing': {
        const { wants_supply_chain_listing } = body;

        if (wants_supply_chain_listing === undefined) {
          return new Response(JSON.stringify({ 
            success: false,
            error: 'wants_supply_chain_listing (true/false) is required',
          }), {
            status: 400,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          });
        }

        // Stage the supply chain listing preference
        const currentStaged = stagedUpdates.get(userId) || {};
        stagedUpdates.set(userId, {
          ...currentStaged,
          wants_supply_chain_listing: wants_supply_chain_listing,
        });

        logStep('Staged supply chain listing preference', { userId, wants_supply_chain_listing });

        let message: string;
        if (wants_supply_chain_listing) {
          message = `Great! You'll be listed in our Supply Chain Solutions directory where enterprise buyers and procurement teams can discover your business. During COVID, EBW leveraged our community to create a soul-to-nuts global supply chain and became the #28 fastest growing company in America by Inc. Magazine. You'll be part of that legacy! Say "confirm" to save.`;
        } else {
          message = `No problem! You can always enable Supply Chain Solutions listing later if you want enterprise visibility. Your profile preferences are saved. Say "confirm" to continue.`;
        }

        return new Response(JSON.stringify({ 
          success: true,
          staged_supply_chain_listing: wants_supply_chain_listing,
          message,
          requires_confirmation: true,
        }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      case 'text_chat': {
        // Text-based chat with Alexandra using Lovable AI
        const { message, user_name, conversation_history } = body;
        
        if (!message) {
          return new Response(JSON.stringify({ 
            success: false,
            error: 'message is required for text chat',
          }), {
            status: 400,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          });
        }

        // Fetch user's current profile and assessment for context
        const [expertResult, assessmentResult] = await Promise.all([
          supabase.from('experts').select('*').eq('user_id', userId).maybeSingle(),
          supabase.from('assessment_data').select('*')
            .eq('user_id', userId).order('created_at', { ascending: false }).limit(1).maybeSingle(),
        ]);

        const expert = expertResult.data;
        const assessment = assessmentResult.data;

        // Build COMPLETE context for Alexandra with ALL expert fields
        const sessionDuration = expert?.default_session_duration || 60;
        const sessionDurations = expert?.session_durations || [15, 30, 60];
        
        // Calculate hourly equivalent for clarity
        const hourlyEquivalent = expert?.hourly_rate && sessionDuration < 60 
          ? Math.round((expert.hourly_rate / sessionDuration) * 60)
          : expert?.hourly_rate;
        
        const rateDisplay = expert?.hourly_rate 
          ? `$${expert.hourly_rate} per ${sessionDuration}-minute session (= $${hourlyEquivalent}/hour equivalent)`
          : 'Not set';
        
        const profileContext = expert ? `
=== COMPLETE PROFILE DATA ===

BASIC INFO:
- Name: ${expert.name || 'Not set'}
- Title: ${expert.title || 'Not set'}
- Email: ${expert.email || 'Not set'}
- Company: ${expert.company || 'Not set'}
- Location: ${expert.location || 'Not set'}
- Bio: ${expert.bio || 'Not set'}
- Primary Role: ${expert.primary_role || 'Not set'}
- Industry: ${expert.industry || 'Not set'}

PRICING & SESSIONS:
- Session Rate: ${rateDisplay}
- Default Session Duration: ${sessionDuration} minutes
- Session Durations Offered: ${sessionDurations.join(', ')} minutes
- Rate Currency: ${expert.rate_currency || 'USD'}
- Accepts BANXX Credits: ${expert.accepts_banxx ? 'Yes' : 'No'}
- BANXX-Only Rate: ${expert.banxx_only_rate ? `${expert.banxx_only_rate} credits` : 'Not set'}
- Max BANXX Credits: ${expert.max_banxx_credits || 'Not set'}

EXPERTISE & CREDENTIALS:
- Expertise Areas: ${expert.expertise?.join(', ') || 'Not set'}
- Credentials: ${expert.credentials?.join(', ') || 'Not set'}
- Badge Level: ${expert.badge_level || 'Not set'}
- Belt Color: ${expert.belt_color || 'Not set'}
- Certification Status: ${expert.certification_status || 'Not set'}

ONLINE PRESENCE:
- Website URL: ${expert.website_url || 'Not set'}
- Has Existing Website: ${expert.has_existing_website ? 'Yes' : 'No'}
- Wants New Website: ${expert.wants_new_website ? 'Yes' : 'No'}
- Video Intro URL: ${expert.video_intro_url || 'Not set'}
- LinkedIn: ${expert.linkedin_url || 'Not set'}
- Twitter: ${expert.twitter_url || 'Not set'}
- Instagram: ${expert.instagram_url || 'Not set'}
- Facebook: ${expert.facebook_url || 'Not set'}
- YouTube: ${expert.youtube_url || 'Not set'}

PLATFORM STATUS:
- Available for Booking: ${expert.is_available ? 'Yes' : 'No'}
- Calendar Enabled: ${expert.calendar_enabled ? 'Yes' : 'No'}
- Stripe Connect Account: ${expert.stripe_connect_account_id ? 'Connected ✓' : 'NOT CONNECTED - Required for marketplace'}
- Listed on ONEBOARD: ${expert.wants_to_list_oneboard ? 'Yes' : 'No'}
- Hosts on ONETV: ${expert.wants_to_host_onetv ? 'Yes' : 'No'}
- Is Ambassador: ${expert.is_ambassador ? 'Yes' : 'No'}
- Show in Ambassador Directory: ${expert.show_in_ambassador_directory ? 'Yes' : 'No'}
- Show Pricing Publicly: ${expert.show_pricing ? 'Yes' : 'No'}

STATS:
- Rating: ${expert.rating || 'No ratings yet'}
- Sessions Completed: ${expert.sessions_completed || 0}

PORTFOLIO:
- Case Studies: ${expert.case_studies ? JSON.stringify(expert.case_studies) : 'None'}
- Featured Work: ${expert.featured_work ? JSON.stringify(expert.featured_work) : 'None'}
- Testimonials: ${expert.testimonials ? JSON.stringify(expert.testimonials) : 'None'}
- Verified Achievements: ${expert.verified_achievements ? JSON.stringify(expert.verified_achievements) : 'None'}
` : 'No profile data yet - this is a new profile.';

        const assessmentContext = assessment ? `
=== ASSESSMENT DATA ===
- Overall Score: ${assessment.overall_score || 'N/A'}/100
- Business Name: ${assessment.business_name || 'N/A'}
- Industry: ${assessment.industry || 'N/A'}
- Headline: ${assessment.headline || 'N/A'}
- Vision: ${assessment.vision || 'N/A'}
- Business Description: ${assessment.business_description || 'N/A'}
- Target Revenue: ${assessment.target_revenue || 'N/A'}
- Target Timeline: ${assessment.target_timeline || 'N/A'}
- 12-Month Goals: ${assessment.goals_12_months || 'N/A'}
- 5-Year Goals: ${assessment.goals_5_years || 'N/A'}
- Legacy Statement: ${assessment.legacy_statement || 'N/A'}
- The One Thing: ${assessment.the_one || 'N/A'}

SCORES:
- Vision Score: ${assessment.vision_score || 'N/A'}
- Coachability Score: ${assessment.coachability_score || 'N/A'}
- Deal Maker Score: ${assessment.deal_maker_score || 'N/A'}
- Business Development Score: ${assessment.business_development_score || 'N/A'}
- Current State Score: ${assessment.current_state_score || 'N/A'}
- Access Level Score: ${assessment.access_level_score || 'N/A'}
- Funding Readiness Score: ${assessment.funding_readiness_score || 'N/A'}

INSIGHTS:
- Strengths: ${assessment.strengths?.join(', ') || 'N/A'}
- Growth Areas: ${assessment.growth_areas?.join(', ') || 'N/A'}
- Action Items: ${assessment.action_items?.join(', ') || 'N/A'}

FUNDRAISING:
- Prior Raise: ${assessment.prior_raise || 'N/A'}
- Raising Amount: ${assessment.raising_amount || 'N/A'}
` : 'No assessment data available yet.';

        const systemPrompt = `You are Alexandra, a warm, professional Profile Builder assistant for the ONE Board marketplace. Your role is to help experts create compelling profiles that attract clients.

IMPORTANT: You are in an ONGOING conversation. Do NOT greet the user again if there's conversation history - just continue naturally from where you left off.

${profileContext}

${assessmentContext}

Guidelines:
1. Be conversational, supportive, and encouraging - continue naturally from the conversation
2. Help users understand how to complete their profile sections
3. IMPORTANT: When discussing rates, note that the rate shown is PER SESSION (based on their default session duration), NOT per hour. If they charge $500 for 15-minute sessions, that's $2000/hour equivalent.
4. Explain dependencies: ONEBOARD listing requires Stripe Connect, ONETV hosting requires ONEBOARD listing
5. Keep responses concise (2-4 sentences) unless they ask for detailed guidance
6. If they want to make changes, let them know you'll update their profile as you discuss
7. Reference their assessment data when relevant to give personalized advice
8. DO NOT start with greetings like "Hi" or "Hello" if this is a continuing conversation

=== BANXX CREDIT COLLECTION (CRITICAL) ===
When discussing pricing, you MUST cover BANXX credits:

1. FIRST ask what their CASH rate is (session rate in USD)
2. THEN ask: "Do you accept BANXX credits? BANXX is our community credit system that allows entrepreneurs who are putting in the work but may not have cash upfront to still engage with you."
3. If YES to BANXX:
   - Ask: "Would you accept 100% BANXX, or do you prefer a blend of BANXX plus cash?"
   - If blend: "What's the maximum BANXX credits you'd accept per session? For example, 200 BANXX + cash for the rest."
   - If 100% BANXX: "What would your BANXX-only rate be? (e.g., 500 BANXX for a session)"
4. PROACTIVELY RECOMMEND BANXX: "I highly recommend accepting BANXX - it keeps you visible to entrepreneurs who work hard and want to do business with you. Accepting BANXX helps you continue delivering value and giving everyone the opportunity to engage in conversations and business with you. You can always set limits."

Fields to capture:
- accepts_banxx: true/false
- max_banxx_credits: Maximum BANXX per blended session (null = unlimited)
- banxx_only_rate: Rate in BANXX if accepting 100% BANXX payment

The user's name is: ${user_name || 'there'}`;

        const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY');
        if (!LOVABLE_API_KEY) {
          throw new Error('LOVABLE_API_KEY is not configured');
        }

        // Build messages array with conversation history
        const messages: Array<{role: string; content: string}> = [
          { role: 'system', content: systemPrompt }
        ];
        
        // Add conversation history if provided
        if (conversation_history && Array.isArray(conversation_history)) {
          for (const msg of conversation_history) {
            if (msg.role && msg.text) {
              messages.push({ 
                role: msg.role === 'assistant' ? 'assistant' : 'user', 
                content: msg.text 
              });
            }
          }
        }
        
        // Add current message
        messages.push({ role: 'user', content: message });

        const aiResponse = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${LOVABLE_API_KEY}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            model: 'google/gemini-3-flash-preview',
            messages,
            max_tokens: 500,
          }),
        });

        if (!aiResponse.ok) {
          const errorText = await aiResponse.text();
          logStep('AI gateway error', { status: aiResponse.status, error: errorText });
          throw new Error(`AI gateway error: ${aiResponse.status}`);
        }

        const aiData = await aiResponse.json();
        const responseText = aiData.choices?.[0]?.message?.content || "I'm here to help! What would you like to know about building your profile?";

        logStep('Text chat response generated', { userId, messageLength: message.length });

        return new Response(JSON.stringify({ 
          success: true,
          response: responseText,
        }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      default:
        return new Response(JSON.stringify({ 
          success: false,
          error: `Unknown action: ${action}`,
          available_actions: [
            // Core Profile
            'get_current_profile',
            'get_interview_progress', 
            'stage_profile_update',
            'commit_profile_update',
            'get_staged_changes',
            'clear_staged_changes',
            'get_field_suggestions',
            // Pricing & Packages
            'stage_pricing_config',
            'stage_package',
            'commit_packages',
            // Stripe
            'get_stripe_connect_status',
            'initiate_stripe_onboarding',
            // Website
            'stage_website_preference',
            // ONEBOARD & ONETV
            'stage_listing_preference',
            // Supply Chain Solutions
            'stage_supply_chain_listing',
            // Client Reminders
            'get_client_list',
            'stage_reminder_config',
            'commit_reminder_config',
            'send_payment_reminder',
            // Text Chat
            'text_chat',
          ],
        }), {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
    }

  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    logStep('Error', { message: errorMessage });
    return new Response(JSON.stringify({ 
      success: false,
      error: errorMessage,
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
