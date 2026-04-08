import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { industries } from "@/data/industries";

interface UseCategoryImagesResult {
  categoryImages: Map<string, string>;
  isLoading: boolean;
  error: string | null;
  getImageForIndustry: (industryId: string) => string | null;
  lastRefreshed: Date | null;
}

// Fallback placeholder for categories with no expert photos
const PLACEHOLDER_IMAGE = "/placeholder.svg";

// Static fallback images for specific categories that have AI-generated placeholders
const CATEGORY_FALLBACK_IMAGES: Record<string, string> = {
  hospitality: "/experts/hospitality-featured.jpg",
  jewelry: "/experts/jewelry-featured.jpg",
  technology: "/experts/technology-featured.jpg",
  "venture-capital": "/experts/venture-capital-featured.jpg",
};

export function useCategoryImages(): UseCategoryImagesResult {
  const [experts, setExperts] = useState<
    Array<{ industry: string; image_url: string; name: string; is_ambassador: boolean }>
  >([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastRefreshed, setLastRefreshed] = useState<Date | null>(null);
  useEffect(() => {
    let cancelled = false;

    async function fetchExperts() {
      try {
        setIsLoading(true);
        setError(null);

        // Fetch all available experts with images, prioritizing ambassadors
        const { data, error: fetchError } = await supabase
          .from("experts")
          .select("industry, image_url, name, is_ambassador")
          .eq("is_available", true)
          .not("image_url", "is", null)
          .not("industry", "is", null)
          .order("is_ambassador", { ascending: false })
          .order("updated_at", { ascending: false });

        if (fetchError) throw fetchError;
        if (!cancelled) {
          setExperts(data || []);
          setLastRefreshed(new Date());
        }
      } catch (err) {
        console.error("Error fetching category images:", err);
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Failed to fetch category images");
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    fetchExperts();

    // Keep ONE Board category cards fresh without requiring a hard refresh
    const interval = window.setInterval(fetchExperts, 15_000);
    const onFocus = () => fetchExperts();
    window.addEventListener("focus", onFocus);

    return () => {
      cancelled = true;
      window.clearInterval(interval);
      window.removeEventListener("focus", onFocus);
    };
  }, []);

  // Build a map of industry ID -> image URL
  const categoryImages = useMemo(() => {
    const imageMap = new Map<string, string>();

    const normalize = (value: string) =>
      value
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, " ")
        .trim();

    const matchesPattern = (expertIndustryRaw: string, patternRaw: string): boolean => {
      const expertIndustry = normalize(expertIndustryRaw);
      const pattern = normalize(patternRaw);
      if (!pattern) return false;

      // If it's a multi-word pattern, do a phrase match on normalized text.
      if (pattern.includes(" ")) {
        return expertIndustry.includes(pattern);
      }

      // For short tokens (ai, it, hr, vc, cpg, etc.) we MUST do whole-word matching;
      // substring matching makes "blockchain" match "ai" (ch-ai-n) and "financial" match "ai".
      const tokens = expertIndustry.split(/\s+/).filter(Boolean);
      if (pattern.length <= 3) {
        return tokens.includes(pattern);
      }
      return tokens.some((t) => t === pattern || t.includes(pattern));
    };

    // For each industry category, find the first matching expert
    for (const industry of industries) {
      const matchingExpert = experts.find((expert) => {
        if (!expert.industry) return false;

        return industry.industryMatch.some((pattern) => matchesPattern(expert.industry, pattern));
      });

      if (matchingExpert?.image_url) {
        imageMap.set(industry.id, matchingExpert.image_url);
      }
    }

    return imageMap;
  }, [experts]);

  const getImageForIndustry = (industryId: string): string | null => {
    // First check database-driven images, then fallback to static images
    return categoryImages.get(industryId) || CATEGORY_FALLBACK_IMAGES[industryId] || null;
  };

  return {
    categoryImages,
    isLoading,
    error,
    getImageForIndustry,
    lastRefreshed,
  };
}
