/**
 * SlideMetrics - Metric tiles slide
 * Used for Traction, Financial highlights
 */

import { motion } from 'framer-motion';
import { TrendingUp } from 'lucide-react';

interface Metric {
  label: string;
  value: string;
}

interface SlideMetricsProps {
  title: string;
  metrics: Metric[];
  subtitle?: string;
}

export function SlideMetrics({ title, metrics, subtitle }: SlideMetricsProps) {
  // Limit to 4 metrics max for clean layout
  const displayMetrics = metrics.slice(0, 4);
  
  return (
    <div className="w-full h-full flex flex-col p-12 bg-background">
      {/* Header */}
      <div className="mb-10">
        <motion.h2
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-3xl md:text-4xl font-bold text-foreground"
        >
          {title}
        </motion.h2>
        {subtitle && (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.1 }}
            className="text-muted-foreground mt-2"
          >
            {subtitle}
          </motion.p>
        )}
      </div>
      
      {/* Metrics Grid */}
      <div className="flex-1 flex items-center">
        <div className={`grid gap-6 w-full ${
          displayMetrics.length <= 2 ? 'grid-cols-2' : 
          displayMetrics.length === 3 ? 'grid-cols-3' : 
          'grid-cols-2 md:grid-cols-4'
        }`}>
          {displayMetrics.map((metric, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.1 * (index + 1) }}
              className="relative bg-gradient-to-br from-muted/50 to-muted/30 rounded-2xl p-6 md:p-8 border border-border/50 shadow-sm"
            >
              {/* Accent line */}
              <div className="absolute top-0 left-6 right-6 h-1 bg-gradient-to-r from-primary via-primary to-transparent rounded-b-full" />
              
              <div className="flex flex-col">
                <span className="text-3xl md:text-4xl lg:text-5xl font-bold text-foreground mb-2">
                  {metric.value}
                </span>
                <span className="text-sm md:text-base text-muted-foreground font-medium">
                  {metric.label}
                </span>
              </div>
              
              {/* Growth indicator (optional visual) */}
              {metric.value.includes('%') && parseInt(metric.value) > 0 && (
                <TrendingUp className="absolute top-4 right-4 h-5 w-5 text-green-600" />
              )}
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
