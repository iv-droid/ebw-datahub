/**
 * SlideBullets - Standard content slide
 * Used for Problem, Solution, Why Now, Competition
 */

import { motion } from 'framer-motion';
import { CheckCircle2, Circle, ArrowRight } from 'lucide-react';

interface SlideBulletsProps {
  title: string;
  bullets: string[];
  variant?: 'default' | 'check' | 'arrow';
}

export function SlideBullets({ title, bullets, variant = 'default' }: SlideBulletsProps) {
  const BulletIcon = variant === 'check' ? CheckCircle2 : variant === 'arrow' ? ArrowRight : Circle;
  
  return (
    <div className="w-full h-full flex flex-col p-12 bg-background">
      {/* Title */}
      <motion.h2
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        className="text-3xl md:text-4xl font-bold text-foreground mb-10"
      >
        {title}
      </motion.h2>
      
      {/* Bullets */}
      <div className="flex-1 flex flex-col justify-center space-y-6">
        {bullets.map((bullet, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 * (index + 1) }}
            className="flex items-start gap-4 group"
          >
            <div className="flex-shrink-0 mt-1">
              <BulletIcon className={`h-5 w-5 ${
                variant === 'check' ? 'text-green-600' : 
                variant === 'arrow' ? 'text-primary' : 
                'text-primary/60 fill-primary/20'
              }`} />
            </div>
            <p className="text-lg md:text-xl text-foreground/90 leading-relaxed">
              {bullet}
            </p>
          </motion.div>
        ))}
      </div>
      
      {/* Decorative accent */}
      <div className="absolute bottom-0 left-0 w-1/3 h-1 bg-gradient-to-r from-primary to-transparent" />
    </div>
  );
}
