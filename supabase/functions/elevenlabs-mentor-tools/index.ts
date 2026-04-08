import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const logStep = (step: string, details?: any) => {
  console.log(`[elevenlabs-mentor-tools] ${step}`, details ? JSON.stringify(details) : '');
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const body = await req.json();
    logStep('Received request', { action: body.action, user_id: body.user_id });

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Route based on action
    const action = body.action || 'get_user_context';

    switch (action) {
      case 'get_user_context': {
        // Get comprehensive user context for the AI agent
        const userId = body.user_id;
        
        if (!userId) {
          return new Response(JSON.stringify({ 
            error: 'user_id is required',
            success: false 
          }), {
            status: 400,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          });
        }

        // Fetch user data in parallel
        const [profileResult, assessmentResult, networkProfileResult, walletResult] = await Promise.all([
          supabase.from('profiles').select('*').eq('id', userId).single(),
          supabase.from('assessment_data').select('*').eq('user_id', userId).order('created_at', { ascending: false }).limit(1).single(),
          supabase.from('network_profiles').select('*').eq('user_id', userId).single(),
          supabase.from('wallet_balances').select('*').eq('user_id', userId).single(),
        ]);

        const profile = profileResult.data;
        const assessment = assessmentResult.data;
        const networkProfile = networkProfileResult.data;
        const wallet = walletResult.data;

        // Build context summary
        const context = {
          success: true,
          user: {
            name: profile?.full_name || 'Member',
            email: profile?.email,
            is_ambassador: profile?.is_ambassador || false,
            member_since: profile?.created_at,
          },
          business: assessment ? {
            business_name: assessment.business_name,
            industry: assessment.industry,
            headline: assessment.headline,
            description: assessment.business_description,
            vision: assessment.vision,
            goals_12_months: assessment.goals_12_months,
            goals_5_years: assessment.goals_5_years,
            target_revenue: assessment.target_revenue,
            raising_amount: assessment.raising_amount,
            location: assessment.location,
            website: assessment.website_url,
          } : null,
          scores: assessment ? {
            overall: assessment.overall_score,
            vision: assessment.vision_score,
            funding_readiness: assessment.funding_readiness_score,
            business_development: assessment.business_development_score,
            deal_maker: assessment.deal_maker_score,
            coachability: assessment.coachability_score,
          } : null,
          growth: assessment ? {
            strengths: assessment.strengths,
            growth_areas: assessment.growth_areas,
            action_items: assessment.action_items,
          } : null,
          progression: {
            badge_level: networkProfile?.badge_level || 'emerging',
            belt_color: networkProfile?.belt_color || 'white',
            membership_tier: networkProfile?.membership_tier || 'free',
          },
          wallet: {
            credits: wallet?.credits || 0,
            lifetime_credits: wallet?.lifetime_credits || 0,
          },
          expertise: networkProfile?.expertise || [],
          interests: networkProfile?.interests || [],
          looking_for: networkProfile?.looking_for || [],
          can_offer: networkProfile?.can_offer || [],
        };

        logStep('Returning user context', { userId, hasAssessment: !!assessment });

        return new Response(JSON.stringify(context), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      case 'update_profile': {
        // Allow agent to update user profile fields
        const { user_id, updates } = body;
        
        if (!user_id || !updates) {
          return new Response(JSON.stringify({ 
            error: 'user_id and updates are required',
            success: false 
          }), {
            status: 400,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          });
        }

        // Only allow specific fields to be updated
        const allowedFields = ['bio', 'expertise', 'interests', 'looking_for', 'can_offer', 'display_name'];
        const safeUpdates: Record<string, any> = {};
        
        for (const field of allowedFields) {
          if (updates[field] !== undefined) {
            safeUpdates[field] = updates[field];
          }
        }

        if (Object.keys(safeUpdates).length === 0) {
          return new Response(JSON.stringify({ 
            error: 'No valid fields to update',
            success: false 
          }), {
            status: 400,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          });
        }

        safeUpdates.updated_at = new Date().toISOString();

        const { error } = await supabase
          .from('network_profiles')
          .update(safeUpdates)
          .eq('user_id', user_id);

        if (error) {
          logStep('Update error', error);
          return new Response(JSON.stringify({ 
            error: error.message,
            success: false 
          }), {
            status: 500,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          });
        }

        logStep('Profile updated', { userId: user_id, fields: Object.keys(safeUpdates) });

        return new Response(JSON.stringify({ 
          success: true,
          message: 'Profile updated successfully',
          updated_fields: Object.keys(safeUpdates)
        }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      case 'get_ecosystem_links': {
        // Return all ecosystem navigation links
        const links = {
          success: true,
          links: {
            dashboard: '/dashboard',
            wallet: '/wallet',
            builder: '/builder',
            university: '/university',
            'one-board': '/one-board',
            blueprint: '/blueprint',
            network: '/network',
            pricing: '/pricing',
            assessment: '/assessment',
            accountability: '/accountability',
            events: '/events',
            gallery: '/gallery',
            'about-us': '/about-us',
            solutions: '/solutions',
            'get-started': '/get-started',
            promise: '/promise',
          },
          university_colleges: {
            vision: '/university/vision',
            fundamentals: '/university/fundamentals',
            growth: '/university/growth',
            funding: '/university/funding',
            leadership: '/university/leadership',
            network: '/university/network',
            wealth: '/university/wealth',
          }
        };

        return new Response(JSON.stringify(links), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      default:
        return new Response(JSON.stringify({ 
          error: `Unknown action: ${action}`,
          success: false,
          available_actions: ['get_user_context', 'update_profile', 'get_ecosystem_links']
        }), {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
    }

  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    logStep('Error', { message: errorMessage });
    return new Response(JSON.stringify({ 
      error: errorMessage,
      success: false 
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
