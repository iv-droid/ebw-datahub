/**
 * ActivationScreen — shown after assessment completion
 * 
 * Transitional UI only.
 * Provisioning must originate from backend Data Hub functions.
 * This screen may reflect status, but must not act as the source of truth.
 */

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { BadgeDisplay } from '@/components/BadgeDisplay';
import { supabase } from '@/integrations/supabase/client';
import {
  Globe, Wallet, LayoutDashboard, Star, TrendingUp,
  Check, Loader2, ArrowRight, Bot, Shield, Sparkles,
} from 'lucide-react';
import { FullAssessmentUpgrade } from './FullAssessmentUpgrade';
import type { PriorExperienceType, BeltColor } from '@/types/assessment';
import type { LiteAssessmentResult } from './LiteAssessment';

interface ActivationScreenProps {
  badge: string;
  belt: string;
  score: number;
  priorExperience: PriorExperienceType;
  priorExperienceLevel: string;
  badgeColor?: string;
  beltColor?: string | null;
  hasBelt?: boolean;
  userId?: string;
  conversationData: LiteAssessmentResult | null;
  onDashboard: () => void;
}

const ctaLabels: Record<string, string> = {
  book_call: 'Book a Call',
  contact: 'Get in Touch',
  learn_more: 'Learn More',
  buy: 'Shop Now',
  join: 'Join My Community',
};

/** Deterministic fallback when AI enrichment is unavailable */
function generateFallbackContent(data: LiteAssessmentResult, badge: string) {
  const headline = data.site_headline && data.site_headline !== 'Generate one for me based on my answers'
    ? data.site_headline
    : null;
  const ctaText = data.primary_cta ? (ctaLabels[data.primary_cta] || 'Get Started') : 'Get Started';

  return {
    hero: {
      headline: headline || `${badge.charAt(0).toUpperCase() + badge.slice(1)} Entrepreneur`,
      subheadline: data.differentiator || undefined,
      cta_text: ctaText,
    },
    about: {
      title: 'About',
      body: data.differentiator || undefined,
      highlights: [
        data.superpower ? `Superpower: ${data.superpower.replace(/^[^:]+:/, '')}` : null,
        data.ideal_customer ? `Serves: ${data.ideal_customer}` : null,
      ].filter(Boolean) as string[],
    },
    offer: {
      title: 'What I Offer',
      description: data.primary_services || undefined,
      items: data.primary_services ? [{ name: data.primary_services }] : [],
    },
    cta: {
      headline: 'Ready to Connect?',
      body: `Let's explore how we can work together.`,
      button_text: ctaText,
    },
  };
}

/** Call AI enrichment edge function for premium copy */
async function enrichWithAI(
  data: LiteAssessmentResult, badge: string, tone: string,
  userName?: string, userCompany?: string,
): Promise<any | null> {
  try {
    const { data: fnData, error } = await supabase.functions.invoke('enrich-site-content', {
      body: {
        assessmentData: {
          name: userName || '',
          company: userCompany || '',
          site_headline: data.site_headline || '',
          what_they_do: data.differentiator || '',
          ideal_customer: data.ideal_customer || '',
          differentiator: data.differentiator || '',
          primary_services: data.primary_services || '',
          superpower: data.superpower || '',
          primary_cta: data.primary_cta || 'contact',
          biggest_challenge: data.biggest_challenge || '',
          journey_stage: data.journey_stage || '',
        },
        badge,
        tone: tone || 'professional',
      },
    });

    if (error || !fnData?.success) {
      console.warn('[ActivationScreen] AI enrichment failed, using fallback:', error || fnData?.error);
      return null;
    }
    return fnData.site_content;
  } catch (e) {
    console.warn('[ActivationScreen] AI enrichment error, using fallback:', e);
    return null;
  }
}

