/**
 * Finance Artifact Renderer
 * 
 * Main component that renders CFO outputs as formal financial artifacts.
 * Separates exploration (dashboard) from presentation (artifacts).
 */

import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { ScenarioType } from '../types';
import { FinanceArtifactRendererProps, ArtifactType } from './types';
import { ArtifactTabs } from './ArtifactTabs';
import { ScenarioToggle } from './ScenarioToggle';
import { ExportControls } from './ExportControls';
import { Watermark } from './Watermark';
import { ExecutiveSummaryArtifact } from './artifacts/ExecutiveSummaryArtifact';
import { ProFormaArtifact } from './artifacts/ProFormaArtifact';
import { UseOfFundsArtifact } from './artifacts/UseOfFundsArtifact';
import { ScaleAssessmentArtifact } from './artifacts/ScaleAssessmentArtifact';
import { AssumptionsLedgerArtifact } from './artifacts/AssumptionsLedgerArtifact';
import { motion, AnimatePresence } from 'framer-motion';

export function FinanceArtifactRenderer({
  output,
  badgeLevel,
  blueprintGoals,
  onSendToPitchDeck,
  onRequestAdvisorReview
}: FinanceArtifactRendererProps) {
  const [activeTab, setActiveTab] = useState<ArtifactType>('executive_summary');
  const [selectedScenario, setSelectedScenario] = useState<ScenarioType>('base');

  const companyName = output.meta.artifact_title.replace('CFO Scenario & Pro Forma — ', '');

  const renderArtifact = () => {
    switch (activeTab) {
      case 'executive_summary':
        return <ExecutiveSummaryArtifact output={output} />;
      case 'pro_forma':
        return <ProFormaArtifact output={output} selectedScenario={selectedScenario} />;
      case 'use_of_funds':
        return <UseOfFundsArtifact output={output} />;
      case 'scale_assessment':
        return <ScaleAssessmentArtifact output={output} />;
      case 'assumptions_ledger':
        return <AssumptionsLedgerArtifact output={output} />;
      default:
        return <ExecutiveSummaryArtifact output={output} />;
    }
  };

  return (
    <Card className="h-full flex flex-col overflow-hidden">
      {/* Header with controls */}
      <div className="p-4 border-b space-y-4">
        {/* Title and Export */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold">{companyName}</h2>
            <p className="text-xs text-muted-foreground">
              Financial Intelligence • {output.meta.time_horizon} month projection
            </p>
          </div>
          <ExportControls 
            output={output}
            companyName={companyName}
            badgeLevel={badgeLevel}
            onSendToPitchDeck={onSendToPitchDeck}
          />
        </div>

        {/* Tabs */}
        <ArtifactTabs activeTab={activeTab} onTabChange={setActiveTab} />

        {/* Scenario Toggle (only show for Pro Forma) */}
        {activeTab === 'pro_forma' && (
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Scenario:</span>
            <ScenarioToggle 
              selectedScenario={selectedScenario} 
              onScenarioChange={setSelectedScenario} 
            />
          </div>
        )}
      </div>

      {/* Artifact Content */}
      <ScrollArea className="flex-1">
        <div className="p-4">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.2 }}
            >
              {renderArtifact()}
            </motion.div>
          </AnimatePresence>
          
          {/* Watermark */}
          <Watermark 
            badgeLevel={badgeLevel}
            generatedDate={output.meta.created_at}
          />
        </div>
      </ScrollArea>
    </Card>
  );
}
