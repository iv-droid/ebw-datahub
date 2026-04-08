import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const BATCH_SIZE = 50;
const DELAY_MS = 1000;

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

const logStep = (step: string, details?: Record<string, unknown>) => {
  console.log(`[batch-enrich] ${step}`, details ? JSON.stringify(details) : '');
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
  const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const APOLLO_API_KEY = Deno.env.get("APOLLO_API_KEY");
  const PERPLEXITY_API_KEY = Deno.env.get("PERPLEXITY_API_KEY");

  const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

  const results = {
    processed: 0,
    apollo_enriched: 0,
    perplexity_enriched: 0,
    errors: 0,
    skipped: 0,
  };

  try {
    // 1. Grab a batch of pending contacts
    const { data: contacts, error: fetchError } = await supabase
      .from("hub_contacts")
      .select("id, name, email, company, firm_name, title, metadata, enrichment_attempts")
      .eq("profile_status", "pending")
      .lt("enrichment_attempts", 3)
      .order("created_at", { ascending: true })
      .limit(BATCH_SIZE);

    if (fetchError) throw fetchError;
    if (!contacts?.length) {
      return new Response(
        JSON.stringify({ message: "No pending contacts to enrich", ...results }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    logStep("Processing batch", { count: contacts.length });

    for (const contact of contacts) {
      results.processed++;

      try {
        // Mark as enriching
        await supabase
          .from("hub_contacts")
          .update({
            profile_status: "enriching",
            enrichment_attempts: (contact.enrichment_attempts || 0) + 1,
          })
          .eq("id", contact.id);

        let apolloData: Record<string, unknown> | null = null;
        let perplexitySummary: string | null = null;

        // --- APOLLO ENRICHMENT ---
        if (APOLLO_API_KEY && contact.name) {
          try {
            const company = contact.firm_name || contact.company || "";

            const apolloRes = await fetch("https://api.apollo.io/api/v1/people/match", {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                "x-api-key": APOLLO_API_KEY,
              },
              body: JSON.stringify({
                name: contact.name,
                organization_name: company || undefined,
                email: contact.email || undefined,
              }),
            });

            if (apolloRes.ok) {
              const data = await apolloRes.json();
              if (data.person) {
                apolloData = {
                  title: data.person.title,
                  linkedin_url: data.person.linkedin_url,
                  city: data.person.city,
                  state: data.person.state,
                  country: data.person.country,
                  headline: data.person.headline,
                  photo_url: data.person.photo_url,
                  organization: data.person.organization?.name,
                  org_website: data.person.organization?.website_url,
                  org_industry: data.person.organization?.industry,
                  org_size: data.person.organization?.estimated_num_employees,
                };
                results.apollo_enriched++;
              }
            } else {
              logStep(`Apollo match failed`, { contactId: contact.id, status: apolloRes.status });
            }
            await sleep(DELAY_MS);
          } catch (e) {
            logStep(`Apollo error`, { contactId: contact.id, error: e instanceof Error ? e.message : String(e) });
          }
        }

        // --- PERPLEXITY ENRICHMENT ---
        if (PERPLEXITY_API_KEY && contact.name) {
          try {
            const company = contact.firm_name || contact.company || "";
            const searchQuery = company
              ? `${contact.name} ${company} professional background investor entrepreneur`
              : `${contact.name} professional background investor entrepreneur`;

            const perplexityRes = await fetch("https://api.perplexity.ai/chat/completions", {
              method: "POST",
              headers: {
                "Authorization": `Bearer ${PERPLEXITY_API_KEY}`,
                "Content-Type": "application/json",
              },
              body: JSON.stringify({
                model: "sonar",
                messages: [
                  {
                    role: "system",
                    content: "You are a professional research assistant. Write a concise 2-3 sentence professional bio for this person based on publicly available information. Focus on their current role, notable achievements, and industry. If you cannot find information, respond with 'No public information found.'"
                  },
                  { role: "user", content: searchQuery },
                ],
              }),
            });

            if (perplexityRes.ok) {
              const data = await perplexityRes.json();
              perplexitySummary = data.choices?.[0]?.message?.content || null;
              if (perplexitySummary && !perplexitySummary.includes("No public information found")) {
                results.perplexity_enriched++;
              }
            } else {
              logStep(`Perplexity failed`, { contactId: contact.id, status: perplexityRes.status });
            }
            await sleep(DELAY_MS);
          } catch (e) {
            logStep(`Perplexity error`, { contactId: contact.id, error: e instanceof Error ? e.message : String(e) });
          }
        }

        // --- SAVE RESULTS ---
        const updateData: Record<string, unknown> = {
          profile_status: "complete",
          profile_enriched_at: new Date().toISOString(),
          enrichment_error: null,
        };

        if (apolloData) {
          updateData.metadata = {
            ...(contact.metadata as Record<string, unknown> || {}),
            apollo: apolloData,
          };
          if (apolloData.title && !contact.title) {
            updateData.title = apolloData.title;
          }
          if (apolloData.linkedin_url) {
            updateData.linkedin_url = apolloData.linkedin_url;
          }
        }

        if (perplexitySummary) {
          updateData.perplexity_summary = perplexitySummary;
        }

        await supabase.from("hub_contacts").update(updateData).eq("id", contact.id);

      } catch (contactError) {
        results.errors++;
        logStep(`Error processing contact`, { contactId: contact.id, error: contactError instanceof Error ? contactError.message : String(contactError) });

        await supabase
          .from("hub_contacts")
          .update({
            profile_status: "error",
            enrichment_error: contactError instanceof Error ? contactError.message : "Unknown error",
          })
          .eq("id", contact.id);
      }
    }

    logStep("Batch complete", results);

    // Audit log
    await supabase.from("hub_contact_sync_log").insert({
      operation: "batch_enrich",
      source_system: "batch-enrich",
      contact_count: results.processed,
      success_count: results.apollo_enriched + results.perplexity_enriched,
      request_payload: { batch_size: BATCH_SIZE },
      response_summary: results,
    });

    return new Response(
      JSON.stringify({ message: `Processed ${results.processed} contacts`, ...results }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );

  } catch (error) {
    logStep("Fatal error", { error: error instanceof Error ? error.message : String(error) });
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
