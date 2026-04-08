/**
 * Journey Checklist - Public/Marketing Component
 * 
 * Visual representation of the user journey for marketing materials,
 * landing pages, and public-facing content.
 * 
 * Shows: Clarity → Community → Growth progression
 */

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Sparkles, Users, TrendingUp, ChevronDown, 
  CheckCircle2, Circle, Lock, Gift, Star,
  Zap, ArrowRight, BadgeCheck, DollarSign
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  JOURNEY_CHECKLIST, 
  ACTIVATION_STEPS,
  getChecklistByCategory,
  type JourneyCategory,
  type UserTier
} from '@/constants/journeyChecklist';

interface JourneyChecklistProps {
  userTier?: UserTier;
  showActivation?: boolean;
  showAllItems?: boolean;
  onGetStarted?: () => void;
  className?: string;
}

const CATEGORY_CONFIG: Record<JourneyCategory, { 
  label: string; 
  icon: React.ReactNode; 
  gradient: string;
  description: string;
}> = {
  clarity: {
    label: 'Clarity',
    icon: <Sparkles className="w-5 h-5" />,
    gradient: 'from-blue-500 to-cyan-500',
    description: 'Understand where you are and where you want to go',
  },
  community: {
    label: 'Community',
    icon: <Users className="w-5 h-5" />,
    gradient: 'from-purple-500 to-pink-500',
    description: 'Connect, learn, and grow with other women',
  },
  growth: {
    label: 'Growth',
    icon: <TrendingUp className="w-5 h-5" />,
    gradient: 'from-amber-500 to-orange-500',
    description: 'Earn money and scale your impact',
  },
};

