import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface ApolloPersonMatch {
  id: string;
  first_name: string;
  last_name: string;
  name: string;
  email: string;
  linkedin_url: string;
  title: string;
  organization_name: string;
  phone_numbers: Array<{ sanitized_number: string; type: string }>;
  organization: {
    name: string;
    website_url: string;
    linkedin_url: string;
    primary_domain: string;
  };
}

interface ApolloOrganization {
  id: string;
  name: string;
  website_url: string;
  linkedin_url: string;
  primary_domain: string;
  industry: string;
  estimated_num_employees: number;
  short_description: string;
  city: string;
  state: string;
  country: string;
}

serve(async (req) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const APOLLO_API_KEY = Deno.env.get('APOLLO_API_KEY');
    if (!APOLLO_API_KEY) {
      throw new Error('APOLLO_API_KEY is not configured');
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    const { action, ...params } = await req.json();
    console.log(`Apollo enrichment action: ${action}`, params);

    // Action: Match a person by name and company
    if (action === 'match_person') {
      const { first_name, last_name, organization_name, domain, linkedin_url } = params;
      
      const response = await fetch('https://api.apollo.io/v1/people/match', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Cache-Control': 'no-cache',
        },
        body: JSON.stringify({
          api_key: APOLLO_API_KEY,
          first_name,
          last_name,
          organization_name,
          domain,
          linkedin_url,
          reveal_personal_emails: false,
          reveal_phone_number: true,
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error('Apollo match_person error:', response.status, errorText);
        return new Response(JSON.stringify({ 
          error: `Apollo API error: ${response.status}`,
          details: errorText 
        }), {
          status: response.status,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      const data = await response.json();
      console.log('Apollo match_person result:', data.person ? 'Found' : 'Not found');
      
      return new Response(JSON.stringify({
        success: true,
        person: data.person,
      }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Action: Get person details by Apollo ID
    if (action === 'get_person') {
      const { apollo_id } = params;
      
      const response = await fetch(`https://api.apollo.io/v1/people/${apollo_id}?api_key=${APOLLO_API_KEY}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error('Apollo get_person error:', response.status, errorText);
        return new Response(JSON.stringify({ 
          error: `Apollo API error: ${response.status}` 
        }), {
          status: response.status,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      const data = await response.json();
      
      return new Response(JSON.stringify({
        success: true,
        person: data.person,
      }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Action: Enrich an organization/company
    if (action === 'enrich_organization') {
      const { domain, name } = params;
      
      const response = await fetch('https://api.apollo.io/v1/organizations/enrich', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          api_key: APOLLO_API_KEY,
          domain,
          name,
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error('Apollo enrich_organization error:', response.status, errorText);
        return new Response(JSON.stringify({ 
          error: `Apollo API error: ${response.status}` 
        }), {
          status: response.status,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      const data = await response.json();
      console.log('Apollo organization enrichment:', data.organization?.name || 'Not found');
      
      return new Response(JSON.stringify({
        success: true,
        organization: data.organization,
      }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Action: Search organizations
    if (action === 'search_organizations') {
      const { q_organization_name, organization_locations, per_page = 10 } = params;
      
      const response = await fetch('https://api.apollo.io/v1/organizations/search', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          api_key: APOLLO_API_KEY,
          q_organization_name,
          organization_locations,
          per_page,
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error('Apollo search_organizations error:', response.status, errorText);
        return new Response(JSON.stringify({ 
          error: `Apollo API error: ${response.status}` 
        }), {
          status: response.status,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      const data = await response.json();
      console.log(`Apollo search found ${data.organizations?.length || 0} organizations`);
      
      return new Response(JSON.stringify({
        success: true,
        organizations: data.organizations,
        pagination: data.pagination,
      }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Action: Bulk enrich investors from our database
    if (action === 'enrich_investor') {
      const { investor_id } = params;
      
      // Fetch the investor from our database
      const { data: investor, error: fetchError } = await supabase
        .from('investor_sources')
        .select('*')
        .eq('id', investor_id)
        .single();

      if (fetchError || !investor) {
        return new Response(JSON.stringify({ 
          error: 'Investor not found',
          details: fetchError?.message 
        }), {
          status: 404,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      // Try to enrich the firm/organization first
      let orgData = null;
      if (investor.website_url || investor.firm_name) {
        const domain = investor.website_url 
          ? new URL(investor.website_url).hostname.replace('www.', '')
          : null;
        
        const orgResponse = await fetch('https://api.apollo.io/v1/organizations/enrich', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            api_key: APOLLO_API_KEY,
            domain,
            name: investor.firm_name,
          }),
        });

        if (orgResponse.ok) {
          const orgResult = await orgResponse.json();
          orgData = orgResult.organization;
        }
      }

      // Try to match the contact person
      let personData = null;
      if (investor.name || investor.linkedin_url) {
        const nameParts = investor.name?.split(' ') || [];
        const firstName = nameParts[0] || '';
        const lastName = nameParts.slice(1).join(' ') || '';
        
        const personResponse = await fetch('https://api.apollo.io/v1/people/match', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            api_key: APOLLO_API_KEY,
            first_name: firstName,
            last_name: lastName,
            organization_name: investor.firm_name,
            linkedin_url: investor.linkedin_url,
            reveal_personal_emails: false,
            reveal_phone_number: true,
          }),
        });

        if (personResponse.ok) {
          const personResult = await personResponse.json();
          personData = personResult.person;
        }
      }

      // Update our investor_sources record with enriched data
      const updateData: Record<string, any> = {
        enriched_at: new Date().toISOString(),
      };

      if (personData) {
        if (personData.email) updateData.contact_email = personData.email;
        if (personData.title) updateData.contact_title = personData.title;
        if (personData.phone_numbers?.[0]?.sanitized_number) {
          updateData.contact_phone = personData.phone_numbers[0].sanitized_number;
        }
        if (personData.linkedin_url && !investor.linkedin_url) {
          updateData.linkedin_url = personData.linkedin_url;
        }
      }

      if (orgData) {
        if (orgData.website_url && !investor.website_url) {
          updateData.website_url = orgData.website_url;
        }
        if (orgData.city || orgData.state || orgData.country) {
          updateData.firm_location = [orgData.city, orgData.state, orgData.country]
            .filter(Boolean)
            .join(', ');
        }
        if (orgData.short_description && !investor.investment_thesis) {
          updateData.investment_thesis = orgData.short_description;
        }
      }

      // Save enriched data
      const { error: updateError } = await supabase
        .from('investor_sources')
        .update(updateData)
        .eq('id', investor_id);

      if (updateError) {
        console.error('Error updating investor:', updateError);
      }

      return new Response(JSON.stringify({
        success: true,
        investor_id,
        person_found: !!personData,
        organization_found: !!orgData,
        fields_updated: Object.keys(updateData).filter(k => k !== 'enriched_at'),
        enriched_data: updateData,
      }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Action: Get enrichment stats
    if (action === 'get_stats') {
      const { data: stats, error } = await supabase
        .from('investor_sources')
        .select('id, enriched_at, contact_email, contact_phone')
        .order('created_at', { ascending: false });

      if (error) {
        throw error;
      }

      const total = stats?.length || 0;
      const enriched = stats?.filter(s => s.enriched_at).length || 0;
      const withEmail = stats?.filter(s => s.contact_email).length || 0;
      const withPhone = stats?.filter(s => s.contact_phone).length || 0;

      return new Response(JSON.stringify({
        success: true,
        stats: {
          total_investors: total,
          enriched: enriched,
          with_email: withEmail,
          with_phone: withPhone,
          pending_enrichment: total - enriched,
        },
      }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    return new Response(JSON.stringify({ 
      error: 'Invalid action',
      valid_actions: ['match_person', 'get_person', 'enrich_organization', 'search_organizations', 'enrich_investor', 'get_stats']
    }), {
      status: 400,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error) {
    console.error('Apollo enrich error:', error);
    return new Response(JSON.stringify({ 
      error: error instanceof Error ? error.message : 'Unknown error' 
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
