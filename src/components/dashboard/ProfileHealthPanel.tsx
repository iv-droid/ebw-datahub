/**
 * Profile Health & Growth Checklist (Accordion-Based, Badge-Driven)
 * 
 * Purpose: Give every woman a clear, non-overwhelming path to fully activating 
 * her EBW.ONE profile, earnings potential, leadership opportunities, and long-term growth.
 * 
 * Owned by: Alexandra (Profile Builder)
 * Narrated by: ONE Command Center
 * 
 * 9 Sections per spec:
 * 1. Basic Profile (Foundation)
 * 2. Assessments & Readiness
 * 3. Earnings System (Stripe + Wise)
 * 4. Opportunities (ONE Board/TV)
 * 5. Invitations (upload, dedupe, credit, confirm)
 * 6. Maximize Profile (website, API, affiliate)
 * 7. Understanding the 7-Step A BRIDGE System
 * 8. Growth Exploration
 * 9. Leadership, Service & Giving Back
 */

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  User, Award, DollarSign, Sparkles, Upload, Rocket, 
  BookOpen, Target, Heart, ChevronDown, CheckCircle2, 
  Circle, Lock, Info, ExternalLink, Badge as BadgeIcon,
  Calendar, Globe, Video, Users, Star
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import type { ProfileHealthChecklist } from '@/types/onboarding';

interface ProfileHealthPanelProps {
  checklist: ProfileHealthChecklist;
  hasLiteAssessment: boolean;
  hasFullAssessment: boolean;
  onItemClick?: (sectionId: string, itemId: string) => void;
  isCompact?: boolean; // For complete users - show compact version
  className?: string;
}

interface ChecklistSection {
  id: keyof ProfileHealthChecklist;
  label: string;
  icon: React.ReactNode;
  status: 'required' | 'progressive' | 'optional' | 'educational';
  gated?: boolean;
  gateMessage?: string;
  whyItMatters: string;
  items: {
    id: string;
    label: string;
    description?: string;
    requiresNote?: string;
    isBadge?: boolean;
    comingSoon?: boolean; // Items not yet built
  }[];
}

