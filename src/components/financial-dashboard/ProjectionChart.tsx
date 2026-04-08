/**
 * Projection Chart
 * Interactive visualization of financial projections
 */

import { useMemo, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
  Legend,
} from 'recharts';
import type { ProjectionData } from './types';

interface ProjectionChartProps {
  projections: ProjectionData[];
  breakevenMonth: number | null;
}

type ChartView = 'revenue' | 'users' | 'cashflow' | 'margin';

function formatCurrency(value: number): string {
  if (Math.abs(value) >= 1_000_000) return `$${(value / 1_000_000).toFixed(1)}M`;
  if (Math.abs(value) >= 1_000) return `$${(value / 1_000).toFixed(0)}K`;
  return `$${value.toFixed(0)}`;
}

function formatNumber(value: number): string {
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(1)}M`;
  if (value >= 1_000) return `${(value / 1_000).toFixed(1)}K`;
  return value.toFixed(0);
}

export function ProjectionChart({ projections, breakevenMonth }: ProjectionChartProps) {
  const [view, setView] = useState<ChartView>('revenue');

  const chartData = useMemo(() => {
    return projections.map(p => ({
      month: `M${p.month}`,
      monthNum: p.month,
      revenue: p.revenue,
      mrr: p.mrr,
      arr: p.mrr * 12,
      users: p.users,
      newUsers: p.new_users,
      churnedUsers: p.churned_users,
      cashPosition: p.cash_position,
      netProfit: p.net_profit,
      cumulativeProfit: p.cumulative_profit,
      grossMargin: p.gross_margin,
      fixedCosts: p.fixed_costs,
      variableCosts: p.variable_costs,
    }));
  }, [projections]);

  const getChartConfig = () => {
    switch (view) {
      case 'revenue':
        return {
          title: 'Revenue & Costs',
          areas: [
            { dataKey: 'revenue', name: 'Revenue', fill: 'hsl(var(--primary))', stroke: 'hsl(var(--primary))' },
            { dataKey: 'fixedCosts', name: 'Fixed Costs', fill: 'hsl(var(--muted))', stroke: 'hsl(var(--muted-foreground))' },
            { dataKey: 'variableCosts', name: 'Variable Costs', fill: 'hsl(var(--destructive))', stroke: 'hsl(var(--destructive))' },
          ],
          formatter: formatCurrency,
        };
      case 'users':
        return {
          title: 'User Growth',
          areas: [
            { dataKey: 'users', name: 'Total Users', fill: 'hsl(var(--primary))', stroke: 'hsl(var(--primary))' },
            { dataKey: 'newUsers', name: 'New Users', fill: 'hsl(142 76% 36%)', stroke: 'hsl(142 76% 36%)' },
            { dataKey: 'churnedUsers', name: 'Churned', fill: 'hsl(var(--destructive))', stroke: 'hsl(var(--destructive))' },
          ],
          formatter: formatNumber,
        };
      case 'cashflow':
        return {
          title: 'Cash Position',
          areas: [
            { dataKey: 'cashPosition', name: 'Cash', fill: 'hsl(var(--primary))', stroke: 'hsl(var(--primary))' },
            { dataKey: 'netProfit', name: 'Monthly P&L', fill: 'hsl(var(--accent))', stroke: 'hsl(var(--accent))' },
          ],
          formatter: formatCurrency,
        };
      case 'margin':
        return {
          title: 'Gross Margin %',
          areas: [
            { dataKey: 'grossMargin', name: 'Gross Margin', fill: 'hsl(var(--primary))', stroke: 'hsl(var(--primary))' },
          ],
          formatter: (v: number) => `${v.toFixed(1)}%`,
        };
    }
  };

  const config = getChartConfig();

  return (
    <Card>
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle>{config.title}</CardTitle>
          <Tabs value={view} onValueChange={(v) => setView(v as ChartView)}>
            <TabsList className="h-8">
              <TabsTrigger value="revenue" className="text-xs px-2">Revenue</TabsTrigger>
              <TabsTrigger value="users" className="text-xs px-2">Users</TabsTrigger>
              <TabsTrigger value="cashflow" className="text-xs px-2">Cash</TabsTrigger>
              <TabsTrigger value="margin" className="text-xs px-2">Margin</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>
      </CardHeader>
      <CardContent>
        <div className="h-[300px]">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
              <defs>
                {config.areas.map((area, i) => (
                  <linearGradient key={area.dataKey} id={`gradient-${area.dataKey}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={area.fill} stopOpacity={0.3} />
                    <stop offset="95%" stopColor={area.fill} stopOpacity={0.05} />
                  </linearGradient>
                ))}
              </defs>
              <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
              <XAxis 
                dataKey="month" 
                tick={{ fontSize: 10 }}
                tickLine={false}
                className="text-muted-foreground"
              />
              <YAxis 
                tick={{ fontSize: 10 }}
                tickLine={false}
                tickFormatter={config.formatter}
                className="text-muted-foreground"
              />
              <Tooltip 
                formatter={(value: number) => [config.formatter(value), '']}
                contentStyle={{
                  backgroundColor: 'hsl(var(--popover))',
                  border: '1px solid hsl(var(--border))',
                  borderRadius: '8px',
                  fontSize: '12px',
                }}
              />
              <Legend 
                wrapperStyle={{ fontSize: '11px' }}
              />
              {view === 'margin' && (
                <>
                  <ReferenceLine y={70} stroke="hsl(142 76% 36%)" strokeDasharray="3 3" label={{ value: '70%', fontSize: 10, fill: 'hsl(142 76% 36%)' }} />
                  <ReferenceLine y={80} stroke="hsl(142 76% 36%)" strokeDasharray="3 3" label={{ value: '80%', fontSize: 10, fill: 'hsl(142 76% 36%)' }} />
                </>
              )}
              {breakevenMonth && view !== 'margin' && (
                <ReferenceLine 
                  x={`M${breakevenMonth}`} 
                  stroke="hsl(142 76% 36%)" 
                  strokeDasharray="5 5"
                  label={{ 
                    value: 'Breakeven', 
                    fontSize: 10, 
                    fill: 'hsl(142 76% 36%)',
                    position: 'top'
                  }} 
                />
              )}
              {config.areas.map((area) => (
                <Area
                  key={area.dataKey}
                  type="monotone"
                  dataKey={area.dataKey}
                  name={area.name}
                  stroke={area.stroke}
                  fill={`url(#gradient-${area.dataKey})`}
                  strokeWidth={2}
                />
              ))}
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
