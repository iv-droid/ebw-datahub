/**
 * Pro Forma Financials Artifact
 * 
 * Monthly projections table with scenario toggle
 */

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Table2 } from 'lucide-react';
import { CFOAgentOutput, ScenarioType, Scenario } from '../../types';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';

interface ProFormaArtifactProps {
  output: CFOAgentOutput;
  selectedScenario: ScenarioType;
}

export function ProFormaArtifact({ output, selectedScenario }: ProFormaArtifactProps) {
  const { scenarios } = output;
  
  const currentScenario = scenarios.find(s => s.type === selectedScenario) || scenarios[0];
  
  const formatCurrency = (value: number) => {
    if (Math.abs(value) >= 1000000) {
      return `$${(value / 1000000).toFixed(1)}M`;
    }
    if (Math.abs(value) >= 1000) {
      return `$${(value / 1000).toFixed(0)}K`;
    }
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  const getScenarioColor = (type: ScenarioType) => {
    switch (type) {
      case 'conservative': return 'border-amber-500/30 bg-amber-50 dark:bg-amber-950/20';
      case 'base': return 'border-blue-500/30 bg-blue-50 dark:bg-blue-950/20';
      case 'growth': return 'border-green-500/30 bg-green-50 dark:bg-green-950/20';
    }
  };

  return (
    <div className="space-y-6">
      {/* Main Pro Forma Table */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <Card className={cn("border-2", getScenarioColor(selectedScenario))}>
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <Table2 className="h-5 w-5 text-primary" />
              {currentScenario.label} Pro Forma
              <Badge variant="outline" className="ml-auto">
                {currentScenario.rows.length} months
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ScrollArea className="w-full">
              <div className="min-w-[600px]">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-2 px-2 font-medium text-muted-foreground">Month</th>
                      <th className="text-right py-2 px-2 font-medium text-muted-foreground">Revenue</th>
                      <th className="text-right py-2 px-2 font-medium text-muted-foreground">Expenses</th>
                      <th className="text-right py-2 px-2 font-medium text-muted-foreground">Net Cash Flow</th>
                      <th className="text-right py-2 px-2 font-medium text-muted-foreground">Ending Cash</th>
                    </tr>
                  </thead>
                  <tbody>
                    {currentScenario.rows.map((row, i) => (
                      <tr 
                        key={row.month} 
                        className={cn(
                          "border-b border-border/50",
                          i % 2 === 0 ? "bg-muted/20" : ""
                        )}
                      >
                        <td className="py-2 px-2 font-medium">M{row.month}</td>
                        <td className="text-right py-2 px-2 text-green-600">
                          {formatCurrency(row.revenue)}
                        </td>
                        <td className="text-right py-2 px-2 text-red-600">
                          {formatCurrency(row.expenses)}
                        </td>
                        <td className={cn(
                          "text-right py-2 px-2 font-medium",
                          row.net_cash_flow >= 0 ? "text-green-600" : "text-red-600"
                        )}>
                          {formatCurrency(row.net_cash_flow)}
                        </td>
                        <td className={cn(
                          "text-right py-2 px-2 font-semibold",
                          row.ending_cash >= 0 ? "text-foreground" : "text-red-600"
                        )}>
                          {formatCurrency(row.ending_cash)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <ScrollBar orientation="horizontal" />
            </ScrollArea>
          </CardContent>
        </Card>
      </motion.div>

      {/* Scenario Comparison Summary */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Scenario Comparison</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-3 gap-4">
              {scenarios.map((scenario) => {
                const lastRow = scenario.rows[scenario.rows.length - 1];
                const firstRow = scenario.rows[0];
                const revenueGrowth = firstRow?.revenue > 0 
                  ? ((lastRow?.revenue - firstRow?.revenue) / firstRow?.revenue * 100).toFixed(0)
                  : '0';
                
                return (
                  <div 
                    key={scenario.type}
                    className={cn(
                      "p-3 rounded-lg border-2 transition-all",
                      getScenarioColor(scenario.type),
                      selectedScenario === scenario.type && "ring-2 ring-primary"
                    )}
                  >
                    <p className="text-xs font-medium text-muted-foreground mb-2">
                      {scenario.label}
                    </p>
                    <div className="space-y-1">
                      <p className="text-sm">
                        <span className="text-muted-foreground">End Revenue:</span>{' '}
                        <span className="font-semibold">{formatCurrency(lastRow?.revenue || 0)}</span>
                      </p>
                      <p className="text-sm">
                        <span className="text-muted-foreground">End Cash:</span>{' '}
                        <span className="font-semibold">{formatCurrency(lastRow?.ending_cash || 0)}</span>
                      </p>
                      <p className="text-sm">
                        <span className="text-muted-foreground">Runway:</span>{' '}
                        <span className="font-semibold">{scenario.runway_months} mo</span>
                      </p>
                      <p className="text-sm">
                        <span className="text-muted-foreground">Growth:</span>{' '}
                        <span className={cn(
                          "font-semibold",
                          Number(revenueGrowth) >= 0 ? "text-green-600" : "text-red-600"
                        )}>
                          {revenueGrowth}%
                        </span>
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
