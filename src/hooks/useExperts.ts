import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Expert, getCoordinatesForLocation } from "@/data/experts";
import { toast } from "@/hooks/use-toast";

interface UseExpertsOptions {
  industry?: string | null;
  search?: string;
  ambassadorsOnly?: boolean;
}

export function useExperts(options: UseExpertsOptions = {}) {
  const [experts, setExperts] = useState<Expert[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchExperts = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      // Use the get_public_experts database function for security
      const { data, error: dbError } = await supabase.rpc("get_public_experts", {
        limit_count: 100,
        offset_count: 0,
        search_query: options.search || null,
        industry_filter: options.industry || null,
      });

      if (dbError) {
        console.error("[useExperts] Database error:", dbError);
        throw dbError;
      }

      // Transform and add coordinates
      const transformedExperts: Expert[] = (data || []).map((exp: any) => ({
        id: exp.id,
        user_id: exp.user_id,
        name: exp.name,
        title: exp.title,
        bio: exp.bio,
        image_url: exp.image_url,
        location: exp.location,
        coordinates: getCoordinatesForLocation(exp.location),
        hourly_rate: exp.hourly_rate,
        rate_currency: exp.rate_currency || "USD",
        show_pricing: exp.show_pricing ?? true,
        badge_level: exp.badge_level,
        belt_color: exp.belt_color,
        primary_role: exp.primary_role,
        industry: exp.industry,
        expertise: exp.expertise,
        credentials: exp.credentials,
        is_available: exp.is_available ?? true,
        is_ambassador: exp.is_ambassador ?? false,
        rating: exp.rating,
        sessions_completed: exp.sessions_completed ?? 0,
        website_url: exp.website_url,
        video_intro_url: exp.video_intro_url,
      }));

      // Filter ambassadors if requested
      const filtered = options.ambassadorsOnly
        ? transformedExperts.filter((e) => e.is_ambassador)
        : transformedExperts;

      console.log(`[useExperts] Loaded ${filtered.length} experts`);
      setExperts(filtered);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to load experts";
      console.error("[useExperts] Error:", err);
      setError(message);
      toast({
        title: "Error Loading Experts",
        description: message,
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  }, [options.industry, options.search, options.ambassadorsOnly]);

  useEffect(() => {
    fetchExperts();
  }, [fetchExperts]);

  return {
    experts,
    isLoading,
    error,
    refetch: fetchExperts,
  };
}

// Fetch a single expert by ID or email
export async function fetchExpertById(id: string): Promise<Expert | null> {
  try {
    const { data, error } = await supabase
      .from("experts")
      .select("*")
      .eq("id", id)
      .single();

    if (error || !data) return null;

    return {
      ...data,
      coordinates: getCoordinatesForLocation(data.location),
    } as Expert;
  } catch {
    return null;
  }
}
