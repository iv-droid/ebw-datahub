/**
 * Assumptions Ledger Artifact
 * 
 * Every assumption with source tracking - critical for due diligence
 */

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  ListChecks, 
  User,
  Calculator,
  Sparkles,
  Edit2,
  Lock
} from 'lucide-react';
import { CFOAgentOutput, Assumption } from '../../types';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';

interface AssumptionsLedgerArtifactProps {
  output: CFOAgentOutput;
}

// Group assumptions by category
function groupAssumptions(assumptions: Assumption[]): Record<string, Assumption[]> {
  return assumptions.reduce((acc, assumption) => {
    const category = assumption.category;
    if (!acc[category]) acc[category] = [];
    acc[category].push(assumption);
    return acc;
  }, {} as Record<string, Assumption[]>);
}

const categoryLabels: Record<string, { label: string; color: string }> = {
  revenue: { label: 'Revenue Assumptions', color: 'text-green-600 bg-green-50 border-green-200' },
  cost: { label: 'Cost Assumptions', color: 'text-red-600 bg-red-50 border-red-200' },
  timing: { label: 'Timing Assumptions', color: 'text-blue-600 bg-blue-50 border-blue-200' },
  risk: { label: 'Risk Factors', color: 'text-amber-600 bg-amber-50 border-amber-200' },
};

const sourceIcons = {
  user_provided: { icon: User, label: 'User Input', color: 'text-green-600' },
  estimated: { icon: Sparkles, label: 'Estimated', color: 'text-amber-600' },
  modeled: { icon: Calculator, label: 'Calculated', color: 'text-blue-600' },
};

export function AssumptionsLedgerArtifact({ output }: AssumptionsLedgerArtifactProps) {
  const { assumptions } = output;
  const grouped = groupAssumptions(assumptions);

  return (
    <div className="space-y-6">
      {/* Overview Card */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <ListChecks className="h-5 w-5 text-primary" />
              Assumptions Overview
              <Badge variant="outline" className="ml-auto">
                {assumptions.length} total
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-3 gap-4">
              {Object.entries(sourceIcons).map(([source, config]) => {
                const count = assumptions.filter(a => a.source === source).length;
                return (
                  <div 
                    key={source}
                    className="flex items-center gap-2 p-3 rounded-lg border bg-card"
                  >
                    <config.icon className={cn("h-5 w-5", config.color)} />
                    <div>
                      <p className="text-lg font-bold">{count}</p>
                      <p className="text-xs text-muted-foreground">{config.label}</p>
                    </div>
                  </div>
                );
              })}
            </div>
            <p className="text-xs text-muted-foreground mt-4 border-l-2 border-muted pl-3">
              <strong>For Due Diligence:</strong> User-provided assumptions can be modified. 
              Calculated values are derived from your inputs. Estimates are system-generated 
              and should be validated.
            </p>
          </CardContent>
        </Card>
      </motion.div>

      {/* Grouped Assumptions */}
      {Object.entries(grouped).map(([category, items], categoryIndex) => {
        const categoryConfig = categoryLabels[category] || { 
          label: category.charAt(0).toUpperCase() + category.slice(1), 
          color: 'text-gray-600 bg-gray-50 border-gray-200' 
        };
        
        return (
          <motion.div
            key={category}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 * (categoryIndex + 1) }}
          >
            <Card className={cn("border", categoryConfig.color.split(' ')[2])}>
              <CardHeader className="pb-3">
                <CardTitle className={cn(
                  "text-base flex items-center gap-2",
                  categoryConfig.color.split(' ')[0]
                )}>
                  {categoryConfig.label}
                  <Badge variant="outline" className="ml-auto">
                    {items.length}
                  </Badge>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {items.map((assumption, i) => {
                    const sourceConfig = sourceIcons[assumption.source];
                    const isEditable = assumption.source === 'user_provided';
                    
                    return (
                      <div 
                        key={i}
                        className={cn(
                          "p-3 rounded-lg border bg-white dark:bg-card",
                          isEditable && "border-dashed"
                        )}
                      >
                        <div className="flex items-start gap-3">
                          <sourceConfig.icon className={cn(
                            "h-4 w-4 shrink-0 mt-0.5",
                            sourceConfig.color
                          )} />
                          <div className="flex-1 min-w-0">
                            <p className="text-sm">{assumption.description}</p>
                            {assumption.value && (
                              <p className="text-sm font-semibold mt-1 text-primary">
                                {assumption.value}
                              </p>
                            )}
                          </div>
                          <div className="flex items-center gap-1 shrink-0">
                            {isEditable ? (
                              <Badge variant="outline" className="text-xs gap-1 text-green-600">
                                <Edit2 className="h-3 w-3" />
                                Editable
                              </Badge>
                            ) : (
                              <Badge variant="outline" className="text-xs gap-1 text-muted-foreground">
                                <Lock className="h-3 w-3" />
                                Calculated
                              </Badge>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        );
      })}

      {/* Data Room Note */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
      >
        <Card className="bg-muted/50">
          <CardContent className="pt-6">
            <p className="text-sm text-muted-foreground">
              <strong>📁 Data Room Ready:</strong> This assumptions ledger is automatically 
              included when exporting to Excel. All assumptions are traceable to their source, 
              making due diligence straightforward.
            </p>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
