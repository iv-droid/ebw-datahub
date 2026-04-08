/**
 * Right Panel Artifact Viewer
 * 
 * Persistent right-hand document panel for viewing financial artifacts.
 * Includes fallback to in-memory CFO output and "Save to Cassie" button.
 */

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Card } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { 
  FileText, 
  ChevronLeft,
  Download,
  RefreshCw,
  X,
  Save,
  AlertCircle
} from 'lucide-react';
import { useFinancialDocuments } from './useFinancialDocuments';
import { DocumentTabs } from './DocumentTabs';
import { DocumentType, FinancialModelDocument } from './types';
import { ExecutiveSummaryViewer } from './viewers/ExecutiveSummaryViewer';
import { PhasedProjectionViewer } from './viewers/PhasedProjectionViewer';
import { ProFormaViewer } from './viewers/ProFormaViewer';
import { UseOfFundsViewer } from './viewers/UseOfFundsViewer';
import { AssumptionsLedgerViewer } from './viewers/AssumptionsLedgerViewer';
import { ScaleAssessmentViewer } from './viewers/ScaleAssessmentViewer';
import { motion, AnimatePresence } from 'framer-motion';
import { useCFOOutputSafe } from '@/contexts/CFOOutputContext';
import { toast } from 'sonner';
import { buildFinancialModelPayloadFromAny } from '@/lib/financialModelPayload';

interface RightPanelArtifactViewerProps {
  isOpen: boolean;
  onClose: () => void;
  onToggle: () => void;
}

/**
 * Convert CFO Agent output to FinancialModelDocument format for rendering
 */
function convertCFOOutputToDocument(cfoOutput: any): FinancialModelDocument | null {
  if (!cfoOutput) return null;

  const payload = buildFinancialModelPayloadFromAny(cfoOutput, {
    modelName: 'Financial Run (Unsaved)',
  });

  return {
    id: 'in-memory-' + Date.now(),
    model_name: payload.model_name,
    status: 'in_memory',
    scenario_type: (payload.scenario_type as any) || 'base',
    created_at: new Date().toISOString(),
    proforma_data: (payload.proforma_data as any) || {},
    base_case: (payload.base_case as any) || {},
    assumptions: (payload.assumptions as any) || {},
  };
}

