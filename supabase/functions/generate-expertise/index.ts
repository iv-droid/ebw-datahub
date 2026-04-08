import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    const SUPABASE_URL = Deno.env.get("SUPABASE_URL");
    const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY is not configured");
    }

    // Parse request body first
    let requestBody: { save?: boolean } = {};
    try {
      requestBody = await req.json();
    } catch {
      // No body or invalid JSON, default to empty
    }
    const shouldSave = requestBody.save === true;
    console.log(`Request received. Save mode: ${shouldSave}`);

    const supabase = createClient(SUPABASE_URL!, SUPABASE_SERVICE_ROLE_KEY!);

    // Get all assessment data with profile info
    const { data: assessments, error: assessmentError } = await supabase
      .from('assessment_data')
      .select(`
        user_id,
        industry,
        business_name,
        business_description,
        headline,
        strengths,
        growth_areas,
        raw_data
      `);

    if (assessmentError) {
      console.error("Error fetching assessments:", assessmentError);
      throw assessmentError;
    }

    // Get profiles for names and emails
    const { data: profiles, error: profileError } = await supabase
      .from('profiles')
      .select('id, full_name, email');

    if (profileError) {
      console.error("Error fetching profiles:", profileError);
      throw profileError;
    }

    // Get network profiles for badge info
    const { data: networkProfiles, error: npError } = await supabase
      .from('network_profiles')
      .select('user_id, badge_level, belt_color, bio, user_type, location, display_name');

    if (npError) {
      console.error("Error fetching network profiles:", npError);
      throw npError;
    }

    const profileMap = new Map(profiles?.map(p => [p.id, p]) || []);
    const networkProfileMap = new Map(networkProfiles?.map(np => [np.user_id, np]) || []);

    const results: any[] = [];

    for (const assessment of assessments || []) {
      const profile = profileMap.get(assessment.user_id);
      const networkProfile = networkProfileMap.get(assessment.user_id);

      if (!profile) {
        console.log(`No profile found for user_id: ${assessment.user_id}`);
        continue;
      }

      // Build context for AI analysis
      const contextParts: string[] = [];
      
      if (assessment.industry) {
        contextParts.push(`Industries: ${Array.isArray(assessment.industry) ? assessment.industry.join(', ') : assessment.industry}`);
      }
      if (assessment.business_name) {
        contextParts.push(`Business: ${assessment.business_name}`);
      }
      if (assessment.business_description) {
        contextParts.push(`Description: ${assessment.business_description}`);
      }
      if (assessment.headline) {
        contextParts.push(`Headline: ${assessment.headline}`);
      }
      if (assessment.strengths && Array.isArray(assessment.strengths)) {
        contextParts.push(`Strengths: ${assessment.strengths.join(', ')}`);
      }
      if (networkProfile?.bio) {
        contextParts.push(`Bio: ${networkProfile.bio}`);
      }

      // If we have minimal data, use industry-based defaults
      if (contextParts.length < 2 && assessment.industry) {
        const industries = Array.isArray(assessment.industry) ? assessment.industry : [assessment.industry];
        const defaultExpertise = generateDefaultExpertise(industries);
        
        results.push({
          user_id: assessment.user_id,
          name: profile.full_name,
          email: profile.email,
          expertise: defaultExpertise,
          source: 'default',
          industry: industries[0] || null,
          business_name: assessment.business_name,
          badge_level: networkProfile?.badge_level,
          belt_color: networkProfile?.belt_color,
          location: networkProfile?.location
        });
        continue;
      }

      // Use AI to generate expertise from assessment context
      const context = contextParts.join('\n');
      
      console.log(`Generating expertise for ${profile.full_name}...`);

      try {
        const aiResponse = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${LOVABLE_API_KEY}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            model: "google/gemini-2.5-flash",
            messages: [
              {
                role: "system",
                content: `You are an expert at analyzing entrepreneur profiles and extracting expertise tags. 
Given information about a business founder, generate 5-8 concise expertise tags that describe their skills and areas of knowledge.
Tags should be professional, specific, and useful for marketplace discovery.
Return ONLY a JSON array of strings, nothing else.
Example: ["Business Strategy", "Product Development", "Women's Entrepreneurship", "Retail Operations", "Mentorship"]`
              },
              {
                role: "user",
                content: `Analyze this entrepreneur's profile and generate expertise tags:\n\n${context}`
              }
            ],
          }),
        });

        if (!aiResponse.ok) {
          console.error(`AI error for ${profile.full_name}: ${aiResponse.status}`);
          // Fall back to default
          const industries = Array.isArray(assessment.industry) ? assessment.industry : [assessment.industry];
          results.push({
            user_id: assessment.user_id,
            name: profile.full_name,
            email: profile.email,
            expertise: generateDefaultExpertise(industries || []),
            source: 'default_fallback',
            industry: industries?.[0] || null,
            business_name: assessment.business_name,
            badge_level: networkProfile?.badge_level,
            belt_color: networkProfile?.belt_color,
            location: networkProfile?.location
          });
          continue;
        }

        const aiData = await aiResponse.json();
        const content = aiData.choices?.[0]?.message?.content || '[]';
        
        // Parse the JSON array from AI response
        let expertise: string[] = [];
        try {
          // Clean up the response - remove markdown code blocks if present
          const cleanContent = content.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
          expertise = JSON.parse(cleanContent);
        } catch (parseError) {
          console.error(`Failed to parse AI response for ${profile.full_name}:`, content);
          const industries = Array.isArray(assessment.industry) ? assessment.industry : [assessment.industry];
          expertise = generateDefaultExpertise(industries || []);
        }

        results.push({
          user_id: assessment.user_id,
          name: profile.full_name,
          email: profile.email,
          expertise: expertise,
          source: 'ai',
          industry: Array.isArray(assessment.industry) ? assessment.industry[0] : assessment.industry,
          business_name: assessment.business_name,
          badge_level: networkProfile?.badge_level,
          belt_color: networkProfile?.belt_color,
          location: networkProfile?.location
        });

      } catch (aiError) {
        console.error(`AI call failed for ${profile.full_name}:`, aiError);
        const industries = Array.isArray(assessment.industry) ? assessment.industry : [assessment.industry];
        results.push({
          user_id: assessment.user_id,
          name: profile.full_name,
          email: profile.email,
          expertise: generateDefaultExpertise(industries || []),
          source: 'error_fallback',
          industry: industries?.[0] || null,
          business_name: assessment.business_name,
          badge_level: networkProfile?.badge_level,
          belt_color: networkProfile?.belt_color,
          location: networkProfile?.location
        });
      }
    }

    // Upsert results to experts table
    if (shouldSave && results.length > 0) {
      for (const result of results) {
        const { error: upsertError } = await supabase
          .from('experts')
          .upsert({
            user_id: result.user_id,
            name: result.name,
            email: result.email,
            expertise: result.expertise,
            industry: result.industry,
            company: result.business_name,
            badge_level: result.badge_level,
            belt_color: result.belt_color,
            location: result.location,
            is_available: true
          }, {
            onConflict: 'user_id'
          });

        if (upsertError) {
          console.error(`Failed to upsert expert ${result.name}:`, upsertError);
        } else {
          console.log(`Saved expert: ${result.name}`);
        }
      }
    }

    return new Response(JSON.stringify({ 
      success: true, 
      count: results.length,
      saved: shouldSave,
      results 
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error) {
    console.error("Error in generate-expertise function:", error);
    return new Response(JSON.stringify({ 
      error: error instanceof Error ? error.message : 'Unknown error' 
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});

// Generate default expertise based on industry
function generateDefaultExpertise(industries: string[]): string[] {
  const expertiseMap: Record<string, string[]> = {
    'Coaching': ['Business Coaching', 'Leadership Development', 'Mentorship'],
    'Entrepreneurship': ['Startup Strategy', 'Business Development', 'Venture Building'],
    'Product Design': ['Product Development', 'UX/UI Design', 'Innovation'],
    'Hospitality': ['Hospitality Management', 'Guest Experience', 'Operations'],
    'Retreats': ['Event Planning', 'Wellness Programs', 'Experience Design'],
    'Leadership': ['Executive Leadership', 'Team Building', 'Strategic Planning'],
    'Executive Coaching': ['Executive Development', 'C-Suite Advisory', 'Performance Coaching'],
    'Styling': ['Personal Branding', 'Image Consulting', 'Professional Presence'],
    'Technology': ['Tech Strategy', 'Digital Transformation', 'Innovation'],
    'Finance': ['Financial Strategy', 'Investment', 'Capital Raising'],
    'Healthcare': ['Healthcare Innovation', 'Wellness', 'Medical Business'],
    'Education': ['Training & Development', 'Curriculum Design', 'EdTech'],
    'Marketing': ['Brand Strategy', 'Digital Marketing', 'Growth Marketing'],
    'Real Estate': ['Real Estate Development', 'Property Investment', 'Commercial Real Estate'],
    'Consulting': ['Management Consulting', 'Strategy', 'Advisory Services'],
  };

  const expertise = new Set<string>();
  expertise.add('Women\'s Entrepreneurship'); // Default for all

  for (const industry of industries) {
    const tags = expertiseMap[industry];
    if (tags) {
      tags.forEach(tag => expertise.add(tag));
    } else {
      // Add the industry itself as expertise
      expertise.add(industry);
    }
  }

  return Array.from(expertise).slice(0, 8);
}
