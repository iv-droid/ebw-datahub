import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, ChevronRight, Sparkles, Users, Star, User, TrendingUp, Heart, Crown, MapPin, Zap, Info } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { TurnSignalOnModal } from './TurnSignalOnModal';

interface JourneyLevel {
  letter: string;
  name: string;
  badgeColor: string;
  colorHex: string;
  status?: string;
  explanation: string;
  actions: string[];
  unlocks: string[];
  cta: {
    label: string;
    route?: string;
    action?: 'turn-on-modal';
  };
  icon: React.ReactNode;
}

const journeyLevels: JourneyLevel[] = [
  {
    letter: 'A',
    name: 'ASK',
    badgeColor: 'White',
    colorHex: '#e2e8f0',
    status: 'Free / Entry',
    explanation: 'Welcome! Ready to unlock your fullest potential?! Start by getting registered, active & listed.',
    actions: [
      'Complete Lite Assessment',
      'Create your ONE Signal (profile)'
    ],
    unlocks: [
      'Signal created (White badge)',
      'Basic visibility in network'
    ],
    cta: { label: 'Create My Signal', route: '/lite' },
    icon: <Sparkles className="w-5 h-5" />
  },
  {
    letter: 'B',
    name: 'BELIEVE',
    badgeColor: 'Orange',
    colorHex: '#fb923c',
    status: 'Signal ON',
    explanation: 'You got this! CORE Foundational Lessons to bring CLARITY, CONFIDENCE & KNOW-HOW to grow.',
    actions: [
      'Request an invitation OR',
      'Submit an invite code'
    ],
    unlocks: [
      'Signal ON (Orange badge)',
      'Free access through Level 2',
      'Home base / group connection'
    ],
    cta: { label: 'Turn My Signal ON', action: 'turn-on-modal' },
    icon: <Zap className="w-5 h-5" />
  },
  {
    letter: 'R',
    name: 'RECEIVE',
    badgeColor: 'Yellow',
    colorHex: '#facc15',
    status: 'Paid Member',
    explanation: 'Less than 12% of women get over $100K USD in annual revenue. This 12 week Accelerator shows you how.',
    actions: [
      'Activate paid membership',
      'Complete full ONE Blueprint Assessment'
    ],
    unlocks: [
      'Full dashboard',
      'Data-driven guidance',
      'Deeper matches'
    ],
    cta: { label: 'Become a Member', route: '/pricing' },
    icon: <Star className="w-5 h-5" />
  },
  {
    letter: 'I',
    name: 'I AM',
    badgeColor: 'Green',
    colorHex: '#22c55e',
    explanation: 'Are you ready to say YES to your million-dollar idea?! Get your mindset, story & your plan ready.',
    actions: [
      'Complete profile',
      'Define role (founder, exec, investor, etc.)'
    ],
    unlocks: [
      'Stronger matching',
      'Credibility signals'
    ],
    cta: { label: 'Complete My Profile', route: '/profile' },
    icon: <User className="w-5 h-5" />
  },
  {
    letter: 'D',
    name: 'DO',
    badgeColor: 'Blue',
    colorHex: '#3b82f6',
    explanation: 'Deep dive into The Deal Maker Mindset as you prep to and/or already are over that $1M annual mark.',
    actions: [
      'Run financial scenarios',
      'Track goals + actions'
    ],
    unlocks: [
      'CFO Agent',
      'Execution insights'
    ],
    cta: { label: 'Plan My Finances', route: '/dashboard' },
    icon: <TrendingUp className="w-5 h-5" />
  },
  {
    letter: 'G',
    name: 'GIVE',
    badgeColor: 'Purple',
    colorHex: '#a855f7',
    explanation: 'The Billion Dollar Funders Circle Accelerator and investor pitch sessions happen here.',
    actions: [
      'Mentor others',
      'Refer members',
      'Host or lead initiatives'
    ],
    unlocks: [
      'Earnings (referrals, visibility)',
      'Leadership status'
    ],
    cta: { label: 'Lead in the Ecosystem', route: '/earn' },
    icon: <Heart className="w-5 h-5" />
  },
  {
    letter: 'E',
    name: 'EVERMORE',
    badgeColor: 'Black',
    colorHex: '#1f2937',
    explanation: 'Reserved for leaders/investors who are over $10M AND/OR had a successful exit & now giving back.',
    actions: [
      'Verified financials',
      'Capital readiness',
      'Portfolio participation'
    ],
    unlocks: [
      'Investor visibility',
      'Enterprise + policy access'
    ],
    cta: { label: 'Scale My Impact', route: '/contracts-capital' },
    icon: <Crown className="w-5 h-5" />
  }
];

