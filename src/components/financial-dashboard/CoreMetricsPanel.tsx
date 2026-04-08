/**
 * Core Metrics Panel
 * Displays key financial KPIs at a glance
 */

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { TrendingUp, Users, DollarSign, Target, Gauge, Calendar } from 'lucide-react';
import type { ProjectionData } from './types';

interface CoreMetricsPanelProps {
  projections: ProjectionData[];
  summary: {
    finalARR: number;
    finalUsers: number;
    finalMargin: number;
    breakevenMonth: number | null;
    peakBurn: number;
    runwayMonths: number | null;
    totalRevenue: number;
    totalProfit: number;
  };
}

function formatCurrency(value: number): string {
  if (value >= 1_000_000) return `$${(value / 1_000_000).toFixed(1)}M`;
  if (value >= 1_000) return `$${(value / 1_000).toFixed(0)}K`;
  return `$${value.toFixed(0)}`;
}

interface MetricCardProps {
  title: string;
  value: string;
  subtitle?: string;
  icon: React.ReactNode;
  trend?: 'up' | 'down' | 'neutral';
  className?: string;
}

function MetricCard({ title, value, subtitle, icon, trend, className = '' }: MetricCardProps) {
  return (
    <Card className={`relative overflow-hidden ${className}`}>
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">{title}</CardTitle>
        <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
          {icon}
        </div>
      </CardHeader>
      <CardContent>
        <div className="flex items-baseline gap-2">
          <span className="text-2xl font-bold">{value}</span>
          {trend === 'up' && <TrendingUp className="h-4 w-4 text-green-500" />}
          {trend === 'down' && <TrendingUp className="h-4 w-4 text-red-500 rotate-180" />}
        </div>
        {subtitle && (
          <p className="text-xs text-muted-foreground mt-1">{subtitle}</p>
        )}
      </CardContent>
    </Card>
  );
}

export function CoreMetricsPanel({ projections, summary }: CoreMetricsPanelProps) {
  const marginStatus = summary.finalMargin >= 70 && summary.finalMargin <= 80
    ? 'Target range ✓'
    : summary.finalMargin > 80
    ? 'Above target'
    : 'Below target ⚠️';

  const breakevenText = summary.breakevenMonth
    ? `Month ${summary.breakevenMonth}`
    : 'Not in projection';

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
      <MetricCard
        title="Final ARR"
        value={formatCurrency(summary.finalARR)}
        subtitle={`${projections.length} month projection`}
        icon={<DollarSign className="h-4 w-4" />}
        trend="up"
      />
      
      <MetricCard
        title="Final Users"
        value={summary.finalUsers.toLocaleString()}
        subtitle="At projection end"
        icon={<Users className="h-4 w-4" />}
        trend="up"
      />
      
      <MetricCard
        title="Gross Margin"
        value={`${summary.finalMargin.toFixed(1)}%`}
        subtitle={marginStatus}
        icon={<Gauge className="h-4 w-4" />}
        trend={summary.finalMargin >= 70 ? 'up' : 'down'}
      />
      
      <MetricCard
        title="Breakeven"
        value={breakevenText}
        subtitle={summary.breakevenMonth ? 'Projected' : 'Needs adjustment'}
        icon={<Target className="h-4 w-4" />}
        trend={summary.breakevenMonth ? 'up' : 'neutral'}
      />
      
      <MetricCard
        title="Peak Capital"
        value={formatCurrency(summary.peakBurn)}
        subtitle="Max investment needed"
        icon={<DollarSign className="h-4 w-4" />}
      />
      
      <MetricCard
        title="Total Revenue"
        value={formatCurrency(summary.totalRevenue)}
        subtitle={`${projections.length} month cumulative`}
        icon={<Calendar className="h-4 w-4" />}
        trend="up"
      />
    </div>
  );
}
