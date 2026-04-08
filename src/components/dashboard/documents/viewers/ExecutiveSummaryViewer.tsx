/**
 * Executive Summary Viewer
 * 
 * Renders executive summary from financial model data
 */

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  DollarSign, 
  TrendingUp, 
  Building2,
  Target,
  Clock,
  Users
} from 'lucide-react';
import { FinancialModelDocument } from '../types';
import { motion } from 'framer-motion';

interface ExecutiveSummaryViewerProps {
  document: FinancialModelDocument;
}

export function ExecutiveSummaryViewer({ document }: ExecutiveSummaryViewerProps) {
  const inputs = document.assumptions?.inputs_collected || {};
  const derived = document.assumptions?.derived_assumptions || {};
  const phased = document.proforma_data?.phased_projection;

  const formatCurrency = (value: number) => {
    if (value >= 1_000_000) {
      return `$${(value / 1_000_000).toFixed(1)}M`;
    }
    if (value >= 1_000) {
      return `$${(value / 1_000).toFixed(0)}K`;
    }
    return `$${value.toFixed(0)}`;
  };

  return (
    <div className="space-y-4">
      {/* Business Header */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <Card className="bg-gradient-to-br from-primary/5 to-accent/5">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-lg">
              <Building2 className="h-5 w-5 text-primary" />
              {inputs.business_name || 'Business Overview'}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-3">
              {inputs.business_type || 'Business'}
            </p>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground">Monthly Burn</p>
                <p className="text-lg font-semibold text-red-600">
                  {formatCurrency(inputs.current_monthly_burn || derived.monthly_operating_burn || 0)}
                </p>
              </div>
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground">Target Revenue</p>
                <p className="text-lg font-semibold text-green-600">
                  {formatCurrency(inputs.target_annual_revenue || 0)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Funding Target */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-base">
              <Target className="h-5 w-5 text-primary" />
              Funding Target
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-4">
              <div className="flex-1">
                <p className="text-2xl font-bold">
                  {formatCurrency(inputs.funding_target_low || 0)} – {formatCurrency(inputs.funding_target_high || 0)}
                </p>
                <p className="text-sm text-muted-foreground">Total raise target</p>
              </div>
              <Badge variant="outline" className="text-xs">
                {inputs.timeline_goal || 'TBD'}
              </Badge>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Key Metrics */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-base">
              <TrendingUp className="h-5 w-5 text-primary" />
              Unit Economics
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground">Per-Event Revenue</p>
                <p className="font-semibold">{formatCurrency(inputs.per_retreat_revenue || 0)}</p>
              </div>
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground">Per-Event Profit</p>
                <p className="font-semibold text-green-600">{formatCurrency(inputs.per_retreat_profit || 0)}</p>
              </div>
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground">Margin</p>
                <p className="font-semibold">{(derived.retreat_margin_percent || 0).toFixed(1)}%</p>
              </div>
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground">Breakeven Events</p>
                <p className="font-semibold">{derived.retreats_needed_for_breakeven || '–'}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Property Target */}
      {inputs.property_target && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Card className="border-accent/50 bg-accent/5">
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2 text-base">
                <Building2 className="h-5 w-5 text-accent" />
                Property Target
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm font-medium mb-2">{inputs.property_target}</p>
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div>
                  <p className="text-xs text-muted-foreground">Acquisition Budget</p>
                  <p className="font-semibold">{formatCurrency(derived.property_acquisition_budget || 0)}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Renovation Budget</p>
                  <p className="font-semibold">{formatCurrency(derived.renovation_budget || 0)}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* Snapshot Info */}
      <div className="text-xs text-muted-foreground text-center pt-2 border-t">
        <Clock className="h-3 w-3 inline mr-1" />
        Snapshot: {document.assumptions?.snapshot_version} • {new Date(document.created_at).toLocaleDateString()}
      </div>
    </div>
  );
}
