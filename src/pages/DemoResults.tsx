/**
 * DemoResults — /demo-results
 * 
 * Shows the "EBW.ONE Snapshot" after the Golden Path demo intake:
 * - Founder headline + stage/badge
 * - Top strengths + growth areas
 * - AI Chief of Staff: priorities, introductions, best next move
 * - Link to generated /u/:username profile
 */

import { useLocation, useNavigate, Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { LightAssessmentShell } from '@/components/assessment/LightAssessmentShell';
import { BadgeDisplay } from '@/components/BadgeDisplay';
import { Button } from '@/components/ui/button';
import {
  Award, Target, Zap, Users, ArrowRight, Sparkles,
  Star, AlertTriangle, Brain, ExternalLink, Loader2
} from 'lucide-react';
import type { DemoIntakeData } from './DemoIntake';
import type { BeltColor } from '@/types/assessment';
import { setPageMeta } from '@/lib/seo';

// ─── Badge mapping from stage ───────────────────────────────────────────────

function stageToBelt(stage: string): BeltColor {
  const map: Record<string, BeltColor> = {
    'Pre-revenue': 'white',
    'Under $50K': 'yellow',
    '$50K-$250K': 'orange',
    '$250K-$1M': 'green',
    '$1M-$5M': 'blue',
    '$5M-$10M': 'purple',
    '$10M+': 'black',
  };
  return map[stage] || 'white';
}

function stageToBadgeLabel(stage: string): string {
  const map: Record<string, string> = {
    'Pre-revenue': 'Emerging',
    'Under $50K': 'Rising',
    '$50K-$250K': 'Established',
    '$250K-$1M': 'Leading',
    '$1M-$5M': 'Visionary',
    '$5M-$10M': 'Pioneer',
    '$10M+': 'Trailblazer',
  };
  return map[stage] || 'Emerging';
}

// ─── Generate demo Chief of Staff output ────────────────────────────────────

function generateChiefOfStaff(data: DemoIntakeData) {
  // Generate 3 priorities from the intake data
  const priorities: string[] = [];

  if (data.need_type.includes('Capital')) {
    priorities.push(`Prepare investor-ready financials and pitch deck for ${data.company} to secure capital within the next 90 days.`);
  }
  if (data.need_type.includes('Clients') || data.need_type.includes('Visibility')) {
    priorities.push(`Launch targeted outreach campaign and refine positioning to attract ideal clients in the ${data.industry || 'target'} market.`);
  }
  if (data.biggest_blockers) {
    priorities.push(`Address key blocker: "${data.biggest_blockers.slice(0, 80)}${data.biggest_blockers.length > 80 ? '...' : ''}" — map specific actions to unblock growth.`);
  }
  if (priorities.length < 3 && data.goals_12_months) {
    priorities.push(`Execute on 12-month goal: ${data.goals_12_months.slice(0, 100)}${data.goals_12_months.length > 100 ? '...' : ''}`);
  }
  if (priorities.length < 3) {
    priorities.push('Complete full EBW.ONE assessment to unlock personalized growth roadmap and premium connections.');
  }

  // Generate 2 recommended introductions from demo profiles
  const introductions = [
    {
      name: 'Amy Shippy',
      reason: `Serial entrepreneur with 3 companies spanning SaaS, CPG, and consumer products — proven experience scaling past $5M that could inform your growth strategy.`,
    },
    {
      name: 'Cassie Omohundro',
      reason: `Founder of High Tide Collective, building a membership-based resort network — complementary vision around community and entrepreneur support.`,
    },
  ];

  // Best next move
  const bestNextMove = data.need_type.includes('Capital')
    ? `Schedule a session with an EBW.ONE Licensed Development Advisor to map your capital raise timeline and identify the right investor profiles for ${data.company}.`
    : data.need_type.includes('Partnerships')
    ? `Use the EBW.ONE matching engine to identify 3 potential strategic partners in ${data.industry || 'your industry'} and initiate introductions.`
    : `Complete your full ONE Signal assessment to unlock detailed scoring across 18 dimensions and get matched with the right mentors, partners, and capital.`;

  return { priorities: priorities.slice(0, 3), introductions, bestNextMove };
}

export default function DemoResults() {
  const location = useLocation();
  const navigate = useNavigate();
  const [isAnimating, setIsAnimating] = useState(true);

  const intakeData = (location.state as any)?.intakeData as DemoIntakeData | undefined;

  useEffect(() => {
    setPageMeta({
      title: 'Your EBW.ONE Snapshot',
      description: 'Your personalized EBW.ONE profile snapshot with AI Chief of Staff recommendations.',
      canonicalPath: '/demo-results',
    });
  }, []);

  useEffect(() => {
    if (!intakeData) {
      navigate('/demo-intake');
      return;
    }
    const timer = setTimeout(() => setIsAnimating(false), 1800);
    return () => clearTimeout(timer);
  }, [intakeData, navigate]);

  if (!intakeData) return null;

  if (isAnimating) {
    return (
      <LightAssessmentShell>
        <div className="min-h-screen flex flex-col items-center justify-center gap-6">
          <Loader2 className="w-12 h-12 animate-spin text-primary" />
          <div className="text-center space-y-2">
            <h2 className="text-2xl font-bold text-foreground">Generating Your Snapshot</h2>
            <p className="text-muted-foreground">Analyzing your profile and building recommendations...</p>
          </div>
        </div>
      </LightAssessmentShell>
    );
  }

  const belt = stageToBelt(intakeData.stage);
  const badgeLabel = stageToBadgeLabel(intakeData.stage);
  const chiefOfStaff = generateChiefOfStaff(intakeData);

  // Parse strengths / growth areas from free text
  const strengths = intakeData.biggest_strengths
    .split(/[,;\n]+/)
    .map(s => s.trim())
    .filter(Boolean)
    .slice(0, 5);

  const growthAreas = intakeData.biggest_blockers
    .split(/[,;\n]+/)
    .map(s => s.trim())
    .filter(Boolean)
    .slice(0, 5);

  const displayName = intakeData.name.replace(/\s+/g, ' ').trim();

  return (
    <LightAssessmentShell>
      <div className="min-h-screen pb-16">
        {/* Hero */}
        <section className="relative bg-gradient-to-br from-primary/5 via-background to-primary/3 border-b border-border">
          <div className="container mx-auto px-4 max-w-4xl py-12">
            <p className="text-xs font-semibold text-primary uppercase tracking-widest mb-4">Your EBW.ONE Snapshot</p>

            <div className="flex flex-col md:flex-row items-center md:items-start gap-8">
              <div className="flex-shrink-0">
                <BadgeDisplay
                  entrepreneurType="First Time"
                  currentLevel={belt}
                  pastHighestLevel={null}
                  size="lg"
                />
              </div>

              <div className="flex-1 text-center md:text-left space-y-3">
                <h1 className="text-3xl md:text-4xl font-bold text-foreground">{displayName}</h1>
                <p className="text-lg text-muted-foreground">{intakeData.headline}</p>

                <div className="flex flex-wrap items-center gap-3 justify-center md:justify-start">
                  <span className="px-3 py-1 rounded-full text-xs font-semibold bg-primary/10 text-primary">
                    {badgeLabel} • {intakeData.stage}
                  </span>
                  {intakeData.company && (
                    <span className="text-sm text-muted-foreground">{intakeData.company}</span>
                  )}
                  {intakeData.location && (
                    <span className="text-sm text-muted-foreground">📍 {intakeData.location}</span>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>

        <div className="container mx-auto px-4 max-w-4xl py-8 space-y-8">
          {/* Strengths & Growth Areas */}
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="bg-card border border-border rounded-2xl p-6">
              <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground mb-4 flex items-center gap-2">
                <Award className="w-4 h-4 text-primary" /> Top Strengths
              </h2>
              <ul className="space-y-2">
                {strengths.map((s, i) => (
                  <li key={i} className="flex items-start gap-2 text-foreground text-sm">
                    <Star className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" /> {s}
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-card border border-border rounded-2xl p-6">
              <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground mb-4 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-destructive" /> Growth Areas
              </h2>
              <ul className="space-y-2">
                {growthAreas.map((g, i) => (
                  <li key={i} className="flex items-start gap-2 text-foreground text-sm">
                    <Zap className="w-4 h-4 text-destructive mt-0.5 flex-shrink-0" /> {g}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* What they're building */}
          {intakeData.building_toward && (
            <div className="bg-card border border-border rounded-2xl p-6">
              <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground mb-3 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-primary" /> Vision
              </h2>
              <p className="text-foreground leading-relaxed">{intakeData.building_toward}</p>
            </div>
          )}

          {/* Divider */}
          <div className="flex items-center gap-4">
            <div className="flex-1 h-px bg-border" />
            <span className="text-xs font-semibold text-primary uppercase tracking-widest flex items-center gap-2">
              <Brain className="w-4 h-4" /> Your AI Chief of Staff
            </span>
            <div className="flex-1 h-px bg-border" />
          </div>

          {/* Top 3 Priorities */}
          <div className="bg-gradient-to-br from-primary/5 to-primary/2 border border-primary/20 rounded-2xl p-8">
            <h2 className="text-xl font-bold text-foreground mb-5 flex items-center gap-2">
              <Target className="w-5 h-5 text-primary" /> Top 3 Priorities
            </h2>
            <ol className="space-y-4">
              {chiefOfStaff.priorities.map((p, i) => (
                <li key={i} className="flex items-start gap-4">
                  <span className="flex-shrink-0 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-bold">
                    {i + 1}
                  </span>
                  <p className="text-foreground pt-1">{p}</p>
                </li>
              ))}
            </ol>
          </div>

          {/* Recommended Introductions */}
          <div className="bg-card border border-border rounded-2xl p-8">
            <h2 className="text-xl font-bold text-foreground mb-5 flex items-center gap-2">
              <Users className="w-5 h-5 text-primary" /> Recommended Introductions
            </h2>
            <div className="space-y-4">
              {chiefOfStaff.introductions.map((intro, i) => (
                <div key={i} className="flex items-start gap-3 bg-muted/50 rounded-xl p-4 border border-border/50">
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <Users className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <p className="font-semibold text-foreground">{intro.name}</p>
                    <p className="text-sm text-muted-foreground mt-0.5">{intro.reason}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Best Next Move */}
          <div className="bg-primary text-primary-foreground rounded-2xl p-8">
            <h2 className="text-lg font-bold mb-3 flex items-center gap-2">
              <Zap className="w-5 h-5" /> Best Next Move
            </h2>
            <p className="text-primary-foreground/90 leading-relaxed">{chiefOfStaff.bestNextMove}</p>
          </div>

          {/* Profile CTA */}
          <div className="text-center space-y-4 pt-4">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium">
              <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
              Your Profile Is Ready
            </div>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
              <Button size="lg" className="gap-2" asChild>
                <Link to={`/u/${encodeURIComponent(displayName)}`}>
                  View My EBW.ONE Profile <ExternalLink className="w-4 h-4" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" className="gap-2" asChild>
                <Link to="/demo-intake">
                  <ArrowRight className="w-4 h-4" /> Start New Assessment
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </LightAssessmentShell>
  );
}