interface ABRIDGEJourneyProps {
  currentLevel?: number;
  className?: string;
  compact?: boolean;
}

export const ABRIDGEJourney: React.FC<ABRIDGEJourneyProps> = ({ 
  currentLevel = 0,
  className,
  compact = false
}) => {
  const [expandedLevel, setExpandedLevel] = useState<number | null>(null);
  const [showTurnOnModal, setShowTurnOnModal] = useState(false);
  const navigate = useNavigate();

  const toggleLevel = (index: number) => {
    setExpandedLevel(expandedLevel === index ? null : index);
  };

  const handleCtaClick = (level: JourneyLevel) => {
    if (level.cta.action === 'turn-on-modal') {
      setShowTurnOnModal(true);
    } else if (level.cta.route) {
      navigate(level.cta.route);
    }
  };

  // Calculate the curved cone path for SVG
  const generateConePath = () => {
    const width = 100;
    const height = 100;
    const startHeight = 90; // Wide end (left)
    const endHeight = 30; // Narrow end (right)
    const curveDepth = 15; // How curved the sides are
    
    return `
      M 0 ${(height - startHeight) / 2}
      Q ${width * 0.3} ${(height - startHeight) / 2 - curveDepth}, ${width * 0.5} ${(height - (startHeight + endHeight) / 2) / 2}
      Q ${width * 0.7} ${(height - endHeight) / 2 - curveDepth / 2}, ${width} ${(height - endHeight) / 2}
      L ${width} ${(height + endHeight) / 2}
      Q ${width * 0.7} ${(height + endHeight) / 2 + curveDepth / 2}, ${width * 0.5} ${(height + (startHeight + endHeight) / 2) / 2}
      Q ${width * 0.3} ${(height + startHeight) / 2 + curveDepth}, 0 ${(height + startHeight) / 2}
      Z
    `;
  };

  return (
    <div className={cn("w-full", className)}>
      {/* Header */}
      {!compact && (
        <div className="text-center mb-6">
          <h2 className="text-2xl md:text-3xl font-display font-bold text-foreground mb-2">
            The A-BRIDGE™ Journey
          </h2>
          <p className="text-muted-foreground text-base max-w-xl mx-auto">
            Your bridge from vision to legacy. Wide entry, focused exit. No shame, only progress.
          </p>
        </div>
      )}

      {/* Current Position Indicator */}
      <div className="flex items-center justify-center gap-2 mb-4 text-sm">
        <MapPin className="w-4 h-4 text-primary" />
        <span className="text-muted-foreground">You are here:</span>
        <span className="font-semibold text-foreground" style={{ color: journeyLevels[currentLevel].colorHex }}>
          Level {currentLevel + 1} — {journeyLevels[currentLevel].name}
        </span>
      </div>

      {/* Horizontal Cone Visualization */}
      <div className="relative mb-6">
        {/* SVG Background Cone Shape */}
        <svg 
          viewBox="0 0 100 100" 
          className="absolute inset-0 w-full h-32 md:h-40"
          preserveAspectRatio="none"
        >
          <defs>
            <linearGradient id="coneGradient" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#e2e8f0" stopOpacity="0.3" />
              <stop offset="14%" stopColor="#fb923c" stopOpacity="0.3" />
              <stop offset="28%" stopColor="#facc15" stopOpacity="0.3" />
              <stop offset="42%" stopColor="#22c55e" stopOpacity="0.3" />
              <stop offset="57%" stopColor="#3b82f6" stopOpacity="0.3" />
              <stop offset="71%" stopColor="#a855f7" stopOpacity="0.3" />
              <stop offset="100%" stopColor="#1f2937" stopOpacity="0.3" />
            </linearGradient>
          </defs>
          <path 
            d={generateConePath()} 
            fill="url(#coneGradient)"
            stroke="hsl(var(--border))"
            strokeWidth="0.5"
          />
        </svg>

        {/* Level Segments */}
        <div className="relative flex items-stretch h-32 md:h-40 px-2">
          {journeyLevels.map((level, index) => {
            const isExpanded = expandedLevel === index;
            const isCurrent = index === currentLevel;
            const isPast = index < currentLevel;
            const isFuture = index > currentLevel;
            const isBlack = level.badgeColor === 'Black';
            
            // Calculate dynamic height for each segment (tall on left, short on right)
            const heightPercent = 90 - (index * 9); // 90% → 27%
            const topOffset = (100 - heightPercent) / 2;
            
            return (
              <motion.button
                key={level.letter}
                onClick={() => toggleLevel(index)}
                className={cn(
                  "relative flex-1 flex flex-col items-center justify-center",
                  "transition-all duration-300 cursor-pointer group",
                  "border-r last:border-r-0 border-white/50",
                  isCurrent && "z-10"
                )}
                style={{
                  height: `${heightPercent}%`,
                  marginTop: `${topOffset}%`,
                  marginBottom: `${topOffset}%`,
                }}
                whileHover={{ scale: 1.02, zIndex: 20 }}
                whileTap={{ scale: 0.98 }}
              >
                {/* Segment Background */}
                <div 
                  className={cn(
                    "absolute inset-0 transition-all duration-300",
                    isCurrent && "ring-2 ring-primary ring-offset-1",
                    isPast && "opacity-90",
                    isFuture && "opacity-60",
                    isExpanded && "opacity-100"
                  )}
                  style={{
                    backgroundColor: level.colorHex,
                    borderRadius: index === 0 ? '12px 0 0 12px' : index === 6 ? '0 12px 12px 0' : '0',
                  }}
                />

                {/* Level Content */}
                <div className="relative z-10 flex flex-col items-center text-center px-1">
                  {/* Level Number Badge */}
                  <div className={cn(
                    "w-7 h-7 md:w-8 md:h-8 rounded-full flex items-center justify-center text-xs md:text-sm font-bold mb-1",
                    "shadow-sm border-2 border-white/50",
                    isBlack ? 'bg-gray-800 text-white' : 'bg-white/90 text-gray-800'
                  )}>
                    {index + 1}
                  </div>
                  
                  {/* Letter + Name */}
                  <div className={cn(
                    "text-xs md:text-sm font-bold leading-tight",
                    isBlack ? 'text-white' : 'text-gray-900'
                  )}>
                    {level.letter}
                  </div>
                  <div className={cn(
                    "text-[10px] md:text-xs font-medium leading-tight hidden md:block",
                    isBlack ? 'text-gray-200' : 'text-gray-700'
                  )}>
                    {level.name}
                  </div>

                  {/* Current Indicator */}
                  {isCurrent && (
                    <motion.div
                      className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-2 h-2 rounded-full bg-white shadow-lg"
                      animate={{ scale: [1, 1.3, 1] }}
                      transition={{ repeat: Infinity, duration: 1.5 }}
                    />
                  )}

                  {/* Completed Check */}
                  {isPast && (
                    <Check className={cn(
                      "absolute -top-1 -right-1 w-4 h-4 p-0.5 rounded-full bg-green-500 text-white"
                    )} />
                  )}
                </div>

                {/* Hover Tooltip */}
                <div className={cn(
                  "absolute bottom-full mb-2 left-1/2 -translate-x-1/2",
                  "opacity-0 group-hover:opacity-100 transition-opacity duration-200",
                  "bg-popover text-popover-foreground text-xs p-2 rounded-lg shadow-lg",
                  "whitespace-nowrap z-30 pointer-events-none"
                )}>
                  {level.badgeColor} Badge • {level.name}
                </div>
              </motion.button>
            );
          })}
        </div>

        {/* Labels: Wide to Narrow */}
        <div className="flex justify-between text-xs text-muted-foreground mt-2 px-2">
          <span>← Many users, low friction</span>
          <span>Fewer users, high readiness →</span>
        </div>

        {/* ARR Milestone Arrows */}
        <div className="mt-6 space-y-2 px-2">
          {/* Row 1: Under $1M ARR and Over $1M ARR */}
          <div className="relative flex h-8">
            {/* Under $1M ARR - Levels 1 to mid-4 (0% to ~50%) */}
            <div className="absolute left-0 flex items-center" style={{ width: '50%' }}>
              <div className="relative w-full flex items-center justify-center">
                {/* Arrow line */}
                <div className="absolute inset-y-0 left-2 right-2 flex items-center">
                  <div className="w-full h-0.5 bg-gradient-to-r from-orange-400 via-orange-300 to-orange-400" />
                </div>
                {/* Arrow heads */}
                <div className="absolute left-0 w-0 h-0 border-t-[6px] border-t-transparent border-b-[6px] border-b-transparent border-r-[8px] border-r-orange-400" />
                <div className="absolute right-0 w-0 h-0 border-t-[6px] border-t-transparent border-b-[6px] border-b-transparent border-l-[8px] border-l-orange-400" />
                {/* Label */}
                <span className="relative z-10 px-3 py-1 text-xs font-semibold bg-orange-50 border border-orange-200 rounded-full text-orange-700 whitespace-nowrap">
                  Under $1M ARR
                </span>
              </div>
            </div>
            
            {/* Over $1M ARR - mid-4 to end of 7 (50% to 100%) */}
            <div className="absolute right-0 flex items-center" style={{ width: '50%' }}>
              <div className="relative w-full flex items-center justify-center">
                {/* Arrow line */}
                <div className="absolute inset-y-0 left-2 right-2 flex items-center">
                  <div className="w-full h-0.5 bg-gradient-to-r from-blue-400 via-blue-300 to-blue-400" />
                </div>
                {/* Arrow heads */}
                <div className="absolute left-0 w-0 h-0 border-t-[6px] border-t-transparent border-b-[6px] border-b-transparent border-r-[8px] border-r-blue-400" />
                <div className="absolute right-0 w-0 h-0 border-t-[6px] border-t-transparent border-b-[6px] border-b-transparent border-l-[8px] border-l-blue-400" />
                {/* Label */}
                <span className="relative z-10 px-3 py-1 text-xs font-semibold bg-blue-50 border border-blue-200 rounded-full text-blue-700 whitespace-nowrap">
                  Over $1M ARR
                </span>
              </div>
            </div>
          </div>

          {/* Row 2: Built co. over $10M & successful exit - Under Level 7 only */}
          <div className="relative flex h-8 justify-end">
            <div className="flex items-center" style={{ width: 'calc(100% / 7)' }}>
              <div className="relative w-full flex items-center justify-center">
                {/* Arrow line */}
                <div className="absolute inset-y-0 left-2 right-2 flex items-center">
                  <div className="w-full h-0.5 bg-gradient-to-r from-gray-600 via-gray-500 to-gray-600" />
                </div>
                {/* Arrow heads */}
                <div className="absolute left-0 w-0 h-0 border-t-[6px] border-t-transparent border-b-[6px] border-b-transparent border-r-[8px] border-r-gray-600" />
                <div className="absolute right-0 w-0 h-0 border-t-[6px] border-t-transparent border-b-[6px] border-b-transparent border-l-[8px] border-l-gray-600" />
                {/* Label */}
                <span className="relative z-10 px-2 py-1 text-[10px] md:text-xs font-semibold bg-gray-100 border border-gray-300 rounded-full text-gray-700 whitespace-nowrap">
                  Built co. over $10M & had successful exit
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Expanded Level Details */}
      <AnimatePresence>
        {expandedLevel !== null && (
          <motion.div
            initial={{ opacity: 0, y: -10, height: 0 }}
            animate={{ opacity: 1, y: 0, height: 'auto' }}
            exit={{ opacity: 0, y: -10, height: 0 }}
            transition={{ duration: 0.3 }}
            className="overflow-hidden"
          >
            <ExpandedLevelCard 
              level={journeyLevels[expandedLevel]} 
              levelIndex={expandedLevel}
              isCurrent={expandedLevel === currentLevel}
              isPast={expandedLevel < currentLevel}
              onAction={() => handleCtaClick(journeyLevels[expandedLevel])}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Next Best Action (when no level expanded) */}
      {expandedLevel === null && (
        <div className="mt-4 p-4 bg-primary/5 border border-primary/20 rounded-xl">
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-lg bg-primary/10">
              {journeyLevels[currentLevel].icon}
            </div>
            <div className="flex-1">
              <div className="text-sm font-semibold text-foreground mb-1">
                Your Next Step: {journeyLevels[currentLevel].name}
              </div>
              <p className="text-sm text-muted-foreground mb-3">
                {journeyLevels[currentLevel].explanation}
              </p>
              <Button 
                size="sm" 
                onClick={() => handleCtaClick(journeyLevels[currentLevel])}
                className="gap-2"
              >
                {journeyLevels[currentLevel].cta.label}
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Signal Tooltip */}
      {!compact && (
        <div className="mt-6 p-4 bg-gradient-to-r from-orange-50 to-amber-50 border border-orange-200 rounded-xl">
          <div className="flex items-start gap-3">
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <div className="p-2 rounded-lg bg-orange-100 cursor-help">
                    <Info className="w-4 h-4 text-orange-600" />
                  </div>
                </TooltipTrigger>
                <TooltipContent className="max-w-xs">
                  <p>Your ONE Signal is created when you complete the Lite Assessment (White). It turns ON when you request an invitation or submit an invite code (Orange).</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
            <div className="text-sm">
              <p className="font-medium text-orange-900 mb-1">What does "Signal ON" mean?</p>
              <p className="text-orange-800">
                <strong>Step 1:</strong> Create your ONE Signal by completing the Lite Assessment.<br/>
                <strong>Step 2:</strong> Turn it ON by requesting an invitation or entering an invite code.<br/>
                <em className="text-orange-600">That's it. Once your signal is ON, you're active in the ecosystem.</em>
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Turn Signal ON Modal */}
      <TurnSignalOnModal open={showTurnOnModal} onOpenChange={setShowTurnOnModal} />

      {/* Badge Legend */}
      {!compact && (
        <div className="mt-8 p-4 bg-muted/30 rounded-xl">
          <h4 className="text-sm font-semibold text-foreground mb-3">Understanding Badges</h4>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-sm">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-full bg-gradient-to-r from-orange-400 to-orange-500 border-2 border-white shadow-sm" />
              <span className="text-muted-foreground">Single color = First-time entrepreneur</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-full bg-gradient-to-r from-green-400 to-green-500 border-2 border-purple-500 shadow-sm" />
              <span className="text-muted-foreground">Color + belt = Prior experience higher than current</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-full bg-gradient-to-r from-yellow-400 to-yellow-500 border-2 border-gray-900 shadow-sm" />
              <span className="text-muted-foreground">Black belt = Corporate leader ($10M+ budgets)</span>
            </div>
          </div>
          <p className="text-xs text-muted-foreground mt-3 italic">
            Badges are signals, not scores. Ranges, not rankings.
          </p>
        </div>
      )}
    </div>
  );
};

// Expanded Level Card Component
interface ExpandedLevelCardProps {
  level: JourneyLevel;
  levelIndex: number;
  isCurrent: boolean;
  isPast: boolean;
  onAction: () => void;
}

const ExpandedLevelCard: React.FC<ExpandedLevelCardProps> = ({
  level,
  levelIndex,
  isCurrent,
  isPast,
  onAction
}) => {
  const isBlack = level.badgeColor === 'Black';
  
  return (
    <div 
      className={cn(
        "p-5 rounded-xl border-2 transition-all",
        isBlack ? 'bg-gray-900 border-gray-700 text-white' : 'bg-white border-border'
      )}
      style={{ borderColor: !isBlack ? level.colorHex : undefined }}
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div 
            className={cn(
              "w-12 h-12 rounded-full flex items-center justify-center font-bold text-lg shadow-md",
              isBlack ? 'bg-gray-800 text-white border-2 border-gray-600' : 'bg-white border-2'
            )}
            style={{ borderColor: !isBlack ? level.colorHex : undefined, color: !isBlack ? level.colorHex : undefined }}
          >
            {levelIndex + 1}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xl font-bold" style={{ color: isBlack ? 'white' : level.colorHex }}>
                {level.letter} = {level.name}
              </span>
              {level.status && (
                <span className={cn(
                  "text-xs px-2 py-0.5 rounded-full",
                  isBlack ? 'bg-gray-700 text-gray-300' : 'bg-muted text-muted-foreground'
                )}>
                  {level.status}
                </span>
              )}
            </div>
            <div className={cn("text-sm", isBlack ? 'text-gray-300' : 'text-muted-foreground')}>
              {level.badgeColor} Badge
            </div>
          </div>
        </div>
        
        {isCurrent && (
          <span className="px-3 py-1 bg-primary text-primary-foreground text-xs font-medium rounded-full">
            You are here
          </span>
        )}
        {isPast && (
          <span className="px-3 py-1 bg-green-100 text-green-700 text-xs font-medium rounded-full flex items-center gap-1">
            <Check className="w-3 h-3" /> Completed
          </span>
        )}
      </div>

      {/* Explanation */}
      <p className={cn("text-base mb-4", isBlack ? 'text-gray-200' : 'text-foreground')}>
        "{level.explanation}"
      </p>

      {/* Two Columns: Actions & Unlocks */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
        {/* Actions Checklist */}
        <div className={cn("p-3 rounded-lg", isBlack ? 'bg-gray-800' : 'bg-muted/50')}>
          <h5 className={cn("text-sm font-semibold mb-2", isBlack ? 'text-gray-200' : 'text-foreground')}>
            Actions to Complete
          </h5>
          <ul className="space-y-1.5">
            {level.actions.map((action, i) => (
              <li key={i} className="flex items-start gap-2 text-sm">
                <div className={cn(
                  "w-4 h-4 rounded border flex-shrink-0 mt-0.5 flex items-center justify-center",
                  isPast ? 'bg-green-500 border-green-500' : (isBlack ? 'border-gray-600' : 'border-border')
                )}>
                  {isPast && <Check className="w-3 h-3 text-white" />}
                </div>
                <span className={isBlack ? 'text-gray-300' : 'text-muted-foreground'}>{action}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Unlocks */}
        <div className={cn("p-3 rounded-lg", isBlack ? 'bg-gray-800' : 'bg-muted/50')}>
          <h5 className={cn("text-sm font-semibold mb-2", isBlack ? 'text-gray-200' : 'text-foreground')}>
            This Unlocks
          </h5>
          <ul className="space-y-1.5">
            {level.unlocks.map((unlock, i) => (
              <li key={i} className="flex items-start gap-2 text-sm">
                <Sparkles className={cn("w-4 h-4 flex-shrink-0 mt-0.5", isBlack ? 'text-purple-400' : 'text-primary')} />
                <span className={isBlack ? 'text-gray-300' : 'text-muted-foreground'}>{unlock}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* CTA */}
      <Button 
        onClick={onAction}
        className="w-full gap-2"
        style={{ 
          backgroundColor: isBlack ? '#a855f7' : level.colorHex,
          color: ['White', 'Yellow'].includes(level.badgeColor) ? '#1f2937' : 'white'
        }}
      >
        👉 {level.cta.label}
        <ChevronRight className="w-4 h-4" />
      </Button>
    </div>
  );
};

export default ABRIDGEJourney;
