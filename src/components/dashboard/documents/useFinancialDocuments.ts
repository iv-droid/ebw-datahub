/**
 * Hook to fetch financial documents for the authenticated user
 */

import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { useTestModeContext } from '@/contexts/TestModeContext';
import { FinancialModelDocument, DocumentMeta, DocumentType } from './types';

export function useFinancialDocuments() {
  const { user } = useAuth();
  const testMode = useTestModeContext();

  // Effective user ID - use test mode target if enabled, otherwise authenticated user
  const effectiveUserId = testMode.isEnabled && testMode.targetUserId
    ? testMode.targetUserId
    : user?.id;

  const { data: documents, isLoading, error, refetch } = useQuery({
    queryKey: ['financial-documents', effectiveUserId],
    queryFn: async (): Promise<FinancialModelDocument[]> => {
      if (!effectiveUserId) return [];

      const { data, error } = await supabase
        .from('financial_models')
        .select('id, model_name, status, scenario_type, created_at, proforma_data, base_case, assumptions')
        .eq('user_id', effectiveUserId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      
      // Transform the raw data to our typed structure
      return (data || []).map(row => ({
        id: row.id,
        model_name: row.model_name,
        status: row.status,
        scenario_type: row.scenario_type || 'base',
        created_at: row.created_at,
        proforma_data: (row.proforma_data as any) || {},
        base_case: (row.base_case as any) || {},
        assumptions: (row.assumptions as any) || {},
      }));
    },
    enabled: !!effectiveUserId,
  });

  // Generate available document types based on the data
  const getAvailableDocuments = (doc: FinancialModelDocument | null): DocumentMeta[] => {
    if (!doc) return [];

    const docs: DocumentMeta[] = [];
    const createdAt = doc.created_at;

    // Always available from assumptions
    if (doc.assumptions?.inputs_collected) {
      docs.push({
        id: `${doc.id}-executive_summary`,
        type: 'executive_summary',
        title: 'Executive Summary',
        description: 'One-page business overview for investors',
        createdAt,
        icon: '📊',
      });
    }

    // Pro forma if we have projections
    if (doc.base_case?.monthly_projections || doc.proforma_data?.scenario_variants) {
      docs.push({
        id: `${doc.id}-pro_forma`,
        type: 'pro_forma',
        title: 'Pro Forma',
        description: '12-month financial projections with scenarios',
        createdAt,
        icon: '📈',
      });
    }

    // Phased projection if available
    if (doc.proforma_data?.phased_projection) {
      docs.push({
        id: `${doc.id}-phased_projection`,
        type: 'phased_projection',
        title: 'Phased Cash & Revenue',
        description: 'Capital needs by phase (Now → Phase I/II/III)',
        createdAt,
        icon: '🚀',
      });
    }

    // Use of funds from phased projection
    if (doc.proforma_data?.phased_projection?.phase_1_build?.use_of_funds) {
      docs.push({
        id: `${doc.id}-use_of_funds`,
        type: 'use_of_funds',
        title: 'Use of Funds',
        description: 'Capital allocation breakdown',
        createdAt,
        icon: '💰',
      });
    }

    // Scale assessment from derived assumptions
    if (doc.assumptions?.derived_assumptions) {
      docs.push({
        id: `${doc.id}-scale_assessment`,
        type: 'scale_assessment',
        title: 'Scale Assessment',
        description: 'Investor readiness and gap analysis',
        createdAt,
        icon: '🎯',
      });
    }

    // Assumptions ledger
    if (doc.assumptions) {
      docs.push({
        id: `${doc.id}-assumptions_ledger`,
        type: 'assumptions_ledger',
        title: 'Assumptions Ledger',
        description: 'All inputs and derived assumptions',
        createdAt,
        icon: '📋',
      });
    }

    return docs;
  };

  const latestDocument = documents?.[0] || null;
  const availableDocuments = getAvailableDocuments(latestDocument);

  return {
    documents,
    latestDocument,
    availableDocuments,
    isLoading,
    error,
    refetch,
    authUserId: user?.id ?? null,
    effectiveUserId: effectiveUserId ?? null,
  };
}
