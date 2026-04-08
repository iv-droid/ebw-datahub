import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { ExternalLink, Sparkles, Globe, ArrowRight, Bot } from 'lucide-react';
import { OnboardingStepper } from './OnboardingStepper';

interface SiteLiveScreenProps {
  displayName: string;
  beltColor: string;
  badgeLevel: string;
  profileReady: boolean;
  profileChecking: boolean;
  profileUrl: string | null;
  onContinue: () => void;
}

const beltColorMap: Record<string, string> = {
  white: 'from-gray-200 to-gray-400',
  yellow: 'from-yellow-300 to-amber-500',
  orange: 'from-orange-400 to-orange-600',
  green: 'from-emerald-400 to-emerald-600',
  blue: 'from-blue-400 to-blue-600',
  purple: 'from-purple-400 to-purple-600',
  black: 'from-gray-700 to-gray-900',
};

export function SiteLiveScreen({ displayName, beltColor, badgeLevel, profileReady, profileChecking, profileUrl, onContinue }: SiteLiveScreenProps) {
  const resolvedUrl = profileUrl || `/u/${displayName}`;
  const gradient = beltColorMap[beltColor] || beltColorMap.white;

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6 relative overflow-hidden">
      {/* Ambient glow */}
      <div className="absolute -top-40 -right-40 w-[500px] h-[500px] bg-primary/5 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute -bottom-20 -left-20 w-[300px] h-[300px] bg-accent/10 rounded-full blur-[100px] pointer-events-none" />

      <OnboardingStepper currentStep={1} />

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="relative text-center max-w-lg space-y-8"
      >
        {/* Celebration icon */}
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.3, type: 'spring', stiffness: 200 }}
          className="mx-auto w-20 h-20 rounded-full bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center"
        >
          <Globe className="h-10 w-10 text-primary" />
        </motion.div>

        <div className="space-y-3">
          <h1 className="font-display text-3xl md:text-4xl font-bold text-foreground">
            Your Site is Live! 🎉
          </h1>
          <p className="text-muted-foreground text-lg">
            Your personal business page is published and ready to share with the world.
          </p>
        </div>

        {/* Site preview card */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.5, duration: 0.4 }}
          className="rounded-2xl border border-border bg-card/80 backdrop-blur-sm p-6 shadow-lg space-y-4"
        >
          {/* Belt color bar */}
          <div className={`h-2 rounded-full bg-gradient-to-r ${gradient}`} />

          <div className="space-y-1">
            <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider">
              {badgeLevel} Entrepreneur
            </p>
            <p className="text-xl font-bold text-foreground">{displayName}</p>
          </div>

          {profileReady ? (
            <a
              href={resolvedUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-sm text-primary hover:underline"
            >
              <ExternalLink className="h-4 w-4" />
              ebw.one{resolvedUrl}
            </a>
          ) : (
            <span className="inline-flex items-center gap-2 text-sm text-muted-foreground">
              {profileChecking ? (
                <>
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-primary border-t-transparent" />
                  Setting up your page…
                </>
              ) : (
                'Your page will be ready shortly'
              )}
            </span>
          )}
        </motion.div>

        {/* IV introduction */}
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
              I built this page from your assessment. Your command center, wallet, and personalized recommendations are waiting inside.
            </p>
          </div>
        </motion.div>

        <div className="space-y-3">
          <Button
            size="lg"
            onClick={onContinue}
            className="w-full text-lg py-6 gap-2"
          >
            <Sparkles className="h-5 w-5" />
            See Your BANXX Wallet
            <ArrowRight className="h-5 w-5" />
          </Button>
          <p className="text-xs text-muted-foreground">
            You can customize your page anytime from your Command Center
          </p>
        </div>
      </motion.div>
    </div>
  );
}
