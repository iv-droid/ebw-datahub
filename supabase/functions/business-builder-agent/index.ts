/**
 * Business Builder Agent
 * Conversational onboarding flow that creates business_config from natural dialogue
 */

import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Onboarding question flow
const ONBOARDING_STEPS = [
  {
    step: 'business_name',
    question: "Let's get started! What's the name of your business?",
    field: 'business_name',
  },
  {
    step: 'business_type',
    question: "Great! What type of business is {business_name}? (saas, services, real_estate, membership, manufacturing, logistics, retail)",
    field: 'business_type',
    options: ['saas', 'services', 'real_estate', 'membership', 'manufacturing', 'logistics', 'retail'],
  },
  {
    step: 'revenue_model',
    question: "How do you generate revenue? (subscription, one_time, transaction_fee, hybrid)",
    field: 'revenue_model',
    options: ['subscription', 'one_time', 'transaction_fee', 'hybrid'],
  },
  {
    step: 'business_stage',
    question: "What stage is your business at? (idea, pre_revenue, early_revenue, growth, scale)",
    field: 'business_stage',
    options: ['idea', 'pre_revenue', 'early_revenue', 'growth', 'scale'],
  },
  {
    step: 'primary_goal',
    question: "What's your primary goal right now? (growth, profitability, capital_raise, exit)",
    field: 'primary_goal',
    options: ['growth', 'profitability', 'capital_raise', 'exit'],
  },
  {
    step: 'current_metrics',
    question: "Tell me about your current traction. How many users/customers do you have, and what's your monthly revenue (if any)?",
    field: 'current_metrics',
  },
  {
    step: 'target_outcome',
    question: "What's your target? What ARR do you want to reach and by when? (e.g., '$1M ARR in 18 months')",
    field: 'target_outcome',
  },
];

// Default assumptions by business type
const DEFAULT_ASSUMPTIONS: Record<string, any> = {
  saas: {
    growth_rate_monthly: 0.10,
    churn_rate_monthly: 0.05,
    arpu: 49,
    fixed_costs_monthly: 50000,
    variable_cost_per_user: 2.5,
    starting_users: 100,
    projection_months: 36,
  },
  services: {
    growth_rate_monthly: 0.08,
    churn_rate_monthly: 0.03,
    arpu: 500,
    fixed_costs_monthly: 30000,
    variable_cost_per_user: 50,
    starting_users: 20,
    projection_months: 36,
  },
  real_estate: {
    growth_rate_monthly: 0.05,
    churn_rate_monthly: 0.02,
    arpu: 2000,
    fixed_costs_monthly: 100000,
    variable_cost_per_user: 200,
    starting_users: 10,
    projection_months: 36,
  },
  membership: {
    growth_rate_monthly: 0.12,
    churn_rate_monthly: 0.08,
    arpu: 29,
    fixed_costs_monthly: 20000,
    variable_cost_per_user: 3,
    starting_users: 500,
    projection_months: 36,
  },
  manufacturing: {
    growth_rate_monthly: 0.06,
    churn_rate_monthly: 0.02,
    arpu: 5000,
    fixed_costs_monthly: 200000,
    variable_cost_per_user: 1000,
    starting_users: 5,
    projection_months: 36,
  },
  logistics: {
    growth_rate_monthly: 0.07,
    churn_rate_monthly: 0.03,
    arpu: 1500,
    fixed_costs_monthly: 150000,
    variable_cost_per_user: 300,
    starting_users: 15,
    projection_months: 36,
  },
  retail: {
    growth_rate_monthly: 0.08,
    churn_rate_monthly: 0.10,
    arpu: 75,
    fixed_costs_monthly: 40000,
    variable_cost_per_user: 15,
    starting_users: 200,
    projection_months: 36,
  },
};

