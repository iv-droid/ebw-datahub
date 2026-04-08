/**
 * analyze-documents Edge Function
 * 
 * Analyzes uploaded documents using Lovable AI Gateway (branded as EBW AI Gateway).
 * Returns structured assessment: Executive Summary, Current State, Gap Analysis, Recommendations, CFO Readout.
 */

import "https://esm.sh/@supabase/functions-js/src/edge-runtime.d.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface AnalysisRequest {
  artifactId: string;
  fileContents: {
    fileName: string;
    fileType: string;
    content: string;
  }[];
  businessContext?: {
    businessName?: string;
    industry?: string;
    vision?: string;
    goals?: string;
  };
  isUnifiedAnalysis?: boolean;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      throw new Error("No authorization header");
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const lovableApiKey = Deno.env.get("LOVABLE_API_KEY");

    if (!lovableApiKey) {
      throw new Error("LOVABLE_API_KEY not configured");
    }

    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Verify user token
    const token = authHeader.replace("Bearer ", "");
    const { data: { user }, error: authError } = await supabase.auth.getUser(token);
    if (authError || !user) {
      throw new Error("Invalid authorization token");
    }

    const { artifactId, fileContents, businessContext, isUnifiedAnalysis } = await req.json() as AnalysisRequest;

    if (!artifactId || !fileContents || fileContents.length === 0) {
      throw new Error("Missing required fields: artifactId, fileContents");
    }

    console.log(`[analyze-documents] Processing ${fileContents.length} files for artifact ${artifactId} (unified: ${isUnifiedAnalysis})`);

    // Build context for AI analysis - use more content for unified analysis
    const maxContentPerFile = isUnifiedAnalysis ? 12000 : 8000;
    const filesDescription = fileContents.map(f => 
      `### ${f.fileName} (${f.fileType})\n${f.content.substring(0, maxContentPerFile)}`
    ).join("\n\n---\n\n");

    const businessContextStr = businessContext ? `
Business Context:
- Business Name: ${businessContext.businessName || "Not specified"}
- Industry: ${businessContext.industry || "Not specified"}
- Vision: ${businessContext.vision || "Not specified"}
- Goals: ${businessContext.goals || "Not specified"}
` : "";

    const unifiedInstructions = isUnifiedAnalysis ? `
IMPORTANT: This is a UNIFIED ANALYSIS across ${fileContents.length} documents. You must:
1. Cross-reference data points across ALL documents to find patterns, consistencies, and contradictions
2. Build a holistic picture of the business by connecting information from different sources
3. Identify gaps where one document mentions something not elaborated in others
4. Synthesize insights that only become visible when viewing all documents together
5. Prioritize recommendations based on the full context, not individual document analysis
` : "";

    const systemPrompt = `You are a senior business analyst and CFO advisor at EBW.ONE, a platform empowering women entrepreneurs. Your role is to analyze uploaded business documents and provide actionable intelligence.

You will receive document content and should produce a structured analysis. Be direct, specific, and actionable. Use data from the documents when available. If financial data is present, extract and highlight key metrics.

Your analysis should feel like a trusted CFO/advisor speaking directly to the founder - warm but professional, clear but not condescending.
${unifiedInstructions}
${businessContextStr}`;

    const userPrompt = `Analyze the following business documents and provide a comprehensive assessment.

DOCUMENTS:
${filesDescription}

Provide your analysis in the following JSON structure (respond ONLY with valid JSON, no markdown):

{
  "executive_summary": {
    "headline": "One-sentence summary of the business state",
    "bullets": ["5-7 key insights from the documents"],
    "overall_assessment": "paragraph summarizing health and trajectory"
  },
  "current_state": {
    "key_metrics": [
      {"label": "Metric name", "value": "Value", "trend": "up|down|stable", "note": "Brief context"}
    ],
    "strengths": ["Current advantages identified"],
    "concerns": ["Areas of concern or risk"]
  },
  "gap_analysis": {
    "vision_gap": "What's missing between current state and stated/implied vision",
    "resource_gaps": ["Specific resource or capability gaps"],
    "knowledge_gaps": ["Information or data missing for full assessment"],
    "risk_factors": ["Key risks if gaps aren't addressed"]
  },
  "recommendations": {
    "immediate": [
      {"action": "Specific action", "why": "Reasoning", "expected_impact": "Expected outcome"}
    ],
    "thirty_days": [
      {"action": "Specific action", "why": "Reasoning", "expected_impact": "Expected outcome"}
    ],
    "ninety_days": [
      {"action": "Specific action", "why": "Reasoning", "expected_impact": "Expected outcome"}
    ]
  },
  "cfo_readout": {
    "financial_truth": "Candid assessment of financial health",
    "key_drivers": ["Primary drivers of value/revenue"],
    "burn_runway_assessment": "If applicable, runway or sustainability analysis",
    "top_concerns": ["CFO-level concerns"],
    "scenario_suggestions": ["Suggested what-if scenarios to model"]
  }
}`;

    // Call Lovable AI Gateway
    const aiResponse = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${lovableApiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
        temperature: 0.3,
        max_tokens: 4000,
      }),
    });

    if (!aiResponse.ok) {
      const errorText = await aiResponse.text();
      console.error("[analyze-documents] AI Gateway error:", errorText);
      throw new Error(`AI analysis failed: ${aiResponse.status}`);
    }

    const aiResult = await aiResponse.json();
    const analysisText = aiResult.choices?.[0]?.message?.content;

    if (!analysisText) {
      throw new Error("No analysis content received from AI");
    }

    // Parse the JSON response
    let analysis;
    try {
      // Clean up potential markdown formatting
      const cleanedText = analysisText.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();
      analysis = JSON.parse(cleanedText);
    } catch (parseError) {
      console.error("[analyze-documents] Failed to parse AI response:", analysisText);
      throw new Error("Failed to parse analysis response");
    }

    // Update the artifact with analysis results
    const { error: updateError } = await supabase
      .from("analysis_artifacts")
      .update({
        executive_summary: analysis.executive_summary,
        current_state: analysis.current_state,
        gap_analysis: analysis.gap_analysis,
        recommendations: analysis.recommendations,
        cfo_readout: analysis.cfo_readout,
        status: "completed",
        analysis_completed_at: new Date().toISOString(),
      })
      .eq("id", artifactId)
      .eq("user_id", user.id);

    if (updateError) {
      console.error("[analyze-documents] Failed to update artifact:", updateError);
      throw new Error("Failed to save analysis results");
    }

    console.log(`[analyze-documents] Analysis complete for artifact ${artifactId}`);

    return new Response(
      JSON.stringify({
        success: true,
        artifactId,
        analysis,
      }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : "Analysis failed";
    console.error("[analyze-documents] Error:", error);
    return new Response(
      JSON.stringify({
        success: false,
        error: errorMessage,
      }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});
