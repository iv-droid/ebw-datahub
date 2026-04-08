/**
 * useGroundMe Hook
 * 
 * Provides the "Ground Me" command for IV to deliver investor readiness status.
 * Works across sessions using the Investor Suite checklist data.
 */

import { useCallback } from "react";
import { useInvestorReadiness } from "./useInvestorReadiness";
import { 
  generateGroundMeResponse, 
  formatGroundMeAsText,
  type GroundMeResponse 
} from "@/types/investorReadiness";

interface UseGroundMeReturn {
  canGroundMe: boolean;
  isLoading: boolean;
  getGroundMeResponse: () => GroundMeResponse | null;
  getGroundMeText: () => string;
  hasChecklist: boolean;
}

export function useGroundMe(): UseGroundMeReturn {
  const { checklist, isLoading, progress, readinessLevel, gaps } = useInvestorReadiness();

  const hasChecklist = !!checklist;
  const canGroundMe = hasChecklist && !isLoading;

  const getGroundMeResponse = useCallback((): GroundMeResponse | null => {
    if (!checklist) return null;
    return generateGroundMeResponse(checklist, progress, readinessLevel, gaps);
  }, [checklist, progress, readinessLevel, gaps]);

  const getGroundMeText = useCallback((): string => {
    if (isLoading) {
      return "I'm loading your Investor Suite status. One moment...";
    }

    if (!checklist) {
      return "I can't see your Investor Suite state yet—open Investor Suite once, then try 'Ground me' again.";
    }

    const response = generateGroundMeResponse(checklist, progress, readinessLevel, gaps);
    return formatGroundMeAsText(response);
  }, [checklist, isLoading, progress, readinessLevel, gaps]);

  return {
    canGroundMe,
    isLoading,
    getGroundMeResponse,
    getGroundMeText,
    hasChecklist,
  };
}
