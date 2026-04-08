/**
 * SlideTimeline - Timeline/Roadmap slide
 * Used for Proof Roadmap, Use of Funds, Milestones
 */

import { motion } from 'framer-motion';
import { CheckCircle2, Circle, ArrowRight } from 'lucide-react';

interface Milestone {
  label: string;
  description?: string;
  completed?: boolean;
}

interface SlideTimelineProps {
  title: string;
  milestones: Milestone[];
  variant?: 'horizontal' | 'vertical';
}

export function SlideTimeline({ title, milestones, variant = 'horizontal' }: SlideTimelineProps) {
  const displayMilestones = milestones.slice(0, 5);
  
  if (variant === 'vertical') {
    return (
      <div className="w-full h-full flex flex-col p-12 bg-background">
        <motion.h2
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-3xl md:text-4xl font-bold text-foreground mb-10"
        >
          {title}
        </motion.h2>
        
        <div className="flex-1 flex items-center">
          <div className="relative">
            {/* Vertical line */}
            <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-gradient-to-b from-primary via-primary/50 to-transparent" />
            
            <div className="space-y-6">
              {displayMilestones.map((milestone, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.1 * index }}
                  className="flex items-start gap-4 pl-0"
                >
                  <div className={`relative z-10 flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${
                    milestone.completed 
                      ? 'bg-green-100 text-green-600' 
                      : 'bg-primary/10 text-primary'
                  }`}>
                    {milestone.completed 
                      ? <CheckCircle2 className="h-5 w-5" />
                      : <span className="text-sm font-bold">{index + 1}</span>
                    }
                  </div>
                  <div className="pt-1">
                    <h4 className="font-semibold text-foreground">{milestone.label}</h4>
                    {milestone.description && (
                      <p className="text-sm text-muted-foreground mt-1">{milestone.description}</p>
                    )}
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }
  
  // Horizontal timeline (default)
  return (
    <div className="w-full h-full flex flex-col p-12 bg-background">
      <motion.h2
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-3xl md:text-4xl font-bold text-foreground mb-10"
      >
        {title}
      </motion.h2>
      
      <div className="flex-1 flex items-center">
        <div className="w-full">
          {/* Timeline line */}
          <div className="relative">
            <div className="absolute top-4 left-0 right-0 h-1 bg-gradient-to-r from-primary via-primary/50 to-primary/20 rounded-full" />
            
            <div className="relative flex justify-between">
              {displayMilestones.map((milestone, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 * index }}
                  className="flex flex-col items-center text-center flex-1"
                >
                  {/* Node */}
                  <div className={`relative z-10 w-8 h-8 rounded-full flex items-center justify-center mb-4 ${
                    milestone.completed 
                      ? 'bg-green-500 text-white' 
                      : 'bg-primary text-primary-foreground'
                  } shadow-lg`}>
                    {milestone.completed 
                      ? <CheckCircle2 className="h-4 w-4" />
                      : <span className="text-sm font-bold">{index + 1}</span>
                    }
                  </div>
                  
                  {/* Label */}
                  <div className="max-w-32">
                    <h4 className="font-medium text-sm text-foreground">{milestone.label}</h4>
                    {milestone.description && (
                      <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{milestone.description}</p>
                    )}
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
          
          {/* Arrow indicator */}
          <div className="flex justify-end mt-4">
            <ArrowRight className="h-5 w-5 text-primary/50" />
          </div>
        </div>
      </div>
    </div>
  );
}
