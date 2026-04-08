import { 
  RadarChart, 
  PolarGrid, 
  PolarAngleAxis, 
  PolarRadiusAxis, 
  Radar, 
  ResponsiveContainer,
  Tooltip
} from 'recharts';
import { DimensionScore, getScoreColor } from '@/types/spiderGraph';

interface SpiderChartProps {
  data: DimensionScore[];
  title: string;
  className?: string;
}

// Custom dot that shows color based on score
const CustomDot = (props: any) => {
  const { cx, cy, payload } = props;
  const color = getScoreColor(payload.score);
  
  return (
    <circle 
      cx={cx} 
      cy={cy} 
      r={6} 
      fill={color}
      stroke="#fff"
      strokeWidth={2}
    />
  );
};

// Custom tooltip
const CustomTooltip = ({ active, payload }: any) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    const color = getScoreColor(data.score);
    
    return (
      <div className="bg-white border border-slate-200 rounded-lg shadow-lg px-3 py-2">
        <p className="text-sm font-medium text-slate-900">{data.dimension}</p>
        <p className="text-lg font-bold" style={{ color }}>
          {data.score}%
        </p>
      </div>
    );
  }
  return null;
};

// Custom label that shows percentage with color
const CustomLabel = (props: any) => {
  const { x, y, payload, index, data } = props;
  const score = data[index]?.score;
  if (score === undefined) return null;
  
  const color = getScoreColor(score);
  
  // Calculate offset based on position to avoid overlap
  const centerX = 200;
  const centerY = 200;
  const offsetX = x > centerX ? 15 : x < centerX ? -15 : 0;
  const offsetY = y > centerY ? 15 : y < centerY ? -15 : 0;
  
  return (
    <g>
      <text
        x={x + offsetX}
        y={y + offsetY - 20}
        textAnchor="middle"
        fill={color}
        fontSize={12}
        fontWeight="bold"
      >
        {score}%
      </text>
    </g>
  );
};

export const SpiderChart = ({ data, title, className = '' }: SpiderChartProps) => {
  return (
    <div className={`bg-white rounded-xl border border-slate-200 p-6 ${className}`}>
      <h3 className="text-lg font-semibold text-slate-900 text-center mb-4">{title}</h3>
      
      <div className="w-full" style={{ height: 400 }}>
        <ResponsiveContainer width="100%" height="100%">
          <RadarChart 
            cx="50%" 
            cy="50%" 
            outerRadius="70%" 
            data={data}
          >
            <PolarGrid 
              stroke="#e2e8f0" 
              strokeDasharray="3 3"
            />
            <PolarAngleAxis 
              dataKey="dimension" 
              tick={{ 
                fill: '#475569', 
                fontSize: 11,
                fontWeight: 500
              }}
              tickLine={false}
            />
            <PolarRadiusAxis 
              angle={90} 
              domain={[0, 100]} 
              tick={false}
              axisLine={false}
            />
            <Radar
              name="Score"
              dataKey="score"
              stroke="#3b82f6"
              fill="#3b82f6"
              fillOpacity={0.2}
              strokeWidth={2}
              dot={<CustomDot />}
            />
            <Tooltip content={<CustomTooltip />} />
          </RadarChart>
        </ResponsiveContainer>
      </div>
      
      {/* Legend */}
      <div className="flex justify-center gap-6 mt-4 text-sm">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-green-500" />
          <span className="text-slate-600">Strong (70%+)</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-orange-500" />
          <span className="text-slate-600">Developing (40-69%)</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-red-500" />
          <span className="text-slate-600">Focus Area (&lt;40%)</span>
        </div>
      </div>
    </div>
  );
};
