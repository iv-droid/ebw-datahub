/**
 * Assumptions Ledger Viewer
 * 
 * Displays all inputs and derived assumptions
 */

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  FileText, 
  Calculator,
  Clock
} from 'lucide-react';
import { FinancialModelDocument } from '../types';
import { motion } from 'framer-motion';

interface AssumptionsLedgerViewerProps {
  document: FinancialModelDocument;
}

export function AssumptionsLedgerViewer({ document }: AssumptionsLedgerViewerProps) {
  const inputs = document.assumptions?.inputs_collected || {};
  const derived = document.assumptions?.derived_assumptions || {};

  const formatValue = (value: any): string => {
    if (typeof value === 'number') {
      if (value >= 1_000_000) {
        return `$${(value / 1_000_000).toFixed(2)}M`;
      }
      if (value >= 1_000) {
        return `$${(value / 1_000).toFixed(0)}K`;
      }
      if (value < 1 && value > 0) {
        return `${(value * 100).toFixed(1)}%`;
      }
      return value.toLocaleString();
    }
    if (typeof value === 'string') {
      return value;
    }
    if (Array.isArray(value)) {
      return value.join(', ');
    }
    return JSON.stringify(value);
  };

  const formatLabel = (key: string): string => {
    return key
      .replace(/_/g, ' ')
      .replace(/\b\w/g, l => l.toUpperCase());
  };

  return (
    <div className="space-y-4">
      {/* Metadata */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <Card className="bg-muted/30">
          <CardContent className="p-3 flex items-center justify-between text-xs">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-muted-foreground" />
              <span>Version: {document.assumptions?.snapshot_version || 'v1'}</span>
            </div>
            <Badge variant="outline" className="text-xs">
              {document.assumptions?.source || 'Manual Entry'}
            </Badge>
          </CardContent>
        </Card>
      </motion.div>

      {/* User Inputs */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-base">
              <FileText className="h-5 w-5 text-primary" />
              User Inputs
              <Badge variant="secondary" className="ml-auto text-xs">
                {Object.keys(inputs).length} fields
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2 max-h-[300px] overflow-y-auto">
              {Object.entries(inputs).map(([key, value], idx) => (
                <div 
                  key={key} 
                  className="flex justify-between items-start py-1.5 border-b border-muted/50 last:border-0"
                >
                  <span className="text-sm text-muted-foreground">
                    {formatLabel(key)}
                  </span>
                  <span className="text-sm font-medium text-right max-w-[50%] break-words">
                    {formatValue(value)}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Derived Assumptions */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <Card className="border-accent/50">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-base">
              <Calculator className="h-5 w-5 text-accent" />
              Derived Assumptions
              <Badge variant="outline" className="ml-auto text-xs border-accent/50 text-accent">
                {Object.keys(derived).length} calculated
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2 max-h-[300px] overflow-y-auto">
              {Object.entries(derived).map(([key, value], idx) => (
                <div 
                  key={key} 
                  className="flex justify-between items-start py-1.5 border-b border-muted/50 last:border-0"
                >
                  <span className="text-sm text-muted-foreground">
                    {formatLabel(key)}
                  </span>
                  <span className="text-sm font-medium text-right max-w-[50%] break-words">
                    {formatValue(value)}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Timestamp */}
      <div className="text-xs text-center text-muted-foreground">
        Snapshot taken: {document.assumptions?.snapshot_timestamp 
          ? new Date(document.assumptions.snapshot_timestamp).toLocaleString()
          : new Date(document.created_at).toLocaleString()}
      </div>
    </div>
  );
}
