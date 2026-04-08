import { useMemo } from 'react';
import {
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  ZAxis,
  ResponsiveContainer,
  Tooltip,
  ReferenceLine,
  ReferenceArea,
} from 'recharts';
import { BadgeDisplay } from '@/components/BadgeDisplay';
import type { EntrepreneurType, RevenueLevel } from '@/lib/badgeUtils';

interface NetworkMember {
  id: string;
  user_id: string;
  display_name: string | null;
  anonymous_alias: string | null;
  user_type: string;
  display_belt_color: string | null;
  display_badge_level: string | null;
  prior_experience_level: string | null;
  business_name: string | null;
  assessment_score: number | null;
  certification_status?: string | null;
}

interface RiskRewardChartProps {
  members: NetworkMember[];
  onMemberClick?: (member: NetworkMember) => void;
}

// Map belt to risk level (X-axis position) - higher belt = lower risk
const beltToRiskLevel: Record<string, number> = {
  black: 10,
  purple: 25,
  blue: 40,
  green: 55,
  yellow: 70,
  orange: 85,
  white: 95,
};

// Map belt to reward potential (Y-axis base) - combined with score
const beltToRewardBase: Record<string, number> = {
  white: 15,
  yellow: 25,
  orange: 35,
  green: 50,
  blue: 65,
  purple: 80,
  black: 90,
};

// Belt color zones for the background - stair-step pattern
const BELT_ZONES = [
  { belt: 'black', color: 'hsl(0 0% 15%)', x1: 0, x2: 20, y1: 0, y2: 40 },
  { belt: 'purple', color: 'hsl(280 50% 45%)', x1: 20, x2: 35, y1: 40, y2: 55 },
  { belt: 'blue', color: 'hsl(195 70% 55%)', x1: 35, x2: 50, y1: 55, y2: 65 },
  { belt: 'green', color: 'hsl(120 45% 50%)', x1: 50, x2: 65, y1: 65, y2: 75 },
  { belt: 'yellow', color: 'hsl(55 90% 55%)', x1: 65, x2: 80, y1: 75, y2: 85 },
  { belt: 'orange', color: 'hsl(30 90% 55%)', x1: 80, x2: 100, y1: 85, y2: 100 },
];

// Map DB user_type to EntrepreneurType for badge display
const userTypeToEntrepreneur: Record<string, EntrepreneurType> = {
  entrepreneur_first_time: 'First Time',
  entrepreneur_serial: 'Serial',
  entrepreneur_proven: 'Proven',
  entrepreneur_executive: 'Executive Turned',
  investor: 'First Time',
  government: 'First Time',
  corporate_leader: 'Executive Turned',
  mentor_advisor: 'First Time',
  service_provider: 'First Time',
};

const beltToRevenue: Record<string, RevenueLevel> = {
  white: 'white',
  yellow: 'yellow',
  orange: 'orange',
  green: 'green',
  blue: 'blue',
  purple: 'purple',
  black: 'black',
};

// Custom tooltip for the scatter plot
const CustomTooltip = ({ active, payload }: { active?: boolean; payload?: unknown[] }) => {
  if (!active || !payload || payload.length === 0) return null;
  
  const data = (payload[0] as { payload: NetworkMember & { x: number; y: number } })?.payload;
  if (!data) return null;

  const displayName = data.display_name || data.anonymous_alias || 'Anonymous';
  const entrepreneurType = userTypeToEntrepreneur[data.user_type] || 'First Time';
  const currentLevel = beltToRevenue[data.display_belt_color || 'white'] || 'white';
  const pastLevel = data.prior_experience_level 
    ? beltToRevenue[data.prior_experience_level] 
    : null;

  return (
    <div className="bg-popover border border-border rounded-lg p-3 shadow-lg">
      <div className="flex items-center gap-3">
        <BadgeDisplay
          entrepreneurType={entrepreneurType}
          currentLevel={currentLevel}
          pastHighestLevel={pastLevel}
          size="md"
        />
        <div>
          <p className="font-semibold text-foreground">{displayName}</p>
          {data.business_name && (
            <p className="text-sm text-muted-foreground">{data.business_name}</p>
          )}
          <p className="text-xs text-muted-foreground mt-1">
            Score: {data.assessment_score || 'N/A'}
          </p>
        </div>
      </div>
    </div>
  );
};

// Custom dot rendering to show badges
const CustomDot = (props: {
  cx: number;
  cy: number;
  payload: NetworkMember & { x: number; y: number };
}) => {
  const { cx, cy, payload } = props;
  
  // Belt color for the dot
  const beltColors: Record<string, string> = {
    black: '#1a1a1a',
    purple: '#9333ea',
    blue: '#0ea5e9',
    green: '#22c55e',
    yellow: '#eab308',
    orange: '#f97316',
    white: '#f5f5f5',
  };

  const color = beltColors[payload.display_belt_color || 'white'] || '#f5f5f5';
  const strokeColor = payload.display_belt_color === 'white' ? '#666' : color;

  return (
    <g>
      {/* Outer glow */}
      <circle
        cx={cx}
        cy={cy}
        r={14}
        fill={color}
        opacity={0.3}
      />
      {/* Main circle */}
      <circle
        cx={cx}
        cy={cy}
        r={10}
        fill={color}
        stroke={strokeColor}
        strokeWidth={2}
        className="cursor-pointer hover:opacity-80 transition-opacity"
      />
      {/* Certification indicator */}
      {payload.certification_status === 'certified' && (
        <circle cx={cx + 6} cy={cy - 6} r={4} fill="#22c55e" stroke="white" strokeWidth={1} />
      )}
      {payload.certification_status === 'verified' && (
        <circle cx={cx + 6} cy={cy - 6} r={4} fill="#3b82f6" stroke="white" strokeWidth={1} />
      )}
    </g>
  );
};

