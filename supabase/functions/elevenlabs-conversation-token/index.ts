import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// ============================================
// Agent IDs and Roles
// ============================================
// Voice configuration is managed entirely in ElevenLabs.
// Lovable owns: agent role, permissions, tools, data
// ElevenLabs owns: voice, persona delivery, tone
// ============================================
const AGENTS = {
  mentor_iv: {
    id: 'agent_0301kewrmdnaet393ccdtw06zcwb',
    role: 'MentorIV',
  },
  julia: {
    id: 'agent_1001kemcs420fq6vg542df2h8xev',
    role: 'Julia',
  },
  // Alexandra — Profile Builder EBW.ONE Expert Agent
  // ElevenLabs Voice ID (reference only): eYxHOLcOa7pIqTGNCTzh
  profile_builder: {
    id: 'agent_4001ken37v3cepbvthpv0q21j3ey', // Alexandra's agent ID
    role: 'ProfileBuilder',
  },
  // Claire — Accountability Partner EBW.ONE Expert Agent
  // Voice configured in ElevenLabs dashboard
  accountability: {
    id: 'agent_6401ken69sjmewqahrx97feswabx', // Claire's agent ID
    role: 'AccountabilityPartner',
  },
  // IV — The Translation Lens EBW.ONE Expert Agent
  // Neutral interpreter for alignment, readiness, and timing
  iv_translator: {
    id: 'agent_8101ket6tt2rf4tb1hz3dpk9gs56',
    role: 'TranslationLens',
  },
  money_mentor: {
    id: 'MONEY_MENTOR_AGENT_ID', // TODO: Replace with actual agent ID
    role: 'MoneyMentor',
  },
  cash_machine: {
    id: 'CASH_MACHINE_AGENT_ID', // TODO: Replace with actual agent ID
    role: 'CashMachine',
  },
  // IV Modes - Gateway-routed voice agents
  clarity_mode: {
    id: 'agent_0301kewrmdnaet393ccdtw06zcwb', // Uses Mentor IV for now
    role: 'ClarityMode',
  },
  earn_mode: {
    id: 'agent_0301kewrmdnaet393ccdtw06zcwb', // Uses Mentor IV for now
    role: 'EarnMode',
  },
  customer_mode: {
    id: 'agent_0301kewrmdnaet393ccdtw06zcwb', // Uses Mentor IV for now
    role: 'CustomerMode',
  },
  pitch_mode: {
    id: 'agent_0301kewrmdnaet393ccdtw06zcwb', // Uses Mentor IV for now
    role: 'PitchMode',
  },
} as const;

type AgentKey = keyof typeof AGENTS;

interface SessionContext {
  session: {
    sessionId: string;
    agentRole: string;
    createdAt: string;
  };
  user: {
    userId: string;
    displayName: string | null;
    timezone: string | null;
    permissions: string[];
  };
  ebw: {
    level: number;
    badge: string | null;
    currentFocus: string | null;
    nextMilestone: string | null;
    lastAction: string | null;
  };
  safety: {
    requireExplicitSaveConfirmation: boolean;
    neverInventMetrics: boolean;
    previewThenCommit: boolean;
  };
  routingHints: {
    firstToolCall: string;
    draftTool: string;
    saveTool: string;
  };
}

// Generate routing hints based on agent role
function getRoutingHints(agentRole: string): SessionContext['routingHints'] {
  switch (agentRole) {
    case 'ProfileBuilder':
      return {
        firstToolCall: 'get_current_profile',
        draftTool: 'stage_profile_update',
        saveTool: 'commit_profile_update',
      };
    case 'AccountabilityPartner':
      return {
        firstToolCall: 'get_active_goal',
        draftTool: 'stage_commitment_update',
        saveTool: 'commit_commitment_update',
      };
    case 'TranslationLens':
      // IV is READ-ONLY - no draft or save tools
      return {
        firstToolCall: 'get_user_context',
        draftTool: 'none', // IV does not modify data
        saveTool: 'none',  // IV does not modify data
      };
    case 'MoneyMentor':
      return {
        firstToolCall: 'get_financial_assumptions_summary',
        draftTool: 'stage_financial_model',
        saveTool: 'commit_financial_model',
      };
    case 'CashMachine':
      return {
        firstToolCall: 'get_revenue_snapshot',
        draftTool: 'stage_earnings_plan',
        saveTool: 'commit_earnings_plan',
      };
    // IV Modes - Gateway-routed voice agents
    case 'ClarityMode':
      return {
        firstToolCall: 'get_clarity_context',
        draftTool: 'none',
        saveTool: 'none',
      };
    case 'EarnMode':
      return {
        firstToolCall: 'get_earnings_context',
        draftTool: 'stage_earnings_plan',
        saveTool: 'commit_earnings_plan',
      };
    case 'CustomerMode':
      return {
        firstToolCall: 'get_customer_context',
        draftTool: 'stage_customer_plan',
        saveTool: 'commit_customer_plan',
      };
    case 'PitchMode':
      return {
        firstToolCall: 'get_pitch_context',
        draftTool: 'stage_pitch_deck',
        saveTool: 'commit_pitch_deck',
      };
    default:
      return {
        firstToolCall: 'get_user_context',
        draftTool: 'stage_changes',
        saveTool: 'commit_changes',
      };
  }
}

