/**
 * ActivationScreen — The "WOW" moment after onboarding completes.
 * Shows the user their personalized ONEprint is live with clear next-step CTAs.
 */

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';
import { 
  Sparkles, LayoutDashboard, Wallet, Users, 
  ExternalLink, Bot, CheckCircle2, ArrowRight,
  Globe, Shield, Zap, Tv
} from 'lucide-react';
import { OneBoardListingModal } from './OneBoardListingModal';

interface ActivationScreenProps {
  displayName: string | null;
  businessName: string | null;
  beltColor: string;
  badgeLevel: string;
  credits: number;
  profileUrl: string | null;
}

const beltGradients: Record<string, string> = {
  white: 'from-gray-200 to-gray-400',
  yellow: 'from-yellow-300 to-amber-500',
  orange: 'from-orange-400 to-orange-600',
  green: 'from-emerald-400 to-emerald-600',
  blue: 'from-blue-400 to-blue-600',
  purple: 'from-purple-400 to-purple-600',
  black: 'from-gray-700 to-gray-900',
};

const badgeLabelMap: Record<string, string> = {
  emerging: 'Emerging',
  rising: 'Rising',
  established: 'Established',
  leading: 'Leading',
  visionary: 'Visionary',
  pioneer: 'Pioneer',
  trailblazer: 'Trailblazer',
};

