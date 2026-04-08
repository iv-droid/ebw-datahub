import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export interface F50AssessmentStatus {
  isFoundHers50: boolean;
  hasFullAssessment: boolean;
  assessmentId: string | null;
  assessmentSource: string | null;
  assessmentStatus: string | null;
  isLoading: boolean;
}

/**
 * Post-login assessment check — always queries Supabase live.
 * Lovable is NOT the system of record. This hook reads truth from DB only.
 */
export function useF50AssessmentCheck(userId: string | undefined): F50AssessmentStatus {
  const { data, isLoading } = useQuery({
    queryKey: ["f50-assessment-check", userId],
    queryFn: async () => {
      if (!userId) return null;

      // 1. Check if user is FoundHers50
      const { data: profile } = await supabase
        .from("profiles")
        .select("foundhers50")
        .eq("id", userId)
        .maybeSingle();

      const isF50 = profile?.foundhers50 === true;

      // 2. Check for full assessment record
      const { data: assessment } = await supabase
        .from("assessment_data")
        .select("id, source, status")
        .eq("user_id", userId)
        .in("status", ["completed", "processing", "uploaded"])
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();

      return {
        isF50,
        assessment,
      };
    },
    enabled: !!userId,
    staleTime: 30_000, // Re-check every 30s max
  });

  return {
    isFoundHers50: data?.isF50 ?? false,
    hasFullAssessment: !!data?.assessment,
    assessmentId: data?.assessment?.id ?? null,
    assessmentSource: data?.assessment?.source ?? null,
    assessmentStatus: data?.assessment?.status ?? null,
    isLoading,
  };
}
