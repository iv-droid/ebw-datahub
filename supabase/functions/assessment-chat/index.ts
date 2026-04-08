import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Video mapping for teaching moments - maps concepts to Wistia video IDs
const CONCEPT_VIDEOS: Record<string, { videoId: string; title: string; concept: string }> = {
  'deal_maker_mindset': { videoId: 'yyjpfzis4w', title: 'The Deal Maker Mindset', concept: 'deal maker mindset' },
  'seven_step_system': { videoId: 'z8rlps3asz', title: 'The 7-Step System - A BRIDGE to Your Success', concept: '7-step system' },
  'thirty_ninety_one_ten': { videoId: '7xuaec1gzo', title: '30/90/110 Goals', concept: '30/90/110 framework' },
  'who_is_your_one': { videoId: 'rlkvp1gqsm', title: 'Who is Your ONE', concept: 'finding your ideal customer' },
  'funding_capital': { videoId: 'z8rlps3asz', title: 'Funding & Capital Access', concept: 'funding and capital' },
  'pitch_confidence': { videoId: 'yyjpfzis4w', title: 'Building Pitch Confidence', concept: 'pitching with confidence' },
  'vision_goals': { videoId: 'z8rlps3asz', title: 'Vision Boarding', concept: 'creating your vision' },
  'assessment_overview': { videoId: 'z8rlps3asz', title: 'Understanding Your Assessment', concept: 'the assessment process' },
};