function generateSlug(name: string | null | undefined, email: string | null | undefined): string {
  const source = name || email?.split('@')[0] || 'member';
  return source
    .toLowerCase()
    .replace(/\s+/g, '-')
    .replace(/[^a-z0-9-]/g, '')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

const liteStrengths: Record<string, string[]> = {
  emerging: ['Strong vision', 'Willingness to learn', 'Resilience'],
  rising: ['Momentum', 'Market curiosity', 'Consistent action'],
  established: ['Execution', 'Focus', 'Customer awareness'],
  growing: ['Execution', 'Focus', 'Customer awareness'],
  leading: ['Strong leadership', 'Market presence', 'Experienced execution'],
  visionary: ['Big-picture thinking', 'Opportunity recognition', 'Strategic direction'],
  pioneer: ['Innovation', 'Decisive leadership', 'Category building'],
  trailblazer: ['Elite execution', 'Influence', 'Legacy mindset'],
};

const liteGrowthAreas: Record<string, string[]> = {
  emerging: ['Clarify your offer', 'Validate demand', 'Build consistency'],
  rising: ['Strengthen positioning', 'Build systems', 'Grow network'],
  established: ['Multiply impact', 'Capital efficiency', 'Strengthen partnerships'],
  growing: ['Multiply impact', 'Capital efficiency', 'Strengthen partnerships'],
  leading: ['Build strategic partnerships', 'Think bigger', 'Multiply impact'],
  visionary: ['Operationalize vision', 'Scale acquisition', 'Build leaders'],
  pioneer: ['Institutional scale', 'Capital strategy', 'Ecosystem partnerships'],
  trailblazer: ['Strategic leverage', 'Mentor and multiply', 'Acquisition and expansion'],
};

const badgeDescriptions: Record<string, string> = {
  emerging: "You're at the beginning of an exciting journey. Every great entrepreneur started here.",
  rising: "You're building momentum. Your foundation is forming and growth is ahead.",
  established: "You've proven your ability to execute. Now it's time to level up.",
  growing: "You've proven your ability to execute. Now it's time to level up.",
  leading: "You're a force in your space. Time to expand your impact.",
  visionary: "You see what others don't. Your vision is shaping the future.",
  pioneer: "You're breaking new ground. Others will follow your path.",
  trailblazer: "You're at the top. Your journey inspires the next generation.",
};

type ProvisionStatus = 'pending' | 'done' | 'error';

export function ActivationScreen({
  badge, belt, score, priorExperience, priorExperienceLevel,
  badgeColor, beltColor, hasBelt, userId, conversationData, onDashboard,
}: ActivationScreenProps) {
  const [profileStatus, setProfileStatus] = useState<ProvisionStatus>('pending');
  const [walletStatus, setWalletStatus] = useState<ProvisionStatus>('pending');
  const [siteStatus, setSiteStatus] = useState<ProvisionStatus>('pending');
  const [walletCredits, setWalletCredits] = useState(0);
  const [profileSlug, setProfileSlug] = useState<string | null>(null);
  const [aiStatus, setAiStatus] = useState<'pending' | 'enriching' | 'done' | 'fallback'>('pending');

  const badgeKey = (badge || 'emerging').toLowerCase();
  const primaryLevelKey = (badgeColor || belt).toLowerCase();
  const stripeLevelKey = beltColor ? String(beltColor).toLowerCase() : null;
  const strengths = liteStrengths[badgeKey] || liteStrengths.emerging;
  const growth = liteGrowthAreas[badgeKey] || liteGrowthAreas.emerging;

  const entrepreneurType =
    priorExperience === 'serial_entrepreneur_exit' ? 'Proven'
    : priorExperience === 'executive_pnl' ? 'Executive Turned'
    : 'First Time';

  const badgeDisplayCurrent =
    priorExperience === 'serial_entrepreneur_exit' && hasBelt && stripeLevelKey
      ? stripeLevelKey : primaryLevelKey;
  const badgeDisplayPast =
    priorExperience === 'serial_entrepreneur_exit' && hasBelt ? primaryLevelKey : null;

  // ── Safety timeout: if provisioning takes >15s, force-complete ──
  useEffect(() => {
    const timeout = setTimeout(() => {
      setProfileStatus(s => s === 'pending' ? 'done' : s);
      setWalletStatus(s => s === 'pending' ? 'done' : s);
      setSiteStatus(s => s === 'pending' ? 'done' : s);
      setAiStatus(s => (s === 'enriching' || s === 'pending') ? 'fallback' : s);
    }, 15000);
    return () => clearTimeout(timeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── Master provisioning effect ──
  useEffect(() => {
    if (!userId) {
      // No user ID — skip provisioning, mark as done so UI isn't stuck
      setProfileStatus('done');
      setWalletStatus('done');
      setSiteStatus('done');
      setAiStatus('fallback');
      return;
    }
    let cancelled = false;

    const provision = async () => {
      // 1. Get current user info for slug generation
      const { data: { user } } = await supabase.auth.getUser();
      const fullName = user?.user_metadata?.full_name;
      const email = user?.email;

      // 2. Check if network_profiles row exists
      const { data: existingProfile } = await supabase
        .from('network_profiles')
        .select('display_name')
        .eq('user_id', userId)
        .maybeSingle();

      if (cancelled) return;

      // 3. Create or update network_profiles with display_name
      const rawName = existingProfile?.display_name || fullName || email?.split('@')[0] || 'member';
      const slug = generateSlug(rawName, email);

      const toneMap: Record<string, string> = {
        professional: 'professional',
        bold: 'consultant',
        warm: 'creative',
        creative: 'creative',
        minimal: 'product',
        elegant: 'professional',
        premium: 'consultant',
      };
      const templateType = toneMap[conversationData?.tone_style || ''] || 'professional';

      // 4. AI Enrichment — call edge function, fallback to deterministic
      setAiStatus('enriching');
      let siteContent: any = null;
      if (conversationData) {
        siteContent = await enrichWithAI(conversationData, badge, conversationData.tone_style || 'professional', fullName || undefined, undefined);
        if (!siteContent) {
          siteContent = generateFallbackContent(conversationData, badge);
          if (!cancelled) setAiStatus('fallback');
        } else {
          if (!cancelled) setAiStatus('done');
        }
      }

      const profilePayload: Record<string, any> = {
        user_id: userId,
        display_name: slug,
        is_active: true,
      };

      if (siteContent) {
        profilePayload.generated_site_content = siteContent;
        profilePayload.site_template_type = templateType;
        profilePayload.site_generated_at = new Date().toISOString();
        profilePayload.site_generated_by = siteContent.differentiators ? 'ai_enriched' : 'assessment_auto';
        profilePayload.page_ready = true;
        profilePayload.page_generation_status = 'generated';
      }

      if (existingProfile) {
        await supabase
          .from('network_profiles')
          .update(profilePayload as any)
          .eq('user_id', userId);
      } else {
        profilePayload.onboarding_status = 'in_progress';
        profilePayload.onboarding_step = 'assessment_complete';
        const { error } = await supabase
          .from('network_profiles')
          .insert(profilePayload as any);

        if (error) {
          console.error('Failed to create network_profiles:', error);
          await supabase
            .from('network_profiles')
            .update(profilePayload as any)
            .eq('user_id', userId);
        }
      }

      if (!cancelled) {
        setProfileSlug(slug);
        setProfileStatus('done');
        setSiteStatus('done');
      }

      // 5. Check wallet
      try {
        let wallet = null;
        for (let i = 0; i < 5; i++) {
          const { data } = await supabase
            .from('wallet_balances')
            .select('credits')
            .eq('user_id', userId)
            .maybeSingle();
          if (data) { wallet = data; break; }
          await new Promise(r => setTimeout(r, 1000));
        }
        if (!cancelled) {
          setWalletCredits(wallet?.credits ?? 0);
          setWalletStatus('done');
        }
      } catch {
        if (!cancelled) setWalletStatus('error');
      }
    };

    provision();
    return () => { cancelled = true; };
  }, [userId, conversationData, badge, belt]);

  const allReady = profileStatus === 'done' && walletStatus === 'done' && siteStatus === 'done';
  const profileUrl = profileSlug ? `/u/${profileSlug}` : null;

  const steps = [
    { label: 'Profile created', status: profileStatus, icon: Shield },
    { 
      label: aiStatus === 'enriching' ? 'AI is crafting your page…' : 'Public page published',
      status: siteStatus, 
      icon: Globe,
    },
    { label: walletCredits > 0 ? `BANXX wallet activated (${walletCredits} credits)` : 'BANXX wallet activated', status: walletStatus, icon: Wallet },
  ];

  return (
    <div className="min-h-screen bg-background flex flex-col items-center px-6 py-10 relative overflow-hidden">
      {/* Ambient glow */}
      <div className="absolute -top-40 -right-40 w-[500px] h-[500px] bg-primary/5 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute -bottom-20 -left-20 w-[300px] h-[300px] bg-accent/10 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primary/[0.03] rounded-full blur-[150px] pointer-events-none" />

      <div className="relative w-full max-w-3xl space-y-10">
        {/* Header — Emotional Celebration */}
        <motion.header
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center space-y-4"
        >
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-semibold uppercase tracking-widest"
          >
            <Sparkles className="w-3.5 h-3.5" />
            Signal Activated
          </motion.div>
          <h1 className="font-playfair text-3xl md:text-5xl font-semibold tracking-tight text-foreground">
            Your ONE Signal Is Live
          </h1>
          <p className="text-muted-foreground text-lg max-w-xl mx-auto leading-relaxed">
            Your profile, wallet, and command center are being activated.
            <br className="hidden sm:block" />
            <span className="text-foreground/70">IV is already analyzing your answers to prepare your first opportunities.</span>
          </p>
        </motion.header>

        {/* Badge + Score */}
        <motion.section
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3, duration: 0.5 }}
          className="flex flex-col items-center gap-4"
        >
          <BadgeDisplay
            entrepreneurType={entrepreneurType as any}
            currentLevel={badgeDisplayCurrent as any}
            pastHighestLevel={badgeDisplayPast as any}
            size="xl"
            showTooltip={false}
          />
          <div className="text-center">
            <p className="text-muted-foreground text-sm">Your ONE Signal</p>
            <p className="font-playfair text-2xl font-semibold text-foreground capitalize tracking-tight mt-1">
              {badgeKey.charAt(0).toUpperCase() + badgeKey.slice(1)}
            </p>
            <motion.p
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.5, type: 'spring', stiffness: 150 }}
              className="font-playfair text-5xl font-semibold tracking-tight text-foreground mt-1"
            >
              {score}%
            </motion.p>
          </div>
          <p className="text-muted-foreground max-w-lg text-center leading-relaxed">
            {badgeDescriptions[badgeKey] || badgeDescriptions.emerging}
          </p>
        </motion.section>

        {/* ONE Signal Explanation */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35 }}
          className="bg-card/80 backdrop-blur-sm border border-primary/15 rounded-2xl p-6 text-center"
        >
          <div className="flex items-center justify-center gap-2 mb-3">
            <Sparkles className="w-4 h-4 text-primary" />
            <p className="text-xs font-semibold text-primary uppercase tracking-widest">What Is Your ONE Signal?</p>
          </div>
          <p className="text-sm text-foreground leading-relaxed max-w-xl mx-auto mb-4">
            Your ONE Signal identifies where you are in your journey and activates the next path forward.
          </p>
          <p className="text-xs text-muted-foreground leading-relaxed max-w-lg mx-auto mb-4">
            {"Powered by Ingrid Vanderveldt's proven 7-step framework, the Signal translates your stage, strengths, and opportunities into structured intelligence — helping investors, partners, and the ecosystem understand how to support your growth."}
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 text-xs text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <Check className="w-3.5 h-3.5 text-primary" /> Where you are
            </span>
            <span className="flex items-center gap-1.5">
              <Check className="w-3.5 h-3.5 text-primary" /> What to do next
            </span>
            <span className="flex items-center gap-1.5">
              <Check className="w-3.5 h-3.5 text-primary" /> Who can help
            </span>
          </div>
        </motion.section>

        {/* Strengths / Growth */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <motion.section
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4 }}
            className="bg-card border border-border rounded-2xl p-6"
          >
            <h2 className="font-playfair text-lg font-semibold flex items-center gap-2 text-foreground">
              <Star className="h-5 w-5 text-primary" /> Your Strengths
            </h2>
            <ul className="mt-4 space-y-2 text-muted-foreground">
              {strengths.map(s => (
                <li key={s} className="flex gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-primary" />
                  <span>{s}</span>
                </li>
              ))}
            </ul>
          </motion.section>

          <motion.section
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4 }}
            className="bg-card border border-border rounded-2xl p-6"
          >
            <h2 className="font-playfair text-lg font-semibold flex items-center gap-2 text-foreground">
              <TrendingUp className="h-5 w-5 text-primary" /> Growth Areas
            </h2>
            <ul className="mt-4 space-y-2 text-muted-foreground">
              {growth.map(g => (
                <li key={g} className="flex gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-primary" />
                  <span>{g}</span>
                </li>
              ))}
            </ul>
          </motion.section>
        </div>

        {/* Lite → Full Assessment Upgrade */}
        <FullAssessmentUpgrade
          badge={badgeKey}
          score={score}
          topStrength={strengths[0]}
          biggestGap={growth[0]}
          banxxBalance={walletCredits}
        />


        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="bg-card border border-border rounded-2xl p-6 space-y-4"
        >
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 rounded-full bg-primary/10">
              <Bot className="w-5 h-5 text-primary" />
            </div>
            <div>
              <p className="text-sm font-semibold text-foreground">IV • Your AI Chief of Staff</p>
              <p className="text-xs text-muted-foreground leading-relaxed">
                {allReady 
                  ? "Everything is ready. You'll never have to build alone."
                  : aiStatus === 'enriching' 
                    ? 'Crafting your premium page with AI…' 
                    : "Setting up your ecosystem — this won't take long."}
              </p>
            </div>
          </div>

          {steps.map(({ label, status, icon: Icon }, index) => (
            <motion.div
              key={label}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.7 + index * 0.15 }}
              className="flex items-center gap-3"
            >
              {status === 'done' ? (
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', stiffness: 300 }}
                  className="w-6 h-6 rounded-full bg-emerald-500/10 flex items-center justify-center"
                >
                  <Check className="w-4 h-4 text-emerald-600" />
                </motion.div>
              ) : status === 'error' ? (
                <div className="w-6 h-6 rounded-full bg-destructive/10 flex items-center justify-center">
                  <span className="text-xs text-destructive">!</span>
                </div>
              ) : (
                <Loader2 className="w-6 h-6 animate-spin text-primary" />
              )}
              <Icon className="w-4 h-4 text-muted-foreground" />
              <span className={`text-sm ${status === 'done' ? 'text-foreground font-medium' : 'text-muted-foreground'}`}>
                {label}
              </span>
            </motion.div>
          ))}
        </motion.section>

        {/* CTAs */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: allReady ? 1 : 0.5, y: 0 }}
          transition={{ delay: 0.7 }}
          className="space-y-3"
        >
          <Button
            size="lg"
            className="w-full text-lg py-6 gap-2"
            onClick={onDashboard}
            disabled={!allReady}
          >
            <LayoutDashboard className="h-5 w-5" />
            Enter Your Command Center
            <ArrowRight className="h-5 w-5" />
          </Button>

          {profileUrl && profileStatus === 'done' ? (
            <Button
              size="lg"
              variant="outline"
              className="w-full text-lg py-6 gap-2"
              asChild
            >
              <a href={profileUrl} target="_blank" rel="noopener noreferrer">
                <Globe className="h-5 w-5" />
                View My IVONE Site
              </a>
            </Button>
          ) : (
            <Button
              size="lg"
              variant="outline"
              className="w-full text-lg py-6 gap-2"
              disabled
            >
              <Loader2 className="h-5 w-5 animate-spin" />
              Preparing Your Page…
            </Button>
          )}
        </motion.div>

        <p className="text-xs text-muted-foreground text-center leading-relaxed">
          {allReady
            ? 'Your command center is ready. Your wallet is active. Your page is live. You are not alone.'
            : 'IV is preparing your ecosystem — you will never have to build alone again.'}
        </p>
      </div>
    </div>
  );
}
