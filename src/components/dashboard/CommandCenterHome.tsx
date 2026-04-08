/**
 * CommandCenterHome
 * 
 * The primary dashboard tab — shows "Today" framing, journey checklist,
 * profile tools, overnight finds, feature cards,
 * page controls, ONE Board status, BANXX snapshot, and quick actions.
 */

import { useNavigate, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { BadgeDisplay } from '@/components/BadgeDisplay';
import { OpenClawInsights } from './OpenClawInsights';
import { JourneyChecklistWidget } from './JourneyChecklist';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { getBadgeLabel, getSignalStageLabel, getCertificationLabel, type EntrepreneurType } from '@/lib/badgeUtils';
import type { BeltColor } from '@/types/assessment';

import { useState } from 'react';
import {
  Wallet, Sparkles, Users, TrendingUp, Zap, Shield, Clock,
  CheckCircle2, Target, Briefcase, ExternalLink, ChevronRight,
  Bot, Search, FileText, Copy, Check, Share2, Star, Crown,
  Calendar, GraduationCap, ShoppingBag, Tv, Map, Heart,
  Rocket, DollarSign, CreditCard, Store
} from 'lucide-react';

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

interface QuickFeature {
  icon: React.ElementType;
  title: string;
  description: string;
  route?: string;
  status: 'live' | 'preview' | 'coming-soon';
  gradient: string;
}

const QUICK_FEATURES: QuickFeature[] = [
  { icon: Wallet, title: "BANXX Wallet", description: "Credits, earnings & transactions", route: "/wallet", status: 'live', gradient: 'from-[hsl(var(--primary))] to-[hsl(var(--primary)/0.8)]' },
  { icon: DollarSign, title: "Capital & Contracts", description: "Shop for funding & deals", route: "/contracts-capital", status: 'live', gradient: 'from-violet-600 to-purple-500' },
  { icon: Target, title: "Investor Suite", description: "Readiness checklist & tools", route: "/investor-suite", status: 'live', gradient: 'from-sky-500 to-blue-600' },
  { icon: Calendar, title: "Events & Community", description: "Browse calendar & conversations", route: "/community", status: 'live', gradient: 'from-pink-500 to-rose-500' },
  { icon: TrendingUp, title: "Ways to Earn", description: "Referrals, marketplace & more", route: "/earn", status: 'live', gradient: 'from-emerald-500 to-teal-500' },
  { icon: GraduationCap, title: "ONE University", description: "ABRIDGE: 7 Colleges program", route: "/university", status: 'preview', gradient: 'from-blue-500 to-indigo-500' },
  { icon: Map, title: "My Blueprint", description: "12-month strategy & tools", route: "/blueprint", status: 'preview', gradient: 'from-orange-500 to-red-500' },
  { icon: ShoppingBag, title: "ONE Board", description: "Marketplace & discovery", route: "/one-board", status: 'coming-soon', gradient: 'from-teal-500 to-cyan-500' },
  { icon: Tv, title: "ONE TV", description: "Live shows & expert sessions", route: "/onetv-schedule", status: 'coming-soon', gradient: 'from-amber-500 to-red-500' },
  { icon: Heart, title: "Mentor IV", description: "AI advisor & personal EA", route: undefined, status: 'live', gradient: 'from-rose-500 to-orange-500' },
];

interface CommandCenterHomeProps {
  userId: string;
  userName: string;
}

export function CommandCenterHome({ userId, userName }: CommandCenterHomeProps) {
  const navigate = useNavigate();
  const [copied, setCopied] = useState(false);

  // Network profile
  const { data: networkProfile } = useQuery({
    queryKey: ['cc-network-profile', userId],
    queryFn: async () => {
      const { data } = await supabase
        .from('network_profiles')
        .select('*')
        .eq('user_id', userId)
        .maybeSingle();
      return data;
    },
    enabled: !!userId,
  });

  // Assessment
  const { data: assessment } = useQuery({
    queryKey: ['cc-assessment', userId],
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

  // Wallet
  const { data: wallet, isLoading: walletLoading } = useQuery({
    queryKey: ['cc-wallet', userId],
    queryFn: async () => {
      const { data: session } = await supabase.auth.getSession();
      if (!session?.session) throw new Error('No session');
      const { data, error } = await supabase
        .from('wallet_balances')
        .select('credits, cash_balance, lifetime_credits, lifetime_earnings')
        .eq('user_id', userId)
        .single();
      if (error) throw error;
      return data;
    },
    enabled: !!userId,
    staleTime: 30_000,
  });

  // Recommendations
  const { data: recommendations } = useQuery({
    queryKey: ['cc-recommendations', userId],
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
    queryKey: ['cc-introductions', userId],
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

  // Referrals
  const { data: referralCount } = useQuery({
    queryKey: ['cc-referrals', userId],
    queryFn: async () => {
      const { count } = await supabase
        .from('referrals')
        .select('id', { count: 'exact', head: true })
        .eq('referrer_id', userId);
      return count || 0;
    },
    enabled: !!userId,
  });

  // Derived values
  const displayBelt = (networkProfile?.display_belt_color as BeltColor) || 'white';
  const entrepreneurType = mapUserType(networkProfile?.prior_experience_type, networkProfile?.user_type);
  const certStatus = getCertificationLabel(networkProfile?.certification_status);
  const profileSlug = networkProfile?.display_name?.toLowerCase().replace(/\s+/g, '-') || '';
  const walletBalance = walletLoading ? null : (wallet?.credits ?? 0);
  const lifetimeEarned = walletLoading ? null : (wallet?.lifetime_credits ?? 0);
  const cashBalance = walletLoading ? null : (wallet?.cash_balance ?? 0);
  const referralCode = userId.slice(0, 8).toUpperCase();

  const hasRealRecs = recommendations && recommendations.length > 0;
  const uniqueRecs = hasRealRecs
    ? recommendations!.filter((r, i, arr) => arr.findIndex(x => x.title === r.title) === i)
    : [];

  const copyReferralCode = async () => {
    try {
      await navigator.clipboard.writeText(referralCode);
      setCopied(true);
      toast.success("Referral code copied!");
      setTimeout(() => setCopied(false), 2000);
    } catch { toast.error("Failed to copy"); }
  };

  const investorReadiness = assessment?.overall_score
    ? Math.min(assessment.overall_score, 100)
    : null;

  // Commerce status from canonical fields
  const stripeConnected = networkProfile?.stripe_connected ?? false;
  const oneBoardStatus = networkProfile?.one_board_status ?? 'unlisted';
  const hasOffers = networkProfile?.has_active_offers ?? false;

  // Check if this is likely a first-time user (no recommendations yet, low wallet)
  const isFirstVisit = !hasRealRecs && (walletBalance !== null && walletBalance <= 75);

  return (
    <div className="container mx-auto px-4 max-w-6xl py-6 space-y-5">
      {/* ── First-Use Welcome Banner ── */}
      {isFirstVisit && (
        <GlassCard className="p-6 border-primary/20 bg-gradient-to-r from-primary/[0.06] to-accent/[0.03]">
          <div className="flex items-start gap-4">
            <div className="p-3 rounded-xl bg-primary/10 flex-shrink-0">
              <Bot className="w-6 h-6 text-primary" />
            </div>
            <div className="flex-1 space-y-2">
              <h2 className="font-playfair text-xl font-semibold text-foreground">
                Welcome to your Command Center, {userName}! 🚀
              </h2>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Your AI team has already started working for you. We're scanning the network for matches, 
                building your recommendations, and preparing opportunities — all behind the scenes. 
                You'll see updates here as they come in.
              </p>
              <div className="flex flex-wrap gap-2 pt-1">
                <Button variant="outline" size="sm" className="gap-1.5 text-xs" onClick={() => navigate('/wallet')}>
                  <Wallet className="w-3.5 h-3.5" /> View BANXX Wallet
                </Button>
                <Button variant="outline" size="sm" className="gap-1.5 text-xs" onClick={() => navigate('/discover')}>
                  <Users className="w-3.5 h-3.5" /> Enter Community
                </Button>
                {profileSlug && (
                  <Button variant="outline" size="sm" className="gap-1.5 text-xs" asChild>
                    <Link to={`/u/${profileSlug}`}><ExternalLink className="w-3.5 h-3.5" /> View My ONEprint</Link>
                  </Button>
                )}
              </div>
            </div>
          </div>
        </GlassCard>
      )}

      {/* ── Band 1: Identity & Next Best Move ── */}
      <GlassCard className="p-6">
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5">
          <div className="flex-shrink-0">
            <BadgeDisplay entrepreneurType={entrepreneurType} currentLevel={displayBelt} pastHighestLevel={networkProfile?.prior_experience_level as BeltColor | null} size="md" />
          </div>
          <div className="flex-1 text-center sm:text-left space-y-2">
            <p className="text-xs font-semibold text-primary uppercase tracking-widest">
              Today in Your Command Center · {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}
            </p>
            <h2 className="font-playfair text-2xl md:text-3xl font-semibold text-foreground">
              Welcome back, {userName}
            </h2>
            <div className="flex items-center gap-2 flex-wrap justify-center sm:justify-start">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-xs font-semibold text-primary">
                <Sparkles className="w-3 h-3" />
                {getSignalStageLabel(networkProfile?.display_badge_level)}
              </span>
              <span className="text-xs text-muted-foreground font-medium">
                {getBadgeLabel(networkProfile?.display_belt_color, networkProfile?.prior_experience_level)} Belt
              </span>
              <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider ${
                certStatus === 'Verified' ? 'bg-emerald-500/10 text-emerald-600 border border-emerald-500/20' :
                certStatus === 'Certified' ? 'bg-primary/10 text-primary border border-primary/20' :
                'bg-muted text-muted-foreground border border-border/40'
              }`}>
                {certStatus}
              </span>
            </div>
            {assessment?.headline && (
              <p className="text-sm text-muted-foreground leading-relaxed max-w-lg">{assessment.headline}</p>
            )}
          </div>
          <div className="flex-shrink-0 text-right">
            {(() => {
              const topNextMove = recommendations?.find(r => r.recommendation_type === 'next_move') || (hasRealRecs ? recommendations![0] : null);
              return topNextMove ? (
                <div className="max-w-xs">
                  <p className="text-[10px] font-semibold text-primary uppercase tracking-widest mb-1">Next Best Move</p>
                  <p className="text-xs text-foreground leading-snug mb-2">{topNextMove.title}</p>
                  <Button onClick={() => navigate('/discover')} className="gap-2 shadow-md" size="sm">
                    <Zap className="w-3.5 h-3.5" /> Continue <ChevronRight className="w-3.5 h-3.5" />
                  </Button>
                </div>
              ) : (
                <div className="max-w-xs">
                  <p className="text-[10px] font-semibold text-primary uppercase tracking-widest mb-1">Next Best Move</p>
                  <p className="text-xs text-muted-foreground leading-snug mb-2">Explore the community and discover opportunities.</p>
                  <Button onClick={() => navigate('/discover')} className="gap-2 shadow-md" size="sm">
                    <Zap className="w-3.5 h-3.5" /> Explore <ChevronRight className="w-3.5 h-3.5" />
                  </Button>
                </div>
              );
            })()}
          </div>
        </div>
      </GlassCard>

      {/* ── Get Wired Up: Journey Checklist ── */}
      <JourneyChecklistWidget userId={userId} />

      {/* ── Band 2: BANXX Wallet Snapshot + Referral ── */}
      <GlassCard className="p-6 border-primary/15 bg-gradient-to-r from-primary/[0.04] to-transparent">
        <SectionLabel icon={Wallet} label="BANXX Wallet" />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
          <div className="text-center p-3 rounded-xl bg-muted/30">
            <p className="font-playfair text-2xl md:text-3xl font-bold text-foreground">{walletBalance === null ? '…' : walletBalance}</p>
            <p className="text-[10px] text-muted-foreground mt-1">BANXX Available</p>
          </div>
          <div className="text-center p-3 rounded-xl bg-muted/30">
            <p className="font-playfair text-2xl md:text-3xl font-bold text-foreground">{lifetimeEarned === null ? '…' : lifetimeEarned}</p>
            <p className="text-[10px] text-muted-foreground mt-1">Lifetime Earned</p>
          </div>
          <div className="text-center p-3 rounded-xl bg-muted/30">
            <p className="font-playfair text-2xl md:text-3xl font-bold text-foreground">${cashBalance === null ? '…' : ((cashBalance as number) / 100).toFixed(0)}</p>
            <p className="text-[10px] text-muted-foreground mt-1">Cash Earnings</p>
          </div>
          <div className="text-center p-3 rounded-xl bg-muted/30">
            <p className="font-playfair text-2xl md:text-3xl font-bold text-foreground">{referralCount ?? 0}</p>
            <p className="text-[10px] text-muted-foreground mt-1">Referrals</p>
          </div>
        </div>
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Share2 className="w-4 h-4 text-primary" />
            <p className="text-xs text-muted-foreground">
              Share your code: <code className="font-mono bg-muted px-2 py-0.5 rounded text-foreground">{referralCode}</code>
            </p>
            <Button variant="outline" size="sm" onClick={copyReferralCode} className="gap-1.5 text-xs">
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? 'Copied' : 'Copy'}
            </Button>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" className="gap-1.5 text-xs" onClick={() => navigate('/wallet')}>
              <Wallet className="w-3.5 h-3.5" /> Full Wallet
            </Button>
            <Button variant="outline" size="sm" className="gap-1.5 text-xs" onClick={() => navigate('/wallet?tab=stripe')}>
              <CreditCard className="w-3.5 h-3.5" /> {stripeConnected ? 'Stripe Connected ✓' : 'Connect Stripe'}
            </Button>
          </div>
        </div>
      </GlassCard>

      {/* ── Band 3: Overnight Finds (OpenClaw Insights) ── */}
      <OpenClawInsights recommendations={uniqueRecs} introductions={introductions || []} />

      {/* ── Go to Builder Card ── */}
      <GlassCard className="p-5 border-primary/20 bg-gradient-to-r from-primary/[0.04] to-transparent">
        <div className="flex items-center gap-4">
          <div className="p-2.5 rounded-xl bg-primary/10 flex-shrink-0">
            <Rocket className="w-5 h-5 text-primary" />
          </div>
          <div className="flex-1">
            <p className="text-sm font-semibold text-foreground">Go to Builder</p>
            <p className="text-xs text-muted-foreground mt-0.5">
              Create and edit your profile page, website, and projects in the EBW Builder.
            </p>
          </div>
          <Button
            size="sm"
            className="gap-1.5"
            onClick={() => window.open('https://ebw.one', '_blank')}
          >
            <ExternalLink className="w-3.5 h-3.5" /> Open Builder
          </Button>
        </div>
      </GlassCard>

      {/* ── Band 4: Commerce ── */}
      <div className="grid md:grid-cols-1 gap-4">

        {/* Commerce & ONE Board */}
        <GlassCard className="p-5">
          <SectionLabel icon={Store} label="Commerce & ONE Board" />
          <div className="space-y-3">
            <div className="p-3 rounded-xl bg-muted/30 border border-border/20">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-foreground">ONE Board Status</span>
                <span className={`text-[10px] px-2 py-0.5 rounded-full font-semibold ${
                  oneBoardStatus === 'listed' || oneBoardStatus === 'featured' 
                    ? 'bg-emerald-500/10 text-emerald-600' 
                    : 'bg-muted text-muted-foreground'
                }`}>
                  {oneBoardStatus === 'listed' ? '✓ Listed' : oneBoardStatus === 'featured' ? '★ Featured' : 'Not Listed'}
                </span>
              </div>
            </div>
            <div className="p-3 rounded-xl bg-muted/30 border border-border/20">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-foreground">Stripe Connection</span>
                <span className={`text-[10px] px-2 py-0.5 rounded-full font-semibold ${
                  stripeConnected ? 'bg-emerald-500/10 text-emerald-600' : 'bg-amber-500/10 text-amber-600'
                }`}>
                  {stripeConnected ? '✓ Connected' : 'Not Connected'}
                </span>
              </div>
            </div>
            <div className="p-3 rounded-xl bg-muted/30 border border-border/20">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-foreground">Active Offers</span>
                <span className={`text-[10px] px-2 py-0.5 rounded-full font-semibold ${
                  hasOffers ? 'bg-emerald-500/10 text-emerald-600' : 'bg-muted text-muted-foreground'
                }`}>
                  {hasOffers ? '✓ Active' : 'None Yet'}
                </span>
              </div>
            </div>
            <Button variant="outline" size="sm" className="w-full gap-1.5 text-xs" onClick={() => navigate('/earn')}>
              <DollarSign className="w-3.5 h-3.5" /> Set Up Offers & Pricing
            </Button>
          </div>
        </GlassCard>
      </div>

      {/* ── Band 5: Quick Features Grid (from SampleDashboard visual style) ── */}
      <div>
        <div className="flex items-center gap-2 mb-4">
          <div className="p-1.5 rounded-lg bg-primary/10">
            <Rocket className="w-3.5 h-3.5 text-primary" />
          </div>
          <span className="text-xs font-semibold text-muted-foreground uppercase tracking-widest">Explore & Create</span>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {QUICK_FEATURES.map((feature) => (
            <button
              key={feature.title}
              onClick={() => feature.route && navigate(feature.route)}
              className={`relative p-4 rounded-2xl text-left transition-all hover:scale-[1.02] hover:shadow-lg active:scale-[0.98] bg-gradient-to-br ${feature.gradient} group overflow-hidden`}
            >
              <feature.icon className="w-6 h-6 text-white/90 mb-2" />
              <h3 className="text-sm font-bold text-white mb-1">{feature.title}</h3>
              <p className="text-[10px] text-white/70 leading-relaxed">{feature.description}</p>
              {feature.status !== 'live' && (
                <span className={`absolute top-2 right-2 text-[9px] px-1.5 py-0.5 rounded-full font-semibold ${
                  feature.status === 'preview' ? 'bg-blue-500/90 text-white' : 'bg-amber-500/90 text-white'
                }`}>
                  {feature.status === 'preview' ? 'Preview' : 'Coming Soon'}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* ── Band 6: Readiness & Agent Activity ── */}
      <div className="grid md:grid-cols-2 gap-4">
        {/* Readiness */}
        <GlassCard className="p-5">
          <SectionLabel icon={Target} label="Readiness" />
          <div className="space-y-3">
            {investorReadiness !== null && (
              <div className="p-3 rounded-xl bg-muted/30 border border-border/20">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-medium text-foreground">ONE Signal Score</span>
                  <span className="text-xs font-bold text-primary">{investorReadiness}%</span>
                </div>
                <div className="h-2 bg-muted rounded-full overflow-hidden">
                  <div className="h-full rounded-full bg-gradient-to-r from-primary to-accent transition-all duration-700" style={{ width: `${investorReadiness}%` }} />
                </div>
              </div>
            )}
            <div className="p-3 rounded-xl bg-muted/30 border border-border/20">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-medium text-foreground">Profile Completeness</span>
                <span className="text-xs font-bold text-primary">
                  {networkProfile?.display_name ? (networkProfile?.business_name ? '75%' : '50%') : '25%'}
                </span>
              </div>
              <div className="h-2 bg-muted rounded-full overflow-hidden">
                <div className="h-full rounded-full bg-gradient-to-r from-primary to-accent transition-all duration-700"
                  style={{ width: networkProfile?.display_name ? (networkProfile?.business_name ? '75%' : '50%') : '25%' }} />
              </div>
            </div>
          </div>
        </GlassCard>

        {/* Agent Activity */}
        <GlassCard className="p-5">
          <SectionLabel icon={Bot} label="Your AI Team" badge={hasRealRecs ? 'Active' : 'Working'} />
          <div className="space-y-2">
            {hasRealRecs ? (
              <>
                <ActivityRow icon={CheckCircle2} action={`Found ${uniqueRecs.length} personalized recommendations`} time="Latest" status="done" />
                <ActivityRow icon={Search} action="Scanning network for opportunity matches" time="Ongoing" status="active" />
                <ActivityRow icon={Users} action="Identifying potential introductions" time="In progress" status="active" />
              </>
            ) : (
              <>
                <ActivityRow icon={Bot} action="Your AI team has already started working for you" time="Active" status="active" />
                <ActivityRow icon={Search} action="Scanning the network for matches & opportunities" time="In progress" status="active" />
                <ActivityRow icon={Target} action="Preparing personalized recommendations" time="Warming up" status="active" />
              </>
            )}
          </div>
          <p className="text-[10px] text-muted-foreground mt-3 italic">
            Updates appear automatically — no action needed from you.
          </p>
        </GlassCard>
      </div>

      {/* ── Band 7: Upgrade ── */}
      <GlassCard className="p-5 border-amber-500/20 bg-gradient-to-r from-amber-500/[0.04] to-transparent">
        <div className="flex flex-col sm:flex-row items-center gap-4">
          <div className="p-2.5 rounded-xl bg-amber-500/10 flex-shrink-0">
            <Crown className="w-5 h-5 text-amber-600" />
          </div>
          <div className="flex-1 text-center sm:text-left">
            <p className="text-sm font-semibold text-foreground">Unlock Deeper Clarity — Full Assessment</p>
            <p className="text-xs text-muted-foreground mt-1 leading-relaxed max-w-lg">
              40+ page personalized guide with verified status, advanced scoring, and priority investor matching.
            </p>
          </div>
          <Button variant="outline" size="sm" className="gap-1.5 text-xs border-amber-500/30 hover:bg-amber-500/10" onClick={() => navigate('/pricing')}>
            <Crown className="w-3.5 h-3.5" /> See Options
          </Button>
        </div>
      </GlassCard>
    </div>
  );
}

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
        {status === 'done' ? <CheckCircle2 className="w-3.5 h-3.5 text-primary" /> : <Clock className="w-3.5 h-3.5 text-primary animate-pulse" />}
        <span className="text-[10px] text-muted-foreground whitespace-nowrap">{time}</span>
      </div>
    </div>
  );
}
