import { useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
import { ArrowRight, ChevronDown, ChevronUp, Star, TrendingUp } from 'lucide-react';
import { BadgeDisplay } from '@/components/BadgeDisplay';
import { PriorExperienceType } from '@/types/assessment';
import { AssessmentRadarCharts, DEMO_FOUNDER_SCORES, DEMO_BUSINESS_SCORES } from './AssessmentRadarCharts';
import {
  FounderAssessmentScores,
  BusinessAssessmentScores,
  FounderDimensionScores,
  BusinessDimensionScores,
  convertToPercentage,
} from '@/types/spiderGraph';
import { motion, AnimatePresence } from 'framer-motion';
import { LightAssessmentShell } from './LightAssessmentShell';

interface BadgeResultScreenProps {
  badge: string;
  belt: string;
  score: number;
  priorExperience: PriorExperienceType;
  priorExperienceLevel: string;
  badgeColor?: string;
  beltColor?: string | null;
  hasBelt?: boolean;
  founderScores?: FounderDimensionScores | null;
  businessScores?: BusinessDimensionScores | null;
  showSpiderGraphs?: boolean;
  onContinue: () => void;
  onBack: () => void;
}

const badgeDescriptions: Record<string, string> = {
  emerging: "You're at the beginning of an exciting journey. Every great entrepreneur started here.",
  rising: "You're building momentum. Your foundation is forming and growth is ahead.",
  established: "You've proven your ability to execute. Now it's time to level up.",
  growing: "You've proven your ability to execute. Now it's time to level up.",
  leading: "You're a force in your space. Your leadership is evident, and others look to you. It's time to expand your impact.",
  owning: "You're a force in your space. Your leadership is evident, and others look to you. It's time to expand your impact.",
  visionary: "You see what others don't. Your vision is shaping the future.",
  deal_maker: "You see what others don't. Your vision is shaping the future.",
  deal_making: "You see what others don't. Your vision is shaping the future.",
  pioneer: "You're breaking new ground. Others will follow your path.",
  agency: "You're breaking new ground. Others will follow your path.",
  scaling: "You're breaking new ground. Others will follow your path.",
  trailblazer: "You're at the top. Your journey inspires the next generation.",
  proven: "You're at the top. Your journey inspires the next generation.",
};

const beltDescriptions: Record<string, string> = {
  white: 'Level 1 - Pre-revenue / Idea Stage',
  yellow: 'Level 2 - Under $50K revenue',
  orange: 'Level 3 - $50K - $250K revenue',
  green: 'Level 4 - $250K - $1M revenue',
  blue: 'Level 5 - $1M - $5M revenue',
  purple: 'Level 6 - $5M - $10M revenue',
  black: 'Level 7 - $10M+ revenue',
};

const liteStrengths: Record<string, string[]> = {
  emerging: ['Strong vision', 'Willingness to learn', 'Resilience'],
  rising: ['Momentum', 'Market curiosity', 'Consistent action'],
  established: ['Execution', 'Focus', 'Customer awareness'],
  growing: ['Execution', 'Focus', 'Customer awareness'],
  leading: ['Strong leadership', 'Market presence', 'Experienced execution'],
  owning: ['Strong leadership', 'Market presence', 'Experienced execution'],
  visionary: ['Big-picture thinking', 'Opportunity recognition', 'Strategic direction'],
  deal_maker: ['Big-picture thinking', 'Opportunity recognition', 'Strategic direction'],
  deal_making: ['Big-picture thinking', 'Opportunity recognition', 'Strategic direction'],
  pioneer: ['Innovation', 'Decisive leadership', 'Category building'],
  agency: ['Innovation', 'Decisive leadership', 'Category building'],
  scaling: ['Innovation', 'Decisive leadership', 'Category building'],
  trailblazer: ['Elite execution', 'Influence', 'Legacy mindset'],
  proven: ['Elite execution', 'Influence', 'Legacy mindset'],
};

const liteGrowthAreas: Record<string, string[]> = {
  emerging: ['Clarify your offer', 'Validate demand', 'Build consistency'],
  rising: ['Strengthen your positioning', 'Build repeatable systems', 'Grow your network'],
  established: ['Multiply your impact', 'Improve capital efficiency', 'Strengthen partnerships'],
  growing: ['Multiply your impact', 'Improve capital efficiency', 'Strengthen partnerships'],
  leading: ['Multiply your impact', 'Build strategic partnerships', 'Think bigger'],
  owning: ['Multiply your impact', 'Build strategic partnerships', 'Think bigger'],
  visionary: ['Operationalize the vision', 'Scale acquisition', 'Build leaders'],
  deal_maker: ['Operationalize the vision', 'Scale acquisition', 'Build leaders'],
  deal_making: ['Operationalize the vision', 'Scale acquisition', 'Build leaders'],
  pioneer: ['Institutional scale', 'Capital strategy', 'Ecosystem partnerships'],
  agency: ['Institutional scale', 'Capital strategy', 'Ecosystem partnerships'],
  scaling: ['Institutional scale', 'Capital strategy', 'Ecosystem partnerships'],
  trailblazer: ['Strategic leverage', 'Mentor and multiply', 'Acquisition and expansion'],
  proven: ['Strategic leverage', 'Mentor and multiply', 'Acquisition and expansion'],
};

export const BadgeResultScreen = ({
  badge,
  belt,
  score,
  priorExperience,
  priorExperienceLevel,
  badgeColor,
  beltColor,
  hasBelt,
  founderScores,
  businessScores,
  showSpiderGraphs = true,
  onContinue,
  onBack,
}: BadgeResultScreenProps) => {
  const [showDetailedResults, setShowDetailedResults] = useState(false);

  const isLite = !showSpiderGraphs;

  const entrepreneurType =
    priorExperience === 'serial_entrepreneur_exit'
      ? 'Proven'
      : priorExperience === 'executive_pnl'
        ? 'Executive Turned'
        : 'First Time';

  const badgeKey = (badge || 'emerging').toLowerCase();

  // Use new badge visual fields if provided, otherwise fall back to computed values
  const primaryLevelKey = (badgeColor || belt).toLowerCase();
  const stripeLevelKey = (beltColor ?? null) ? String(beltColor).toLowerCase() : null;

  // For the BadgeDisplay component:
  // - Proven founders (stripe): currentLevel = current (stripe), pastHighestLevel = past (background)
  // - Executive turned: currentLevel = current, badgeUtils adds a black stripe automatically
  const badgeDisplayCurrent =
    priorExperience === 'serial_entrepreneur_exit' && hasBelt && stripeLevelKey
      ? stripeLevelKey
      : primaryLevelKey;

  const badgeDisplayPast =
    priorExperience === 'serial_entrepreneur_exit' && hasBelt ? primaryLevelKey : null;

  const primaryLevelLabel = primaryLevelKey.charAt(0).toUpperCase() + primaryLevelKey.slice(1);

  // Convert edge function scores (1-5) to assessment format (0-100)
  const convertFounderScores = (scores: FounderDimensionScores): FounderAssessmentScores => ({
    participantProfile: convertToPercentage(scores.confidence),
    yourVision: convertToPercentage(scores.vision),
    dealMakerMindset: convertToPercentage(scores.deal_maker_mindset),
    currentBusinessState: convertToPercentage(scores.execution),
    currentAccessLevel: convertToPercentage(scores.networking),
    currentBusinessExperience: convertToPercentage(scores.financial_fluency),
    experienceWithStakeholders: convertToPercentage(scores.sales),
    idealCandidatesForGrowth: convertToPercentage(scores.team_building),
    personalDevelopment: convertToPercentage(scores.leadership_growth),
    coachability: convertToPercentage(scores.coachability),
    businessDevelopment: convertToPercentage(scores.pitching),
    financialGoals: convertToPercentage(scores.financial_goals),
    ownershipFinancialAccountability: convertToPercentage(scores.accountability),
    gamePlan: convertToPercentage(scores.game_plan),
  });

  const convertBusinessScores = (scores: BusinessDimensionScores): BusinessAssessmentScores => ({
    problemAndOpportunity: convertToPercentage(scores.market_position),
    marketSize: convertToPercentage(scores.scalability),
    productOffering: convertToPercentage(scores.customer_satisfaction),
    businessModel: convertToPercentage(scores.recurring_revenue),
    marketAdoption: convertToPercentage(scores.marketing_lift),
    competitorKnowledge: convertToPercentage(scores.market_position),
    competitiveAdvantage: convertToPercentage(scores.sales_conversion),
    executionAbility: convertToPercentage(scores.ops_efficiency),
    capitalUtilization: convertToPercentage(scores.profitability),
  });

  const displayFounderScores = useMemo(
    () => (founderScores ? convertFounderScores(founderScores) : DEMO_FOUNDER_SCORES),
    [founderScores]
  );

  const displayBusinessScores = useMemo(
    () => (businessScores ? convertBusinessScores(businessScores) : DEMO_BUSINESS_SCORES),
    [businessScores]
  );

  if (isLite) {
    const strengths = liteStrengths[badgeKey] || liteStrengths.emerging;
    const growth = liteGrowthAreas[badgeKey] || liteGrowthAreas.emerging;

    return (
      <LightAssessmentShell>
        <main className="min-h-screen flex flex-col items-center px-6 py-10">
          <div className="w-full max-w-5xl space-y-10">
            <header className="text-center space-y-5">
              <h1 className="font-display text-3xl md:text-5xl font-semibold tracking-tight">
                Congratulations!!! Your ONE Signal is now created!
              </h1>
              <p className="text-muted-foreground max-w-3xl mx-auto">
                You have started the first step on an incredible journey of building the dream and
                business you have into the money machine it has the potential to be for you, your
                family, your community, your legacy.
              </p>
              <p className="font-display text-lg md:text-xl">
                Ready to keep building?! Now time to activate your ONE Signal.
              </p>
            </header>

            <section className="flex flex-col items-center gap-8">
              <div className="flex flex-col items-center gap-4">
                <BadgeDisplay
                  entrepreneurType={entrepreneurType as any}
                  currentLevel={badgeDisplayCurrent as any}
                  pastHighestLevel={badgeDisplayPast as any}
                  size="xl"
                  showTooltip={false}
                />

                <div className="text-center">
                  <p className="text-muted-foreground">Assessment Score</p>
                  <p className="font-display text-5xl md:text-6xl font-semibold tracking-tight">
                    {score}%
                  </p>
                </div>
              </div>

              <article className="w-full max-w-4xl bg-card border border-border rounded-2xl shadow-sm">
                <div className="grid gap-6 p-6 md:p-8">
                  <div className="flex items-start gap-5">
                    <div className="h-14 w-14 rounded-full bg-secondary border border-border flex items-center justify-center font-display text-xl">
                      {primaryLevelLabel.slice(0, 1)}
                    </div>
                    <p className="text-lg md:text-xl leading-relaxed">
                      {badgeDescriptions[badgeKey] || badgeDescriptions.emerging}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <section className="bg-background border border-border rounded-2xl p-6">
                      <h2 className="font-display text-lg font-semibold flex items-center gap-2">
                        <Star className="h-5 w-5" />
                        Your Strengths
                      </h2>
                      <ul className="mt-4 space-y-2 text-muted-foreground">
                        {strengths.map((s) => (
                          <li key={s} className="flex gap-2">
                            <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-foreground/60" />
                            <span>{s}</span>
                          </li>
                        ))}
                      </ul>
                    </section>

                    <section className="bg-background border border-border rounded-2xl p-6">
                      <h2 className="font-display text-lg font-semibold flex items-center gap-2">
                        <TrendingUp className="h-5 w-5" />
                        Growth Areas
                      </h2>
                      <ul className="mt-4 space-y-2 text-muted-foreground">
                        {growth.map((g) => (
                          <li key={g} className="flex gap-2">
                            <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-foreground/60" />
                            <span>{g}</span>
                          </li>
                        ))}
                      </ul>
                    </section>
                  </div>

                  <div className="pt-2">
                    <Button onClick={onContinue} size="xl" className="w-full">
                      Activate Your ONE Signal
                      <ArrowRight className="ml-2" />
                    </Button>
                    <p className="mt-3 text-xs text-muted-foreground text-center">
                      {beltDescriptions[belt.toLowerCase()] || beltDescriptions.white}
                    </p>
                  </div>
                </div>
              </article>
            </section>
          </div>
        </main>
      </LightAssessmentShell>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5 flex flex-col items-center p-6 overflow-y-auto">
      <div className="max-w-4xl mx-auto w-full space-y-8 py-8">
        {/* Badge Section */}
        <div className="text-center space-y-8">
          <div className="space-y-2">
            <p className="text-primary font-medium">Your Results</p>
            <h1 className="font-display text-3xl md:text-5xl font-bold text-foreground">Congratulations!</h1>
          </div>

          <div className="relative flex justify-center">
            <BadgeDisplay
              entrepreneurType={entrepreneurType as any}
              currentLevel={badgeDisplayCurrent as any}
              pastHighestLevel={badgeDisplayPast as any}
              size="xl"
              showTooltip={false}
            />
          </div>

          <div className="space-y-4 max-w-xl mx-auto">
            <div className="bg-card/80 backdrop-blur border border-border rounded-2xl p-6 shadow-sm">
              <h2 className="font-display text-2xl font-semibold text-foreground mb-2">
                {badge.charAt(0).toUpperCase() + badge.slice(1)} {entrepreneurType}
              </h2>
              <p className="text-primary font-medium mb-4">
                {primaryLevelLabel} Belt • Score: {score}%
              </p>
              <p className="text-muted-foreground">
                {badgeDescriptions[badgeKey] || badgeDescriptions.emerging}
              </p>
              <p className="text-sm text-muted-foreground mt-2">
                {beltDescriptions[belt.toLowerCase()] || beltDescriptions.white}
              </p>
            </div>

            {priorExperience !== 'none' && (
              <div className="bg-secondary border border-border rounded-xl p-4 text-sm">
                <p className="text-foreground">
                  {priorExperience === 'serial_entrepreneur_exit'
                    ? `Proven Entrepreneur • Prior exit at ${primaryLevelLabel} level`
                    : `Executive Turned Entrepreneur • Corporate leadership experience`}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Detailed Results Toggle - Only show for full assessment */}
        {showSpiderGraphs && (
          <div className="text-center">
            <Button variant="outline" onClick={() => setShowDetailedResults(!showDetailedResults)}>
              {showDetailedResults ? 'Hide' : 'View'} Detailed Assessment Results
              {showDetailedResults ? (
                <ChevronUp className="ml-2 h-4 w-4" />
              ) : (
                <ChevronDown className="ml-2 h-4 w-4" />
              )}
            </Button>
          </div>
        )}

        {/* Radar Charts Section */}
        {showSpiderGraphs && (
          <AnimatePresence>
            {showDetailedResults && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.3 }}
              >
                <AssessmentRadarCharts founderScores={displayFounderScores} businessScores={displayBusinessScores} />
              </motion.div>
            )}
          </AnimatePresence>
        )}

        {/* Continue Button */}
        <div className="text-center pt-4">
          <Button onClick={onContinue} size="lg" className="text-lg px-8">
            Continue to Profile
            <ArrowRight className="ml-2 w-5 h-5" />
          </Button>
        </div>
      </div>
    </div>
  );
};

