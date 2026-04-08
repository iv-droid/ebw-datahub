import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Sparkles, 
  Share2, 
  BookOpen, 
  Users, 
  Award, 
  ShoppingBag,
  MessageSquare,
  Calendar,
  UserCheck,
  Star,
  Target,
  Flame,
  Trophy,
  Video,
  LogIn,
  Zap,
  TrendingUp,
  Crown
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useCredits, CREDIT_COSTS, CreditAction } from "@/hooks/useCredits";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

interface EarnOption {
  icon: React.ReactNode;
  title: string;
  credits: string;
  description: string;
  color: string;
  frequency: string;
  claimType: 'auto' | 'manual';
}

interface SpendOption {
  icon: React.ReactNode;
  title: string;
  cost: number;
  description: string;
}

// Default earn options - will be enhanced with dynamic values
const getEarnOptions = (earnConfig: Record<string, number>): EarnOption[] => [
  // One-time bonuses (auto-claimed)
  {
    icon: <Award className="h-4 w-4" />,
    title: "Account Setup",
    credits: `+${earnConfig.signup || 50}`,
    description: "Complete your BANXX setup",
    color: "text-primary",
    frequency: "One-time",
    claimType: 'auto',
  },
  {
    icon: <BookOpen className="h-4 w-4" />,
    title: "Lite Assessment",
    credits: `+${earnConfig.lite_assessment || 25}`,
    description: "Quick badge assessment",
    color: "text-blue-500",
    frequency: "One-time",
    claimType: 'auto',
  },
  {
    icon: <Target className="h-4 w-4" />,
    title: "Full Assessment",
    credits: `+${earnConfig.full_assessment || 50}`,
    description: "Comprehensive evaluation",
    color: "text-emerald-500",
    frequency: "One-time",
    claimType: 'auto',
  },
  // Engagement-based (manual claim - gamified!)
  {
    icon: <LogIn className="h-4 w-4" />,
    title: "Daily Login",
    credits: `+${earnConfig.daily_login || 5}`,
    description: "Come back each day",
    color: "text-amber-500",
    frequency: "Daily",
    claimType: 'manual',
  },
  {
    icon: <MessageSquare className="h-4 w-4" />,
    title: "Chat with Mentor IV",
    credits: `+${earnConfig.mentor_chat || 2}`,
    description: "AI coaching session",
    color: "text-purple-500",
    frequency: "Per chat",
    claimType: 'manual',
  },
  {
    icon: <Video className="h-4 w-4" />,
    title: "Watch Learning Video",
    credits: `+${earnConfig.video_watch || 5}`,
    description: "Complete training content",
    color: "text-red-500",
    frequency: "Per video",
    claimType: 'manual',
  },
  {
    icon: <Calendar className="h-4 w-4" />,
    title: "Attend Live Session",
    credits: `+${earnConfig.session_attended || 15}`,
    description: "Join a ONE TV event",
    color: "text-teal-500",
    frequency: "Per event",
    claimType: 'manual',
  },
  {
    icon: <UserCheck className="h-4 w-4" />,
    title: "First Connection",
    credits: `+${earnConfig.first_connection || 10}`,
    description: "Connect with a member",
    color: "text-indigo-500",
    frequency: "One-time",
    claimType: 'manual',
  },
  {
    icon: <Star className="h-4 w-4" />,
    title: "Leave Testimonial",
    credits: `+${earnConfig.testimonial || 25}`,
    description: "Share your experience",
    color: "text-yellow-500",
    frequency: "One-time",
    claimType: 'manual',
  },
  {
    icon: <Flame className="h-4 w-4" />,
    title: "Weekly Streak",
    credits: `+${earnConfig.weekly_streak || 25}`,
    description: "7 days active",
    color: "text-orange-500",
    frequency: "Weekly",
    claimType: 'manual',
  },
  {
    icon: <Trophy className="h-4 w-4" />,
    title: "Milestone Badge",
    credits: `+${earnConfig.milestone_badge || 50}`,
    description: "Unlock achievements",
    color: "text-rose-500",
    frequency: "Per badge",
    claimType: 'manual',
  },
  // Referral-based (manual claim)
  {
    icon: <Share2 className="h-4 w-4" />,
    title: "Referral Click",
    credits: `+${earnConfig.referral_click || 1}`,
    description: "Someone clicks your link",
    color: "text-cyan-500",
    frequency: "Per click",
    claimType: 'manual',
  },
  {
    icon: <Users className="h-4 w-4" />,
    title: "Referral Sign-up",
    credits: `+${earnConfig.referral_signup || 10}`,
    description: "New member joins",
    color: "text-green-500",
    frequency: "Per signup",
    claimType: 'manual',
  },
  {
    icon: <ShoppingBag className="h-4 w-4" />,
    title: "Marketplace Sales",
    credits: "10%",
    description: "Credits back on sales",
    color: "text-pink-500",
    frequency: "Per sale",
    claimType: 'manual',
  },
];

// SpendOption interface
interface SpendOption {
  icon: React.ReactNode;
  title: string;
  cost: number;
  description: string;
}

