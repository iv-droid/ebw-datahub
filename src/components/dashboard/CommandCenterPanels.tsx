/**
 * CommandCenterPanels
 * 
 * The 6-band "command center" layout above the Mentor IV chat.
 * Band 1: Identity & Next Best Move
 * Band 2: BANXX Wallet + Referral Share
 * Band 3: Connected Outcomes (Opportunities + Community + Monetization)
 * Band 4: Agent Activity (visible background work)
 * Band 5: Public Presence (link to /u/:username)
 * 
 * Production-hardened: real data queries with graceful fallbacks.
 */

import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { BadgeDisplay } from '@/components/BadgeDisplay';
import OneSignal from '@/components/OneSignal';
import type { BeltColor } from '@/types/assessment';
import { getBadgeLabel, getSignalStageLabel, getCertificationLabel, type EntrepreneurType } from '@/lib/badgeUtils';
import {
  Wallet, Sparkles, Users,
  TrendingUp, Zap, Shield, Clock, CheckCircle2,
  Target, Briefcase, ExternalLink, ChevronRight,
  Bot, Search, FileText, Handshake, Star,
  Copy, Check, Share2, Twitter, Linkedin, Mail, Crown
} from 'lucide-react';
import { OpenClawInsights } from './OpenClawInsights';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

function mapUserType(
  priorExpType: string | null | undefined,
  userType: string | null | undefined
): EntrepreneurType {
  switch (userType) {
    case 'entrepreneur_proven': return 'Proven';
    case 'entrepreneur_serial': return 'Serial';
    case 'entrepreneur_executive':
    case 'corporate_leader': return 'Executive Turned';
  }
  switch (priorExpType) {
    case 'serial_entrepreneur_exit': return 'Proven';
    case 'executive_pnl': return 'Executive Turned';
    default: return 'First Time';
  }
}

// ─── Fallback data (shown only when real data is empty) ───────────────────

const FALLBACK_AGENT_ACTIVITY = [
  { action: 'Your profile is being analyzed for matching', time: 'Ongoing', icon: Search, status: 'active' as const },
  { action: 'Agent network scanning for opportunities', time: 'Scheduled', icon: Bot, status: 'active' as const },
];

// ─── Glass Card ────────────────────────────────────────────────────────────

function GlassCard({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`bg-card/80 backdrop-blur-sm border border-border/60 rounded-2xl shadow-sm ${className}`}>
      {children}
    </div>
  );
}

function SectionLabel({ icon: Icon, label, badge }: { icon: React.ElementType; label: string; badge?: string }) {
  return (
    <div className="flex items-center gap-2 mb-4">
      <div className="p-1.5 rounded-lg bg-primary/10">
        <Icon className="w-3.5 h-3.5 text-primary" />
      </div>
      <span className="text-xs font-semibold text-muted-foreground uppercase tracking-widest">{label}</span>
      {badge && (
        <span className="ml-auto text-[10px] px-2 py-0.5 rounded-full bg-muted text-muted-foreground">{badge}</span>
      )}
    </div>
  );
}

// ─── Main Export ───────────────────────────────────────────────────────────

interface CommandCenterPanelsProps {
  userId: string;
  userName: string;
  networkProfile: any;
}