// 9 sections matching the spec exactly
// Updated with unified checklist: FREE users get basic ONE Board listing
const SECTIONS: ChecklistSection[] = [
  {
    id: 'basic_profile',
    label: 'Basic Profile (Foundation)',
    icon: <User className="w-4 h-4" />,
    status: 'required',
    whyItMatters: 'This helps EBW.ONE match you to the right opportunities, people, and resources.',
    items: [
      { id: 'name', label: 'Profile details', description: 'Name, business, location, role' },
      { id: 'lite_assessment', label: 'Lite Assessment completed', isBadge: true },
      { id: 'photo_bio', label: 'Profile photo & bio' },
      { id: 'business_category', label: 'Business category & goals' },
      { id: 'gift_card_redeemed', label: 'Redeem BANXX gift card (if you have one)', description: 'Bonus credits for you' },
    ],
  },
  {
    id: 'assessments',
    label: 'Assessments & Readiness',
    icon: <Award className="w-4 h-4" />,
    status: 'progressive',
    whyItMatters: 'The more we understand your business, the better we can curate capital, contracts, and growth paths for you.',
    items: [
      { id: 'lite_assessment_badge', label: 'Lite Assessment Badge', isBadge: true, description: 'Required for most features' },
      { id: 'full_assessment_badge', label: 'Full Assessment / ONE Blueprint', isBadge: true, description: 'Enables deeper curation & faster growth' },
      { id: 'results_reviewed', label: 'Review results & recommendations' },
    ],
  },
  {
    id: 'earnings_system',
    label: 'Earnings System (Stripe + Wise)',
    icon: <DollarSign className="w-4 h-4" />,
    status: 'optional',
    gated: true,
    gateMessage: 'Complete Lite Assessment to unlock',
    whyItMatters: 'This enables you to earn through EBW.ONE opportunities, partnerships, and referrals — globally.',
    items: [
      { id: 'session_rate', label: 'Set your session rate', description: 'What you charge per 15-minute session' },
      { id: 'stripe_setup', label: 'Set up Stripe', description: 'Accept payments (80% to you, 20% platform)' },
      { id: 'wise_connected', label: 'Connect Wise', description: 'Coming March 2026', comingSoon: true },
      { id: 'payout_preferences', label: 'Confirm payout preferences' },
      { id: 'fee_structure_reviewed', label: 'Review EBW Guarantee + 20% platform fee' },
    ],
  },
  {
    id: 'opportunities',
    label: 'Opportunities (ONE Board + ONE TV)',
    icon: <Sparkles className="w-4 h-4" />,
    status: 'optional',
    gated: true,
    gateMessage: 'Complete Lite Assessment to unlock',
    whyItMatters: 'Visibility creates opportunity. These features help amplify your voice and business.',
    items: [
      { id: 'oneboard_requested', label: 'List on The ONE Board', description: 'FREE = basic listing, PAID = priority SEO' },
      { id: 'onetv_requested', label: 'Request to host ONE TV show', description: 'Paid members only, 30+ days recommended' },
      { id: 'events_rsvp', label: 'RSVP to upcoming EBW events', description: 'Coming soon', comingSoon: true },
    ],
  },
  {
    id: 'invitations',
    label: 'Invitations & Referrals',
    icon: <Upload className="w-4 h-4" />,
    status: 'optional',
    whyItMatters: 'Grow your network while earning — 20% commission year 1, 2% lifetime (mailbox money!).',
    items: [
      { id: 'referral_link_shared', label: 'Share your unique referral link', description: '+10 credits per signup, 20% commission' },
      { id: 'list_uploaded', label: 'Upload invitation list', description: 'CSV or manual entry with dedupe' },
      { id: 'letter_confirmed', label: 'Provide invite letter copy', description: 'Personalized email content' },
      { id: 'emails_sent', label: 'Confirm send & track credits', description: 'Coming soon', comingSoon: true },
    ],
  },
  {
    id: 'maximize_profile',
    label: 'Maximize Profile (Website + API)',
    icon: <Rocket className="w-4 h-4" />,
    status: 'optional',
    gated: true,
    gateMessage: 'Complete Lite Assessment to unlock',
    whyItMatters: 'This is where EBW.ONE becomes your growth partner — not just a platform.',
    items: [
      { id: 'landing_pages', label: 'Build landing pages with EBW.ONE', description: 'Coming soon', comingSoon: true },
      { id: 'campaigns', label: 'Launch campaigns', description: 'Coming soon', comingSoon: true },
      { id: 'website_integration', label: 'Create or upgrade website', description: 'Coming soon', comingSoon: true },
      { id: 'affiliate_api', label: 'Enable affiliate API connection', description: 'Track referrals from your website' },
      { id: 'audience_connected', label: 'Connect existing audience/network', description: 'Coming soon', comingSoon: true },
      { id: 'personal_ai_agent', label: 'Create your personal AI agent', description: 'Works while you sleep — coming soon', comingSoon: true },
    ],
  },
  {
    id: 'abridge_system',
    label: 'Understanding the 7-Step A BRIDGE System',
    icon: <BookOpen className="w-4 h-4" />,
    status: 'educational',
    whyItMatters: 'This system is the backbone of how EBW.ONE helps women grow sustainably.',
    items: [
      { id: 'overview_read', label: 'Read overview or watch videos', description: 'Educational content' },
      { id: 'understanding_confirmed', label: 'Confirm understanding' },
      { id: 'university_progress', label: 'Progress through University levels', description: 'L1-2 free, L3-7 paid (gates Q2 2026)' },
    ],
  },
  {
    id: 'growth_exploration',
    label: 'Growth Exploration',
    icon: <Target className="w-4 h-4" />,
    status: 'optional',
    whyItMatters: 'EBW.ONE meets you where you are — and helps you go as far as you want.',
    items: [
      { id: 'discover_explored', label: 'Explore /Discover' },
      { id: 'dashboard_explored', label: 'Explore /Dashboard' },
      { id: 'agents_reviewed', label: 'Review agents, tools, and pathways' },
      { id: 'growth_goal_set', label: 'Set next growth goal' },
      { id: 'mailbox_calculator', label: 'Calculate your mailbox money potential' },
    ],
  },
  {
    id: 'leadership',
    label: 'Leadership, Service & Giving Back',
    icon: <Heart className="w-4 h-4" />,
    status: 'optional',
    whyItMatters: "Leadership isn't just about growth — it's about impact.",
    items: [
      { id: 'ambassador_interest', label: 'Interest in becoming an EBW Ambassador', description: 'Coming soon', comingSoon: true },
      { id: 'chapter_interest', label: 'Interest in Chapter Leadership', description: 'Coming soon', comingSoon: true },
      { id: 'foundation_volunteer', label: 'Volunteer with EBW Foundation (501c3)', description: 'Coming soon', comingSoon: true },
    ],
  },
];