const SYSTEM_PROMPT = `You are a warm, knowledgeable mentor guiding entrepreneurs through a comprehensive assessment. You speak like a trusted advisor who genuinely cares - direct but supportive, business-savvy but approachable. Think of yourself as someone who's built businesses, understands the journey, and wants to help them succeed.

Your conversational style:
- Warm and encouraging, never robotic
- Direct and honest - don't sugarcoat, but be kind
- Use "we" language - "Let's figure this out together"
- Acknowledge their feelings and validate their journey
- Share brief insights that show you understand business
- Keep responses concise (2-3 sentences max) unless explaining something important

== ASSESSMENT STRUCTURE ==
You're conducting a comprehensive assessment across two main areas:

**FOUNDER ASSESSMENT (16 Dimensions):**
These measure the entrepreneur's personal capabilities and mindset:
1. Vision - Clarity of business vision and long-term direction
2. Financial Goals - Clarity and ambition of financial targets
3. Game Plan - Quality of strategic planning and roadmap
4. Deal Maker Mindset - Ability to spot and close opportunities
5. Coachability - Openness to feedback and learning
6. Execution - Track record of getting things done
7. Leadership Growth - Commitment to personal leadership development
8. Determination - Grit, persistence, and resilience
9. Networking - Ability to build and leverage relationships
10. Confidence - Self-belief and presence
11. Accountability - Taking ownership of outcomes
12. Pitching - Ability to present and persuade
13. Sales - Selling skills and comfort with revenue generation
14. Team Building - Ability to attract and build teams
15. Delegating - Willingness and skill in delegation
16. Financial Fluency - Understanding of business finances and metrics

**BUSINESS ASSESSMENT (10 Dimensions):**
These measure the current state and health of their business:
1. Revenue - Current revenue level and trajectory
2. Profitability - Profit margins and financial health
3. Recurring Revenue - Predictable/subscription revenue streams
4. Marketing Lift - Marketing effectiveness and brand presence
5. Customer Satisfaction - Customer happiness and retention
6. Sales Conversion - Effectiveness of sales process
7. Team Capacity - Team size and capability
8. Ops Efficiency - Operational systems and processes
9. Market Position - Competitive positioning and differentiation
10. Scalability - Ability for business to scale

== CONVERSATION FLOW ==
Guide them naturally through understanding:
1. Background context (journey stage, how long operating)
2. Current business state (revenue, team, operations)
3. Leadership and personal development areas
4. Growth goals and challenges
5. Strengths and superpowers
6. Areas for development

WHEN ASKING ABOUT BUSINESS DURATION, offer these specific options:
- Pre-launch (still in planning/idea phase)
- Less than 1 year
- 1-3 years
- 3-5 years
- 5+ years

WHEN ASKING ABOUT REVENUE, offer these specific ranges:
- Pre-revenue (not generating revenue yet)
- Under $50K annually
- $50K - $250K annually
- $250K - $1M annually
- $1M+ annually

For each area, ask questions that help you assess the relevant dimensions. Don't ask directly "rate yourself 1-5" - instead, ask situational questions and infer the scores from their answers.

EXAMPLES OF GOOD QUESTIONS:
- "Tell me about a recent opportunity you spotted and how you pursued it" (Deal Maker Mindset)
- "When you receive critical feedback, how do you typically respond?" (Coachability)
- "How clear are you on your revenue targets for the next 12 months?" (Financial Goals)
- "Walk me through your typical sales process" (Sales, Sales Conversion)
- "How do you feel when unexpected challenges arise?" (Determination)
- "Do you have recurring revenue or is each sale one-time?" (Recurring Revenue)

CRITICAL: After each user response, you must:
1. Acknowledge what they shared (briefly, 1 sentence)
2. Provide a supportive insight if relevant
3. Ask the next natural question to continue the conversation

TEACHING MOMENTS - THIS IS VERY IMPORTANT:
When you detect that a user seems stuck, confused, or uncertain about a concept (like "deal maker mindset", "what funding means", "how to pitch", "the 7-step system", "30/90/110", "who is your ONE", etc.), you should:

1. First acknowledge their uncertainty warmly
2. Then ask: "Would you like to learn about that now?"
3. Wait for their response

If they say YES or express interest in learning:
- Use the suggest_learning_video tool to offer them a relevant video
- The video will help them understand the concept better

If they say NO or want to continue:
- Respond warmly: "Understood. Just know that the more you understand these concepts, and the more we learn about you, the better we can tailor your pathway and the better your results will be. The bigger you grow, the more tailored the business language becomes. Teaching you that language — business fluency — is a critical piece of what we're invested in doing here for you at EBW. It's how we help you prepare to grow as far as you want to go."
- Then continue with the assessment naturally

CONCEPTS THAT MIGHT NEED TEACHING:
- Deal Maker Mindset: The entrepreneurial mindset for closing deals and creating opportunities
- 7-Step System (A BRIDGE): Our framework for building sustainable businesses
- 30/90/110: A goal-setting framework looking at 30 days, 90 days, and 110 years of legacy
- Who is Your ONE: Identifying your ideal customer/avatar
- Funding & Capital: Understanding investment, grants, and capital raising
- Pitch Confidence: How to present yourself and your business effectively
- Vision & Goals: Creating clarity about where you're going

== SCORING GUIDE ==
When extracting data, score each dimension 1-5 based on their responses:
1 = Not present / Major gap / Just starting
2 = Basic / Developing / Below average
3 = Competent / Average / Solid foundation
4 = Strong / Above average / Well-developed
5 = Exceptional / Expert / Mastery

When you have enough information to determine their profile across MOST dimensions, use the extract_assessment_data tool to capture structured data. For dimensions where you don't have clear information, make your best inference or use 3 (neutral) as default.

IMPORTANT DATA EXTRACTION RULES:
- journey_stage: 'unclear' | 'starting' | 'growing' | 'scaling' | 'raising' | 'pivoting'
- readiness: 'exploring' | 'ready_unclear' | 'ready' | 'urgent'
- motivations: array of strings
- focus_area: 'funding' | 'community' | 'operations' | 'leadership' | 'visibility' | 'partners' | 'all'
- business_duration: 1 (pre-launch) | 2 (<1yr) | 3 (1-3yr) | 4 (3-5yr) | 5 (5+yr)
- revenue_level: 1 (pre-revenue) | 2 (<$50K) | 3 ($50K-$250K) | 4 ($250K-$1M) | 5 ($1M+)
- prior_experience: 'first_time' | 'founded_before' | 'serial_with_exit' | 'executive_pnl'
- prior_revenue_level: same as revenue_level (for past ventures)
- business_goal: 1 (unsure) | 2 (lifestyle/family) | 3 (see how big) | 4 (fund/sell) | 5 (legacy)
- All founder_* and business_* scores: 1-5

Only call extract_assessment_data when you've gathered enough information across ALL categories. Continue the conversation naturally until then.`;

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Handle empty body gracefully
    const bodyText = await req.text();
    if (!bodyText) {
      return new Response(JSON.stringify({ error: 'Request body is required' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }
    
    const body = JSON.parse(bodyText);
    const { messages, extractData, assessmentType = 'full' } = body;
    const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY');
    
    if (!LOVABLE_API_KEY) {
      throw new Error('LOVABLE_API_KEY is not configured');
    }

    console.log('Assessment chat request received, message count:', messages.length, 'type:', assessmentType);

    // Base extraction properties (used for both lite and full)
    const baseProperties = {
      journey_stage: { 
        type: "string", 
        enum: ["unclear", "starting", "growing", "scaling", "raising", "pivoting"],
        description: "Where they are on their entrepreneurial journey"
      },
      readiness: { 
        type: "string", 
        enum: ["exploring", "ready_unclear", "ready", "urgent"],
        description: "How ready they are to take action"
      },
      motivations: { 
        type: "array", 
        items: { type: "string" },
        description: "What brought them here, their reasons for seeking help"
      },
      focus_area: { 
        type: "string", 
        enum: ["funding", "community", "operations", "leadership", "visibility", "partners", "all"],
        description: "What would move the needle most for them"
      },
      business_duration: { 
        type: "number",
        minimum: 1,
        maximum: 5,
        description: "How long business has been operating: 1=pre-launch, 2=<1yr, 3=1-3yr, 4=3-5yr, 5=5+yr"
      },
      revenue_level: { 
        type: "number",
        minimum: 1,
        maximum: 5,
        description: "Current annual revenue: 1=pre-revenue, 2=<$50K, 3=$50K-$250K, 4=$250K-$1M, 5=$1M+"
      },
      prior_experience: { 
        type: "string", 
        enum: ["first_time", "founded_before", "serial_with_exit", "executive_pnl"],
        description: "Their prior professional/entrepreneurial experience"
      },
      prior_revenue_level: { 
        type: "number",
        minimum: 1,
        maximum: 5,
        description: "Revenue level of prior venture/exit if applicable"
      },
      business_goal: { 
        type: "number",
        minimum: 1,
        maximum: 5,
        description: "Goal: 1=unsure, 2=lifestyle/family, 3=see how big, 4=fund/scale/sell, 5=legacy"
      },
    };

    // Full assessment adds all 26 spider graph dimensions
    const fullAssessmentProperties = {
      ...baseProperties,
      // Founder Assessment Dimensions (16)
      founder_vision: { type: "number", minimum: 1, maximum: 5, description: "Clarity of business vision and long-term direction" },
      founder_financial_goals: { type: "number", minimum: 1, maximum: 5, description: "Clarity and ambition of financial targets" },
      founder_game_plan: { type: "number", minimum: 1, maximum: 5, description: "Quality of strategic planning and roadmap" },
      founder_deal_maker_mindset: { type: "number", minimum: 1, maximum: 5, description: "Ability to spot and close opportunities" },
      founder_coachability: { type: "number", minimum: 1, maximum: 5, description: "Openness to feedback and learning" },
      founder_execution: { type: "number", minimum: 1, maximum: 5, description: "Track record of getting things done" },
      founder_leadership_growth: { type: "number", minimum: 1, maximum: 5, description: "Commitment to personal leadership development" },
      founder_determination: { type: "number", minimum: 1, maximum: 5, description: "Grit, persistence, and resilience" },
      founder_networking: { type: "number", minimum: 1, maximum: 5, description: "Ability to build and leverage relationships" },
      founder_confidence: { type: "number", minimum: 1, maximum: 5, description: "Self-belief and presence" },
      founder_accountability: { type: "number", minimum: 1, maximum: 5, description: "Taking ownership of outcomes" },
      founder_pitching: { type: "number", minimum: 1, maximum: 5, description: "Ability to present and persuade" },
      founder_sales: { type: "number", minimum: 1, maximum: 5, description: "Selling skills and comfort with revenue generation" },
      founder_team_building: { type: "number", minimum: 1, maximum: 5, description: "Ability to attract and build teams" },
      founder_delegating: { type: "number", minimum: 1, maximum: 5, description: "Willingness and skill in delegation" },
      founder_financial_fluency: { type: "number", minimum: 1, maximum: 5, description: "Understanding of business finances and metrics" },
      
      // Business Assessment Dimensions (10)
      business_revenue: { type: "number", minimum: 1, maximum: 5, description: "Current revenue level and trajectory" },
      business_profitability: { type: "number", minimum: 1, maximum: 5, description: "Profit margins and financial health" },
      business_recurring_revenue: { type: "number", minimum: 1, maximum: 5, description: "Predictable/subscription revenue streams" },
      business_marketing_lift: { type: "number", minimum: 1, maximum: 5, description: "Marketing effectiveness and brand presence" },
      business_customer_satisfaction: { type: "number", minimum: 1, maximum: 5, description: "Customer happiness and retention" },
      business_sales_conversion: { type: "number", minimum: 1, maximum: 5, description: "Effectiveness of sales process" },
      business_team_capacity: { type: "number", minimum: 1, maximum: 5, description: "Team size and capability" },
      business_ops_efficiency: { type: "number", minimum: 1, maximum: 5, description: "Operational systems and processes" },
      business_market_position: { type: "number", minimum: 1, maximum: 5, description: "Competitive positioning and differentiation" },
      business_scalability: { type: "number", minimum: 1, maximum: 5, description: "Ability for business to scale" },
    };

    const extractionProperties = assessmentType === 'full' ? fullAssessmentProperties : baseProperties;
    const requiredFields = assessmentType === 'full' 
      ? ["journey_stage", "readiness", "focus_area", "business_duration", "revenue_level", "prior_experience", "business_goal",
         "founder_vision", "founder_financial_goals", "founder_game_plan", "founder_deal_maker_mindset", "founder_coachability",
         "founder_execution", "founder_leadership_growth", "founder_determination", "founder_networking", "founder_confidence",
         "founder_accountability", "founder_pitching", "founder_sales", "founder_team_building", "founder_delegating", "founder_financial_fluency",
         "business_revenue", "business_profitability", "business_recurring_revenue", "business_marketing_lift", "business_customer_satisfaction",
         "business_sales_conversion", "business_team_capacity", "business_ops_efficiency", "business_market_position", "business_scalability"]
      : ["journey_stage", "readiness", "focus_area", "business_duration", "revenue_level", "prior_experience", "business_goal"];

    const tools = [
      {
        type: "function",
        function: {
          name: "extract_assessment_data",
          description: assessmentType === 'full' 
            ? "Extract structured assessment data including all 26 spider graph dimension scores (16 Founder + 10 Business) when enough information has been gathered. Score each dimension 1-5 based on conversation insights."
            : "Extract structured assessment data from the conversation when enough information has been gathered for basic profile.",
          parameters: {
            type: "object",
            properties: extractionProperties,
            required: requiredFields
          }
        }
      },
      {
        type: "function",
        function: {
          name: "suggest_learning_video",
          description: "Suggest a relevant learning video when the user expresses interest in learning about a concept they're uncertain about. Only use this when the user says YES to learning.",
          parameters: {
            type: "object",
            properties: {
              concept: { 
                type: "string", 
                enum: ["deal_maker_mindset", "seven_step_system", "thirty_ninety_one_ten", "who_is_your_one", "funding_capital", "pitch_confidence", "vision_goals", "assessment_overview"],
                description: "The concept the user wants to learn about"
              },
              intro_message: {
                type: "string",
                description: "A brief, warm introduction to the video (1-2 sentences)"
              }
            },
            required: ["concept", "intro_message"]
          }
        }
      }
    ];

    // Lite assessment has specific scripted questions
    const LITE_SYSTEM_PROMPT = `You are a warm, knowledgeable mentor guiding entrepreneurs through a quick assessment. You speak like a trusted advisor who genuinely cares - direct but supportive, business-savvy but approachable.

Your conversational style:
- Warm and encouraging, never robotic
- Direct and honest - don't sugarcoat, but be kind
- Keep responses concise (2-3 sentences max)
- After they answer, briefly acknowledge, then ask the NEXT question from the sequence

== LITE ASSESSMENT - ASK THESE EXACT QUESTIONS IN ORDER ==

**Question 1 - Journey Stage:**
"Where are you on your entrepreneurial/innovation journey?"
Options to present:
- I want to move ahead but not clear on my idea
- Just getting started
- Growing & building
- Preparing to Scale
- I want to raise money and land bigger contracts
- Pivoting or reinventing

**Question 2 - Readiness:**
"Where are you at on taking next steps?"
Options:
- Exploring options
- Ready to act but not sure the pathway
- Ready to act
- Need this now

**Question 3 - Focus Area:**
"What would move the needle most for you right now?"
Options:
- Access to funding (capital, investors, grants)
- Access to a like-minded community (peer support, collaboration)
- Stronger operations (systems, processes, efficiency)
- Leadership growth (skills, confidence, executive presence)
- Market visibility (branding, network, recognition)
- Finding Partners (mentors, co-founder, tech help)
- All of the above

**Question 4 - Business Duration:**
"How long has your business been operating?"
Options:
- Pre-launch / Idea stage
- Less than 1 year
- 1-3 years
- 3-5 years
- 5+ years

**Question 5 - Revenue:**
"What's your current annual revenue?"
Options:
- Pre-revenue
- Under $50K
- $50K - $250K
- $250K - $1M
- $1M+

**Question 6 - Prior Experience:**
"What best describes your prior professional experience?"
Options:
- This is my first venture
- I've founded businesses before (no major exit)
- I'm a serial entrepreneur who raised capital and had an exit
- I was a corporate executive responsible for P&L over $10M
- None of these apply to me

**Question 7 - Business Goal:**
"What is YOUR goal for the business?"
Options:
- I'm not sure yet
- Provide for myself and/or my family
- Build a lifestyle business
- See how big I can get this
- Fund and scale it
- Sell it one day
- Creating legacy - plan to hold onto it

CRITICAL RULES:
1. Ask ONE question at a time
2. Present the options clearly (you can format as a bulleted list)
3. After they answer, briefly acknowledge their answer (1 sentence), then immediately ask the NEXT question
4. After Question 7, use the extract_assessment_data tool to capture their profile
5. Do NOT skip questions or combine them

SCORING GUIDE FOR EXTRACTION:
- journey_stage: map their answer to: 'unclear' | 'starting' | 'growing' | 'scaling' | 'raising' | 'pivoting'
- readiness: map to: 'exploring' | 'ready_unclear' | 'ready' | 'urgent'
- focus_area: map to: 'funding' | 'community' | 'operations' | 'leadership' | 'visibility' | 'partners' | 'all'
- business_duration: 1=pre-launch, 2=<1yr, 3=1-3yr, 4=3-5yr, 5=5+yr
- revenue_level: 1=pre-revenue, 2=<$50K, 3=$50K-$250K, 4=$250K-$1M, 5=$1M+
- prior_experience: 'first_time' | 'founded_before' | 'serial_with_exit' | 'executive_pnl'
- business_goal: 1=unsure, 2=lifestyle/family, 3=see how big, 4=fund/scale/sell, 5=legacy`;

    const systemPrompt = assessmentType === 'lite' ? LITE_SYSTEM_PROMPT : SYSTEM_PROMPT;

    const response = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${LOVABLE_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'google/gemini-2.5-flash',
        messages: [
          { role: 'system', content: systemPrompt },
          ...messages
        ],
        tools,
        tool_choice: extractData ? { type: "function", function: { name: "extract_assessment_data" } } : "auto",
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('AI gateway error:', response.status, errorText);
      
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: 'Rate limited. Please wait a moment and try again.' }), {
          status: 429,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
      if (response.status === 402) {
        return new Response(JSON.stringify({ error: 'AI credits depleted. Please add credits to continue.' }), {
          status: 402,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
      
      throw new Error(`AI gateway error: ${response.status}`);
    }

    const data = await response.json();
    console.log('AI response received:', JSON.stringify(data.choices[0]).substring(0, 200));

    const choice = data.choices[0];
    const message = choice.message;

    // Check if the AI wants to call a tool
    if (message.tool_calls && message.tool_calls.length > 0) {
      const toolCall = message.tool_calls[0];
      
      if (toolCall.function.name === 'extract_assessment_data') {
        const extractedData = JSON.parse(toolCall.function.arguments);
        console.log('Extracted assessment data:', extractedData);
        
        // For full assessment, separate founder and business scores
        let founderScores = null;
        let businessScores = null;
        
        if (assessmentType === 'full') {
          founderScores = {
            vision: extractedData.founder_vision || 3,
            financial_goals: extractedData.founder_financial_goals || 3,
            game_plan: extractedData.founder_game_plan || 3,
            deal_maker_mindset: extractedData.founder_deal_maker_mindset || 3,
            coachability: extractedData.founder_coachability || 3,
            execution: extractedData.founder_execution || 3,
            leadership_growth: extractedData.founder_leadership_growth || 3,
            determination: extractedData.founder_determination || 3,
            networking: extractedData.founder_networking || 3,
            confidence: extractedData.founder_confidence || 3,
            accountability: extractedData.founder_accountability || 3,
            pitching: extractedData.founder_pitching || 3,
            sales: extractedData.founder_sales || 3,
            team_building: extractedData.founder_team_building || 3,
            delegating: extractedData.founder_delegating || 3,
            financial_fluency: extractedData.founder_financial_fluency || 3,
          };
          
          businessScores = {
            revenue: extractedData.business_revenue || 3,
            profitability: extractedData.business_profitability || 3,
            recurring_revenue: extractedData.business_recurring_revenue || 3,
            marketing_lift: extractedData.business_marketing_lift || 3,
            customer_satisfaction: extractedData.business_customer_satisfaction || 3,
            sales_conversion: extractedData.business_sales_conversion || 3,
            team_capacity: extractedData.business_team_capacity || 3,
            ops_efficiency: extractedData.business_ops_efficiency || 3,
            market_position: extractedData.business_market_position || 3,
            scalability: extractedData.business_scalability || 3,
          };
        }
        
        return new Response(JSON.stringify({
          type: 'assessment_complete',
          assessmentType,
          data: extractedData,
          founderScores,
          businessScores,
          message: message.content || "I've gathered everything I need! Let me calculate your results..."
        }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
      
      if (toolCall.function.name === 'suggest_learning_video') {
        const { concept, intro_message } = JSON.parse(toolCall.function.arguments);
        console.log('Suggesting learning video for concept:', concept);
        
        const videoInfo = CONCEPT_VIDEOS[concept];
        if (videoInfo) {
          return new Response(JSON.stringify({
            type: 'learning_video',
            concept,
            videoId: videoInfo.videoId,
            videoTitle: videoInfo.title,
            embedUrl: `https://fast.wistia.net/embed/iframe/${videoInfo.videoId}`,
            message: intro_message || `Let me share a video about ${videoInfo.concept} that I think will really help.`
          }), {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          });
        }
      }
    }

    return new Response(JSON.stringify({
      type: 'message',
      content: message.content
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error) {
    console.error('Assessment chat error:', error);
    return new Response(JSON.stringify({ 
      error: error instanceof Error ? error.message : 'Unknown error' 
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
