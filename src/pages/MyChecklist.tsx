/**
 * MyChecklist — Full 7-stage A BRIDGE journey checklist
 * Aligned with /a-bridge page features and badge criteria doc.
 * 
 * Revenue tiers from Badge Criteria:
 * L1 White: Free signup | L2 Orange: <$100K | L3 Yellow: <$500K (paid)
 * L4 Green: $500K-$1M | L5 Blue: $1M-$5M | L6 Purple: $5M+ | L7 Black: $10M+ w/ exit
 */

import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { useNavigate } from 'react-router-dom';
import { InnerPageHeader } from '@/components/layout/InnerPageHeader';
import { motion } from 'framer-motion';
import {
  CheckCircle2, Circle, Lock, ChevronDown, ChevronRight,
  Rocket, Heart, Gift, Crown, Zap, Star, Globe,
  Camera, Pencil, CreditCard, Wallet, Users, Store,
  BookOpen, Target, TrendingUp, Award, Tv, Shield,
  BadgeCheck, FileCheck, DollarSign, Sparkles, User, Infinity,
  GraduationCap, MessageSquare, BarChart3, Briefcase
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';

interface StageItem {
  id: string;
  label: string;
  description: string;
  icon: React.ElementType;
  autoCheck?: (profile: any, wallet: any, assessment: any) => boolean;
  route?: string;
}

interface Stage {
  number: number;
  letter: string;
  name: string;
  mnemonic: string;
  icon: React.ElementType;
  color: string;
  badgeColor: string;
  revenueRange: string;
  status: 'active' | 'preview' | 'locked';
  items: StageItem[];
}

const STAGES: Stage[] = [
  {
    number: 1, letter: 'A', name: 'ASK', mnemonic: 'Start Journey Here', icon: Sparkles,
    color: 'from-gray-400 to-gray-500', badgeColor: 'White', revenueRange: 'Free / Entry',
    status: 'active',
    items: [
      { id: 'account_created', label: 'Create Account', description: 'Sign up and join the network', icon: CheckCircle2, autoCheck: () => true },
      { id: 'assessment_complete', label: 'Complete Lite Assessment', description: 'Establish your baseline and create your ONE Signal', icon: Target, autoCheck: (p) => p?.canonical_assessment_id != null, route: '/assessment' },
      { id: 'page_live', label: 'See Your WOW Page', description: 'View your auto-generated profile page', icon: Globe, autoCheck: (p) => p?.page_ready === true },
      { id: 'photo_uploaded', label: 'Upload Your Photo', description: 'Add a professional headshot', icon: Camera, autoCheck: (p) => p?.has_photo === true },
      { id: 'profile_edited', label: 'Edit Profile Content', description: 'Customize your headline, bio, and tagline', icon: Pencil, autoCheck: (p) => !!(p?.headline || p?.bio) },
      { id: 'stripe_connected', label: 'Connect Stripe', description: 'Enable payments with 80/20 revenue split', icon: CreditCard, autoCheck: (p) => !!p?.stripe_account_id, route: '/earn' },
      { id: 'wallet_visited', label: 'Visit BANXX Wallet', description: 'See your credits and earning potential', icon: Wallet, autoCheck: (_p, w) => w != null, route: '/wallet' },
      { id: 'command_center', label: 'Open Command Center', description: 'Your daily operating hub', icon: Zap, autoCheck: () => true, route: '/dashboard' },
      { id: 'goals_defined', label: 'Define Your 12-Month Goals', description: 'What do you want and what do you offer?', icon: Target, autoCheck: (_p, _w, a) => !!(a?.goals_12_months) },
    ],
  },
  {
    number: 2, letter: 'B', name: 'BELIEVE', mnemonic: 'Build Foundation', icon: Heart,
    color: 'from-orange-400 to-orange-500', badgeColor: 'Orange', revenueRange: 'Under $100K/yr',
    status: 'active',
    items: [
      { id: 'group_joined', label: 'Join an Accountability Group', description: 'Connect with like-minded entrepreneurs', icon: Users, autoCheck: () => false, route: '/discover' },
      { id: 'learning_paths', label: 'Access Structured Learning Paths', description: 'Lessons tailored to your stage for clarity, confidence & know-how', icon: GraduationCap, autoCheck: () => false, route: '/university' },
      { id: 'headline_refined', label: 'Refine Headline with IV', description: 'Work with IV to sharpen your positioning', icon: Pencil, autoCheck: (p) => !!(p?.headline && p?.headline.length > 20) },
      { id: 'mentor_connected', label: 'Connect with a Mentor', description: 'Get matched with someone who\'s walked your path', icon: MessageSquare, autoCheck: () => false },
      { id: 'support_network', label: 'Build Your Support Network', description: 'Follow and connect with peers in the community', icon: Users, autoCheck: () => false, route: '/discover' },
    ],
  },
  {
    number: 3, letter: 'R', name: 'RECEIVE', mnemonic: '5-Figures a Month', icon: Gift,
    color: 'from-yellow-400 to-yellow-500', badgeColor: 'Yellow', revenueRange: 'Under $500K/yr (Paid Member)',
    status: 'preview',
    items: [
      { id: 'become_member', label: 'Become a Paid Member', description: 'Unlock the full power of the ecosystem', icon: Crown, autoCheck: (p) => p?.membership_tier === 'certified' || p?.membership_tier === 'paid' },
      { id: 'advanced_assessment', label: 'Unlock Premium Features & Advanced Assessments', description: 'Deeper diagnostics to accelerate your growth', icon: BarChart3, autoCheck: () => false },
      { id: 'exclusive_events', label: 'Attend Exclusive Events & Masterclasses', description: 'Member-only sessions with top experts', icon: Tv, autoCheck: () => false },
      { id: 'earn_banxx', label: 'Start Earning BANXX Credits', description: 'Earn credits for your contributions to the ecosystem', icon: DollarSign, autoCheck: () => false },
      { id: 'priority_matching', label: 'Get Priority Matching with Investors & Partners', description: 'Unlock high-value connections', icon: Target, autoCheck: () => false },
    ],
  },
  {
    number: 4, letter: 'I', name: 'I AM', mnemonic: '$1M Mindset & Story', icon: User,
    color: 'from-green-400 to-green-500', badgeColor: 'Green', revenueRange: '$500K – $1M/yr',
    status: 'preview',
    items: [
      { id: 'full_blueprint', label: 'Complete Full ONE Blueprint Assessment', description: 'Investor-ready diagnostic of your business', icon: Shield, autoCheck: () => false },
      { id: 'professional_profile', label: 'Build Comprehensive Professional Profile', description: 'Add credentials, testimonials, and media', icon: Award, autoCheck: () => false },
      { id: 'leadership_defined', label: 'Define Leadership Philosophy & Values', description: 'Crystallize your personal brand', icon: User, autoCheck: () => false },
      { id: 'thought_leadership', label: 'Establish Thought Leadership', description: 'Share expertise through content and ONE TV shows', icon: BookOpen, autoCheck: () => false },
    ],
  },
  {
    number: 5, letter: 'D', name: 'DO', mnemonic: 'Deal Maker U.', icon: Target,
    color: 'from-blue-400 to-blue-500', badgeColor: 'Blue', revenueRange: '$1M – $5M/yr',
    status: 'locked',
    items: [
      { id: 'financial_model', label: 'Access AI-Powered Financial Modeling', description: 'Projections and scenario planning for growth', icon: BarChart3, autoCheck: () => false },
      { id: 'kpi_tracking', label: 'Track KPIs & Milestones on Dashboard', description: 'Monitor your metrics weekly', icon: TrendingUp, autoCheck: () => false },
      { id: 'weekly_checkins', label: 'Get Weekly Check-Ins & Accountability', description: 'Stay on track with structured progress reviews', icon: CheckCircle2, autoCheck: () => false },
      { id: 'fundraising', label: 'Execute Fundraising Strategies', description: 'Work with expert guidance on raising capital', icon: Briefcase, autoCheck: () => false },
    ],
  },
  {
    number: 6, letter: 'G', name: 'GIVE', mnemonic: 'BDFC & Agency', icon: Crown,
    color: 'from-purple-400 to-purple-500', badgeColor: 'Purple (Violet)', revenueRange: '$5M+/yr (BDFC)',
    status: 'locked',
    items: [
      { id: 'mentor_session', label: 'Mentor Emerging Entrepreneurs', description: 'Share your expertise with those coming up behind you', icon: Heart, autoCheck: () => false },
      { id: 'lead_mastermind', label: 'Lead Mastermind Groups & Community Circles', description: 'Facilitate and lead within the network', icon: Users, autoCheck: () => false },
      { id: 'contribute_knowledge', label: 'Contribute to Knowledge Base & Earn Rewards', description: 'Share playbooks and proven strategies', icon: BookOpen, autoCheck: () => false },
      { id: 'become_ambassador', label: 'Become an Ambassador', description: 'Expand your influence across the ecosystem', icon: Award, autoCheck: () => false },
    ],
  },
  {
    number: 7, letter: 'E', name: 'EVERMORE', mnemonic: 'Legacy & Impact', icon: Infinity,
    color: 'from-gray-700 to-black', badgeColor: 'Black', revenueRange: '$10M+ with exit (Invitation Only)',
    status: 'locked',
    items: [
      { id: 'investor_networks', label: 'Access Exclusive Investor Networks & Deal Flow', description: 'Board and advisory opportunities', icon: Briefcase, autoCheck: () => false },
      { id: 'concierge', label: 'White-Glove Concierge Support', description: 'Dedicated support for complex needs', icon: Star, autoCheck: () => false },
      { id: 'board_advisory', label: 'Board & Advisory Opportunities', description: 'Shape companies and industries', icon: Shield, autoCheck: () => false },
      { id: 'legacy_planning', label: 'Legacy & Wealth Preservation Strategies', description: 'Generational wealth and sustained impact', icon: Globe, autoCheck: () => false },
    ],
  },
];

export default function MyChecklist() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState<any>(null);
  const [wallet, setWallet] = useState<any>(null);
  const [assessment, setAssessment] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [expandedStage, setExpandedStage] = useState(1);

  useEffect(() => {
    if (!user?.id) return;
    (async () => {
      const [{ data: pData }, { data: wData }, { data: aData }] = await Promise.all([
        supabase.from('network_profiles')
          .select('canonical_assessment_id, page_ready, has_photo, headline, bio, stripe_account_id, display_name, onboarding_progress, is_certified, is_verified, membership_tier, effective_belt_color, effective_badge_level, display_belt_color, display_badge_level')
          .eq('user_id', user.id).maybeSingle(),
        supabase.from('wallet_balances')
          .select('credits').eq('user_id', user.id).maybeSingle(),
        supabase.from('assessment_data')
          .select('goals_12_months, goals_5_years, current_state_score, vision_score, funding_readiness_score, business_development_score, deal_maker_score')
          .eq('user_id', user.id).order('created_at', { ascending: false }).maybeSingle(),
      ]);
      setProfile(pData);
      setWallet(wData);
      setAssessment(aData);
      setLoading(false);
    })();
  }, [user?.id]);

  const getStageCompletion = (stage: Stage) => {
    if (stage.status === 'locked') return { completed: 0, total: stage.items.length };
    const completed = stage.items.filter(item =>
      item.autoCheck ? item.autoCheck(profile, wallet, assessment) : false
    ).length;
    return { completed, total: stage.items.length };
  };

  if (!user) {
    navigate('/auth');
    return null;
  }

  const isCertified = profile?.is_certified === true;
  const isVerified = profile?.is_verified === true;

  return (
    <div className="min-h-screen bg-background">
      <InnerPageHeader
        title="My Journey"
        subtitle="A BRIDGE — 7 Stages to Success"
        icon={<Rocket className="w-4 h-4 text-primary" />}
      />

      <div className="container mx-auto px-4 py-8 max-w-3xl">
        {/* Certification / Verification Status */}
        <div className="mb-8 p-5 rounded-2xl border bg-card shadow-sm">
          <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-widest mb-4">Your Status</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {/* Certified */}
            <div className={`flex items-center gap-3 p-4 rounded-xl border transition-colors ${
              isCertified ? 'bg-emerald-50 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-800' : 'bg-muted/30 border-border/50'
            }`}>
              {isCertified ? (
                <BadgeCheck className="w-6 h-6 text-emerald-500 flex-shrink-0" />
              ) : (
                <Shield className="w-6 h-6 text-muted-foreground/40 flex-shrink-0" />
              )}
              <div>
                <p className={`text-sm font-semibold ${isCertified ? 'text-emerald-700 dark:text-emerald-400' : 'text-muted-foreground'}`}>
                  {isCertified ? 'Certified ✓' : 'Not Yet Certified'}
                </p>
                <p className="text-xs text-muted-foreground">
                  {isCertified ? 'Full Smart Assessment completed' : 'Complete the $197 Smart Assessment'}
                </p>
              </div>
            </div>
            {/* Verified */}
            <div className={`flex items-center gap-3 p-4 rounded-xl border transition-colors ${
              isVerified ? 'bg-blue-50 dark:bg-blue-950/20 border-blue-200 dark:border-blue-800' : 'bg-muted/30 border-border/50'
            }`}>
              {isVerified ? (
                <FileCheck className="w-6 h-6 text-blue-500 flex-shrink-0" />
              ) : (
                <FileCheck className="w-6 h-6 text-muted-foreground/40 flex-shrink-0" />
              )}
              <div>
                <p className={`text-sm font-semibold ${isVerified ? 'text-blue-700 dark:text-blue-400' : 'text-muted-foreground'}`}>
                  {isVerified ? 'Verified ✓' : 'Not Yet Verified'}
                </p>
                <p className="text-xs text-muted-foreground">
                  {isVerified ? 'Financial documents submitted' : 'Submit financials for verified status'}
                </p>
              </div>
            </div>
          </div>

          {/* Current Badge */}
          {profile && (
            <div className="mt-4 pt-4 border-t border-border/50 flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center">
                <Award className="w-4 h-4 text-primary" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Current Badge</p>
                <p className="text-sm font-semibold capitalize">
                  {profile.display_belt_color || profile.effective_belt_color || 'White'} — {profile.display_badge_level || profile.effective_badge_level || 'Emerging'}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Hero */}
        <div className="text-center mb-10">
          <h2 className="text-2xl font-bold text-foreground mb-2">Your A BRIDGE Journey</h2>
          <p className="text-muted-foreground text-sm max-w-lg mx-auto">
            Get wired up so you can magnetize opportunities — market, sell, learn, earn and grow in the network!
          </p>
        </div>

        {/* Stages */}
        <div className="space-y-4">
          {STAGES.map((stage) => {
            const { completed, total } = getStageCompletion(stage);
            const pct = total > 0 ? Math.round((completed / total) * 100) : 0;
            const isExpanded = expandedStage === stage.number;
            const isLocked = stage.status === 'locked';
            const StageIcon = stage.icon;

            return (
              <motion.div
                key={stage.number}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: stage.number * 0.05 }}
                className={`rounded-2xl border overflow-hidden transition-all ${
                  isLocked ? 'opacity-60 border-border/40' : 'border-border shadow-sm'
                }`}
              >
                {/* Stage Header */}
                <button
                  onClick={() => !isLocked && setExpandedStage(isExpanded ? 0 : stage.number)}
                  className={`w-full flex items-center gap-4 p-5 text-left ${isLocked ? 'cursor-not-allowed' : 'cursor-pointer hover:bg-muted/30'}`}
                >
                  <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${stage.color} flex items-center justify-center flex-shrink-0`}>
                    {isLocked ? (
                      <Lock className="w-4 h-4 text-white" />
                    ) : (
                      <span className="text-white font-bold text-sm">{stage.letter}</span>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs font-bold text-muted-foreground">STAGE {stage.number}</span>
                      <span className="text-xs text-muted-foreground">·</span>
                      <span className="text-xs text-muted-foreground">{stage.mnemonic}</span>
                      <Badge variant="outline" className="text-[10px] px-1.5 py-0 ml-1">
                        {stage.badgeColor} Badge
                      </Badge>
                    </div>
                    <h3 className="text-base font-semibold text-foreground">{stage.name}</h3>
                    <p className="text-xs text-muted-foreground mt-0.5">{stage.revenueRange}</p>
                  </div>
                  <div className="flex items-center gap-3 flex-shrink-0">
                    {!isLocked && (
                      <div className="text-right">
                        <span className="text-xs font-medium text-muted-foreground">{completed}/{total}</span>
                        <div className="w-16 h-1.5 bg-muted rounded-full mt-1 overflow-hidden">
                          <div
                            className={`h-full rounded-full bg-gradient-to-r ${stage.color} transition-all`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    )}
                    {isLocked ? (
                      <Lock className="w-4 h-4 text-muted-foreground" />
                    ) : isExpanded ? (
                      <ChevronDown className="w-4 h-4 text-muted-foreground" />
                    ) : (
                      <ChevronRight className="w-4 h-4 text-muted-foreground" />
                    )}
                  </div>
                </button>

                {/* Expanded Items */}
                {isExpanded && !isLocked && (
                  <div className="px-5 pb-5 space-y-2">
                    {stage.items.map(item => {
                      const done = item.autoCheck ? item.autoCheck(profile, wallet, assessment) : false;
                      const ItemIcon = item.icon;
                      return (
                        <button
                          key={item.id}
                          onClick={() => {
                            if (!done && item.route) {
                              const route = item.id === 'page_live' && profile?.display_name
                                ? `/u/${profile.display_name}` : item.route;
                              navigate(route);
                            }
                          }}
                          className={`w-full flex items-center gap-3 p-3 rounded-xl text-left transition-colors ${
                            done ? 'bg-emerald-50 dark:bg-emerald-950/20' : 'bg-muted/30 hover:bg-muted/60'
                          }`}
                        >
                          {done ? (
                            <CheckCircle2 className="w-5 h-5 text-emerald-500 flex-shrink-0" />
                          ) : (
                            <Circle className="w-5 h-5 text-muted-foreground/40 flex-shrink-0" />
                          )}
                          <div className="flex-1 min-w-0">
                            <p className={`text-sm font-medium ${done ? 'text-muted-foreground line-through' : 'text-foreground'}`}>
                              {item.label}
                            </p>
                            <p className="text-xs text-muted-foreground">{item.description}</p>
                          </div>
                          {!done && item.route && (
                            <ChevronRight className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
