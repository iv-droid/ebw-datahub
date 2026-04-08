import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Search queries organized by focus area - EXPANDED for more diverse results
const SEARCH_QUERIES: Record<string, string[]> = {
  // DATA & AI - Tier 1
  data_ai_1: [
    'data infrastructure venture capital investors series A seed',
    'AI machine learning focused VC funds investing early stage',
    'big data analytics venture capital firms portfolio',
    'enterprise data startup investors seed funding',
    'Palantir investors venture capital data companies',
    'Databricks investors early stage data infrastructure',
    'Snowflake investors data cloud venture capital',
  ],
  data_ai_2: [
    'AI startup investors silicon valley early stage',
    'machine learning VC firms portfolio companies',
    'data science venture capital seed round investors',
    'MLOps investors venture capital infrastructure',
    'computer vision AI investors early stage',
    'NLP natural language processing VC investors',
  ],
  data_ai_3: [
    'data platform investors B2B enterprise funding',
    'AI infrastructure investors pre-seed seed',
    'analytics company investors VC funds list',
    'data warehouse investors venture capital 2024',
    'generative AI investors venture capital firms',
  ],
  
  // SAAS - Multiple tiers
  saas_1: [
    'SaaS B2B venture capital investors early stage',
    'enterprise software investors startup funding',
    'cloud software venture capital portfolio',
    'SaaS seed investors series A funding',
    'B2B software VC firms investing startups',
  ],
  saas_2: [
    'vertical SaaS investors industry specific software',
    'SaaS metrics investors ARR growth focused',
    'cloud infrastructure investors enterprise SaaS',
    'productivity software venture capital seed',
    'developer tools investors VC funds portfolio',
  ],
  saas_3: [
    'fintech SaaS investors B2B payments software',
    'healthcare SaaS investors healthtech venture capital',
    'HR tech SaaS investors workforce software VC',
    'marketing tech investors SaaS advertising',
    'sales tech investors CRM software venture capital',
  ],
  
  // REAL ESTATE & PROPTECH
  real_estate_1: [
    'real estate technology proptech venture capital',
    'proptech startup investors seed funding',
    'real estate tech VC investors portfolio',
    'construction technology investors contech funding',
  ],
  real_estate_2: [
    'property management software investors VC',
    'real estate marketplace investors proptech',
    'commercial real estate tech investors CRE',
    'residential proptech investors seed series A',
    'mortgage technology investors fintech',
  ],
  
  // MANUFACTURING & INDUSTRIAL
  manufacturing_1: [
    'manufacturing technology investors industrial startups',
    'industry 4.0 smart manufacturing venture capital',
    'industrial tech investors seed series A',
    'factory automation investors robotics VC',
  ],
  manufacturing_2: [
    'industrial IoT investors IIoT venture capital',
    'supply chain manufacturing investors logistics',
    'hardtech investors deep tech manufacturing',
    'industrial robotics investors automation VC',
    'aerospace manufacturing investors defense tech',
  ],
  
  // WOMEN-FOCUSED & IMPACT
  impact_women_1: [
    'women-focused venture capital investors female founders',
    'impact investors women entrepreneurs diverse founders',
    'female founder focused VC funds investment',
    'women led venture capital firms investing',
  ],
  impact_women_2: [
    'diverse founders investors underrepresented VC',
    'minority owned VC funds investing women',
    'gender lens investing venture capital funds',
    'female general partners VC firms portfolio',
    'women in tech investors startup funding',
  ],
  
  // TEXAS & GEORGIA - LOCAL
  texas_1: [
    'Texas venture capital investors Austin Houston startups',
    'Texas startup investors series A seed funding',
    'Austin Texas VC funds early stage portfolio',
    'Dallas Fort Worth investors venture capital',
    'Houston energy tech investors startups',
  ],
  georgia_1: [
    'Georgia venture capital Atlanta investors seed',
    'Southeast US investors early stage startups',
    'Atlanta Georgia VC funds early stage',
    'Atlanta tech investors fintech healthcare',
    'Georgia startup ecosystem investors seed',
  ],
  southeast_1: [
    'Nashville Tennessee investors venture capital',
    'Charlotte North Carolina VC funds startups',
    'Miami Florida investors early stage tech',
    'Research Triangle investors NC venture capital',
    'Birmingham Alabama investors startup funding',
  ],
  
  // IMPACT & ESG
  impact_1: [
    'impact investing early stage seed funds',
    'ESG focused venture capital investors',
    'social impact VC funds seed investing',
    'sustainable investing venture capital early stage',
  ],
  impact_2: [
    'climate tech investors clean energy VC',
    'circular economy investors sustainability venture',
    'social enterprise investors impact funding',
    'B Corp investors benefit corporation VC',
    'SDG aligned investors sustainable development',
  ],
  impact_esg_1: [
    'ESG impact investing venture capital fund',
    'sustainable venture capital investors 2024',
    'responsible investing VC firms portfolio',
    'green investing early stage startups',
    'impact measurement investors VC funds',
  ],
  impact_esg_2: [
    'UN PRI signatory venture capital firms',
    'climate positive investors venture capital',
    'regenerative investing early stage funds',
    'net zero investors climate tech VC',
    'biodiversity investing nature tech VC',
  ],
  
  // ENERGY & CLEANTECH
  energy_1: [
    'energy transition investors venture capital',
    'clean energy startup investors seed funding',
    'oil gas transition investors early stage',
    'renewable energy VC funds portfolio',
  ],
  energy_2: [
    'solar energy investors venture capital startups',
    'battery storage investors energy tech VC',
    'hydrogen fuel cell investors clean energy',
    'grid technology investors utilities VC',
    'carbon capture investors climate tech',
  ],
  energy_3: [
    'electric vehicle investors EV charging VC',
    'energy efficiency investors building tech',
    'smart grid investors utility technology VC',
    'oil field technology investors energy startups',
  ],
  
  // LOGISTICS & SUPPLY CHAIN  
  logistics_1: [
    'logistics technology investors venture capital',
    'supply chain startup investors seed funding',
    'freight tech VC funds portfolio companies',
    'last mile delivery investors logistics',
  ],
  logistics_2: [
    'warehouse automation investors logistics tech',
    'fleet management investors transportation VC',
    'shipping technology investors maritime startups',
    'cold chain logistics investors food supply',
    'reverse logistics investors returns technology',
  ],
  
  // FINTECH
  fintech_1: [
    'fintech investors payments venture capital',
    'banking technology investors neobank VC',
    'lending platform investors credit fintech',
    'wealthtech investors investment technology VC',
  ],
  fintech_2: [
    'insurtech investors insurance technology VC',
    'regtech investors compliance technology',
    'embedded finance investors API banking',
    'crypto blockchain investors DeFi venture',
    'B2B fintech investors enterprise payments',
  ],
  
  // HEALTHCARE & BIOTECH
  healthcare_1: [
    'digital health investors healthcare technology VC',
    'biotech investors life sciences venture capital',
    'medtech investors medical device startups',
    'telehealth investors virtual care VC',
  ],
  healthcare_2: [
    'pharmaceutical investors drug discovery VC',
    'mental health investors behavioral tech',
    'femtech investors women health technology',
    'diagnostics investors clinical testing VC',
    'healthcare AI investors clinical intelligence',
  ],
  
  // EMERGING MARKETS - State Department Focus  
  africa_1: [
    'African venture capital investors Lagos Nairobi',
    'Africa startup investors seed Series A',
    'South Africa VC funds Johannesburg investors',
    'Nigeria fintech investors African startups',
  ],
  africa_2: [
    'East Africa investors Kenya Tanzania VC',
    'West Africa investors Ghana Nigeria venture',
    'Africa energy investors renewable infrastructure',
    'African agritech investors agriculture VC',
    'Africa logistics investors supply chain',
  ],
  
  central_asia_1: [
    'Central Asia investors Kazakhstan Uzbekistan',
    'Eurasia venture capital funds startups',
    'Silk Road investors infrastructure development',
    'MENA region investors Middle East North Africa',
  ],
  
  balkans_1: [
    'Southeast Europe investors Balkans venture',
    'Serbia startup investors Belgrade VC funds',
    'Croatia investors tech startups Zagreb',
    'Romania investors Bucharest venture capital',
    'Bulgaria investors Sofia tech startups',
  ],
  
  // TOP VC FIRMS - Direct searches
  top_vc_1: [
    'Sequoia Capital portfolio companies investors',
    'Andreessen Horowitz a16z portfolio investments',
    'Accel Partners investments portfolio companies',
    'Benchmark Capital portfolio startup investments',
  ],
  top_vc_2: [
    'Kleiner Perkins investments portfolio companies',
    'Greylock Partners portfolio companies investments',
    'Lightspeed Venture Partners portfolio',
    'General Catalyst investments portfolio',
    'Index Ventures portfolio companies investments',
  ],
  top_vc_3: [
    'Bessemer Venture Partners portfolio companies',
    'NEA New Enterprise Associates investments',
    'Battery Ventures portfolio companies',
    'First Round Capital portfolio investments',
    'Founders Fund portfolio companies startups',
  ],
  
  // SEED & PRE-SEED SPECIFIC
  seed_1: [
    'pre-seed investors first check venture capital',
    'seed stage investors early stage funding',
    'angel investor networks organized groups',
    'micro VC funds sub $50M early stage',
  ],
  seed_2: [
    'accelerator investors startup programs funding',
    'incubator investment programs early stage',
    'syndicate angel investors platforms',
    'scout programs venture capital seed',
    'emerging managers VC new funds',
  ],
  seed_preseed_1: [
    'pre-seed VC funds investing $100K $500K',
    'first check investors pre-seed venture capital',
    'idea stage investors startup funding',
    'friends family round institutional investors',
    'emerging fund managers first time funds',
  ],
  seed_preseed_2: [
    'solo GP venture capital funds pre-seed',
    'rolling fund managers venture capital',
    'angel syndicates AngelList investors',
    'super angel investors high net worth',
    'nano VC funds under $25M AUM',
  ],
  
  // CORPORATE VENTURE - EXPANDED
  corporate_1: [
    'corporate venture capital CVC investors',
    'strategic investors corporate startup funding',
    'Fortune 500 corporate venture arms',
    'tech company venture investments corporate',
  ],
  corporate_2: [
    'Google Ventures GV portfolio companies',
    'Intel Capital investments portfolio startups',
    'Salesforce Ventures portfolio companies',
    'Microsoft M12 venture investments',
    'Amazon Alexa Fund portfolio investments',
  ],
  corporate_venture_1: [
    'corporate venture capital arms Fortune 500',
    'CVC corporate venture investors list 2024',
    'strategic corporate investors technology startups',
    'enterprise corporate venture capital funds',
    'industrial corporate venture capital arms',
  ],
  corporate_venture_2: [
    'Comcast Ventures portfolio companies',
    'Cisco Investments corporate venture capital',
    'Samsung NEXT portfolio startup investments',
    'Qualcomm Ventures portfolio companies',
    'Nvidia GPU Ventures investments startups',
  ],
  
  // FAMILY OFFICES - EXPANDED
  family_office_1: [
    'family office investors direct startup investment',
    'multi-family office venture investing',
    'single family office tech investments',
    'family office co-investment platforms',
  ],
  family_office_2: [
    'billionaire family offices investing startups',
    'family office direct investment technology',
    'ultra high net worth family office investors',
    'generational wealth family office venture',
    'family office network startup investments',
  ],
  family_office_3: [
    'family office private equity direct deals',
    'family capital group investors startups',
    'inherited wealth family office technology',
    'family office CIO investment officers',
    'private family investment office venture',
  ],
  
  // ANGEL INVESTORS - EXPANDED
  angel_1: [
    'angel investor networks Silicon Valley',
    'angel groups organized investing networks',
    'super angel investors tech startups',
    'angel investor syndicates platforms',
  ],
  angel_2: [
    'tech executive angel investors startup',
    'former founder angel investors portfolio',
    'operator angel investors SaaS technology',
    'celebrity angel investors entertainment tech',
    'athlete angel investors sports technology',
  ],
  angel_3: [
    'women angel investors female founders network',
    'diverse angel investor groups minority',
    'international angel investors cross border',
    'industry expert angel investors domain',
    'serial entrepreneur angel investors',
  ],
  
  // SOCIAL TECH / IMPACT TECH
  social_tech_1: [
    'social impact technology investors venture capital',
    'tech for good investors startup funding',
    'social enterprise technology investors VC',
    'civic tech investors government technology',
    'nonprofit technology investors social startups',
  ],
  social_tech_2: [
    'community platform investors social network VC',
    'social innovation investors technology startups',
    'public benefit technology investors B Corp',
    'accessibility technology investors disability tech',
    'inclusive technology investors underserved markets',
  ],
  
  // EDUTECH / EDUCATION TECHNOLOGY  
  edutech_1: [
    'edtech investors education technology venture capital',
    'learning technology investors startup funding',
    'K12 education investors school technology VC',
    'higher education investors university technology',
    'online learning investors e-learning VC',
  ],
  edutech_2: [
    'workforce education investors upskilling technology',
    'corporate training investors learning platforms',
    'language learning investors edtech startups',
    'STEM education investors coding bootcamp VC',
    'early childhood education investors preschool tech',
  ],
  edutech_3: [
    'tutoring platform investors education marketplace',
    'student success investors higher ed technology',
    'credentialing investors certification technology',
    'skills assessment investors education analytics',
    'immersive learning investors VR AR education',
  ],
};

