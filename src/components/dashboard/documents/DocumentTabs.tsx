/**
 * Document Tabs
 * 
 * Tab selector at the top of the document panel
 */

import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { DocumentMeta, DocumentType } from './types';
import { cn } from '@/lib/utils';

interface DocumentTabsProps {
  documents: DocumentMeta[];
  activeType: DocumentType;
  onSelect: (type: DocumentType) => void;
}

export function DocumentTabs({ documents, activeType, onSelect }: DocumentTabsProps) {
  if (documents.length === 0) return null;

  return (
    <Tabs value={activeType} onValueChange={(v) => onSelect(v as DocumentType)}>
      <TabsList className="w-full h-auto flex-wrap gap-1 bg-muted/50 p-1">
        {documents.map((doc) => (
          <TabsTrigger
            key={doc.id}
            value={doc.type}
            className={cn(
              "text-xs px-2 py-1.5 gap-1 data-[state=active]:bg-background",
              "data-[state=active]:shadow-sm"
            )}
          >
            <span>{doc.icon}</span>
            <span className="hidden sm:inline">{doc.title}</span>
            <span className="sm:hidden">{doc.icon}</span>
          </TabsTrigger>
        ))}
      </TabsList>
    </Tabs>
  );
}
