/**
 * Use of Funds Viewer
 * 
 * Displays capital allocation breakdown
 */

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { 
  DollarSign, 
  PieChart
} from 'lucide-react';
import { FinancialModelDocument } from '../types';
import { motion } from 'framer-motion';

interface UseOfFundsViewerProps {
  document: FinancialModelDocument;
}

export function UseOfFundsViewer({ document }: UseOfFundsViewerProps) {
  const phased = document.proforma_data?.phased_projection;
  
  // Combine all use of funds across phases
  const allFunds: Record<string, number> = {};
  
  if (phased?.phase_1_build?.use_of_funds) {
    Object.entries(phased.phase_1_build.use_of_funds).forEach(([key, value]) => {
      allFunds[key] = (allFunds[key] || 0) + value;
    });
  }
  
  if (phased?.phase_2_scale?.use_of_funds) {
    Object.entries(phased.phase_2_scale.use_of_funds).forEach(([key, value]) => {
      allFunds[key] = (allFunds[key] || 0) + value;
    });
  }

  const totalFunds = Object.values(allFunds).reduce((sum, val) => sum + val, 0);

  const formatCurrency = (value: number) => {
    if (value >= 1_000_000) {
      return `$${(value / 1_000_000).toFixed(2)}M`;
    }
    if (value >= 1_000) {
      return `$${(value / 1_000).toFixed(0)}K`;
    }
    return `$${value.toFixed(0)}`;
  };

  const categoryColors: Record<string, string> = {
    property_deposit_closing: 'bg-blue-500',
    property_operations: 'bg-blue-400',
    initial_renovations: 'bg-purple-500',
    renovation_completion: 'bg-purple-400',
    marketing_launch: 'bg-green-500',
    marketing_scale: 'bg-green-400',
    team_hiring: 'bg-amber-500',
    staff_expansion: 'bg-amber-400',
    operating_reserve_12mo: 'bg-cyan-500',
    membership_platform_build: 'bg-pink-500',
    contingency: 'bg-gray-400',
  };

  const sortedFunds = Object.entries(allFunds).sort((a, b) => b[1] - a[1]);

  return (
    <div className="space-y-4">
      {/* Total Header */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <Card className="bg-gradient-to-br from-primary/10 to-accent/10">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-base">
              <PieChart className="h-5 w-5 text-primary" />
              Total Use of Funds
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{formatCurrency(totalFunds)}</p>
            <p className="text-sm text-muted-foreground">Across all phases</p>
          </CardContent>
        </Card>
      </motion.div>

      {/* Breakdown */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Allocation Breakdown</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {sortedFunds.map(([category, amount], idx) => {
              const percentage = (amount / totalFunds) * 100;
              const colorClass = categoryColors[category] || 'bg-gray-500';
              
              return (
                <motion.div
                  key={category}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  className="space-y-1.5"
                >
                  <div className="flex justify-between items-center text-sm">
                    <span className="capitalize">{category.replace(/_/g, ' ')}</span>
                    <div className="flex items-center gap-2">
                      <span className="font-medium">{formatCurrency(amount)}</span>
                      <span className="text-muted-foreground text-xs">
                        ({percentage.toFixed(1)}%)
                      </span>
                    </div>
                  </div>
                  <div className="h-2 bg-muted rounded-full overflow-hidden">
                    <div 
                      className={`h-full ${colorClass} rounded-full transition-all duration-500`}
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </motion.div>
              );
            })}
          </CardContent>
        </Card>
      </motion.div>

      {/* Phase Breakdown */}
      <div className="grid grid-cols-2 gap-3">
        {phased?.phase_1_build?.use_of_funds && (
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">Phase I (Build)</CardTitle>
            </CardHeader>
            <CardContent className="text-xs space-y-1">
              {Object.entries(phased.phase_1_build.use_of_funds).map(([key, value]) => (
                <div key={key} className="flex justify-between">
                  <span className="text-muted-foreground capitalize">{key.replace(/_/g, ' ')}</span>
                  <span className="font-medium">{formatCurrency(value)}</span>
                </div>
              ))}
            </CardContent>
          </Card>
        )}
        
        {phased?.phase_2_scale?.use_of_funds && (
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">Phase II (Scale)</CardTitle>
            </CardHeader>
            <CardContent className="text-xs space-y-1">
              {Object.entries(phased.phase_2_scale.use_of_funds).map(([key, value]) => (
                <div key={key} className="flex justify-between">
                  <span className="text-muted-foreground capitalize">{key.replace(/_/g, ' ')}</span>
                  <span className="font-medium">{formatCurrency(value)}</span>
                </div>
              ))}
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
