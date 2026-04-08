/**
 * Pro Forma Viewer
 * 
 * Displays monthly projections with scenario toggle
 */

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  TrendingUp, 
  TrendingDown,
  DollarSign
} from 'lucide-react';
import { FinancialModelDocument, ScenarioVariant } from '../types';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

interface ProFormaViewerProps {
  document: FinancialModelDocument;
}

export function ProFormaViewer({ document }: ProFormaViewerProps) {
  const [scenario, setScenario] = useState<ScenarioVariant>('base');
  const projections = document.base_case?.monthly_projections || [];
  const variants = document.proforma_data?.scenario_variants;

  const formatCurrency = (value: number) => {
    if (Math.abs(value) >= 1_000_000) {
      return `$${(value / 1_000_000).toFixed(1)}M`;
    }
    if (Math.abs(value) >= 1_000) {
      return `$${(value / 1_000).toFixed(0)}K`;
    }
    return `$${value.toFixed(0)}`;
  };

  // Apply scenario multiplier to projections
  const getScenarioMultiplier = () => {
    if (!variants) return 1;
    const basePhase3 = variants.base?.phase_3_revenue || 1;
    const scenarioPhase3 = variants[scenario]?.phase_3_revenue || basePhase3;
    return scenarioPhase3 / basePhase3;
  };

  const multiplier = getScenarioMultiplier();

  return (
    <div className="space-y-4">
      {/* Scenario Toggle */}
      <Card className="p-3">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium">Scenario:</span>
          <Tabs value={scenario} onValueChange={(v) => setScenario(v as ScenarioVariant)}>
            <TabsList className="h-8">
              <TabsTrigger value="conservative" className="text-xs px-3 h-7">Conservative</TabsTrigger>
              <TabsTrigger value="base" className="text-xs px-3 h-7">Base</TabsTrigger>
              <TabsTrigger value="growth" className="text-xs px-3 h-7">Growth</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>
      </Card>

      {/* Summary Card */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-base">
              <TrendingUp className="h-5 w-5 text-primary" />
              {scenario.charAt(0).toUpperCase() + scenario.slice(1)} Case Summary
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-4">
              {document.base_case?.summary || 'Monthly projections over the forecast period'}
            </p>
            
            {variants && (
              <div className="grid grid-cols-3 gap-3 text-center">
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground">Phase I Revenue</p>
                  <p className="text-lg font-bold">{formatCurrency(variants[scenario]?.phase_1_revenue || 0)}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground">Phase II Revenue</p>
                  <p className="text-lg font-bold">{formatCurrency(variants[scenario]?.phase_2_revenue || 0)}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground">Phase III Revenue</p>
                  <p className="text-lg font-bold text-green-600">{formatCurrency(variants[scenario]?.phase_3_revenue || 0)}</p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </motion.div>

      {/* Monthly Projections Table */}
      {projections.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">Monthly Projections</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-2 px-1">Month</th>
                      <th className="text-right py-2 px-1">Revenue</th>
                      <th className="text-right py-2 px-1">Expenses</th>
                      <th className="text-right py-2 px-1">Net</th>
                      <th className="text-right py-2 px-1">Cash</th>
                    </tr>
                  </thead>
                  <tbody>
                    {projections.map((row, idx) => {
                      const adjustedRevenue = row.revenue * multiplier;
                      const adjustedNet = adjustedRevenue - row.expenses;
                      
                      return (
                        <tr key={idx} className="border-b border-muted/50">
                          <td className="py-2 px-1 font-medium">M{row.month}</td>
                          <td className="text-right py-2 px-1 text-green-600">
                            {formatCurrency(adjustedRevenue)}
                          </td>
                          <td className="text-right py-2 px-1 text-red-600">
                            {formatCurrency(row.expenses)}
                          </td>
                          <td className={cn(
                            "text-right py-2 px-1 font-medium",
                            adjustedNet >= 0 ? "text-green-600" : "text-red-600"
                          )}>
                            {formatCurrency(adjustedNet)}
                          </td>
                          <td className={cn(
                            "text-right py-2 px-1",
                            row.cash >= 0 ? "text-foreground" : "text-red-600"
                          )}>
                            {formatCurrency(row.cash)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}
    </div>
  );
}