serve(async (req) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  // DEPRECATION WARNING - Log on every request
  console.warn("[DEPRECATED] business-builder-agent is deprecated. Use agent-gateway with agent='business_builder' instead.");

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    
    // Extract auth token
    const authHeader = req.headers.get('Authorization');
    if (!authHeader?.startsWith('Bearer ')) {
      return new Response(
        JSON.stringify({ error: 'Missing or invalid authorization header' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const token = authHeader.replace('Bearer ', '');
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Verify user from token
    const { data: { user }, error: authError } = await supabase.auth.getUser(token);
    if (authError || !user) {
      return new Response(
        JSON.stringify({ error: 'Invalid or expired token' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const body = await req.json();
    const { action, session_state, user_message } = body;

    // ACTION: get_next_question
    if (action === 'get_next_question') {
      const currentStep = session_state?.current_step || 0;
      const collectedData = session_state?.collected_data || {};

      if (currentStep >= ONBOARDING_STEPS.length) {
        return new Response(
          JSON.stringify({
            done: true,
            collected_data: collectedData,
          }),
          { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      const step = ONBOARDING_STEPS[currentStep];
      let question = step.question;

      // Replace placeholders
      for (const [key, value] of Object.entries(collectedData)) {
        question = question.replace(`{${key}}`, value as string);
      }

      return new Response(
        JSON.stringify({
          done: false,
          step: step.step,
          step_index: currentStep,
          question,
          options: step.options || null,
          field: step.field,
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // ACTION: process_response
    if (action === 'process_response') {
      const currentStep = session_state?.current_step || 0;
      const collectedData = session_state?.collected_data || {};
      const step = ONBOARDING_STEPS[currentStep];

      if (!step) {
        return new Response(
          JSON.stringify({ error: 'Invalid step' }),
          { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      // Parse user response based on step
      let parsedValue = user_message.trim();

      if (step.field === 'business_type') {
        const normalized = parsedValue.toLowerCase().replace(/\s+/g, '_');
        parsedValue = step.options?.includes(normalized) ? normalized : 'services';
      } else if (step.field === 'revenue_model') {
        const normalized = parsedValue.toLowerCase().replace(/\s+/g, '_');
        parsedValue = step.options?.includes(normalized) ? normalized : 'subscription';
      } else if (step.field === 'business_stage') {
        const normalized = parsedValue.toLowerCase().replace(/\s+/g, '_');
        parsedValue = step.options?.includes(normalized) ? normalized : 'early_revenue';
      } else if (step.field === 'primary_goal') {
        const normalized = parsedValue.toLowerCase().replace(/\s+/g, '_');
        parsedValue = step.options?.includes(normalized) ? normalized : 'growth';
      } else if (step.field === 'current_metrics') {
        // Parse for users and revenue
        const usersMatch = parsedValue.match(/(\d+)\s*(users?|customers?|clients?)/i);
        const revenueMatch = parsedValue.match(/\$?([\d,]+)\s*(mrr|monthly|revenue|\/mo)?/i);
        
        const parsed = {
          users: usersMatch ? parseInt(usersMatch[1]) : 0,
          revenue: revenueMatch ? parseInt(revenueMatch[1].replace(/,/g, '')) : 0,
        };
        parsedValue = JSON.stringify(parsed);
      } else if (step.field === 'target_outcome') {
        // Parse for target ARR and timeline
        const arrMatch = parsedValue.match(/\$?([\d,.]+)\s*(m|million|k|thousand)?/i);
        const timeMatch = parsedValue.match(/(\d+)\s*(months?|years?)/i);
        
        let targetArr = 0;
        if (arrMatch) {
          targetArr = parseFloat(arrMatch[1].replace(/,/g, ''));
          if (arrMatch[2]?.toLowerCase().startsWith('m')) targetArr *= 1000000;
          else if (arrMatch[2]?.toLowerCase() === 'k' || arrMatch[2]?.toLowerCase() === 'thousand') targetArr *= 1000;
        }
        
        let timelineMonths = 18;
        if (timeMatch) {
          timelineMonths = parseInt(timeMatch[1]);
          if (timeMatch[2]?.toLowerCase().startsWith('year')) timelineMonths *= 12;
        }
        
        const parsed = { target_arr: targetArr, timeline_months: timelineMonths };
        parsedValue = JSON.stringify(parsed);
      }

      // Update collected data
      const newCollectedData = { ...collectedData, [step.field]: parsedValue };
      const nextStep = currentStep + 1;

      // Generate acknowledgment
      let acknowledgment = "Got it!";
      if (step.field === 'business_name') {
        acknowledgment = `${parsedValue} - great name!`;
      } else if (step.field === 'business_type') {
        acknowledgment = `${parsedValue.replace(/_/g, ' ')} business - understood.`;
      } else if (step.field === 'current_metrics') {
        try {
          const metrics = JSON.parse(parsedValue);
          if (metrics.users > 0 || metrics.revenue > 0) {
            acknowledgment = `${metrics.users} users and $${metrics.revenue}/mo - you're off to a great start!`;
          } else {
            acknowledgment = "Starting fresh - that's exciting!";
          }
        } catch {
          acknowledgment = "Got your current status.";
        }
      }

      return new Response(
        JSON.stringify({
          success: true,
          acknowledgment,
          new_state: {
            current_step: nextStep,
            collected_data: newCollectedData,
          },
          done: nextStep >= ONBOARDING_STEPS.length,
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // ACTION: build_business_config
    if (action === 'build_business_config') {
      const collectedData = session_state?.collected_data;
      
      if (!collectedData?.business_name || !collectedData?.business_type) {
        return new Response(
          JSON.stringify({ error: 'Missing required fields: business_name, business_type' }),
          { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      // Parse metrics
      let currentUsers = 0;
      let currentRevenue = 0;
      try {
        const metrics = JSON.parse(collectedData.current_metrics || '{}');
        currentUsers = metrics.users || 0;
        currentRevenue = metrics.revenue || 0;
      } catch {}

      // Parse target
      let targetRevenue = 1000000;
      let targetTimeline = '18 months';
      try {
        const target = JSON.parse(collectedData.target_outcome || '{}');
        targetRevenue = target.target_arr || 1000000;
        targetTimeline = `${target.timeline_months || 18} months`;
      } catch {}

      // Get default assumptions for business type
      const businessType = collectedData.business_type;
      const baseAssumptions = DEFAULT_ASSUMPTIONS[businessType] || DEFAULT_ASSUMPTIONS.services;
      
      // Customize assumptions based on collected data
      const assumptions = {
        ...baseAssumptions,
        starting_users: currentUsers || baseAssumptions.starting_users,
      };

      // If they have revenue, calculate ARPU
      if (currentRevenue > 0 && currentUsers > 0) {
        assumptions.arpu = Math.round(currentRevenue / currentUsers);
      }

      // Generate founder summary
      const primaryGoal = (collectedData.primary_goal || 'growth').replace(/_/g, ' ');
      const stage = (collectedData.business_stage || 'early_revenue').replace(/_/g, ' ');
      
      const founderSummary = `${collectedData.business_name} is a ${stage} ${businessType.replace(/_/g, ' ')} business ` +
        `with ${currentUsers} users generating $${currentRevenue.toLocaleString()}/month. ` +
        `The founder's primary goal is ${primaryGoal}, targeting $${(targetRevenue / 1000000).toFixed(1)}M ARR ` +
        `within ${targetTimeline}. Revenue model: ${(collectedData.revenue_model || 'subscription').replace(/_/g, ' ')}.`;

      // Insert business_config
      const { data: configData, error: configError } = await supabase
        .from('business_config')
        .insert({
          user_id: user.id,
          business_name: collectedData.business_name,
          business_type: businessType,
          revenue_model: collectedData.revenue_model || 'subscription',
          business_stage: collectedData.business_stage || 'early_revenue',
          current_customers: currentUsers,
          current_revenue: currentRevenue,
          target_revenue: targetRevenue,
          target_timeline: targetTimeline,
          cash_on_hand: 0,
          default_assumptions: assumptions,
          growth_goals: {
            primary_goal: collectedData.primary_goal || 'growth',
            target_arr: targetRevenue,
            timeline_months: parseInt(targetTimeline) || 18,
            founder_summary: founderSummary,
          },
          is_active: true,
          is_primary: true,
        })
        .select('id, business_name')
        .single();

      if (configError) {
        console.error('Error creating business_config:', configError);
        return new Response(
          JSON.stringify({ error: `Failed to create business config: ${configError.message}` }),
          { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      console.log(`Created business_config ${configData.id} for user ${user.id}`);

      return new Response(
        JSON.stringify({
          success: true,
          business_config_id: configData.id,
          business_name: configData.business_name,
          founder_summary: founderSummary,
          assumptions,
          message: 'Your financial model is ready!',
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    return new Response(
      JSON.stringify({ error: 'Invalid action. Use: get_next_question, process_response, or build_business_config' }),
      { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Business builder agent error:', error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : 'Internal server error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