export const EarnMoreCard = () => {
  const navigate = useNavigate();
  const { credits, checkAndPrompt, getCost } = useCredits();

  // Fetch earn config from ecosystem_config
  const { data: earnConfig } = useQuery({
    queryKey: ["credit-earn-config"],
    queryFn: async () => {
      const { data } = await supabase
        .from("ecosystem_config")
        .select("config_key, config_value")
        .like("config_key", "credit_award_%");
      
      const config: Record<string, number> = {};
      data?.forEach(item => {
        const val = item.config_value as { amount?: number };
        const key = item.config_key.replace("credit_award_", "");
        config[key] = val?.amount ?? 0;
      });
      return config;
    },
    staleTime: 5 * 60 * 1000,
  });

  const earnOptions = getEarnOptions(earnConfig || {});
  const autoClaimOptions = earnOptions.filter(o => o.claimType === 'auto');
  const manualClaimOptions = earnOptions.filter(o => o.claimType === 'manual');

  // Get spend options with dynamic costs
  const spendOptions: SpendOption[] = [
    {
      icon: <MessageSquare className="h-4 w-4" />,
      title: "AI Chat",
      cost: getCost("ai_chat"),
      description: "Talk to Mentor IV",
    },
    {
      icon: <Users className="h-4 w-4" />,
      title: "Connection Request",
      cost: getCost("connection_request"),
      description: "Connect with members",
    },
    {
      icon: <TrendingUp className="h-4 w-4" />,
      title: "Profile Boost",
      cost: getCost("profile_boost"),
      description: "Get featured visibility",
    },
    {
      icon: <Calendar className="h-4 w-4" />,
      title: "Premium Events",
      cost: getCost("event_access"),
      description: "Access exclusive sessions",
    },
    {
      icon: <Crown className="h-4 w-4" />,
      title: "Investor Intro",
      cost: getCost("investor_intro"),
      description: "Curated introductions",
    },
  ];

  const handleSpendAction = (action: CreditAction, label: string) => {
    checkAndPrompt(action, label);
  };

  return (
    <Card className="bg-gradient-to-br from-primary/5 to-primary/10 border-primary/20">
      <CardHeader>
        <CardTitle className="text-lg flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-primary" />
          Ways to Earn Credits
        </CardTitle>
        <div className="flex items-center justify-between mt-2">
          <p className="text-xs text-muted-foreground">
            Credits unlock capabilities and access
          </p>
          <Badge variant="outline" className="text-xs">
            <Zap className="h-3 w-3 mr-1" />
            {credits} available
          </Badge>
        </div>
        
        {/* Low balance teaching prompt */}
        {credits < 20 && (
          <div className="mt-2 p-2 bg-accent/50 border border-accent rounded-lg">
            <p className="text-xs text-accent-foreground font-medium">
              ⚡ Need more credits? Complete actions below to earn, or upgrade your tier for monthly allocations.
            </p>
          </div>
        )}
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Credit Spending Section - NEW */}
        <div>
          <p className="text-xs font-semibold text-muted-foreground mb-2 uppercase tracking-wide">
            ⚡ Use Credits For
          </p>
          <div className="grid grid-cols-2 gap-2">
            {spendOptions.map((option, index) => {
              const canAfford = credits >= option.cost;
              return (
                <button
                  key={index}
                  onClick={() => handleSpendAction(
                    Object.keys(CREDIT_COSTS).find(
                      key => CREDIT_COSTS[key as keyof typeof CREDIT_COSTS] === option.cost
                    ) as keyof typeof CREDIT_COSTS,
                    option.title
                  )}
                  className={`p-2 rounded-lg text-left transition-all ${
                    canAfford 
                      ? "bg-background/50 hover:bg-background hover:border-primary/30 border border-transparent" 
                      : "bg-muted/30 opacity-60"
                  }`}
                >
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-primary">{option.icon}</span>
                    <span className="text-xs font-medium">{option.title}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] text-muted-foreground">{option.description}</span>
                    <Badge variant={canAfford ? "secondary" : "destructive"} className="text-[10px] px-1">
                      {option.cost}
                    </Badge>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Auto-claimed section */}
        <div>
          <p className="text-xs font-semibold text-muted-foreground mb-2 uppercase tracking-wide">
            ✨ Instant Credits (Auto-claimed)
          </p>
          <div className="space-y-2">
            {autoClaimOptions.map((option, index) => (
              <div
                key={index}
                className="flex items-center justify-between p-3 rounded-lg bg-background/50 hover:bg-background transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className={option.color}>{option.icon}</div>
                  <div>
                    <p className="text-sm font-medium">{option.title}</p>
                    <p className="text-xs text-muted-foreground">{option.description}</p>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-sm font-bold text-primary">{option.credits}</span>
                  <Badge variant="outline" className="ml-2 text-[10px]">
                    {option.frequency}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Manual claim section */}
        <div>
          <p className="text-xs font-semibold text-muted-foreground mb-2 uppercase tracking-wide">
            🎮 Engagement Credits (Claim to Redeem)
          </p>
          <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1">
            {manualClaimOptions.map((option, index) => (
              <div
                key={index}
                className="flex items-center justify-between p-3 rounded-lg bg-background/50 hover:bg-background transition-colors border border-transparent hover:border-primary/20"
              >
                <div className="flex items-center gap-3">
                  <div className={option.color}>{option.icon}</div>
                  <div>
                    <p className="text-sm font-medium">{option.title}</p>
                    <p className="text-xs text-muted-foreground">{option.description}</p>
                  </div>
                </div>
                <div className="text-right flex items-center gap-2">
                  <span className="text-sm font-bold text-primary">{option.credits}</span>
                  <Badge variant="secondary" className="text-[10px]">
                    {option.frequency}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="pt-4 space-y-2 border-t border-border/50">
          <Button className="w-full" onClick={() => navigate("/assessment")}>
            Take Full Assessment (+50 credits)
          </Button>
          <p className="text-xs text-center text-muted-foreground">
            Active members can earn enough credits to never pay — only earn!
          </p>
        </div>
      </CardContent>
    </Card>
  );
};
