/**
 * SlideChart - Financial projection chart slide
 * Used for Financials / Growth projections
 */

import { motion } from 'framer-motion';
import { TrendingUp, DollarSign, Calendar } from 'lucide-react';

interface ChartDataPoint {
  label: string;
  value: number;
}

interface SlideChartProps {
  title: string;
  bullets: string[];
  chartData?: ChartDataPoint[];
  keyMetrics?: {
    label: string;
    value: string;
  }[];
}

export function SlideChart({ title, bullets, chartData, keyMetrics }: SlideChartProps) {
  // Simple bar chart visualization
  const maxValue = chartData ? Math.max(...chartData.map(d => d.value)) : 0;
  
  return (
    <div className="w-full h-full flex flex-col p-12 bg-background">
      {/* Header */}
      <motion.h2
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-3xl md:text-4xl font-bold text-foreground mb-8"
      >
        {title}
      </motion.h2>
      
      {/* Main content: Chart + Highlights */}
      <div className="flex-1 flex gap-10">
        {/* Left: Key highlights / bullets */}
        <div className="w-2/5 flex flex-col justify-center space-y-4">
          {keyMetrics && keyMetrics.length > 0 ? (
            keyMetrics.map((metric, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1 * index }}
                className="flex items-center gap-3 bg-muted/30 rounded-lg p-4"
              >
                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                  {index === 0 ? <DollarSign className="h-5 w-5 text-primary" /> :
                   index === 1 ? <Calendar className="h-5 w-5 text-primary" /> :
                   <TrendingUp className="h-5 w-5 text-primary" />}
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">{metric.label}</p>
                  <p className="text-lg font-semibold">{metric.value}</p>
                </div>
              </motion.div>
            ))
          ) : (
            bullets.slice(0, 3).map((bullet, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1 * index }}
                className="flex items-start gap-3"
              >
                <div className="flex-shrink-0 w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center mt-0.5">
                  <span className="text-xs font-bold text-primary">{index + 1}</span>
                </div>
                <p className="text-base text-foreground/90">{bullet}</p>
              </motion.div>
            ))
          )}
        </div>
        
        {/* Right: Chart visualization */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2 }}
          className="flex-1 bg-gradient-to-br from-muted/30 to-muted/10 rounded-2xl p-6 border border-border/50"
        >
          {chartData && chartData.length > 0 ? (
            <div className="h-full flex flex-col">
              <div className="flex-1 flex items-end justify-around gap-3 pb-4">
                {chartData.map((point, index) => (
                  <motion.div
                    key={index}
                    initial={{ height: 0 }}
                    animate={{ height: `${(point.value / maxValue) * 100}%` }}
                    transition={{ delay: 0.3 + 0.1 * index, duration: 0.5 }}
                    className="flex-1 max-w-16 bg-gradient-to-t from-primary to-primary/60 rounded-t-lg min-h-4 relative"
                  >
                    <span className="absolute -top-6 left-1/2 -translate-x-1/2 text-xs font-medium whitespace-nowrap">
                      {typeof point.value === 'number' && point.value >= 1000 
                        ? `$${(point.value / 1000).toFixed(0)}K` 
                        : point.value}
                    </span>
                  </motion.div>
                ))}
              </div>
              <div className="flex justify-around text-xs text-muted-foreground border-t pt-2">
                {chartData.map((point, index) => (
                  <span key={index} className="flex-1 text-center">
                    {point.label}
                  </span>
                ))}
              </div>
            </div>
          ) : (
            /* Placeholder chart when no data */
            <div className="h-full flex flex-col justify-between">
              <div className="flex items-center gap-2 text-muted-foreground">
                <TrendingUp className="h-5 w-5" />
                <span className="text-sm font-medium">Revenue Projection</span>
              </div>
              <div className="flex-1 flex items-end justify-around gap-3 pb-4 pt-8">
                {[30, 45, 60, 75, 90, 100].map((height, index) => (
                  <motion.div
                    key={index}
                    initial={{ height: 0 }}
                    animate={{ height: `${height}%` }}
                    transition={{ delay: 0.3 + 0.1 * index, duration: 0.5 }}
                    className="flex-1 max-w-12 bg-gradient-to-t from-primary to-primary/60 rounded-t-lg"
                  />
                ))}
              </div>
              <div className="flex justify-around text-xs text-muted-foreground border-t pt-2">
                {['M1', 'M3', 'M6', 'M9', 'M12', 'M18'].map((label) => (
                  <span key={label}>{label}</span>
                ))}
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
