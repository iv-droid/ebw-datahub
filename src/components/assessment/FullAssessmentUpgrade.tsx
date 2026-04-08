/**
 * FullAssessmentUpgrade — Lite → Full Assessment natural upgrade section.
 * 
 * Inserted after ActivationScreen's strengths/growth areas.
 * Empowering, non-salesy, forward-looking tone.
 */

import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import {
  Sparkles, Target, TrendingUp, Users, FileText,
  Zap, Eye, ArrowRight, Award, Gem, Lock,
} from 'lucide-react';

interface FullAssessmentUpgradeProps {
  badge: string;
  score: number;
  topStrength?: string;
  biggestGap?: string;
  firstMove?: string;
  banxxBalance?: number;
}

const fade = {
  hidden: { opacity: 0, y: 24 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.12, duration: 0.5, ease: [0.25, 0.1, 0.25, 1] as const },
  }),
};

function getBadgeLabel(badge: string): string {
  const labels: Record<string, string> = {
    emerging: 'Builder',
    rising: 'Accelerator',
    established: 'Connector',
    leading: 'Catalyst',
    visionary: 'Visionary',
    pioneer: 'Pioneer',
    trailblazer: 'Trailblazer',
  };
  return labels[badge] || 'Builder';
}

function getBadgeSummary(badge: string): string {
  const summaries: Record<string, string> = {
    emerging: "You're at the start of something meaningful. The foundation is being laid — and that takes courage.",
    rising: "You've moved past the idea stage and are building real momentum. The trajectory is clear.",
    established: "You've proven the concept and are ready to scale. Your next moves will define the chapter ahead.",
    leading: "You're operating at a level where strategic leverage matters more than effort alone.",
    visionary: "You see around corners. The ecosystem is ready to amplify your reach.",
    pioneer: "You're charting new territory. Your signal is strong and the network is paying attention.",
    trailblazer: "You've built something significant. Now it's about legacy, impact, and multiplying your reach.",
  };
  return summaries[badge] || summaries.emerging;
}