const STATUS_BADGES: Record<string, { label: string; variant: 'default' | 'secondary' | 'outline' }> = {
  required: { label: 'Required', variant: 'default' },
  progressive: { label: 'Progressive', variant: 'secondary' },
  optional: { label: 'Optional', variant: 'outline' },
  educational: { label: 'Learn', variant: 'outline' },
};

export function ProfileHealthPanel({
  checklist,
  hasLiteAssessment,
  hasFullAssessment,
  onItemClick,
  isCompact = false,
  className,
}: ProfileHealthPanelProps) {
  const navigate = useNavigate();
  const [expandedSection, setExpandedSection] = useState<string | null>(
    isCompact ? null : 'basic_profile'
  );

  // Calculate overall progress
  const totalItems = SECTIONS.reduce((acc, section) => acc + section.items.length, 0);
  const completedItems = SECTIONS.reduce((acc, section) => {
    const sectionData = checklist[section.id] as Record<string, boolean>;
    return acc + Object.values(sectionData || {}).filter(Boolean).length;
  }, 0);
  const progressPercent = Math.round((completedItems / totalItems) * 100);

  // Get recommended next section
  const getNextRecommendedSection = () => {
    for (const section of SECTIONS) {
      const sectionData = checklist[section.id] as Record<string, boolean>;
      const isGated = section.gated && !hasLiteAssessment;
      if (isGated) continue;
      
      const hasIncomplete = Object.values(sectionData || {}).some(v => !v);
      if (hasIncomplete) return section.id;
    }
    return null;
  };

  const recommendedSection = getNextRecommendedSection();

  const toggleSection = (sectionId: string) => {
    setExpandedSection(prev => prev === sectionId ? null : sectionId);
  };

  // Route map for each item
  const ITEM_ROUTES: Record<string, string> = {
    // Basic Profile
    name: '/builder',
    lite_assessment: '/builder',
    photo_bio: '/builder',
    business_category: '/builder',
    gift_card_redeemed: '/dashboard',
    // Assessments
    lite_assessment_badge: '/builder',
    full_assessment_badge: '/builder',
    results_reviewed: '/builder',
    // Earnings System
    session_rate: '/wallet?tab=stripe',
    stripe_setup: '/wallet?tab=stripe',
    payout_preferences: '/wallet?tab=stripe',
    fee_structure_reviewed: '/wallet',
    // Opportunities
    oneboard_requested: '/experts',
    onetv_requested: '/events',
    events_rsvp: '/events',
    // Invitations & Referrals
    referral_link_shared: '/wallet?tab=affiliate',
    list_uploaded: '/wallet?tab=affiliate',
    letter_confirmed: '/wallet?tab=affiliate',
    // Maximize Profile
    affiliate_api: '/wallet?tab=affiliate',
    // A BRIDGE System
    overview_read: '/a-bridge',
    understanding_confirmed: '/a-bridge',
    university_progress: '/university',
    // Growth Exploration
    discover_explored: '/experts',
    dashboard_explored: '/dashboard',
    agents_reviewed: '/agents',
    growth_goal_set: '/earn',
    mailbox_calculator: '/earn',
  };

  // Handle item click - navigate to the correct route
  const handleItemClick = (sectionId: string, itemId: string, comingSoon?: boolean) => {
    if (comingSoon) return;
    
    const route = ITEM_ROUTES[itemId];
    if (route) {
      navigate(route);
    } else {
      onItemClick?.(sectionId, itemId);
    }
  };

  // Compact mode for complete users - shows summary + key integrations
  if (isCompact) {
    return (
      <TooltipProvider>
        <div className={cn("bg-card rounded-xl border shadow-sm", className)}>
          {/* Compact Header */}
          <div className="p-4 bg-gradient-to-r from-emerald-500/10 to-primary/10">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                <h3 className="font-display font-semibold text-foreground">
                  Profile & Growth
                </h3>
              </div>
              <Badge variant="default" className="bg-emerald-500 text-xs">
                {progressPercent}% Complete
              </Badge>
            </div>
            
            {/* Badges Row */}
            <div className="flex items-center gap-2">
              {hasLiteAssessment && (
                <Badge variant="outline" className="text-xs border-emerald-500 text-emerald-600">
                  <BadgeIcon className="w-3 h-3 mr-1" />
                  Lite Assessment ✓
                </Badge>
              )}
              {hasFullAssessment && (
                <Badge variant="outline" className="text-xs border-amber-500 text-amber-600">
                  <Award className="w-3 h-3 mr-1" />
                  ONE Blueprint ✓
                </Badge>
              )}
            </div>
          </div>

          {/* Quick Actions for Complete Users */}
          <div className="p-4 space-y-2">
            <p className="text-xs text-muted-foreground mb-3">
              Continue growing with these optional upgrades:
            </p>
            
            {/* Key integrations/upgrades shown as quick links */}
            {[
              { id: 'stripe_setup', label: 'Stripe Setup', icon: <DollarSign className="w-3 h-3" />, section: 'earnings_system', route: '/wallet?tab=stripe' },
              { id: 'oneboard_requested', label: 'ONE Board', icon: <Users className="w-3 h-3" />, section: 'opportunities', route: '/osn' },
              { id: 'onetv_requested', label: 'ONE TV', icon: <Video className="w-3 h-3" />, section: 'opportunities', route: '/osn' },
            ].map((item) => {
              const sectionData = checklist[item.section as keyof ProfileHealthChecklist] as Record<string, boolean>;
              const isComplete = sectionData?.[item.id] ?? false;
              
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    if (item.route) {
                      navigate(item.route);
                    } else {
                      handleItemClick(item.section, item.id);
                    }
                  }}
                  className={cn(
                    "w-full flex items-center gap-2 p-2 rounded-lg text-left transition-colors text-sm",
                    "hover:bg-muted/50",
                    isComplete && "opacity-50"
                  )}
                >
                  {isComplete ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                  ) : (
                    <div className="w-4 h-4 rounded-full border-2 border-primary/30 flex items-center justify-center flex-shrink-0">
                      {item.icon}
                    </div>
                  )}
                  <span className={isComplete ? "line-through text-muted-foreground" : ""}>
                    {item.label}
                  </span>
                  {!isComplete && <ExternalLink className="w-3 h-3 ml-auto text-muted-foreground" />}
                </button>
              );
            })}

            {/* Expand to full view */}
            <Button
              variant="ghost"
              size="sm"
              className="w-full mt-2 text-xs"
              onClick={() => toggleSection('basic_profile')}
            >
              View Full Checklist
              <ChevronDown className="w-3 h-3 ml-1" />
            </Button>
          </div>
        </div>
      </TooltipProvider>
    );
  }

  return (
    <TooltipProvider>
      <div className={cn("bg-card rounded-xl border shadow-sm", className)}>
        {/* Header */}
        <div className="p-4 border-b bg-gradient-to-r from-primary/5 to-primary/10">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h3 className="font-display font-semibold text-foreground">
                Profile Health & Growth
              </h3>
              <p className="text-xs text-muted-foreground">
                Your personalized path to full activation
              </p>
            </div>
          </div>
          
          {/* Progress Bar */}
          <div className="space-y-1">
            <div className="flex items-center justify-between text-xs">
              <span className="text-muted-foreground">Overall Progress</span>
              <span className="font-medium text-primary">{progressPercent}%</span>
            </div>
            <Progress value={progressPercent} className="h-2" />
          </div>

          {/* Badges Row */}
          <div className="flex items-center gap-2 mt-3">
            <Badge 
              variant={hasLiteAssessment ? "default" : "outline"} 
              className={cn(
                "text-xs",
                hasLiteAssessment && "bg-emerald-500 hover:bg-emerald-600"
              )}
            >
              <BadgeIcon className="w-3 h-3 mr-1" />
              Lite Assessment {hasLiteAssessment ? '✓' : 'Required'}
            </Badge>
            {hasFullAssessment && (
              <Badge variant="default" className="text-xs bg-amber-500 hover:bg-amber-600">
                <Award className="w-3 h-3 mr-1" />
                ONE Blueprint
              </Badge>
            )}
          </div>
        </div>

        {/* Accordion Sections - All 9 */}
        <div className="divide-y">
          {SECTIONS.map((section) => {
            const sectionData = checklist[section.id] as Record<string, boolean>;
            const completedCount = Object.values(sectionData || {}).filter(Boolean).length;
            const totalCount = section.items.length;
            const isComplete = completedCount === totalCount;
            const isExpanded = expandedSection === section.id;
            const isGated = section.gated && !hasLiteAssessment;
            const isRecommended = section.id === recommendedSection;

            return (
              <div key={section.id} className={cn(
                "transition-colors",
                isRecommended && "bg-primary/5"
              )}>
                {/* Section Header */}
                <button
                  onClick={() => !isGated && toggleSection(section.id)}
                  disabled={isGated}
                  className={cn(
                    "w-full p-4 flex items-center gap-3 text-left transition-colors",
                    !isGated && "hover:bg-muted/50",
                    isGated && "opacity-60 cursor-not-allowed"
                  )}
                >
                  <div className={cn(
                    "p-2 rounded-lg",
                    isComplete 
                      ? "bg-emerald-100 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400" 
                      : isGated 
                        ? "bg-muted text-muted-foreground"
                        : "bg-primary/10 text-primary"
                  )}>
                    {isGated ? <Lock className="w-4 h-4" /> : section.icon}
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className={cn(
                        "font-medium text-sm truncate",
                        isComplete && "text-emerald-600 dark:text-emerald-400"
                      )}>
                        {section.label}
                      </span>
                      {isRecommended && !isComplete && (
                        <Badge variant="secondary" className="text-[10px] px-1.5 py-0">
                          Next
                        </Badge>
                      )}
                    </div>
                    {isGated && (
                      <p className="text-xs text-muted-foreground">{section.gateMessage}</p>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-xs text-muted-foreground">
                      {completedCount}/{totalCount}
                    </span>
                    <Badge {...STATUS_BADGES[section.status]} className="text-[10px]">
                      {STATUS_BADGES[section.status].label}
                    </Badge>
                    {!isGated && (
                      <ChevronDown className={cn(
                        "w-4 h-4 text-muted-foreground transition-transform",
                        isExpanded && "rotate-180"
                      )} />
                    )}
                  </div>
                </button>

                {/* Section Content */}
                <AnimatePresence>
                  {isExpanded && !isGated && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className="overflow-hidden"
                    >
                      <div className="px-4 pb-4 space-y-3">
                        {/* Why it matters */}
                        <div className="p-3 bg-muted/50 rounded-lg text-xs text-muted-foreground italic">
                          {section.whyItMatters}
                        </div>

                        {/* Checklist Items */}
                        <div className="space-y-2">
                          {section.items.map((item) => {
                            const itemKey = item.id as keyof typeof sectionData;
                            const isItemComplete = sectionData?.[itemKey] ?? false;

                            return (
                              <button
                                key={item.id}
                                onClick={() => handleItemClick(section.id, item.id, item.comingSoon)}
                                disabled={item.comingSoon}
                                className={cn(
                                  "w-full flex items-start gap-2 p-2 rounded-lg text-left transition-colors",
                                  item.comingSoon 
                                    ? "opacity-60 cursor-not-allowed" 
                                    : "hover:bg-muted/50",
                                  isItemComplete && "bg-emerald-50/50 dark:bg-emerald-900/10"
                                )}
                              >
                                {isItemComplete ? (
                                  <CheckCircle2 className="w-4 h-4 mt-0.5 text-emerald-500 flex-shrink-0" />
                                ) : (
                                  <Circle className="w-4 h-4 mt-0.5 text-muted-foreground/50 flex-shrink-0" />
                                )}
                                <div className="flex-1 min-w-0">
                                  <div className="flex items-center gap-1.5">
                                    <span className={cn(
                                      "text-sm",
                                      isItemComplete ? "text-emerald-700 dark:text-emerald-300" : "text-foreground"
                                    )}>
                                      {item.label}
                                    </span>
                                    {item.isBadge && (
                                      <BadgeIcon className="w-3 h-3 text-amber-500" />
                                    )}
                                    {item.comingSoon && (
                                      <Badge variant="outline" className="text-[9px] px-1 py-0">
                                        Soon
                                      </Badge>
                                    )}
                                    {item.requiresNote && (
                                      <Tooltip>
                                        <TooltipTrigger asChild>
                                          <Info className="w-3 h-3 text-amber-500 cursor-help" />
                                        </TooltipTrigger>
                                        <TooltipContent className="text-xs max-w-[200px]">
                                          {item.requiresNote}
                                        </TooltipContent>
                                      </Tooltip>
                                    )}
                                  </div>
                                  {item.description && (
                                    <p className="text-xs text-muted-foreground">{item.description}</p>
                                  )}
                                </div>
                                {!item.comingSoon && (
                                  <ExternalLink className="w-3 h-3 text-muted-foreground/50 mt-1" />
                                )}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>

        {/* Footer CTA */}
        <div className="p-4 border-t bg-muted/30">
          <p className="text-xs text-center text-muted-foreground">
            Click any item to have <span className="font-medium text-primary">Alexandra</span> guide you through it
          </p>
        </div>
      </div>
    </TooltipProvider>
  );
}