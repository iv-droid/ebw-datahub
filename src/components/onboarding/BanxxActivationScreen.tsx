import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Coins, Zap, ArrowRight, Bot, Share2 } from 'lucide-react';
import { useState, useEffect } from 'react';
import { OnboardingStepper } from './OnboardingStepper';

interface BanxxActivationScreenProps {
  credits: number;
  onContinue: () => void;
}

export function BanxxActivationScreen({ credits, onContinue }: BanxxActivationScreenProps) {
  const [displayedCredits, setDisplayedCredits] = useState(0);

  // Animated counter
  useEffect(() => {
    if (credits <= 0) return;
    const duration = 1500;
    const steps = 30;
    const increment = credits / steps;
    let current = 0;
    const timer = setInterval(() => {
      current += increment;
      if (current >= credits) {
        setDisplayedCredits(credits);
        clearInterval(timer);
      } else {
        setDisplayedCredits(Math.floor(current));
      }
    }, duration / steps);
    return () => clearInterval(timer);
  }, [credits]);

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6 relative overflow-hidden">
      <div className="absolute -top-40 left-1/2 -translate-x-1/2 w-[600px] h-[400px] bg-amber-500/5 rounded-full blur-[120px] pointer-events-none" />

      <OnboardingStepper currentStep={2} />

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="relative text-center max-w-lg space-y-8"
      >
        {/* BANXX coin icon */}
        <motion.div
          initial={{ scale: 0, rotate: -180 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ delay: 0.2, type: 'spring', stiffness: 150 }}
          className="mx-auto w-24 h-24 rounded-full bg-gradient-to-br from-amber-400 to-yellow-600 flex items-center justify-center shadow-lg shadow-amber-500/30"
        >
          <Coins className="h-12 w-12 text-white" />
        </motion.div>

        <div className="space-y-3">
          <h1 className="font-display text-3xl md:text-4xl font-bold text-foreground">
            Your BANXX Wallet is Active!
          </h1>
          <p className="text-muted-foreground text-lg">
            You've earned credits for joining and completing your assessment.
          </p>
        </div>

        {/* Credits display */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.5, duration: 0.4 }}
          className="rounded-2xl border border-amber-500/30 bg-gradient-to-br from-amber-500/10 to-yellow-500/5 p-8 space-y-2"
        >
          <p className="text-5xl md:text-6xl font-bold text-foreground font-display">
            {displayedCredits}
          </p>
          <p className="text-sm font-medium text-amber-600 uppercase tracking-wider flex items-center justify-center gap-1">
            <Zap className="h-4 w-4" />
            BANXX Credits
          </p>
        </motion.div>

        {/* Breakdown */}
        <div className="space-y-2 text-sm text-muted-foreground">
          <div className="flex justify-between px-4">
            <span>Account created</span>
            <span className="font-medium text-foreground">+50 BANXX</span>
          </div>
          <div className="flex justify-between px-4">
            <span>Assessment completed</span>
            <span className="font-medium text-foreground">+25 BANXX</span>
          </div>
          <div className="h-px bg-border mx-4" />
          <div className="flex justify-between px-4 font-medium text-foreground">
            <span>Total</span>
            <span>75 BANXX</span>
          </div>
        </div>

        {/* Earn more hint */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.9, duration: 0.4 }}
          className="flex items-start gap-3 text-left p-4 rounded-xl bg-card/60 border border-border/40"
        >
          <div className="p-2 rounded-full bg-primary/10 flex-shrink-0">
            <Share2 className="w-4 h-4 text-primary" />
          </div>
          <div className="space-y-1">
            <p className="text-xs font-semibold text-foreground">Earn More BANXX</p>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Share your referral code and earn <span className="font-semibold text-primary">10 BANXX</span> for every person who joins. Use credits for AI tools, premium features, and expert access.
            </p>
          </div>
        </motion.div>

        <div className="space-y-2">
          <Button
            size="lg"
            onClick={onContinue}
            className="w-full text-lg py-6 gap-2"
          >
            Finish Setting Up Your Profile
            <ArrowRight className="h-5 w-5" />
          </Button>
          <p className="text-xs text-muted-foreground">
            Your wallet is always accessible from your Command Center
          </p>
        </div>
      </motion.div>
    </div>
  );
}