export function ActivationScreen({ 
  displayName, businessName, beltColor, badgeLevel, credits, profileUrl 
}: ActivationScreenProps) {
  const navigate = useNavigate();
  const [showListingModal, setShowListingModal] = useState(false);
  const [isListed, setIsListed] = useState(false);
  const [displayCredits, setDisplayCredits] = useState(credits);
  const gradient = beltGradients[beltColor] || beltGradients.white;
  const resolvedUrl = profileUrl || `/u/${displayName}`;
  const badgeLabel = badgeLabelMap[badgeLevel] || 'Emerging';

  const handleListingSuccess = (result: { banxx_awarded: boolean; banxx_amount: number }) => {
    setIsListed(true);
    if (result.banxx_awarded) {
      setDisplayCredits(prev => prev + result.banxx_amount);
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6 relative overflow-hidden">
      {/* Ambient glow */}
      <div className="absolute -top-40 -right-40 w-[600px] h-[600px] bg-primary/5 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute -bottom-40 -left-20 w-[400px] h-[400px] bg-accent/10 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-amber-500/3 rounded-full blur-[150px] pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7 }}
        className="relative text-center max-w-lg w-full space-y-6"
      >
        {/* Celebration burst */}
        <motion.div
          initial={{ scale: 0, rotate: -90 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ delay: 0.2, type: 'spring', stiffness: 120 }}
          className="mx-auto w-24 h-24 rounded-full bg-gradient-to-br from-primary/20 to-accent/10 flex items-center justify-center shadow-xl shadow-primary/10"
        >
          <Sparkles className="h-12 w-12 text-primary" />
        </motion.div>

        {/* Headline */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="space-y-2"
        >
          <h1 className="font-display text-3xl md:text-4xl font-bold text-foreground">
            Your ONEprint is live. IV is ready.
          </h1>
          <p className="text-lg text-muted-foreground">
            You're now visible inside the ONE Economy. Let's turn your profile into progress.
          </p>
        </motion.div>

        {/* ONEprint card */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.6, duration: 0.4 }}
          className="rounded-2xl border border-border bg-card/90 backdrop-blur-sm p-6 shadow-lg space-y-4 text-left"
        >
          <div className={`h-2 rounded-full bg-gradient-to-r ${gradient}`} />
          
          <div className="flex items-start justify-between">
            <div className="space-y-1">
              <p className="text-xs font-semibold text-primary uppercase tracking-widest">
                {badgeLabel} · ONE Signal
              </p>
              <h2 className="text-xl font-bold text-foreground capitalize">
                {displayName?.replace(/-/g, ' ') || 'Your Profile'}
              </h2>
              {businessName && (
                <p className="text-sm text-muted-foreground">{businessName}</p>
              )}
            </div>
            <div className={`p-2 rounded-full bg-gradient-to-br ${gradient}`}>
              <Shield className="w-5 h-5 text-white" />
            </div>
          </div>

          {/* Quick stats */}
          <div className="grid grid-cols-3 gap-3">
            <div className="text-center p-2 rounded-xl bg-muted/30">
              <p className="text-lg font-bold text-foreground">{displayCredits}</p>
              <p className="text-[10px] text-muted-foreground">BANXX</p>
            </div>
            <div className="text-center p-2 rounded-xl bg-muted/30">
              <Globe className="w-4 h-4 mx-auto text-primary mb-1" />
              <p className="text-[10px] text-muted-foreground">Site Live</p>
            </div>
            <div className="text-center p-2 rounded-xl bg-muted/30">
              <Zap className="w-4 h-4 mx-auto text-amber-500 mb-1" />
              <p className="text-[10px] text-muted-foreground">AI Active</p>
            </div>
          </div>

          {/* View ONEprint link */}
          <a
            href={resolvedUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-2 text-sm font-medium text-primary hover:text-primary/80 transition-colors py-2 rounded-xl bg-primary/5 hover:bg-primary/10"
          >
            <ExternalLink className="h-4 w-4" />
            View Your ONEprint → ebw.one{resolvedUrl}
          </a>
        </motion.div>

        {/* IV message */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8, duration: 0.4 }}
          className="flex items-start gap-3 text-left p-4 rounded-xl bg-card/60 border border-border/40"
        >
          <div className="p-2 rounded-full bg-primary/10 flex-shrink-0">
            <Bot className="w-4 h-4 text-primary" />
          </div>
          <div className="space-y-1">
            <p className="text-xs font-semibold text-foreground">IV • Your AI Chief of Staff</p>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Your AI team has already started working for you. Your dashboard, wallet, and personalized recommendations are ready. Welcome to the network — you are never alone.
            </p>
          </div>
        </motion.div>

        {/* Checklist */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
          className="grid grid-cols-2 gap-2 text-left"
        >
          {[
            'ONEprint Created',
            'BANXX Wallet Active',
            'Dashboard Ready',
            'AI Team Activated',
          ].map((item) => (
            <div key={item} className="flex items-center gap-2 p-2 rounded-lg bg-muted/20">
              <CheckCircle2 className="w-3.5 h-3.5 text-primary flex-shrink-0" />
              <span className="text-xs text-foreground font-medium">{item}</span>
            </div>
          ))}
        </motion.div>

        {/* CTAs — Build with IV is PRIMARY */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.2 }}
          className="space-y-3 pt-2"
        >
          <Button
            size="lg"
            onClick={() => navigate('/build', { replace: true })}
            className="w-full text-lg py-6 gap-2 shadow-lg"
          >
            <Sparkles className="h-5 w-5" />
            Build with IV
            <ArrowRight className="h-5 w-5" />
          </Button>

          {/* ONE Board listing CTA */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 1.4 }}
          >
            {isListed ? (
              <div className="flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700">
                <CheckCircle2 className="w-4 h-4" />
                <span className="text-sm font-medium">Listed on The ONE Board! +25 BANXX</span>
              </div>
            ) : (
              <Button
                variant="outline"
                size="lg"
                onClick={() => setShowListingModal(true)}
                className="w-full py-5 gap-2 border-primary/30 hover:border-primary hover:bg-primary/5 text-foreground"
              >
                <Tv className="h-4 w-4 text-primary" />
                List on The ONE Board
                <span className="text-xs text-muted-foreground ml-1">+25 BANXX</span>
              </Button>
            )}
          </motion.div>

          <div className="grid grid-cols-3 gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => navigate('/dashboard')}
              className="py-4 gap-1.5 text-xs"
            >
              <LayoutDashboard className="h-3.5 w-3.5" />
              Dashboard
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => navigate('/wallet')}
              className="py-4 gap-1.5 text-xs"
            >
              <Wallet className="h-3.5 w-3.5" />
              My BANXX
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => navigate('/discover')}
              className="py-4 gap-1.5 text-xs"
            >
              <Users className="h-3.5 w-3.5" />
              Community
            </Button>
          </div>

          <p className="text-xs text-muted-foreground text-center pt-1">
            You can always access everything from your Command Center
          </p>
        </motion.div>
      </motion.div>

      {/* Listing Modal */}
      <OneBoardListingModal
        open={showListingModal}
        onOpenChange={setShowListingModal}
        onSuccess={handleListingSuccess}
      />
    </div>
  );
}
