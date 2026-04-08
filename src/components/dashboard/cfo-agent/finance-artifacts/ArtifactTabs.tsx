/**
 * Artifact Tabs Component
 * 
 * Provides tabbed navigation for different financial artifacts
 */

import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  FileText, 
  Table2, 
  PiggyBank, 
  Scale, 
  ListChecks 
} from 'lucide-react';
import { ArtifactType } from './types';

interface ArtifactTabsProps {
  activeTab: ArtifactType;
  onTabChange: (tab: ArtifactType) => void;
}

const tabs: { id: ArtifactType; label: string; icon: typeof FileText }[] = [
  { id: 'executive_summary', label: 'Summary', icon: FileText },
  { id: 'pro_forma', label: 'Pro Forma', icon: Table2 },
  { id: 'use_of_funds', label: 'Use of Funds', icon: PiggyBank },
  { id: 'scale_assessment', label: 'Scale', icon: Scale },
  { id: 'assumptions_ledger', label: 'Assumptions', icon: ListChecks },
];

export function ArtifactTabs({ activeTab, onTabChange }: ArtifactTabsProps) {
  return (
    <Tabs value={activeTab} onValueChange={(v) => onTabChange(v as ArtifactType)}>
      <TabsList className="w-full grid grid-cols-5 h-auto">
        {tabs.map((tab) => (
          <TabsTrigger 
            key={tab.id} 
            value={tab.id}
            className="flex flex-col gap-1 py-2 px-2 text-xs"
          >
            <tab.icon className="h-4 w-4" />
            <span className="hidden sm:inline">{tab.label}</span>
          </TabsTrigger>
        ))}
      </TabsList>
    </Tabs>
  );
}
