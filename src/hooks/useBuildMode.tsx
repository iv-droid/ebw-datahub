import { useState, useCallback, createContext, useContext, ReactNode, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';

export type BuildContext = 
  | 'OVERNIGHT_FINDS' 
  | 'RECOMMENDATIONS_TODAY' 
  | 'LETS_CREATE' 
  | 'CLARITY_GUIDANCE'
  | 'MONEY_SCENARIO'
  | 'FIND_CUSTOMERS'
  | 'PITCH_DECK'
  | 'PLAN_FINANCES'
  | null;

export type FindCategory = 'contracts' | 'capital' | 'sales' | 'learning' | 'partnerships' | 'platform';
export type FindStatus = 'new' | 'viewed' | 'accepted' | 'dismissed';
export type RecommendationStatus = 'new' | 'viewed' | 'started' | 'completed' | 'dismissed';

export interface CtaAction {
  mode?: string;
  context?: string;
  action?: string;
  payload?: Record<string, unknown>;
}

export interface OvernightFind {
  id: string;
  user_id: string;
  title: string;
  summary: string | null;
  category: string;
  source: string | null;
  cta_label: string;
  cta_action: CtaAction | null;
  confidence: number | null;
  status: FindStatus;
  expires_at: string | null;
  created_at: string;
  is_seeded: boolean;
}

export interface DailyRecommendation {
  id: string;
  user_id: string;
  title: string;
  why: string | null;
  priority: number;
  cta_label: string;
  cta_action: CtaAction | null;
  date_for: string;
  status: RecommendationStatus;
  created_at: string;
  is_seeded: boolean;
}

// Default template finds for seeding
const DEFAULT_FINDS: Omit<OvernightFind, 'id' | 'user_id' | 'created_at'>[] = [
  {
    title: "New funding opportunity spotted",
    summary: "Based on your profile, we found 3 investors actively seeking founders in your industry who have recently closed similar deals.",
    category: "capital",
    source: "template",
    cta_label: "Draft outreach",
    cta_action: { mode: "BUILD", context: "OVERNIGHT_FINDS", action: "DRAFT_OUTREACH", payload: { type: "investor" } },
    confidence: 0.85,
    status: "new",
    expires_at: null,
    is_seeded: true
  },
  {
    title: "Partnership match identified",
    summary: "A complementary business in your network is looking for collaboration opportunities that align with your offerings.",
    category: "partnerships",
    source: "template",
    cta_label: "Review match",
    cta_action: { mode: "BUILD", context: "OVERNIGHT_FINDS", action: "REVIEW_MATCH", payload: {} },
    confidence: 0.78,
    status: "new",
    expires_at: null,
    is_seeded: true
  },
  {
    title: "New learning module available",
    summary: "ONE University just released a module on pitch deck optimization—relevant to your current funding stage.",
    category: "learning",
    source: "template",
    cta_label: "Start learning",
    cta_action: { mode: "BUILD", context: "OVERNIGHT_FINDS", action: "START_LEARNING", payload: { moduleId: "pitch-deck" } },
    confidence: 0.92,
    status: "new",
    expires_at: null,
    is_seeded: true
  }
];

// Default template recommendations for seeding
const DEFAULT_RECOMMENDATIONS: Omit<DailyRecommendation, 'id' | 'user_id' | 'created_at' | 'date_for'>[] = [
  {
    title: "Complete your founder profile",
    why: "Investors and partners find you 3x faster with a complete profile.",
    priority: 1,
    cta_label: "Start",
    cta_action: { mode: "BUILD", context: "RECOMMENDATIONS_TODAY", action: "PROFILE_BUILDER", payload: {} },
    status: "new",
    is_seeded: true
  },
  {
    title: "Review your financial model",
    why: "Your last update was 2 weeks ago—keeping it fresh shows investor-readiness.",
    priority: 2,
    cta_label: "Start",
    cta_action: { mode: "BUILD", context: "RECOMMENDATIONS_TODAY", action: "MONEY_SCENARIO", payload: {} },
    status: "new",
    is_seeded: true
  },
  {
    title: "Set your weekly focus areas",
    why: "Tell IV what matters this week so overnight finds are more relevant.",
    priority: 3,
    cta_label: "Start",
    cta_action: { mode: "BUILD", context: "RECOMMENDATIONS_TODAY", action: "SET_FOCUS", payload: {} },
    status: "new",
    is_seeded: true
  }
];

interface BuildModeState {
  isActive: boolean;
  context: BuildContext;
  overnightFinds: OvernightFind[];
  recommendations: DailyRecommendation[];
  isLoadingFinds: boolean;
  isLoadingRecommendations: boolean;
  isSeeding: boolean;
}

interface BuildModeActions {
  enterBuildMode: (context: BuildContext) => void;
  exitBuildMode: () => void;
  updateFindStatus: (findId: string, status: FindStatus) => Promise<void>;
  updateRecommendationStatus: (recommendationId: string, status: RecommendationStatus) => Promise<void>;
  refetchFinds: () => void;
  refetchRecommendations: () => void;
}

interface BuildModeContextType extends BuildModeState, BuildModeActions {}

const BuildModeContext = createContext<BuildModeContextType | undefined>(undefined);

export function BuildModeProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [isActive, setIsActive] = useState(false);
  const [context, setContext] = useState<BuildContext>(null);
  const [isSeeding, setIsSeeding] = useState(false);

  // Fetch overnight finds - prefer non-seeded rows when real data exists
  const { 
    data: overnightFinds = [], 
    isLoading: isLoadingFinds,
    refetch: refetchFinds 
  } = useQuery({
    queryKey: ['overnight-finds', user?.id],
    queryFn: async () => {
      if (!user?.id) return [];
      const now = new Date().toISOString();
      
      // First check if any non-seeded rows exist
      const { data: realFinds, error: realError } = await supabase
        .from('overnight_finds')
        .select('*')
        .eq('user_id', user.id)
        .eq('is_seeded', false)
        .neq('status', 'dismissed')
        .or(`expires_at.is.null,expires_at.gt.${now}`)
        .order('created_at', { ascending: false });
      
      if (realError) throw realError;
      
      // If real data exists, return only real data
      if (realFinds && realFinds.length > 0) {
        return realFinds as OvernightFind[];
      }
      
      // Otherwise, return seeded data
      const { data, error } = await supabase
        .from('overnight_finds')
        .select('*')
        .eq('user_id', user.id)
        .neq('status', 'dismissed')
        .or(`expires_at.is.null,expires_at.gt.${now}`)
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      return (data || []) as OvernightFind[];
    },
    enabled: !!user?.id,
  });

  // Fetch today's recommendations - prefer non-seeded rows when real data exists
  const { 
    data: recommendations = [], 
    isLoading: isLoadingRecommendations,
    refetch: refetchRecommendations 
  } = useQuery({
    queryKey: ['daily-recommendations', user?.id],
    queryFn: async () => {
      if (!user?.id) return [];
      const today = new Date().toISOString().split('T')[0];
      
      // First check if any non-seeded rows exist for today
      const { data: realRecs, error: realError } = await supabase
        .from('daily_recommendations')
        .select('*')
        .eq('user_id', user.id)
        .eq('date_for', today)
        .eq('is_seeded', false)
        .neq('status', 'dismissed')
        .neq('status', 'completed')
        .order('priority', { ascending: true });
      
      if (realError) throw realError;
      
      // If real data exists, return only real data
      if (realRecs && realRecs.length > 0) {
        return realRecs as DailyRecommendation[];
      }
      
      // Otherwise, return seeded data
      const { data, error } = await supabase
        .from('daily_recommendations')
        .select('*')
        .eq('user_id', user.id)
        .eq('date_for', today)
        .neq('status', 'dismissed')
        .neq('status', 'completed')
        .order('priority', { ascending: true });
      
      if (error) throw error;
      return (data || []) as DailyRecommendation[];
    },
    enabled: !!user?.id,
  });

  // PATCHED 2026-03-25: Client-side seeding permanently disabled.
  // Root cause: date-scoped emptiness check caused a runaway insert loop
  // (456K+ duplicate rows in daily_recommendations, 19K+ in overnight_finds).
  // Real recommendations are now written exclusively by the nightly
  // orchestrator via the overnight-finds-writer edge function.
  // The overnightFinds feature flag is also false, making this doubly safe.

  const enterBuildMode = useCallback((newContext: BuildContext) => {
    setContext(newContext);
    setIsActive(true);
  }, []);

  const exitBuildMode = useCallback(() => {
    setIsActive(false);
    setContext(null);
  }, []);

  const updateFindStatus = useCallback(async (findId: string, status: FindStatus) => {
    if (!user?.id) return;
    await supabase
      .from('overnight_finds')
      .update({ status })
      .eq('id', findId)
      .eq('user_id', user.id);
    refetchFinds();
  }, [user?.id, refetchFinds]);

  const updateRecommendationStatus = useCallback(async (recommendationId: string, status: RecommendationStatus) => {
    if (!user?.id) return;
    await supabase
      .from('daily_recommendations')
      .update({ status })
      .eq('id', recommendationId)
      .eq('user_id', user.id);
    refetchRecommendations();
  }, [user?.id, refetchRecommendations]);

  return (
    <BuildModeContext.Provider
      value={{
        isActive,
        context,
        overnightFinds,
        recommendations,
        isLoadingFinds,
        isLoadingRecommendations,
        isSeeding,
        enterBuildMode,
        exitBuildMode,
        updateFindStatus,
        updateRecommendationStatus,
        refetchFinds,
        refetchRecommendations,
      }}
    >
      {children}
    </BuildModeContext.Provider>
  );
}

export function useBuildMode() {
  const context = useContext(BuildModeContext);
  if (context === undefined) {
    throw new Error('useBuildMode must be used within a BuildModeProvider');
  }
  return context;
}