export function RightPanelArtifactViewer({ isOpen, onClose, onToggle }: RightPanelArtifactViewerProps) {
  const [activeType, setActiveType] = useState<DocumentType>('executive_summary');
  const queryClient = useQueryClient();
  
  const {
    latestDocument,
    availableDocuments,
    isLoading,
    error,
    refetch,
    authUserId,
    effectiveUserId,
  } = useFinancialDocuments();

  // Get in-memory CFO output as fallback
  const cfoContext = useCFOOutputSafe();
  const inMemoryOutput = cfoContext?.lastOutput;
  const inMemoryDocument = convertCFOOutputToDocument(inMemoryOutput);
  const cfoContextPresent = !!cfoContext;
  const persistState = cfoContext?.persistState;

  // Use DB document if available, otherwise use in-memory
  const displayDocument = latestDocument || inMemoryDocument;
  const isFromMemory = !latestDocument && !!inMemoryDocument;

  // Debug query
  const { data: debugData, isLoading: isDebugLoading } = useQuery({
    queryKey: ['documents-panel-debug', authUserId, effectiveUserId],
    enabled: !!authUserId,
    queryFn: async () => {
      if (!authUserId) return null;

      const uid = effectiveUserId || authUserId;

      const [authCountRes, effectiveCountRes, recentRowsRes] = await Promise.all([
        supabase
          .from('financial_models')
          .select('id', { count: 'exact', head: true })
          .eq('user_id', authUserId),
        supabase
          .from('financial_models')
          .select('id', { count: 'exact', head: true })
          .eq('user_id', uid),
        supabase
          .from('financial_models')
          .select('id, status, created_at')
          .eq('user_id', uid)
          .order('created_at', { ascending: false })
          .limit(3),
      ]);

      return {
        authUserId,
        effectiveUserId: effectiveUserId || null,
        authCount: authCountRes.count ?? 0,
        effectiveCount: effectiveCountRes.count ?? 0,
        recentRows: (recentRowsRes.data || []).map((r) => ({
          id: r.id,
          status: (r as any).status,
          created_at: (r as any).created_at,
        })),
      };
    },
  });

  // Save mutation
  const saveMutation = useMutation({
    mutationFn: async () => {
      if (!inMemoryOutput) throw new Error('No in-memory output to save');
      
      const uid = effectiveUserId || authUserId;
      if (!uid) throw new Error('No user ID available');

      const payload = buildFinancialModelPayloadFromAny(inMemoryOutput, {
        modelName: 'Cassie – Financial Run',
      });

      // Prefer updating the existing draft (if present), otherwise insert.
      const draftId = persistState?.draftId;
      if (draftId) {
        const { data, error } = await supabase
          .from('financial_models')
          .update({
            model_name: payload.model_name,
            status: 'confirmed',
            scenario_type: 'base',
            proforma_data: payload.proforma_data as any,
            base_case: payload.base_case as any,
            assumptions: payload.assumptions as any,
          })
          .eq('id', draftId)
          .select('id')
          .single();
        if (error) throw error;
        return data;
      }

      const { data, error } = await supabase
        .from('financial_models')
        .insert({
          user_id: uid,
          model_name: payload.model_name,
          status: 'confirmed',
          scenario_type: 'base',
          proforma_data: payload.proforma_data as any,
          base_case: payload.base_case as any,
          assumptions: payload.assumptions as any,
        })
        .select('id')
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: (data) => {
      toast.success(`Saved financial model to Cassie (id=${data.id}). Documents now available.`);
      // Clear in-memory output after save
      if (cfoContext) {
        cfoContext.clearOutput();
        cfoContext.clearPersistState();
      }
      // Refetch to show the saved document
      queryClient.invalidateQueries({ queryKey: ['financial-documents'] });
      refetch();
    },
    onError: (error) => {
      if (cfoContext) {
        cfoContext.setPersistState({ error: error.message });
      }
      toast.error(`Failed to save: ${error.message}`);
    },
  });

  // Generate available documents based on display document
  const getDisplayDocuments = () => {
    if (!displayDocument) return [];
    
    const docs: any[] = [];
    const createdAt = displayDocument.created_at;

    // Always show executive summary if we have any data
    docs.push({
      id: `${displayDocument.id}-executive_summary`,
      type: 'executive_summary',
      title: 'Executive Summary',
      description: 'One-page business overview for investors',
      createdAt,
      icon: '📊',
    });

    // Pro forma if we have projections
    if (displayDocument.base_case?.monthly_projections || displayDocument.proforma_data?.scenario_variants) {
      docs.push({
        id: `${displayDocument.id}-pro_forma`,
        type: 'pro_forma',
        title: 'Pro Forma',
        description: '12-month financial projections with scenarios',
        createdAt,
        icon: '📈',
      });
    }

    // Phased projection if available
    if (displayDocument.proforma_data?.phased_projection) {
      docs.push({
        id: `${displayDocument.id}-phased_projection`,
        type: 'phased_projection',
        title: 'Phased Cash & Revenue',
        description: 'Capital needs by phase (Now → Phase I/II/III)',
        createdAt,
        icon: '🚀',
      });
    }

    // Use of funds
    docs.push({
      id: `${displayDocument.id}-use_of_funds`,
      type: 'use_of_funds',
      title: 'Use of Funds',
      description: 'Capital allocation breakdown',
      createdAt,
      icon: '💰',
    });

    // Scale assessment
    docs.push({
      id: `${displayDocument.id}-scale_assessment`,
      type: 'scale_assessment',
      title: 'Scale Assessment',
      description: 'Investor readiness and gap analysis',
      createdAt,
      icon: '🎯',
    });

    // Assumptions ledger
    if (displayDocument.assumptions) {
      docs.push({
        id: `${displayDocument.id}-assumptions_ledger`,
        type: 'assumptions_ledger',
        title: 'Assumptions Ledger',
        description: 'All inputs and derived assumptions',
        createdAt,
        icon: '📋',
      });
    }

    return docs;
  };

  const displayDocuments = displayDocument ? getDisplayDocuments() : availableDocuments;

  const renderViewer = () => {
    if (!displayDocument) {
      return (
        <div className="flex flex-col items-center justify-center h-48 text-center p-4">
          <FileText className="h-12 w-12 text-muted-foreground/50 mb-3" />
          <p className="text-sm text-muted-foreground">
            No financial documents found
          </p>
          <p className="text-xs text-muted-foreground mt-1">
            Run a financial analysis to generate documents
          </p>
        </div>
      );
    }

    switch (activeType) {
      case 'executive_summary':
        return <ExecutiveSummaryViewer document={displayDocument} />;
      case 'phased_projection':
        return <PhasedProjectionViewer document={displayDocument} />;
      case 'pro_forma':
        return <ProFormaViewer document={displayDocument} />;
      case 'use_of_funds':
        return <UseOfFundsViewer document={displayDocument} />;
      case 'assumptions_ledger':
        return <AssumptionsLedgerViewer document={displayDocument} />;
      case 'scale_assessment':
        return <ScaleAssessmentViewer document={displayDocument} />;
      default:
        return <ExecutiveSummaryViewer document={displayDocument} />;
    }
  };

  // Collapsed state - just show toggle button
  if (!isOpen) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="fixed right-0 top-1/2 -translate-y-1/2 z-40"
      >
        <Button
          variant="outline"
          size="sm"
          onClick={onToggle}
          className="rounded-l-lg rounded-r-none border-r-0 shadow-lg bg-background hover:bg-accent"
        >
          <FileText className="h-4 w-4 mr-1" />
          <ChevronLeft className="h-4 w-4" />
        </Button>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ x: 400, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      exit={{ x: 400, opacity: 0 }}
      transition={{ type: 'spring', damping: 25, stiffness: 200 }}
      className="w-[400px] h-full border-l bg-background flex flex-col"
    >
      {/* DEBUG (temporary): data visibility + impersonation */}
      <div className="p-3 border-b bg-muted/20">
        <div className="text-[11px] font-mono leading-relaxed">
          <div className="flex items-center justify-between gap-2">
            <span className="font-semibold">Documents Debug</span>
            <span className="text-muted-foreground">
              {isDebugLoading ? 'loading…' : 'ok'}
            </span>
          </div>
          <div className="mt-2 space-y-1">
            <div>
              auth.user.id: <span className="text-foreground">{debugData?.authUserId ?? authUserId ?? 'null'}</span>
            </div>
            <div>
              effectiveUserId: <span className="text-foreground">{debugData?.effectiveUserId ?? effectiveUserId ?? 'null'}</span>
            </div>
            <div>
              rows(auth.uid): <span className="text-foreground">{debugData?.authCount ?? '—'}</span>
            </div>
            <div>
              rows(effectiveUserId): <span className="text-foreground">{debugData?.effectiveCount ?? '—'}</span>
            </div>
            <div>
              cfoContextPresent:{" "}
              <span className={cfoContextPresent ? 'text-foreground font-semibold' : 'text-destructive font-semibold'}>
                {cfoContextPresent ? 'YES' : 'NO'}
              </span>
            </div>
            <div>
              inMemory:{" "}
              <span className={inMemoryOutput ? 'text-foreground font-semibold' : 'text-muted-foreground'}>
                {inMemoryOutput ? 'YES' : 'NO'}
              </span>
            </div>
            <div className="pt-1">
              most recent 3 rows:
              <ol className="mt-1 space-y-0.5 list-decimal list-inside text-muted-foreground">
                {(debugData?.recentRows || []).length ? (
                  debugData!.recentRows.map((r) => (
                    <li key={r.id}>
                      <span className="text-foreground">{r.id.slice(0, 8)}...</span> • {r.status} •{' '}
                      {new Date(r.created_at).toLocaleString()}
                    </li>
                  ))
                ) : (
                  <li>none</li>
                )}
              </ol>
            </div>
          </div>
        </div>
      </div>

      {/* In-Memory Warning + Save Button */}
      {isFromMemory && (
        <div className="p-3 border-b bg-amber-50 dark:bg-amber-950/30">
          <div className="flex items-start gap-2">
            <AlertCircle className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
          <div className="flex-1">
              <p className="text-sm font-medium text-amber-800 dark:text-amber-200">
                Unsaved Run Results
              </p>
              <p className="text-xs text-amber-700 dark:text-amber-300 mt-0.5">
                These results are from the latest run and not yet saved to the database.
              </p>
            </div>
          </div>

          {persistState?.error && (
            <div className="mt-2 text-xs text-destructive">
              Auto-save error: {persistState.error}
            </div>
          )}

          <Button
            onClick={() => saveMutation.mutate()}
            disabled={saveMutation.isPending}
            className="w-full mt-3 gap-2 bg-emerald-600 hover:bg-emerald-700 text-white"
          >
            <Save className="h-4 w-4" />
            {saveMutation.isPending ? 'Saving...' : persistState?.error ? 'Retry Save' : 'Save to Cassie'}
          </Button>
        </div>
      )}

      {/* Header */}
      <div className="p-3 border-b flex items-center justify-between bg-muted/30">
        <div className="flex items-center gap-2">
          <FileText className="h-5 w-5 text-primary" />
          <h2 className="font-semibold">Documents</h2>
          {displayDocument && (
            <Badge variant={isFromMemory ? 'outline' : 'secondary'} className="text-xs">
              {displayDocuments.length}
            </Badge>
          )}
        </div>
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7"
            onClick={() => refetch()}
            title="Refresh"
          >
            <RefreshCw className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7"
            onClick={onClose}
            title="Close panel"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Model Info */}
      {displayDocument && (
        <div className={`px-3 py-2 border-b ${isFromMemory ? 'bg-amber-50/50 dark:bg-amber-950/20' : 'bg-gradient-to-r from-primary/5 to-accent/5'}`}>
          <p className="text-sm font-medium truncate">{displayDocument.model_name}</p>
          <p className="text-xs text-muted-foreground">
            {new Date(displayDocument.created_at).toLocaleDateString()} • {displayDocument.status}
            {isFromMemory && <span className="ml-1 text-amber-600">(unsaved)</span>}
          </p>
        </div>
      )}

      {/* Document Tabs */}
      <div className="p-2 border-b">
        {isLoading ? (
          <div className="flex gap-2">
            <Skeleton className="h-8 w-20" />
            <Skeleton className="h-8 w-20" />
            <Skeleton className="h-8 w-20" />
          </div>
        ) : (
          <DocumentTabs
            documents={displayDocuments}
            activeType={activeType}
            onSelect={setActiveType}
          />
        )}
      </div>

      {/* Content Area */}
      <ScrollArea className="flex-1">
        <div className="p-4">
          {isLoading ? (
            <div className="space-y-4">
              <Skeleton className="h-32 w-full" />
              <Skeleton className="h-24 w-full" />
              <Skeleton className="h-24 w-full" />
            </div>
          ) : error ? (
            <Card className="p-4 text-center">
              <p className="text-sm text-destructive">Error loading documents</p>
              <Button variant="outline" size="sm" className="mt-2" onClick={() => refetch()}>
                Retry
              </Button>
            </Card>
          ) : (
            <AnimatePresence mode="wait">
              <motion.div
                key={activeType}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
              >
                {renderViewer()}
              </motion.div>
            </AnimatePresence>
          )}
        </div>
      </ScrollArea>

      {/* Footer Actions */}
      {displayDocument && (
        <div className="p-3 border-t bg-muted/30">
          <Button variant="outline" size="sm" className="w-full gap-2">
            <Download className="h-4 w-4" />
            Export to PDF
          </Button>
        </div>
      )}
    </motion.div>
  );
}
