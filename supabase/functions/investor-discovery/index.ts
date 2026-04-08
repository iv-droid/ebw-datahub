import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface SearchResult {
  url: string;
  title: string;
  description?: string;
  markdown?: string;
}

interface InvestorData {
  name: string;
  firm_name?: string;
  source_type: 'vc_fund' | 'angel' | 'corporate_venture' | 'family_office' | 'accelerator' | 'corporate_innovation';
  website_url?: string;
  linkedin_url?: string;
  investment_stages?: string[];
  industries?: string[];
  check_size_min?: number;
  check_size_max?: number;
  firm_location?: string;
  target_geographies?: string[];
  investment_thesis?: string;
  focus_areas?: string[];
  invests_in_women_founders?: boolean;
  invests_in_underrepresented?: boolean;
  parent_company?: string;
  innovation_program_name?: string;
  program_type?: string;
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { action, query, sourceType, stage, industry, limit = 10 } = await req.json();

    const firecrawlKey = Deno.env.get('FIRECRAWL_API_KEY');
    const lovableKey = Deno.env.get('LOVABLE_API_KEY');
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;

    if (!firecrawlKey) {
      return new Response(
        JSON.stringify({ success: false, error: 'Firecrawl API key not configured' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const supabase = createClient(supabaseUrl, supabaseKey);

    if (action === 'search') {
      // Build search query based on criteria
      let searchQuery = query || '';
      if (!searchQuery) {
        const parts: string[] = [];
        if (sourceType === 'vc_fund') parts.push('venture capital firm');
        if (sourceType === 'corporate_venture') parts.push('corporate venture capital CVC');
        if (sourceType === 'corporate_innovation') parts.push('corporate innovation program');
        if (sourceType === 'angel') parts.push('angel investor network');
        if (sourceType === 'accelerator') parts.push('startup accelerator incubator');
        if (stage) parts.push(`${stage} stage investments`);
        if (industry) parts.push(`${industry} sector`);
        parts.push('investment criteria portfolio');
        searchQuery = parts.join(' ');
      }

      console.log('Searching for investors with query:', searchQuery);

      // Use Firecrawl search
      const searchResponse = await fetch('https://api.firecrawl.dev/v1/search', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${firecrawlKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          query: searchQuery,
          limit: limit,
          scrapeOptions: { formats: ['markdown'] }
        }),
      });

      const searchData = await searchResponse.json();

      if (!searchResponse.ok) {
        console.error('Firecrawl search error:', searchData);
        return new Response(
          JSON.stringify({ success: false, error: searchData.error || 'Search failed' }),
          { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      const results: SearchResult[] = searchData.data || [];
      console.log(`Found ${results.length} search results`);

      return new Response(
        JSON.stringify({ 
          success: true, 
          data: { 
            query: searchQuery,
            results: results.map(r => ({
              url: r.url,
              title: r.title,
              description: r.description,
              hasContent: !!r.markdown
            }))
          }
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    if (action === 'extract') {
      // Extract structured investor data from a URL using AI
      const { url } = await req.json();

      if (!url) {
        return new Response(
          JSON.stringify({ success: false, error: 'URL is required' }),
          { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      // Scrape the page
      const scrapeResponse = await fetch('https://api.firecrawl.dev/v1/scrape', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${firecrawlKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          url,
          formats: ['markdown'],
          onlyMainContent: true
        }),
      });

      const scrapeData = await scrapeResponse.json();

      if (!scrapeResponse.ok) {
        console.error('Firecrawl scrape error:', scrapeData);
        return new Response(
          JSON.stringify({ success: false, error: scrapeData.error || 'Scrape failed' }),
          { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      const markdown = scrapeData.data?.markdown || scrapeData.markdown || '';
      const metadata = scrapeData.data?.metadata || scrapeData.metadata || {};

      if (!markdown) {
        return new Response(
          JSON.stringify({ success: false, error: 'No content found on page' }),
          { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      // Use AI to extract structured data
      if (!lovableKey) {
        // Return raw data without AI extraction
        return new Response(
          JSON.stringify({ 
            success: true, 
            data: {
              raw_content: markdown.substring(0, 5000),
              source_url: url,
              title: metadata.title
            }
          }),
          { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      const extractionPrompt = `Extract investor/fund information from this webpage content. Return a JSON object with these fields (use null for missing data):

{
  "name": "Name of the fund, firm, or investor",
  "firm_name": "Parent company or firm name if different",
  "source_type": "One of: vc_fund, angel, corporate_venture, family_office, accelerator, corporate_innovation",
  "website_url": "Main website URL",
  "linkedin_url": "LinkedIn profile URL if found",
  "investment_stages": ["Array of stages like: pre_seed, seed, series_a, series_b, series_c_plus, growth"],
  "industries": ["Array of focus industries"],
  "check_size_min": "Minimum investment in USD (number only)",
  "check_size_max": "Maximum investment in USD (number only)",
  "firm_location": "Headquarters location",
  "target_geographies": ["Array of geographic focus areas"],
  "investment_thesis": "Brief description of investment thesis/focus",
  "focus_areas": ["Specific focus areas or themes"],
  "invests_in_women_founders": "true/false if explicitly mentioned",
  "invests_in_underrepresented": "true/false if diversity focus mentioned",
  "parent_company": "Parent company for CVCs",
  "innovation_program_name": "Name of innovation program if applicable",
  "program_type": "Type of program (accelerator, incubator, open innovation, etc.)"
}

Page content:
${markdown.substring(0, 8000)}`;

      const aiResponse = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${lovableKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'google/gemini-2.5-flash',
          messages: [
            { role: 'system', content: 'You are a data extraction assistant. Extract structured investor information from webpage content. Always return valid JSON.' },
            { role: 'user', content: extractionPrompt }
          ],
          tools: [{
            type: 'function',
            function: {
              name: 'extract_investor_data',
              description: 'Extract structured investor information',
              parameters: {
                type: 'object',
                properties: {
                  name: { type: 'string' },
                  firm_name: { type: 'string' },
                  source_type: { type: 'string', enum: ['vc_fund', 'angel', 'corporate_venture', 'family_office', 'accelerator', 'corporate_innovation'] },
                  website_url: { type: 'string' },
                  linkedin_url: { type: 'string' },
                  investment_stages: { type: 'array', items: { type: 'string' } },
                  industries: { type: 'array', items: { type: 'string' } },
                  check_size_min: { type: 'number' },
                  check_size_max: { type: 'number' },
                  firm_location: { type: 'string' },
                  target_geographies: { type: 'array', items: { type: 'string' } },
                  investment_thesis: { type: 'string' },
                  focus_areas: { type: 'array', items: { type: 'string' } },
                  invests_in_women_founders: { type: 'boolean' },
                  invests_in_underrepresented: { type: 'boolean' },
                  parent_company: { type: 'string' },
                  innovation_program_name: { type: 'string' },
                  program_type: { type: 'string' }
                },
                required: ['name', 'source_type']
              }
            }
          }],
          tool_choice: { type: 'function', function: { name: 'extract_investor_data' } }
        }),
      });

      if (!aiResponse.ok) {
        const aiError = await aiResponse.text();
        console.error('AI extraction error:', aiError);
        return new Response(
          JSON.stringify({ 
            success: true, 
            data: {
              raw_content: markdown.substring(0, 5000),
              source_url: url,
              title: metadata.title,
              extraction_error: 'AI extraction failed'
            }
          }),
          { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      const aiData = await aiResponse.json();
      const toolCall = aiData.choices?.[0]?.message?.tool_calls?.[0];
      
      let extractedData: InvestorData | null = null;
      if (toolCall?.function?.arguments) {
        try {
          extractedData = JSON.parse(toolCall.function.arguments);
        } catch (e) {
          console.error('Failed to parse AI response:', e);
        }
      }

      return new Response(
        JSON.stringify({ 
          success: true, 
          data: {
            extracted: extractedData,
            source_url: url,
            title: metadata.title
          }
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    if (action === 'save') {
      // Save extracted investor data to database
      const { investorData, sourceUrl } = await req.json();

      if (!investorData?.name || !investorData?.source_type) {
        return new Response(
          JSON.stringify({ success: false, error: 'Name and source_type are required' }),
          { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      // Map investment stages to enum values
      const stageMap: Record<string, string> = {
        'pre-seed': 'pre_seed',
        'preseed': 'pre_seed',
        'pre_seed': 'pre_seed',
        'seed': 'seed',
        'series a': 'series_a',
        'series_a': 'series_a',
        'series b': 'series_b',
        'series_b': 'series_b',
        'series c': 'series_c_plus',
        'series c+': 'series_c_plus',
        'series_c_plus': 'series_c_plus',
        'growth': 'growth',
        'late stage': 'growth',
        'any': 'any'
      };

      const mappedStages = investorData.investment_stages?.map((s: string) => 
        stageMap[s.toLowerCase()] || s
      ).filter((s: string) => ['pre_seed', 'seed', 'series_a', 'series_b', 'series_c_plus', 'growth', 'any'].includes(s));

      const { data, error } = await supabase
        .from('investor_sources')
        .insert({
          name: investorData.name,
          firm_name: investorData.firm_name,
          source_type: investorData.source_type,
          website_url: investorData.website_url || sourceUrl,
          linkedin_url: investorData.linkedin_url,
          investment_stages: mappedStages,
          industries: investorData.industries,
          check_size_min: investorData.check_size_min,
          check_size_max: investorData.check_size_max,
          firm_location: investorData.firm_location,
          target_geographies: investorData.target_geographies,
          investment_thesis: investorData.investment_thesis,
          focus_areas: investorData.focus_areas,
          invests_in_women_founders: investorData.invests_in_women_founders,
          invests_in_underrepresented: investorData.invests_in_underrepresented,
          parent_company: investorData.parent_company,
          innovation_program_name: investorData.innovation_program_name,
          program_type: investorData.program_type,
          data_source: 'firecrawl_scrape',
          source_url: sourceUrl,
          scraped_at: new Date().toISOString(),
          verified: false
        })
        .select()
        .single();

      if (error) {
        console.error('Database insert error:', error);
        return new Response(
          JSON.stringify({ success: false, error: error.message }),
          { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      console.log('Saved investor source:', data.id);

      return new Response(
        JSON.stringify({ success: true, data }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    return new Response(
      JSON.stringify({ success: false, error: 'Invalid action. Use: search, extract, or save' }),
      { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Investor discovery error:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return new Response(
      JSON.stringify({ success: false, error: errorMessage }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
