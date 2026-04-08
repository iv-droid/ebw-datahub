/**
 * Export Controls Component
 * 
 * Provides download buttons for Excel and PDF exports
 */

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';
import { 
  Download, 
  FileSpreadsheet, 
  FileText, 
  Send,
  Loader2,
  ChevronDown
} from 'lucide-react';
import { CFOAgentOutput } from '../types';
import { downloadExcelBundle } from './excelExport';
import { downloadPDF } from './pdfExport';
import { toast } from 'sonner';

interface ExportControlsProps {
  output: CFOAgentOutput;
  companyName?: string;
  badgeLevel?: string;
  onSendToPitchDeck?: () => void;
}

export function ExportControls({ 
  output, 
  companyName = 'Financial Model',
  badgeLevel,
  onSendToPitchDeck 
}: ExportControlsProps) {
  const [isExporting, setIsExporting] = useState<'excel' | 'pdf' | null>(null);

  const handleExcelExport = async () => {
    setIsExporting('excel');
    try {
      downloadExcelBundle(output, {
        companyName,
        badgeLevel,
        includeWatermark: true,
      });
      toast.success('Excel file downloaded');
    } catch (error) {
      console.error('Excel export failed:', error);
      toast.error('Failed to export Excel file');
    } finally {
      setIsExporting(null);
    }
  };

  const handlePDFExport = async () => {
    setIsExporting('pdf');
    try {
      const sanitizedName = companyName.replace(/[^a-zA-Z0-9]/g, '_');
      const date = new Date().toISOString().split('T')[0];
      
      await downloadPDF(output, `${sanitizedName}_FinancialSummary_${date}.pdf`, {
        companyName,
        badgeLevel,
        includeWatermark: true,
        includeAllArtifacts: true,
      });
      toast.success('PDF downloaded');
    } catch (error) {
      console.error('PDF export failed:', error);
      toast.error('Failed to export PDF');
    } finally {
      setIsExporting(null);
    }
  };

  return (
    <div className="flex items-center gap-2">
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" size="sm" className="gap-1.5">
            <Download className="h-4 w-4" />
            Export
            <ChevronDown className="h-3 w-3 opacity-50" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-48">
          <DropdownMenuItem 
            onClick={handleExcelExport}
            disabled={isExporting !== null}
            className="gap-2"
          >
            {isExporting === 'excel' ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <FileSpreadsheet className="h-4 w-4 text-green-600" />
            )}
            Download Excel
          </DropdownMenuItem>
          <DropdownMenuItem 
            onClick={handlePDFExport}
            disabled={isExporting !== null}
            className="gap-2"
          >
            {isExporting === 'pdf' ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <FileText className="h-4 w-4 text-red-600" />
            )}
            Download PDF
          </DropdownMenuItem>
          {onSendToPitchDeck && (
            <>
              <DropdownMenuSeparator />
              <DropdownMenuItem 
                onClick={onSendToPitchDeck}
                className="gap-2"
              >
                <Send className="h-4 w-4 text-primary" />
                Send to Pitch Deck
              </DropdownMenuItem>
            </>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