export function CommandCenterPanels({ userId, userName, networkProfile }: CommandCenterPanelsProps) {
  const navigate = useNavigate();
  const [copied, setCopied] = useState(false);

  // Real assessment headline
  const { data: assessment } = useQuery({
    queryKey: ['command-assessment', userId],
    queryFn: async () => {
      const { data } = await supabase
        .from('assessment_data')
        .select('headline, overall_score, strengths')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();
      return data;
    },
    enabled: !!userId,
  });

  const certStatus = getCertificationLabel(networkProfile?.certification_status);

  // Real BANXX wallet from wallet_balances
  const { data: wallet, isLoading: walletLoading } = useQuery({
    queryKey: ['wallet-balance-full', userId],
    queryFn: async () => {
      const { data: session } = await supabase.auth.getSession();
      if (!session?.session) throw new Error('No session');
      const { data, error } = await supabase
        .from('wallet_balances')
        .select('credits, cash_balance, lifetime_credits')
        .eq('user_id', userId)
        .single();
      if (error) throw error;
      return data;
    },
    enabled: !!userId,
    staleTime: 30_000,
  });

  // Real daily recommendations (all types)
  const { data: recommendations } = useQuery({
    queryKey: ['command-recommendations', userId],
    queryFn: async () => {
      const { data } = await supabase
        .from('daily_recommendations')
        .select('id, title, why, cta_label, priority, status, recommendation_type, match_score, matched_user_id')
        .eq('user_id', userId)
        .order('priority', { ascending: true })
        .order('created_at', { ascending: false })
        .limit(10);
      return data || [];
    },
    enabled: !!userId,
  });

  // Introductions
  const { data: introductions } = useQuery({
    queryKey: ['command-introductions', userId],
    queryFn: async () => {
      const { data } = await supabase
        .from('introductions')
        .select('id, matched_user_id, intro_reason, match_score, status, created_at')
        .or(`user_id.eq.${userId},matched_user_id.eq.${userId}`)
        .eq('status', 'pending')
        .order('created_at', { ascending: false })
        .limit(5);
      return data || [];
    },
    enabled: !!userId,
  });

  // Real referral stats
  const { data: referralCount } = useQuery({
    queryKey: ['command-referrals', userId],
    queryFn: async () => {
      const { count } = await supabase
        .from('referrals')
        .select('id', { count: 'exact', head: true })
        .eq('referrer_id', userId);
      return count || 0;
    },
    enabled: !!userId,
  });

  // Profile data
  const displayName = networkProfile?.display_name || userName;
  const profileSlug = displayName?.toLowerCase().replace(/\s+/g, '-') || '';
  const displayBelt = (networkProfile?.belt_color as BeltColor) || 'white';
  const entrepreneurType = mapUserType(networkProfile?.prior_experience_type, networkProfile?.user_type);

  const walletBalance = walletLoading ? null : (wallet?.credits ?? 0);
  const lifetimeEarned = walletLoading ? null : (wallet?.lifetime_credits ?? 0);

  // Referral code & sharing
  const referralCode = userId.slice(0, 8).toUpperCase();
  const referralLink = `https://one.ebwnetworks.com?ref=${referralCode}`;

  const copyReferralCode = async () => {
    try {
      await navigator.clipboard.writeText(referralCode);
      setCopied(true);
      toast.success("Referral code copied!");
      setTimeout(() => setCopied(false), 2000);
    } catch { toast.error("Failed to copy"); }
  };

  const hasRealRecs = recommendations && recommendations.length > 0;
  // Deduplicate recommendations by title
  const uniqueRecs = hasRealRecs
    ? recommendations!.filter((r, i, arr) => arr.findIndex(x => x.title === r.title) === i)
    : [];

  // Monetization readiness from real assessment score
  const investorReadiness = assessment?.overall_score
    ? Math.min(assessment.overall_score, 100)
    : null;

  return (
    <div className="space-y-5 mb-8">
      {/* ── Band 1: Identity & Next Best Move ── */}
      <GlassCard className="p-6">
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5">
          <div className="flex-shrink-0">
            <BadgeDisplay
              entrepreneurType={entrepreneurType}
              currentLevel={displayBelt}
              pastHighestLevel={networkProfile?.prior_experience_level as BeltColor | null}
              size="md"
            />
          </div>

          <div className="flex-1 text-center sm:text-left space-y-2">
            <p className="text-xs font-semibold text-primary uppercase tracking-widest">Command Center</p>
            <h2 className="font-playfair text-2xl md:text-3xl font-semibold text-foreground">
              Welcome back, {userName}
            </h2>
            {/* ONE Signal Stage + Badge Label + Status */}
            <div className="flex items-center gap-2 flex-wrap justify-center sm:justify-start">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-xs font-semibold text-primary">
                <Sparkles className="w-3 h-3" />
                ONE Signal: {getSignalStageLabel(networkProfile?.badge_level)}
              </span>
              <span className="text-xs text-muted-foreground font-medium">
                {getBadgeLabel(networkProfile?.belt_color, networkProfile?.prior_experience_level)} Belt
              </span>
              <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider ${
                certStatus === 'Verified' ? 'bg-emerald-500/10 text-emerald-600 border border-emerald-500/20' :
                certStatus === 'Certified' ? 'bg-primary/10 text-primary border border-primary/20' :
                'bg-muted text-muted-foreground border border-border/40'
              }`}>
                {certStatus}
              </span>
            </div>
            {/* Score (visible to member) */}
            {assessment?.overall_score != null && (
              <p className="text-xs text-muted-foreground">
                Score: <span className="font-semibold text-foreground">{assessment.overall_score}%</span>
              </p>
            )}
            {assessment?.headline && (
              <p className="text-sm text-muted-foreground leading-relaxed max-w-lg">
                {assessment.headline}
              </p>
            )}
          </div>

          <div className="flex-shrink-0 text-right">
            {(() => {
              const topNextMove = recommendations?.find(r => r.recommendation_type === 'next_move') || (hasRealRecs ? recommendations![0] : null);
              return topNextMove ? (
                <div className="max-w-xs">
                  <p className="text-[10px] font-semibold text-primary uppercase tracking-widest mb-1">Next Best Move</p>
                  <p className="text-xs text-foreground leading-snug mb-2">
                    {topNextMove.title}
                  </p>
                  <Button
                    onClick={() => navigate('/discover')}
                    className="gap-2 shadow-md"
                    size="sm"
                  >
                    <Zap className="w-3.5 h-3.5" />
                    Continue
                    <ChevronRight className="w-3.5 h-3.5" />
                  </Button>
                </div>
              ) : (
                <div className="max-w-xs">
                  <p className="text-[10px] font-semibold text-primary uppercase tracking-widest mb-1">Next Best Move</p>
                  <p className="text-xs text-muted-foreground leading-snug mb-2">
                    Complete your profile to unlock personalized recommendations.
                  </p>
                  <Button
                    onClick={() => navigate('/discover')}
                    className="gap-2 shadow-md"
                    size="sm"
                  >
                    <Zap className="w-3.5 h-3.5" />
                    Explore Network
                    <ChevronRight className="w-3.5 h-3.5" />
                  </Button>
                </div>
              );
            })()}
          </div>
        </div>

        {/* ONE Signal Explainer */}
        <div className="mt-4 pt-4 border-t border-border/30">
          <div className="flex items-start gap-3">
            <div className="p-1.5 rounded-lg bg-primary/10 flex-shrink-0 mt-0.5">
              <Sparkles className="w-3.5 h-3.5 text-primary" />
            </div>
            <div>
              <p className="text-[10px] font-semibold text-primary uppercase tracking-widest mb-1">Your ONE Signal</p>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Your Signal identifies where you are, what to do next, and who can help — powered by a proven 7-step framework that translates your stage and strengths into structured intelligence for the ecosystem.
              </p>
            </div>
          </div>
        </div>
      </GlassCard>

      {/* ── Band 2: BANXX Wallet + Referral ── */}
      <GlassCard className="p-6 border-primary/15 bg-gradient-to-r from-primary/[0.04] to-transparent">
        <SectionLabel icon={Wallet} label="BANXX Wallet" />
        <div className="flex flex-col sm:flex-row items-center gap-6">
          {/* Balance */}
          <div className="flex-1 flex items-center gap-4">
            <div className="text-center sm:text-left">
              <p className="font-playfair text-4xl md:text-5xl font-bold text-foreground tracking-tight">
                {walletBalance === null ? '…' : walletBalance}
              </p>
              <p className="text-xs text-muted-foreground mt-1">BANXX Credits Available</p>
            </div>
            <div className="hidden sm:block w-px h-12 bg-border/50" />
            <div className="hidden sm:flex flex-col gap-1 text-xs text-muted-foreground">
              <span className="flex items-center gap-1.5">
                <TrendingUp className="w-3 h-3 text-primary" />
                {lifetimeEarned === null ? '…' : lifetimeEarned} earned lifetime
              </span>
              <span className="flex items-center gap-1.5">
                <Shield className="w-3 h-3 text-primary" />
                {(referralCount ?? 0) > 0 ? `${referralCount} referrals` : 'Start referring to earn'}
              </span>
            </div>
          </div>

          {/* Wallet Actions */}
          <div className="flex gap-2">
            <Button variant="outline" size="sm" className="gap-1.5 text-xs" onClick={() => navigate('/wallet')}>
              <Wallet className="w-3.5 h-3.5" /> View Wallet
            </Button>
          </div>
        </div>

        {/* Referral Share Strip */}
        <div className="mt-4 pt-4 border-t border-border/30">
          <div className="flex flex-col sm:flex-row items-center gap-3">
            <div className="flex items-center gap-2 flex-1">
              <Share2 className="w-4 h-4 text-primary flex-shrink-0" />
              <p className="text-xs text-muted-foreground">
                Share your code to earn <span className="font-semibold text-primary">10 BANXX</span> per signup
              </p>
            </div>
            <div className="flex items-center gap-2">
              <code className="text-sm font-mono bg-muted px-3 py-1.5 rounded-lg text-foreground tracking-wider">
                {referralCode}
              </code>
              <Button variant="outline" size="sm" onClick={copyReferralCode} className="gap-1.5 text-xs">
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? 'Copied' : 'Copy'}
              </Button>
            </div>
          </div>
        </div>
      </GlassCard>

      {/* ── Band 3: OpenClaw Insights ── */}
      <OpenClawInsights
        recommendations={uniqueRecs}
        introductions={introductions || []}
      />

      {/* ── Band 3b: Community & Readiness ── */}
      <div className="grid md:grid-cols-2 gap-4">
        {/* Community */}
        <GlassCard className="p-5">
          <SectionLabel icon={Users} label="Community" />
          <div className="space-y-3">
            {(referralCount ?? 0) > 0 ? (
              <div className="p-3 rounded-xl bg-muted/30 border border-border/20">
                <div className="flex items-center gap-2">
                  <Users className="w-3.5 h-3.5 text-primary" />
                  <span className="text-xs font-medium text-foreground">{referralCount} people joined via your code</span>
                </div>
              </div>
            ) : null}
            <div className="p-3 rounded-xl bg-muted/30 border border-border/20 hover:border-primary/20 transition-colors cursor-pointer"
              onClick={() => navigate('/discover')}>
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <Search className="w-3.5 h-3.5 text-primary" />
                </div>
                <div>
                  <p className="text-xs font-medium text-foreground">Explore the Network</p>
                  <p className="text-[10px] text-muted-foreground">Find experts, investors, and entrepreneurs</p>
                </div>
              </div>
            </div>
            <div className="p-3 rounded-xl bg-muted/30 border border-border/20 hover:border-primary/20 transition-colors cursor-pointer"
              onClick={copyReferralCode}>
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <Share2 className="w-3.5 h-3.5 text-primary" />
                </div>
                <div>
                  <p className="text-xs font-medium text-foreground">Invite Your Network</p>
                  <p className="text-[10px] text-muted-foreground">Earn 10 BANXX for each signup</p>
                </div>
              </div>
            </div>
            <div className="p-3 rounded-xl bg-muted/30 border border-border/20 hover:border-primary/20 transition-colors cursor-pointer"
              onClick={() => navigate('/onetv-schedule')}>
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <Star className="w-3.5 h-3.5 text-primary" />
                </div>
                <div>
                  <p className="text-xs font-medium text-foreground">ONE TV Live Events</p>
                  <p className="text-[10px] text-muted-foreground">Join live Q&A and expert sessions</p>
                </div>
              </div>
            </div>
          </div>
        </GlassCard>

        {/* Readiness */}
        <GlassCard className="p-5">
          <SectionLabel icon={TrendingUp} label="Readiness" />
          <div className="space-y-3">
            {investorReadiness !== null ? (
              <div className="p-3 rounded-xl bg-muted/30 border border-border/20">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-medium text-foreground">ONE Signal Score</span>
                  <span className="text-xs font-bold text-primary">{investorReadiness}%</span>
                </div>
                <div className="h-2 bg-muted rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-primary to-accent transition-all duration-700"
                    style={{ width: `${investorReadiness}%` }}
                  />
                </div>
              </div>
            ) : (
              <div className="p-3 rounded-xl bg-muted/30 border border-border/20">
                <div className="flex items-center gap-2">
                  <Target className="w-3.5 h-3.5 text-muted-foreground" />
                  <span className="text-xs text-muted-foreground">Complete assessment to see your score</span>
                </div>
              </div>
            )}
            <div className="p-3 rounded-xl bg-muted/30 border border-border/20">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-medium text-foreground">Profile Completeness</span>
                <span className="text-xs font-bold text-primary">
                  {networkProfile?.display_name ? (
                    networkProfile?.business_name ? '75%' : '50%'
                  ) : '25%'}
                </span>
              </div>
              <div className="h-2 bg-muted rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-primary to-accent transition-all duration-700"
                  style={{ width: networkProfile?.display_name ? (networkProfile?.business_name ? '75%' : '50%') : '25%' }}
                />
              </div>
            </div>
            <div className="p-3 rounded-xl bg-muted/30 border border-border/20">
              <div className="flex items-center gap-2">
                <Star className="w-3.5 h-3.5 text-primary" />
                <span className="text-xs font-medium text-foreground">
                  {networkProfile?.prior_experience_level ? (
                    <>Belt: {networkProfile.prior_experience_level.charAt(0).toUpperCase() + networkProfile.prior_experience_level.slice(1)} ({displayBelt.charAt(0).toUpperCase() + displayBelt.slice(1)} Stripe)</>
                  ) : (
                    <>Belt: {displayBelt.charAt(0).toUpperCase() + displayBelt.slice(1)}</>
                  )}
                </span>
              </div>
            </div>
          </div>
        </GlassCard>
      </div>
      {/* ── Band 4: Agent Activity ── */}
      <GlassCard className="p-6">
        <SectionLabel icon={Bot} label="Working Behind the Scenes" badge={hasRealRecs ? 'Active' : 'Warming up'} />
        <p className="text-xs text-muted-foreground mb-3 leading-relaxed">
          IV is currently analyzing your profile, scanning the network, and preparing personalized opportunities.
        </p>
        <div className="space-y-2">
          {hasRealRecs ? (
            <>
              <ActivityRow icon={CheckCircle2} action={`Found ${uniqueRecs.length} personalized recommendations`} time="Latest" status="done" />
              <ActivityRow icon={Search} action="Scanning network for opportunity matches" time="Ongoing" status="active" />
              <ActivityRow icon={FileText} action="Analyzing your profile for growth signals" time="Continuous" status="active" />
            </>
          ) : (
            <>
              <ActivityRow icon={Bot} action="IV is analyzing your profile and scanning the network for relevant opportunities. Personalized recommendations will appear here shortly." time="In progress" status="active" />
            </>
          )}
        </div>
      </GlassCard>

      {/* ── Band 5: Upgrade Path ── */}
      <GlassCard className="p-5 border-amber-500/20 bg-gradient-to-r from-amber-500/[0.04] to-transparent">
        <div className="flex flex-col sm:flex-row items-center gap-4">
          <div className="p-2.5 rounded-xl bg-amber-500/10 flex-shrink-0">
            <Crown className="w-5 h-5 text-amber-600" />
          </div>
          <div className="flex-1 text-center sm:text-left">
            <p className="text-sm font-semibold text-foreground">Unlock Deeper Clarity — Upgrade to a Full Assessment</p>
            <p className="text-xs text-muted-foreground mt-1 leading-relaxed max-w-lg">
              Your Lite Assessment gave you your ONE Signal stage and badge. The <span className="font-semibold text-foreground">Full Assessment</span> goes deeper — 
              a 40+ page personalized clarity guide with verified status, advanced scoring across 18+ dimensions, 
              strategic recommendations, and priority matching with investors and partners.
            </p>
            <div className="flex flex-wrap gap-x-4 gap-y-1 mt-2 text-[10px] text-muted-foreground">
              <span className="flex items-center gap-1"><CheckCircle2 className="w-3 h-3 text-primary" /> Lite: Signal stage + badge + dashboard</span>
              <span className="flex items-center gap-1"><Crown className="w-3 h-3 text-amber-500" /> Full: 40+ page guide + verified + advanced matching</span>
            </div>
          </div>
          <Button
            variant="outline"
            size="sm"
            className="gap-1.5 text-xs border-amber-500/30 hover:bg-amber-500/10 flex-shrink-0"
            onClick={() => navigate('/pricing-analytics')}
          >
            <Crown className="w-3.5 h-3.5" /> See Upgrade Options
          </Button>
        </div>
      </GlassCard>

      {/* ── Band 6: Public Presence ── */}
      {profileSlug && (
        <GlassCard className="p-5">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <OneSignal size="sm" />
              <div>
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-widest">Your Public Page</p>
                <p className="text-sm text-foreground font-medium mt-0.5">
                  ebw.one/u/{profileSlug}
                </p>
                <p className="text-[10px] text-muted-foreground mt-1 max-w-sm leading-relaxed">
                  This is your public ONE profile. Share it with investors, partners, and collaborators.
                </p>
              </div>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" className="gap-1.5 text-xs" asChild>
                <Link to={`/u/${profileSlug}`}>
                  <ExternalLink className="w-3.5 h-3.5" /> View Page
                </Link>
              </Button>
              <Button variant="outline" size="sm" className="gap-1.5 text-xs" onClick={() => navigate('/assessment/lite')}>
                <Briefcase className="w-3.5 h-3.5" /> Update Profile
              </Button>
            </div>
          </div>
        </GlassCard>
      )}
    </div>
  );
}

// ─── Activity Row ──────────────────────────────────────────────────────────

function ActivityRow({ icon: Icon, action, time, status }: {
  icon: React.ElementType; action: string; time: string; status: 'done' | 'active';
}) {
  return (
    <div className="flex items-center gap-3 p-3 rounded-xl hover:bg-muted/30 transition-colors">
      <div className={`p-1.5 rounded-lg flex-shrink-0 ${status === 'active' ? 'bg-primary/10' : 'bg-muted/60'}`}>
        <Icon className={`w-3.5 h-3.5 ${status === 'active' ? 'text-primary animate-pulse' : 'text-muted-foreground'}`} />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-xs text-foreground leading-snug">{action}</p>
      </div>
      <div className="flex items-center gap-1.5 flex-shrink-0">
        {status === 'done' ? (
          <CheckCircle2 className="w-3.5 h-3.5 text-primary" />
        ) : (
          <Clock className="w-3.5 h-3.5 text-primary animate-pulse" />
        )}
        <span className="text-[10px] text-muted-foreground whitespace-nowrap">{time}</span>
      </div>
    </div>
  );
}