export function RiskRewardChart({ members, onMemberClick }: RiskRewardChartProps) {
  // Transform members into chart data points
  const chartData = useMemo(() => {
    return members.map((member) => {
      const belt = member.display_belt_color || 'white';
      const baseRisk = beltToRiskLevel[belt] || 95;
      const baseReward = beltToRewardBase[belt] || 15;
      
      // Use assessment score to add variance to position
      const score = member.assessment_score || 50;
      
      // Calculate position with some variance based on score
      // Higher score = slightly better position (higher reward, lower risk)
      const scoreVariance = ((score - 50) / 50) * 10;
      
      // Add small random jitter to prevent overlap
      const jitterX = (Math.random() - 0.5) * 8;
      const jitterY = (Math.random() - 0.5) * 8;

      return {
        ...member,
        x: Math.max(5, Math.min(95, baseRisk - scoreVariance + jitterX)),
        y: Math.max(5, Math.min(95, baseReward + scoreVariance + jitterY)),
        z: 100, // Size
      };
    });
  }, [members]);

  return (
    <div className="w-full h-[600px] bg-card rounded-xl border border-border p-4">
      {/* Legend */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
        <div className="flex items-center gap-4">
          <span className="text-sm font-medium text-muted-foreground">Belt Levels:</span>
          {['black', 'purple', 'blue', 'green', 'yellow', 'orange', 'white'].map((belt) => (
            <div key={belt} className="flex items-center gap-1.5">
              <div
                className="w-3 h-3 rounded-full border"
                style={{
                  backgroundColor:
                    belt === 'black' ? '#1a1a1a' :
                    belt === 'purple' ? '#9333ea' :
                    belt === 'blue' ? '#0ea5e9' :
                    belt === 'green' ? '#22c55e' :
                    belt === 'yellow' ? '#eab308' :
                    belt === 'orange' ? '#f97316' :
                    '#f5f5f5',
                  borderColor: belt === 'white' ? '#666' : 'transparent',
                }}
              />
              <span className="text-xs text-muted-foreground capitalize">{belt}</span>
            </div>
          ))}
        </div>
        <div className="flex items-center gap-4 text-xs">
          <div className="flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-full bg-[#22c55e]" />
            <span className="text-muted-foreground">Certified</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-full bg-[#3b82f6]" />
            <span className="text-muted-foreground">Verified</span>
          </div>
        </div>
      </div>

      <ResponsiveContainer width="100%" height="90%">
        <ScatterChart margin={{ top: 20, right: 20, bottom: 40, left: 60 }}>
          {/* Background zones for belt levels */}
          {BELT_ZONES.map((zone) => (
            <ReferenceArea
              key={zone.belt}
              x1={zone.x1}
              x2={zone.x2}
              y1={zone.y1}
              y2={zone.y2}
              fill={zone.color}
              fillOpacity={0.15}
            />
          ))}

          {/* Grid lines */}
          <ReferenceLine x={50} stroke="hsl(var(--border))" strokeDasharray="3 3" />
          <ReferenceLine y={50} stroke="hsl(var(--border))" strokeDasharray="3 3" />

          <XAxis
            type="number"
            dataKey="x"
            name="Risk"
            domain={[0, 100]}
            tickCount={5}
            tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
            axisLine={{ stroke: 'hsl(var(--border))' }}
            label={{
              value: 'LOW RISK ← → HIGH RISK',
              position: 'bottom',
              offset: 10,
              style: { fill: 'hsl(var(--muted-foreground))', fontSize: 12, fontWeight: 500 },
            }}
          />
          <YAxis
            type="number"
            dataKey="y"
            name="Reward"
            domain={[0, 100]}
            tickCount={5}
            tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
            axisLine={{ stroke: 'hsl(var(--border))' }}
            label={{
              value: 'HIGH REWARD ↑',
              angle: -90,
              position: 'left',
              offset: 20,
              style: { fill: 'hsl(var(--muted-foreground))', fontSize: 12, fontWeight: 500, textAnchor: 'middle' },
            }}
          />
          <ZAxis type="number" dataKey="z" range={[80, 80]} />
          
          <Tooltip content={<CustomTooltip />} />
          
          <Scatter
            data={chartData}
            shape={(props: unknown) => <CustomDot {...(props as { cx: number; cy: number; payload: NetworkMember & { x: number; y: number } })} />}
            onClick={(data) => onMemberClick?.(data as unknown as NetworkMember)}
          />
        </ScatterChart>
      </ResponsiveContainer>
    </div>
  );
}