export function JourneyChecklist({
  userTier = 'free',
  showActivation = true,
  showAllItems = false,
  onGetStarted,
  className,
}: JourneyChecklistProps) {
  const [expandedCategory, setExpandedCategory] = useState<JourneyCategory | null>('clarity');

  const toggleCategory = (category: JourneyCategory) => {
    setExpandedCategory(prev => prev === category ? null : category);
  };

  return (
    <div className={cn("space-y-8", className)}>
      {/* Activation Steps */}
      {showActivation && (
        <div className="bg-gradient-to-r from-primary/10 via-primary/5 to-transparent rounded-2xl p-6">
          <h3 className="font-display text-xl font-bold mb-4 flex items-center gap-2">
            <Zap className="w-5 h-5 text-primary" />
            3-Step Activation
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {ACTIVATION_STEPS.map((step, index) => (
              <motion.div
                key={step.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="relative bg-card rounded-xl p-4 border shadow-sm"
              >
                <div className="absolute -top-3 -left-3 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold text-sm">
                  {step.step}
                </div>
                <div className="pt-2">
                  <h4 className="font-semibold text-lg">{step.label}</h4>
                  <p className="text-sm text-muted-foreground mt-1">{step.action}</p>
                  <p className="text-xs text-muted-foreground/70 mt-2 italic">
                    {step.trigger}
                  </p>
                </div>
                {index < ACTIVATION_STEPS.length - 1 && (
                  <ArrowRight className="hidden md:block absolute -right-6 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/30 z-10" />
                )}
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {/* Category Sections */}
      <div className="space-y-4">
        {(['clarity', 'community', 'growth'] as JourneyCategory[]).map((category) => {
          const config = CATEGORY_CONFIG[category];
          const items = getChecklistByCategory(category);
          const visibleItems = showAllItems 
            ? items 
            : items.filter(item => item.availableTo.includes(userTier));
          const isExpanded = expandedCategory === category;

          return (
            <motion.div
              key={category}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="bg-card rounded-xl border shadow-sm overflow-hidden"
            >
              {/* Category Header */}
              <button
                onClick={() => toggleCategory(category)}
                className={cn(
                  "w-full p-4 flex items-center gap-4 text-left transition-colors",
                  "hover:bg-muted/50"
                )}
              >
                <div className={cn(
                  "w-12 h-12 rounded-xl flex items-center justify-center text-white",
                  `bg-gradient-to-br ${config.gradient}`
                )}>
                  {config.icon}
                </div>
                <div className="flex-1">
                  <h4 className="font-display font-semibold text-lg">{config.label}</h4>
                  <p className="text-sm text-muted-foreground">{config.description}</p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="secondary" className="text-xs">
                    {visibleItems.length} items
                  </Badge>
                  <ChevronDown className={cn(
                    "w-5 h-5 text-muted-foreground transition-transform",
                    isExpanded && "rotate-180"
                  )} />
                </div>
              </button>

              {/* Category Items */}
              <AnimatePresence>
                {isExpanded && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="overflow-hidden"
                  >
                    <div className="px-4 pb-4 space-y-2">
                      {visibleItems.map((item) => {
                        const isLocked = !item.availableTo.includes(userTier);
                        const isComingSoon = item.status !== 'live';

                        return (
                          <div
                            key={item.id}
                            className={cn(
                              "flex items-start gap-3 p-3 rounded-lg transition-colors",
                              isLocked ? "opacity-60 bg-muted/30" : "bg-muted/10 hover:bg-muted/30"
                            )}
                          >
                            {/* Status Icon */}
                            {isLocked ? (
                              <Lock className="w-4 h-4 mt-0.5 text-muted-foreground flex-shrink-0" />
                            ) : isComingSoon ? (
                              <Circle className="w-4 h-4 mt-0.5 text-muted-foreground/50 flex-shrink-0" />
                            ) : (
                              <CheckCircle2 className="w-4 h-4 mt-0.5 text-emerald-500 flex-shrink-0" />
                            )}

                            {/* Content */}
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="font-medium text-sm">{item.label}</span>
                                {item.earningPotential && (
                                  <Badge variant="outline" className="text-[10px] px-1.5 py-0 border-green-500 text-green-600">
                                    <DollarSign className="w-2.5 h-2.5 mr-0.5" />
                                    Earning
                                  </Badge>
                                )}
                                {item.earnsCredits && (
                                  <Badge variant="outline" className="text-[10px] px-1.5 py-0 border-amber-500 text-amber-600">
                                    <Gift className="w-2.5 h-2.5 mr-0.5" />
                                    {item.creditAmount ? `+${item.creditAmount}` : 'Credits'}
                                  </Badge>
                                )}
                                {isComingSoon && (
                                  <Badge variant="outline" className="text-[10px] px-1.5 py-0">
                                    {item.status === 'q2_2026' ? 'Q2 2026' : 'Soon'}
                                  </Badge>
                                )}
                                {isLocked && (
                                  <Badge variant="secondary" className="text-[10px] px-1.5 py-0">
                                    Paid
                                  </Badge>
                                )}
                              </div>
                              <p className="text-xs text-muted-foreground mt-0.5">
                                {item.description}
                              </p>
                              <p className="text-xs text-muted-foreground/70 mt-1 italic">
                                {item.whyItMatters}
                              </p>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          );
        })}
      </div>

      {/* CTA */}
      {onGetStarted && (
        <div className="text-center pt-4">
          <Button 
            size="lg" 
            onClick={onGetStarted}
            className="gap-2 bg-gradient-to-r from-primary to-primary/80"
          >
            <Star className="w-4 h-4" />
            Start by Getting Your ONE Signal Free
            <ArrowRight className="w-4 h-4" />
          </Button>
        </div>
      )}
    </div>
  );
}

// Compact version for sidebar or cards
export function JourneyChecklistCompact({ 
  userTier = 'free',
  className 
}: { 
  userTier?: UserTier;
  className?: string;
}) {
  const categories: JourneyCategory[] = ['clarity', 'community', 'growth'];

  return (
    <div className={cn("flex gap-2", className)}>
      {categories.map((category) => {
        const config = CATEGORY_CONFIG[category];
        const items = getChecklistByCategory(category);
        const availableCount = items.filter(i => i.availableTo.includes(userTier) && i.status === 'live').length;

        return (
          <div
            key={category}
            className={cn(
              "flex-1 p-3 rounded-lg text-center",
              `bg-gradient-to-br ${config.gradient} bg-opacity-10`
            )}
          >
            <div className={cn(
              "w-8 h-8 mx-auto rounded-lg flex items-center justify-center text-white mb-2",
              `bg-gradient-to-br ${config.gradient}`
            )}>
              {config.icon}
            </div>
            <p className="text-xs font-medium">{config.label}</p>
            <p className="text-[10px] text-muted-foreground">{availableCount} items</p>
          </div>
        );
      })}
    </div>
  );
}