// Map belt color to numeric level
function getBeltLevel(beltColor: string | null): number {
  const levels: Record<string, number> = {
    white: 1,
    yellow: 2,
    orange: 3,
    green: 4,
    blue: 5,
    purple: 6,
    black: 7,
  };
  return levels[beltColor || 'white'] || 1;
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const ELEVENLABS_API_KEY = Deno.env.get('ELEVENLABS_API_KEY');
    const SUPABASE_URL = Deno.env.get('SUPABASE_URL');
    const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
    
    if (!ELEVENLABS_API_KEY) {
      console.error('ELEVENLABS_API_KEY not configured');
      return new Response(
        JSON.stringify({ error: 'ElevenLabs API key not configured' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Parse request body
    let agentKey: AgentKey = 'mentor_iv';
    let userId: string | null = null;
    let customAgentId: string | null = null;
    
    try {
      const body = await req.json();
      
      // Support direct agent ID or agent key
      if (body.agentId) {
        customAgentId = body.agentId;
        // Try to find matching agent key
        for (const [key, config] of Object.entries(AGENTS)) {
          if (config.id === body.agentId) {
            agentKey = key as AgentKey;
            break;
          }
        }
      } else if (body.agent && body.agent in AGENTS) {
        agentKey = body.agent as AgentKey;
      }
      
      userId = body.userId || null;
    } catch {
      // No body or invalid JSON, use defaults
    }

    const agentConfig = AGENTS[agentKey];
    const agentId = customAgentId || agentConfig.id;
    const agentRole = agentConfig.role;

    console.log('Fetching conversation token for agent:', agentId, 'role:', agentRole);

    // Fetch ElevenLabs token
    const tokenResponse = await fetch(
      `https://api.elevenlabs.io/v1/convai/conversation/token?agent_id=${agentId}`,
      {
        method: 'GET',
        headers: {
          'xi-api-key': ELEVENLABS_API_KEY,
        },
      }
    );

    if (!tokenResponse.ok) {
      const errorText = await tokenResponse.text();
      console.error('ElevenLabs API error:', tokenResponse.status, errorText);
      return new Response(
        JSON.stringify({ error: 'Failed to get conversation token', details: errorText }),
        { status: tokenResponse.status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const tokenData = await tokenResponse.json();
    const sessionId = `s_${crypto.randomUUID().slice(0, 8)}`;

    // Build session context
    let sessionContext: SessionContext = {
      session: {
        sessionId,
        agentRole,
        createdAt: new Date().toISOString(),
      },
      user: {
        userId: userId || 'anonymous',
        displayName: null,
        timezone: null,
        permissions: [],
      },
      ebw: {
        level: 1,
        badge: null,
        currentFocus: null,
        nextMilestone: null,
        lastAction: null,
      },
      safety: {
        requireExplicitSaveConfirmation: true,
        neverInventMetrics: true,
        previewThenCommit: true,
      },
      routingHints: getRoutingHints(agentRole),
    };

    // If we have a userId and Supabase config, fetch user context
    if (userId && SUPABASE_URL && SUPABASE_SERVICE_ROLE_KEY) {
      try {
        const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);
        
        // Fetch profile and network profile in parallel
        const [profileResult, networkProfileResult, lastSessionResult] = await Promise.all([
          supabase.from('profiles').select('full_name, email').eq('id', userId).single(),
          supabase.from('network_profiles').select('display_name, belt_color, badge_level, timezone, membership_tier').eq('user_id', userId).single(),
          supabase.from('agent_sessions').select('agent_type, session_outcome, created_at').eq('user_id', userId).order('created_at', { ascending: false }).limit(1).single(),
        ]);

        const profile = profileResult.data;
        const networkProfile = networkProfileResult.data;
        const lastSession = lastSessionResult.data;

        // Update user context
        sessionContext.user.displayName = networkProfile?.display_name || profile?.full_name || null;
        sessionContext.user.timezone = networkProfile?.timezone || null;
        
        // Set permissions based on membership
        const tier = networkProfile?.membership_tier;
        if (tier) {
          sessionContext.user.permissions = ['profile:read', 'profile:write'];
          if (tier === 'premium' || tier === 'enterprise') {
            sessionContext.user.permissions.push('profile:publish', 'analytics:view');
          }
        }

        // Update EBW context
        sessionContext.ebw.level = getBeltLevel(networkProfile?.belt_color);
        sessionContext.ebw.badge = networkProfile?.badge_level || null;
        
        // Set focus based on agent and user state
        if (agentRole === 'ProfileBuilder') {
          sessionContext.ebw.currentFocus = 'Complete and publish ONE Board profile';
          sessionContext.ebw.nextMilestone = 'Profile live on ONE Board';
        } else if (agentRole === 'AccountabilityPartner') {
          sessionContext.ebw.currentFocus = 'Follow-through on commitments';
          sessionContext.ebw.nextMilestone = 'Complete agreed actions by their deadlines';
        } else if (agentRole === 'TranslationLens') {
          sessionContext.ebw.currentFocus = 'Understand alignment and readiness signals';
          sessionContext.ebw.nextMilestone = 'Clarity before connection';
        }

        // Set last action from previous session
        if (lastSession) {
          sessionContext.ebw.lastAction = `${lastSession.agent_type} session: ${lastSession.session_outcome || 'completed'}`;
        }

        console.log('Built session context for user:', userId, 'level:', sessionContext.ebw.level);
      } catch (dbError) {
        console.error('Error fetching user context:', dbError);
        // Continue with default context
      }
    }

    console.log('Successfully obtained conversation token with session context');

    return new Response(
      JSON.stringify({ 
        token: tokenData.token,
        sessionContext,
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error: unknown) {
    console.error('Error in elevenlabs-conversation-token:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return new Response(
      JSON.stringify({ error: errorMessage }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
