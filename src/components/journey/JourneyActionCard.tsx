import React from 'react';
import { motion } from 'framer-motion';
import { Map, ChevronRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { getBadgeStorageUrl } from '@/lib/badgeUtils';

// Map ABRIDGE letters to badge colors (matches REVENUE_LEVELS order)
const ABRIDGE_BADGE_COLORS = ['white', 'yellow', 'orange', 'green', 'teal', 'purple', 'black'] as const;

interface JourneyActionCardProps {
  className?: string;
  variant?: 'default' | 'compact';
}

export const JourneyActionCard: React.FC<JourneyActionCardProps> = ({ 
  className,
  variant = 'default'
}) => {
  const navigate = useNavigate();

  if (variant === 'compact') {
    return (
      <motion.button
        onClick={() => navigate('/a-bridge')}
        className={cn(
          "flex items-center gap-3 w-full p-4 rounded-xl bg-gradient-to-r from-primary/10 to-orange-100 border border-primary/20 hover:border-primary/40 transition-all group",
          className
        )}
        whileHover={{ scale: 1.01 }}
        whileTap={{ scale: 0.99 }}
      >
        <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center">
          <Map className="w-5 h-5 text-primary" />
        </div>
        <div className="flex-1 text-left">
          <div className="font-semibold text-foreground">Your ABRIDGE Journey</div>
          <div className="text-sm text-muted-foreground">See where you are & what's next</div>
        </div>
        <ChevronRight className="w-5 h-5 text-primary group-hover:translate-x-1 transition-transform" />
      </motion.button>
    );
  }

  return (
    <motion.div
      className={cn(
        "relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary/5 via-orange-50 to-yellow-50 border border-primary/20 p-6",
        className
      )}
      whileHover={{ scale: 1.01 }}
    >
      {/* Background Pattern - Horizontal Cone */}
      <div className="absolute inset-0 opacity-10">
        <svg className="w-full h-full" viewBox="0 0 100 50" preserveAspectRatio="none">
          <path 
            d="M 0 5 Q 30 0, 50 10 Q 70 15, 100 20 L 100 30 Q 70 35, 50 40 Q 30 50, 0 45 Z" 
            fill="currentColor" 
            className="text-primary" 
          />
        </svg>
      </div>

      <div className="relative z-10">
        {/* Header */}
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center">
              <Map className="w-6 h-6 text-primary" />
            </div>
            <div>
              <h3 className="text-xl font-semibold text-foreground">Your ABRIDGE Journey</h3>
              <p className="text-sm text-muted-foreground">7 steps from signal to legacy</p>
            </div>
          </div>
        </div>

        {/* Mini Journey Preview */}
        <div className="flex items-center justify-between mb-4 px-2">
          {['A', 'B', 'R', 'I', 'D', 'G', 'E'].map((letter, i) => (
            <div key={letter} className="flex flex-col items-center">
              <img
                src={getBadgeStorageUrl(ABRIDGE_BADGE_COLORS[i])}
                alt={`${letter} - ${ABRIDGE_BADGE_COLORS[i]} badge`}
                className="w-10 h-10 rounded-full object-contain"
              />
            </div>
          ))}
        </div>

        {/* CTA */}
        <button
          onClick={() => navigate('/a-bridge')}
          className="w-full py-3 rounded-xl bg-primary text-primary-foreground font-medium hover:bg-primary/90 transition-colors flex items-center justify-center gap-2 group"
        >
          Explore Your Journey
          <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
        </button>
      </div>
    </motion.div>
  );
};

export default JourneyActionCard;
