/**
 * useInvestorReadiness Hook
 * 
 * Manages investor readiness checklist state.
 * Used by Warren (Investment Readiness Guide) and IV (Orchestrator).
 */

import { useState, useEffect, useCallback } from "react";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import type { 
  InvestorReadinessChecklist, 
  ReadinessLevel,
  SectionA, SectionB, SectionC, SectionD, SectionE, SectionF, SectionG, SectionH, SectionI
} from "@/types/investorReadiness";
import { 
  DEFAULT_INVESTOR_CHECKLIST, 
  calculateProgress, 
  determineReadinessLevel,
  getGaps,
  SECTION_METADATA
} from "@/types/investorReadiness";

interface UseInvestorReadinessReturn {
  checklist: InvestorReadinessChecklist | null;
  isLoading: boolean;
  progress: { total: number; completed: number; percentage: number };
  readinessLevel: ReadinessLevel;
  gaps: ReturnType<typeof getGaps>;
  updateItem: (sectionId: string, itemKey: string, value: boolean) => Promise<boolean>;
  setLastViewed: (sectionId: string) => Promise<void>;
  addNote: (sectionId: string, note: string) => Promise<boolean>;
  getSummary: () => string;
  refetch: () => Promise<void>;
}

export function useInvestorReadiness(): UseInvestorReadinessReturn {
  const { user } = useAuth();
  const [checklist, setChecklist] = useState<InvestorReadinessChecklist | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Fetch or create checklist
  const fetchChecklist = useCallback(async () => {
    if (!user) {
      setChecklist(null);
      setIsLoading(false);
      return;
    }

    try {
      // Try to fetch existing checklist
      const { data, error } = await supabase
        .from('investor_readiness_checklists')
        .select('*')
        .eq('user_id', user.id)
        .maybeSingle();

      if (error && error.code !== 'PGRST116') {
        console.error('Error fetching investor readiness:', error);
        setIsLoading(false);
        return;
      }

      if (data) {
        // Map database row to typed checklist
        setChecklist({
          id: data.id,
          user_id: data.user_id,
          section_a: data.section_a as unknown as SectionA,
          section_b: data.section_b as unknown as SectionB,
          section_c: data.section_c as unknown as SectionC,
          section_d: data.section_d as unknown as SectionD,
          section_e: data.section_e as unknown as SectionE,
          section_f: data.section_f as unknown as SectionF,
          section_g: data.section_g as unknown as SectionG,
          section_h: data.section_h as unknown as SectionH,
          section_i: data.section_i as unknown as SectionI,
          overall_progress: data.overall_progress,
          readiness_level: data.readiness_level as ReadinessLevel,
          last_section_viewed: data.last_section_viewed,
          last_item_completed: data.last_item_completed,
          notes: (data.notes as Record<string, string>) || {},
          created_at: data.created_at,
          updated_at: data.updated_at,
        });
      } else {
        // Create new checklist
        const { data: newData, error: insertError } = await supabase
          .from('investor_readiness_checklists')
          .insert({ user_id: user.id })
          .select()
          .single();

        if (insertError) {
          console.error('Error creating investor readiness:', insertError);
        } else if (newData) {
          setChecklist({
            id: newData.id,
            user_id: newData.user_id,
            section_a: newData.section_a as unknown as SectionA,
            section_b: newData.section_b as unknown as SectionB,
            section_c: newData.section_c as unknown as SectionC,
            section_d: newData.section_d as unknown as SectionD,
            section_e: newData.section_e as unknown as SectionE,
            section_f: newData.section_f as unknown as SectionF,
            section_g: newData.section_g as unknown as SectionG,
            section_h: newData.section_h as unknown as SectionH,
            section_i: newData.section_i as unknown as SectionI,
            overall_progress: newData.overall_progress,
            readiness_level: newData.readiness_level as ReadinessLevel,
            last_section_viewed: newData.last_section_viewed,
            last_item_completed: newData.last_item_completed,
            notes: (newData.notes as Record<string, string>) || {},
            created_at: newData.created_at,
            updated_at: newData.updated_at,
          });
        }
      }
    } catch (err) {
      console.error('Failed to fetch investor readiness:', err);
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchChecklist();
  }, [fetchChecklist]);

  // Calculate derived values
  const progress = checklist ? calculateProgress(checklist) : { total: 0, completed: 0, percentage: 0 };
  const readinessLevel = determineReadinessLevel(progress.percentage);
  const gaps = checklist ? getGaps(checklist) : [];

  // Update a single item
  const updateItem = useCallback(async (sectionId: string, itemKey: string, value: boolean): Promise<boolean> => {
    if (!user || !checklist) return false;

    try {
      // Get current section data
      const currentSection = checklist[sectionId as keyof InvestorReadinessChecklist] as unknown as Record<string, boolean>;
      const updatedSection = { ...currentSection, [itemKey]: value };

      // Calculate new progress
      const updatedChecklist = { ...checklist, [sectionId]: updatedSection };
      const newProgress = calculateProgress(updatedChecklist as InvestorReadinessChecklist);
      const newLevel = determineReadinessLevel(newProgress.percentage);

      const { error } = await supabase
        .from('investor_readiness_checklists')
        .update({
          [sectionId]: updatedSection,
          overall_progress: newProgress.percentage,
          readiness_level: newLevel,
          last_item_completed: value ? `${sectionId}.${itemKey}` : checklist.last_item_completed,
        })
        .eq('user_id', user.id);

      if (error) {
        console.error('Failed to update item:', error);
        return false;
      }

      // Update local state
      setChecklist({
        ...checklist,
        [sectionId]: updatedSection,
        overall_progress: newProgress.percentage,
        readiness_level: newLevel,
        last_item_completed: value ? `${sectionId}.${itemKey}` : checklist.last_item_completed,
      });

      return true;
    } catch (err) {
      console.error('Error updating item:', err);
      return false;
    }
  }, [user, checklist]);

  // Set last viewed section
  const setLastViewed = useCallback(async (sectionId: string) => {
    if (!user || !checklist) return;

    try {
      await supabase
        .from('investor_readiness_checklists')
        .update({ last_section_viewed: sectionId })
        .eq('user_id', user.id);

      setChecklist({ ...checklist, last_section_viewed: sectionId });
    } catch (err) {
      console.error('Error setting last viewed:', err);
    }
  }, [user, checklist]);

  // Add note to a section
  const addNote = useCallback(async (sectionId: string, note: string): Promise<boolean> => {
    if (!user || !checklist) return false;

    try {
      const updatedNotes = { ...checklist.notes, [sectionId]: note };

      const { error } = await supabase
        .from('investor_readiness_checklists')
        .update({ notes: updatedNotes })
        .eq('user_id', user.id);

      if (error) {
        console.error('Failed to add note:', error);
        return false;
      }

      setChecklist({ ...checklist, notes: updatedNotes });
      return true;
    } catch (err) {
      console.error('Error adding note:', err);
      return false;
    }
  }, [user, checklist]);

  // Get summary for IV/Warren
  const getSummary = useCallback((): string => {
    if (!checklist) return "No checklist data available.";

    const levelLabels: Record<ReadinessLevel, string> = {
      not_started: "Not yet started",
      early: "Early stage",
      in_progress: "In progress",
      nearly_ready: "Nearly investor ready",
      investor_ready: "Investor ready",
    };

    const topGaps = gaps.slice(0, 3).map(g => g.label).join(', ');
    const lastSection = checklist.last_section_viewed 
      ? SECTION_METADATA[checklist.last_section_viewed]?.title 
      : null;

    let summary = `Investment Readiness: ${progress.percentage}% complete (${levelLabels[readinessLevel]}). `;
    summary += `${progress.completed} of ${progress.total} items completed. `;
    
    if (topGaps) {
      summary += `Priority gaps: ${topGaps}. `;
    }
    
    if (lastSection) {
      summary += `Last worked on: ${lastSection}.`;
    }

    return summary;
  }, [checklist, progress, readinessLevel, gaps]);

  return {
    checklist,
    isLoading,
    progress,
    readinessLevel,
    gaps,
    updateItem,
    setLastViewed,
    addNote,
    getSummary,
    refetch: fetchChecklist,
  };
}