async function runCrawl(category: string, supabase: any, firecrawlKey: string, lovableKey: string) {
  const queries = SEARCH_QUERIES[category] || [];
  let saved = 0;
  let processed = 0;

  for (const query of queries) {
    console.log(`[${category}] Searching: ${query}`);
    
    try {
      const searchRes = await fetch('https://api.firecrawl.dev/v1/search', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${firecrawlKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ query, limit: 15 }),
      });

      if (!searchRes.ok) {
        console.error(`[${category}] Search failed for: ${query}`);
        continue;
      }

      const searchData = await searchRes.json();
      const results = searchData.data || [];
      console.log(`[${category}] Found ${results.length} results for: ${query}`);

      for (const result of results) {
        processed++;
        
        try {
          // Check if URL already exists
          const { data: existing } = await supabase
            .from('investor_sources')
            .select('id')
            .eq('website_url', result.url)
            .single();

          if (existing) {
            console.log(`[${category}] Skipping duplicate: ${result.url}`);
            continue;
          }

          // Scrape page
          const scrapeRes = await fetch('https://api.firecrawl.dev/v1/scrape', {
            method: 'POST',
            headers: {
              'Authorization': `Bearer ${firecrawlKey}`,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({ 
              url: result.url, 
              formats: ['markdown'], 
              onlyMainContent: true,
              timeout: 30000
            }),
          });

          if (!scrapeRes.ok) {
            console.error(`[${category}] Scrape failed: ${result.url}`);
            continue;
          }

          const scrapeData = await scrapeRes.json();
          const markdown = scrapeData.data?.markdown || '';
          
          if (!markdown || markdown.length < 200) {
            console.log(`[${category}] Content too short: ${result.url}`);
            continue;
          }

          // AI extraction
          const aiRes = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
            method: 'POST',
            headers: {
              'Authorization': `Bearer ${lovableKey}`,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              model: 'google/gemini-2.5-flash',
              messages: [
                { 
                  role: 'system', 
                  content: `You are an expert at extracting investor information from web pages. 
                  Extract structured data about venture capital firms, angel investors, or investment groups.
                  Return JSON with these fields:
                  - name: The firm or investor name
                  - firm_name: The official firm name (if different from name)
                  - source_type: One of: vc_fund, angel, accelerator, corporate_venture, family_office
                  - investment_thesis: Brief description of what they invest in
                  - firm_location: City, State or Country
                  - industries: Array of industries they focus on
                  - investment_stages: Array from: pre_seed, seed, series_a, series_b, series_c_plus, growth
                  - invests_in_women_founders: boolean if they explicitly mention supporting women founders
                  - target_geographies: Array of regions they invest in
                  
                  If this is NOT an investor page (e.g., a news article, product page, etc.), return {"skip":true}`
                },
                { role: 'user', content: `Extract investor information from this page: ${result.url}\n\n${markdown.substring(0, 8000)}` }
              ],
              response_format: { type: 'json_object' }
            }),
          });

          if (!aiRes.ok) {
            console.error(`[${category}] AI extraction failed: ${result.url}`);
            continue;
          }

          const aiData = await aiRes.json();
          const extracted = JSON.parse(aiData.choices?.[0]?.message?.content || '{}');
          
          if (extracted.skip || !extracted.name) {
            console.log(`[${category}] Not an investor page: ${result.url}`);
            continue;
          }

          // Save to DB
          const { error } = await supabase.from('investor_sources').insert({
            name: extracted.name,
            firm_name: extracted.firm_name || extracted.name,
            source_type: ['vc_fund', 'angel', 'accelerator', 'corporate_venture', 'family_office'].includes(extracted.source_type) 
              ? extracted.source_type 
              : 'vc_fund',
            website_url: result.url,
            investment_thesis: extracted.investment_thesis,
            firm_location: extracted.firm_location,
            industries: extracted.industries || [],
            investment_stages: (extracted.investment_stages || []).filter((s: string) => 
              ['pre_seed', 'seed', 'series_a', 'series_b', 'series_c_plus', 'growth'].includes(s)
            ),
            invests_in_women_founders: extracted.invests_in_women_founders || false,
            target_geographies: extracted.target_geographies || [],
            data_source: `firecrawl_${category}`,
            source_url: result.url,
            scraped_at: new Date().toISOString(),
            verified: false
          });

          if (!error) {
            saved++;
            console.log(`[${category}] ✓ Saved: ${extracted.name}`);
          } else {
            console.error(`[${category}] DB error:`, error.message);
          }
        } catch (e) {
          console.error(`[${category}] Error processing ${result.url}:`, e);
        }
      }
    } catch (e) {
      console.error(`[${category}] Query error:`, e);
    }
  }

  console.log(`[${category}] COMPLETE: Saved ${saved} of ${processed} processed`);
  return { category, saved, processed };
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const body = await req.json();
    const action = body.action || 'status';

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    if (action === 'status') {
      const { count } = await supabase
        .from('investor_sources')
        .select('*', { count: 'exact', head: true });
      
      const { data: recent } = await supabase
        .from('investor_sources')
        .select('name, firm_name, source_type, data_source, created_at')
        .order('created_at', { ascending: false })
        .limit(20);
      
      const { data: byCat } = await supabase
        .from('investor_sources')
        .select('data_source');
      
      const categoryCounts: Record<string, number> = {};
      (byCat || []).forEach((r: any) => {
        categoryCounts[r.data_source] = (categoryCounts[r.data_source] || 0) + 1;
      });
      
      return new Response(
        JSON.stringify({ success: true, count, categoryCounts, recent, availableCategories: Object.keys(SEARCH_QUERIES) }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // For batch crawl, use background task
    const firecrawlKey = Deno.env.get('FIRECRAWL_API_KEY');
    const lovableKey = Deno.env.get('LOVABLE_API_KEY');

    if (!firecrawlKey || !lovableKey) {
      return new Response(
        JSON.stringify({ success: false, error: 'API keys not configured' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const category = body.category || 'data_ai_1';
    
    // Use EdgeRuntime.waitUntil for background processing
    const crawlPromise = runCrawl(category, supabase, firecrawlKey, lovableKey);
    
    // @ts-ignore - EdgeRuntime is available in Supabase Edge Functions
    if (typeof EdgeRuntime !== 'undefined' && EdgeRuntime.waitUntil) {
      // @ts-ignore
      EdgeRuntime.waitUntil(crawlPromise);
      
      return new Response(
        JSON.stringify({ 
          success: true, 
          message: `Started background crawl for category: ${category}`,
          category,
          queries: SEARCH_QUERIES[category]?.length || 0
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    } else {
      // Fallback: run synchronously but with timeout protection
      const result = await crawlPromise;
      return new Response(
        JSON.stringify({ success: true, ...result }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

  } catch (error) {
    console.error('Error:', error);
    return new Response(
      JSON.stringify({ success: false, error: String(error) }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