export function FullAssessmentUpgrade({
  badge,
  score,
  topStrength,
  biggestGap,
  firstMove,
  banxxBalance,
}: FullAssessmentUpgradeProps) {
  const label = getBadgeLabel(badge);
  const summary = getBadgeSummary(badge);

  const defaultStrength = score >= 70
    ? "Strong self-awareness and clarity about your direction"
    : score >= 40
      ? "Willingness to invest in growth and seek guidance"
      : "Courage to start and openness to the journey ahead";

  const defaultGap = score >= 70
    ? "Connecting your strengths to the right network and opportunities"
    : score >= 40
      ? "Translating your vision into a structured, fundable plan"
      : "Building the strategic foundation to accelerate from idea to action";

  const defaultMove = score >= 70
    ? "Unlock your full assessment to identify high-leverage opportunities"
    : score >= 40
      ? "Complete your full assessment to receive a personalized roadmap"
      : "Start your full assessment to clarify your strongest path forward";

  const strength = topStrength || defaultStrength;
  const gap = biggestGap || defaultGap;
  const move = firstMove || defaultMove;

  const unlockBullets = [
    { icon: Eye, text: 'Deeper strengths + blind spots' },
    { icon: TrendingUp, text: 'Funding readiness + growth pathways' },
    { icon: Target, text: 'Strategic positioning insights' },
    { icon: Users, text: 'Higher-quality matches + opportunities' },
    { icon: FileText, text: 'Personalized 40+ page action plan' },
  ];

  const memberBenefits = [
    'Priority matching with investors and partners',
    'Higher visibility across the network',
    'Stronger opportunity alignment',
  ];

  return (
    <div className="space-y-8">
      {/* ── STEP 1: Clarity Snapshot ── */}
      <motion.section
        initial="hidden"
        animate="visible"
        className="bg-card border border-border rounded-2xl overflow-hidden"
      >
        <div className="px-6 py-4 border-b border-border bg-muted/30">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-primary" />
            <h2 className="font-playfair text-lg font-semibold text-foreground tracking-tight">
              Your Clarity Snapshot
            </h2>
          </div>
        </div>

        <div className="p-6 space-y-6">
          {/* Current Position */}
          <motion.div variants={fade} custom={0} className="space-y-1">
            <p className="text-[10px] font-montserrat font-semibold uppercase tracking-[0.2em] text-primary">
              Your Current Position
            </p>
            <p className="font-playfair text-xl font-semibold text-foreground">{label}</p>
            <p className="text-sm text-muted-foreground leading-relaxed">{summary}</p>
          </motion.div>

          {/* Top Strength */}
          <motion.div variants={fade} custom={1} className="space-y-1">
            <p className="text-[10px] font-montserrat font-semibold uppercase tracking-[0.2em] text-emerald-600 dark:text-emerald-400">
              Your Top Strength
            </p>
            <p className="text-sm text-foreground leading-relaxed">{strength}</p>
          </motion.div>

          {/* Opportunity Gap */}
          <motion.div variants={fade} custom={2} className="space-y-1">
            <p className="text-[10px] font-montserrat font-semibold uppercase tracking-[0.2em] text-amber-600 dark:text-amber-400">
              Your Biggest Opportunity
            </p>
            <p className="text-sm text-foreground leading-relaxed">{gap}</p>
          </motion.div>

          {/* First Move */}
          <motion.div variants={fade} custom={3} className="bg-primary/5 border border-primary/10 rounded-xl p-4 space-y-1">
            <p className="text-[10px] font-montserrat font-semibold uppercase tracking-[0.2em] text-primary">
              Your First Recommended Move
            </p>
            <p className="text-sm text-foreground font-medium leading-relaxed">{move}</p>
          </motion.div>
        </div>
      </motion.section>

      {/* ── STEP 2: Transition Divider ── */}
      <motion.div
        variants={fade}
        custom={4}
        initial="hidden"
        animate="visible"
        className="relative py-6"
      >
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-border" />
        </div>
        <div className="relative flex justify-center">
          <span className="bg-background px-4 py-1.5 text-xs font-montserrat font-semibold uppercase tracking-[0.25em] text-muted-foreground">
            What Unlocks Next
          </span>
        </div>
      </motion.div>

      {/* ── STEP 3: Value of Full Assessment ── */}
      <motion.section
        variants={fade}
        custom={5}
        initial="hidden"
        animate="visible"
        className="space-y-6"
      >
        <div className="text-center space-y-3">
          <p className="text-sm text-muted-foreground leading-relaxed max-w-lg mx-auto">
            This is a powerful starting point. Your full assessment goes significantly deeper — delivering a{' '}
            <span className="text-foreground font-medium">40+ page personalized report</span>, advanced scoring
            across multiple dimensions, and a tailored roadmap to help you move faster inside the network.
          </p>
        </div>

        <div className="bg-card border border-border rounded-2xl p-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {unlockBullets.map(({ icon: Icon, text }, i) => (
              <motion.div
                key={text}
                variants={fade}
                custom={6 + i * 0.5}
                initial="hidden"
                animate="visible"
                className="flex items-start gap-3"
              >
                <div className="mt-0.5 p-1.5 rounded-lg bg-primary/10 shrink-0">
                  <Icon className="w-3.5 h-3.5 text-primary" />
                </div>
                <span className="text-sm text-foreground">{text}</span>
              </motion.div>
            ))}
          </div>

          <p className="text-center text-sm font-playfair italic text-muted-foreground mt-6">
            This is where clarity turns into momentum.
          </p>
        </div>
      </motion.section>

      {/* ── Blurred Preview Teaser ── */}
      <motion.div
        variants={fade}
        custom={8}
        initial="hidden"
        animate="visible"
        className="relative bg-card border border-border rounded-2xl overflow-hidden"
      >
        <div className="absolute inset-0 backdrop-blur-sm bg-background/60 z-10 flex flex-col items-center justify-center gap-3">
          <div className="p-3 rounded-full bg-primary/10">
            <Lock className="w-6 h-6 text-primary" />
          </div>
          <p className="text-sm font-montserrat font-medium text-foreground">
            40+ page personalized report
          </p>
          <p className="text-xs text-muted-foreground">Unlock with your Full Assessment</p>
        </div>
        <div className="p-6 opacity-30 select-none pointer-events-none space-y-3">
          <div className="h-4 bg-muted rounded w-3/4" />
          <div className="h-3 bg-muted rounded w-1/2" />
          <div className="h-3 bg-muted rounded w-5/6" />
          <div className="h-20 bg-muted rounded w-full mt-4" />
          <div className="h-3 bg-muted rounded w-2/3" />
          <div className="h-3 bg-muted rounded w-3/4" />
        </div>
      </motion.div>

      {/* ── STEP 4: Upgrade CTA ── */}
      <motion.section
        variants={fade}
        custom={9}
        initial="hidden"
        animate="visible"
        className="text-center space-y-4"
      >
        <Link to="/assessment/prep">
          <Button
            size="lg"
            className="w-full sm:w-auto px-10 py-6 text-base gap-2 font-montserrat font-semibold"
          >
            <Gem className="w-5 h-5" />
            Unlock Your Full Plan
            <ArrowRight className="w-5 h-5" />
          </Button>
        </Link>
        <p className="text-sm text-muted-foreground">
          Gain deeper insight, better matches, and a clear path forward.
        </p>
      </motion.section>

      {/* ── STEP 5: Subtle Incentive Layer ── */}
      <motion.section
        variants={fade}
        custom={10}
        initial="hidden"
        animate="visible"
        className="bg-muted/30 border border-border rounded-2xl p-6 space-y-4"
      >
        <div className="flex items-center gap-2 justify-center">
          <Award className="w-4 h-4 text-primary" />
          <p className="text-xs font-montserrat font-semibold uppercase tracking-[0.2em] text-muted-foreground">
            Members with full assessments receive
          </p>
        </div>
        <ul className="space-y-2">
          {memberBenefits.map((b) => (
            <li key={b} className="flex items-center gap-2.5 justify-center text-sm text-foreground">
              <Zap className="w-3.5 h-3.5 text-primary shrink-0" />
              {b}
            </li>
          ))}
        </ul>

        {(banxxBalance ?? 0) > 0 && (
          <div className="pt-3 border-t border-border text-center">
            <p className="text-xs text-muted-foreground">
              You have <span className="text-foreground font-semibold">{banxxBalance} BANXX</span> credits.
              <br />
              Earn more through engagement and apply them toward your full plan.
            </p>
          </div>
        )}
      </motion.section>
    </div>
  );
}
