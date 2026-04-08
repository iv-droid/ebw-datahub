/**
 * SimpleDashboard
 * 
 * Daily Member Hub focused on:
 * - Daily orientation, connection, preparation
 * - Member tools (Profile, BANXX, Stripe, Affiliate)
 * - What's Opening Next timeline
 * - AI Team preview
 * - Member Benefits preview
 */

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { BadgeDisplay } from '@/components/BadgeDisplay';
import { getBadgeLabel, type EntrepreneurType, type RevenueLevel } from '@/lib/badgeUtils';
import { GiftCardRedemptionModal } from '@/components/GiftCardRedemptionModal';
import {
  User,
  Wallet,
  CreditCard,
  Share2,
  Calendar,
  Users,
  Tv,
  ShoppingBag,
  Calculator,
  ExternalLink,
  ArrowLeft,
  Gift,
  Mail,
  LogOut,
  CheckCircle2,
  Clock,
  Sparkles,
  Search,
  Bot,
  Heart,
  Compass,
  Handshake,
} from 'lucide-react';
import { cn } from '@/lib/utils';

type FeatureStatus = 'available' | 'limited' | 'coming_march' | 'coming_april';

interface ActionCardProps {
  icon: React.ElementType;
  title: string;
  description: string;
  status: FeatureStatus;
  subtext?: string;
  onClick?: () => void;
  externalUrl?: string;
  highlight?: boolean;
}

const StatusBadge = ({ status }: { status: FeatureStatus }) => {
  switch (status) {
    case 'available':
      return (
        <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200 text-xs">
          <CheckCircle2 className="w-3 h-3 mr-1" />
          Available Now
        </Badge>
      );
    case 'limited':
      return (
        <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200 text-xs">
          <Sparkles className="w-3 h-3 mr-1" />
          Limited Access
        </Badge>
      );
    case 'coming_march':
      return (
        <Badge variant="outline" className="bg-amber-50 text-amber-700 border-amber-200 text-xs">
          <Clock className="w-3 h-3 mr-1" />
          Coming March 2026
        </Badge>
      );
    case 'coming_april':
      return (
        <Badge variant="outline" className="bg-purple-50 text-purple-700 border-purple-200 text-xs">
          <Clock className="w-3 h-3 mr-1" />
          Full Access April 2026
        </Badge>
      );
    default:
      return null;
  }
};

const ActionCard = ({ 
  icon: Icon, 
  title, 
  description, 
  status, 
  subtext,
  onClick, 
  externalUrl,
  highlight 
}: ActionCardProps) => {
  const handleClick = () => {
    if (externalUrl) {
      window.open(externalUrl, '_blank', 'noopener,noreferrer');
    } else if (onClick) {
      onClick();
    }
  };

  // March 2026 features are now live — only disable future items
  const isDisabled = status === 'coming_april';

  return (
    <Card 
      className={cn(
        "transition-all duration-200 cursor-pointer group",
        highlight && "ring-2 ring-primary/20 bg-primary/5",
        isDisabled ? "opacity-75" : "hover:shadow-md hover:scale-[1.01]"
      )}
      onClick={isDisabled ? undefined : handleClick}
    >
      <CardContent className="p-5">
        <div className="flex items-start justify-between mb-3">
          <div className={cn(
            "p-2.5 rounded-lg",
            highlight ? "bg-primary/20" : "bg-muted"
          )}>
            <Icon className={cn(
              "w-5 h-5",
              highlight ? "text-primary" : "text-foreground"
            )} />
          </div>
          <StatusBadge status={status} />
        </div>
        <h3 className="font-semibold text-base mb-1.5">{title}</h3>
        <p className="text-sm text-muted-foreground leading-relaxed">{description}</p>
        {subtext && (
          <p className="text-xs text-muted-foreground mt-2 italic">{subtext}</p>
        )}
        {externalUrl && !isDisabled && (
          <div className="mt-3 flex items-center gap-1 text-sm text-primary font-medium">
            Open <ExternalLink className="w-3 h-3" />
          </div>
        )}
        {onClick && !isDisabled && !externalUrl && (
          <div className="mt-3 flex items-center gap-1 text-sm text-primary font-medium">
            Explore →
          </div>
        )}
      </CardContent>
    </Card>
  );
};

// Focus card for the daily focus section
interface FocusCardProps {
  icon: React.ElementType;
  title: string;
  description: string;
  onClick: () => void;
}

const FocusCard = ({ icon: Icon, title, description, onClick }: FocusCardProps) => (
  <Card 
    className="transition-all duration-200 cursor-pointer hover:shadow-md hover:scale-[1.01] bg-white/80 backdrop-blur-sm border-gray-200"
    onClick={onClick}
  >
    <CardContent className="p-5">
      <div className="flex items-start gap-4">
        <div className="p-2.5 rounded-lg bg-primary/10">
          <Icon className="w-5 h-5 text-primary" />
        </div>
        <div>
          <h3 className="font-semibold text-base mb-1">{title}</h3>
          <p className="text-sm text-muted-foreground">{description}</p>
        </div>
      </div>
    </CardContent>
  </Card>
);

export function SimpleDashboard() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const [showGiftCardModal, setShowGiftCardModal] = useState(false);

  // Fetch user's name
  const { data: profile } = useQuery({
    queryKey: ['profile-name', user?.id],
    queryFn: async () => {
      if (!user?.id) return null;
      const { data } = await supabase
        .from('profiles')
        .select('full_name')
        .eq('id', user.id)
        .maybeSingle();
      return data;
    },
    enabled: !!user?.id,
  });

  // Fetch wallet balance
  const { data: wallet } = useQuery({
    queryKey: ['wallet-balance', user?.id],
    queryFn: async () => {
      if (!user?.id) return null;
      const { data } = await supabase
        .from('wallet_balances')
        .select('credits')
        .eq('user_id', user.id)
        .maybeSingle();
      return data;
    },
    enabled: !!user?.id,
  });

  // Fetch network profile for badge display
  const { data: networkProfile } = useQuery({
    queryKey: ['network-profile-badge', user?.id],
    queryFn: async () => {
      if (!user?.id) return null;
      const { data } = await supabase
        .from('network_profiles')
        .select('display_name, display_belt_color, display_badge_level, prior_experience_level, user_type')
        .eq('user_id', user.id)
        .maybeSingle();
      return data;
    },
    enabled: !!user?.id,
  });

  // Map user_type to entrepreneur type for badge display
  // Note: DB stores 'entrepreneur_serial', 'entrepreneur_proven', 'entrepreneur_executive'
  const getEntrepreneurType = (userType: string | null): EntrepreneurType => {
    switch (userType) {
      case 'entrepreneur_serial': return 'Serial';
      case 'entrepreneur_proven': return 'Proven';
      case 'entrepreneur_executive': return 'Executive Turned';
      default: return 'First Time';
    }
  };

  const userName = profile?.full_name?.split(' ')[0] || 'there';
  const referralCode = user?.id?.slice(0, 8).toUpperCase() || '';

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-[hsl(30,20%,98%)] relative">
      {/* Watercolor effects */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -right-40 top-0 w-[600px] h-[600px] bg-[hsl(15,70%,85%)]/40 rounded-full blur-[120px]" />
        <div className="absolute -bottom-20 right-0 w-[400px] h-[400px] bg-[hsl(350,55%,88%)]/30 rounded-full blur-[100px]" />
        <div className="absolute top-40 -left-40 w-[300px] h-[400px] bg-[hsl(180,35%,85%)]/30 rounded-full blur-[100px]" />
      </div>

      {/* Header Bar */}
      <div className="relative z-40 border-b border-border bg-background/70 backdrop-blur-xl">
        <div className="container mx-auto px-6 py-3 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => navigate('/')}
              className="text-muted-foreground hover:text-foreground"
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div className="flex items-center gap-3">
              <Sparkles className="h-5 w-5 text-primary" />
              <span className="font-semibold">My Dashboard</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowGiftCardModal(true)}
              className="text-xs gap-1.5"
            >
              <Gift className="w-4 h-4" />
              <span className="hidden sm:inline">Redeem Credits</span>
            </Button>
            {user?.email && (
              <span className="text-sm text-muted-foreground flex items-center gap-1.5">
                <Mail className="w-4 h-4" />
                <span className="hidden md:inline">{user.email}</span>
              </span>
            )}
            <Button
              variant="ghost"
              size="icon"
              onClick={handleSignOut}
              className="text-muted-foreground hover:text-foreground"
            >
              <LogOut className="w-5 h-5" />
            </Button>
          </div>
        </div>
      </div>

      {/* Gift Card Modal */}
      <GiftCardRedemptionModal
        open={showGiftCardModal}
        onOpenChange={setShowGiftCardModal}
      />

      {/* Main Content */}
      <main className="relative z-10 container mx-auto px-6 py-8 max-w-5xl">
        {/* Your ONE Signal Badge - Prominent Display */}
        {networkProfile && (
          <div className="mb-8 p-6 bg-white/90 backdrop-blur-sm border border-border rounded-2xl shadow-sm">
            <div className="flex items-center gap-6">
              <BadgeDisplay
                entrepreneurType={getEntrepreneurType(networkProfile.user_type)}
                currentLevel={(networkProfile.display_belt_color || 'white') as RevenueLevel}
                pastHighestLevel={(networkProfile.prior_experience_level || null) as RevenueLevel | null}
                size="lg"
                showTooltip={true}
              />
              <div className="flex flex-col">
                <span className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Your ONE Signal</span>
                <span className="text-xl font-semibold text-foreground">
                  {getBadgeLabel(networkProfile.display_belt_color, networkProfile.prior_experience_level)}
                </span>
                <span className="text-sm text-muted-foreground mt-1">
                  This badge reflects your entrepreneurial journey and guides your experience inside EBW.ONE.
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Daily Hub Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-3">Welcome back{userName !== 'there' ? `, ${userName}` : ''}.</h1>
          <p className="text-lg text-foreground mb-2">This is your daily hub inside the ONE Network.</p>
          <p className="text-muted-foreground leading-relaxed">
            You're part of a global community of builders, leaders, and value creators.
            This space is where you stay oriented, connected, and prepared for what's next.
          </p>
          <p className="text-sm text-muted-foreground mt-3 italic">
            Right now, EBW.ONE is in an <strong>Explore · Connect · Prepare</strong> phase — with new capabilities rolling out in stages.
            Nothing here is required. Everything is designed to support you.
          </p>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-8">
          <div className="bg-white/80 backdrop-blur-sm border border-gray-200 rounded-xl p-4 shadow-sm">
            <p className="text-xs text-muted-foreground mb-1">BANXX Balance</p>
            <p className="text-2xl font-bold">{wallet?.credits || 0}</p>
          </div>
          <div className="bg-white/80 backdrop-blur-sm border border-gray-200 rounded-xl p-4 shadow-sm">
            <p className="text-xs text-muted-foreground mb-1">Your Referral Code</p>
            <p className="text-lg font-mono font-bold tracking-wider blur-sm select-none">{referralCode}</p>
          </div>
          <div className="bg-white/80 backdrop-blur-sm border border-gray-200 rounded-xl p-4 shadow-sm col-span-2 md:col-span-1">
            <p className="text-xs text-muted-foreground mb-1">Member Since</p>
            <p className="text-lg font-semibold">
              {user?.created_at ? new Date(user.created_at).toLocaleDateString('en-US', { month: 'short', year: 'numeric' }) : 'Recently'}
            </p>
          </div>
        </div>

        {/* Daily Focus Section */}
        <div className="mb-10">
          <h2 className="text-lg font-semibold mb-2">Your focus today</h2>
          <p className="text-sm text-muted-foreground mb-4">Choose one — or simply look around.</p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <FocusCard
              icon={Calendar}
              title="RSVP & Stay in the Loop"
              description="See what conversations, events, and gatherings are coming up."
              onClick={() => navigate('/events')}
            />
            <FocusCard
              icon={Handshake}
              title="Connect with the Community"
              description="Explore who's here and where collaboration is forming."
              onClick={() => navigate('/experts')}
            />
            <FocusCard
              icon={Compass}
              title="Prepare for What's Coming"
              description="Review what tools, opportunities, and benefits are opening next."
              onClick={() => {
                const element = document.getElementById('whats-opening-next');
                element?.scrollIntoView({ behavior: 'smooth' });
              }}
            />
          </div>
        </div>

        {/* Your Member Tools Section */}
        <div className="mb-10">
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-green-600" />
            Your Member Tools
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <ActionCard
              icon={User}
              title="My Profile (ONEBOARD-ready)"
              description="Update your profile so you're ready to list when ONEBOARD opens."
              status="available"
              onClick={() => navigate('/builder')}
            />
            <ActionCard
              icon={Wallet}
              title="BANXX Wallet"
              description="View credits, invitations, and earnings."
              status="available"
              onClick={() => navigate('/wallet')}
            />
            <ActionCard
              icon={CreditCard}
              title="Stripe Connection"
              description="Connect Stripe so you're ready to transact when selling opens."
              status="available"
              onClick={() => navigate('/wallet?tab=stripe')}
            />
            <ActionCard
              icon={Share2}
              title="Invitation Link"
              description="Share access and earn when others join."
              status="available"
              onClick={() => navigate('/wallet?tab=affiliate')}
            />
            <ActionCard
              icon={Calculator}
              title="Earnings Calculator"
              description="See how much you could earn from referrals, sales, and affiliate activity."
              status="available"
              onClick={() => navigate('/earn')}
            />
            <ActionCard
              icon={Calendar}
              title="Community & Calendar"
              description="Browse upcoming events, conversations, and community happenings."
              status="available"
              onClick={() => navigate('/events')}
            />
          </div>
        </div>

        {/* What's Opening Next Section */}
        <div id="whats-opening-next" className="mb-10">
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Clock className="w-5 h-5 text-amber-600" />
            What's Opening Next
          </h2>
          <p className="text-sm text-muted-foreground mb-4">
            You're seeing this early so you can prepare — not rush.
          </p>
          
          {/* Now Live */}
          <div className="mb-6">
            <h3 className="text-sm font-medium text-green-700 mb-3">Now Live</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <ActionCard
                icon={ShoppingBag}
                title="ONEBOARD"
                description="List services, sell, and grow visibility inside the ecosystem."
                status="available"
                onClick={() => navigate('/one-board')}
              />
              <ActionCard
                icon={Tv}
                title="ONETV"
                description="Watch, host, and participate in live programming."
                status="available"
                onClick={() => navigate('/onetv')}
              />
            </div>
          </div>

          {/* Limited Access */}
          <div>
            <h3 className="text-sm font-medium text-blue-700 mb-3">Limited Access (Open Now)</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <ActionCard
                icon={Search}
                title="Investor Access"
                description="Limited access available now. Expanded matching and tools open April 2026."
                status="limited"
                onClick={() => navigate('/investor-discovery')}
              />
            </div>
          </div>
        </div>

        {/* Your AI Team Section */}
        <div className="mb-10">
          <div className="bg-white/80 backdrop-blur-sm border border-gray-200 rounded-xl p-6 shadow-sm">
            <div className="flex items-start gap-4">
              <div className="p-2.5 rounded-lg bg-purple-100">
                <Bot className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <h2 className="font-semibold text-base mb-2">Your AI Team (in development)</h2>
                <p className="text-sm text-muted-foreground mb-3">
                  Behind the scenes, we're training specialized AI agents to support:
                </p>
                <ul className="text-sm text-muted-foreground space-y-1 mb-3">
                  <li>• Planning & strategy</li>
                  <li>• Execution & task management</li>
                  <li>• Financial modeling</li>
                  <li>• Accountability & check-ins</li>
                  <li>• Opportunity readiness</li>
                </ul>
                <p className="text-xs text-muted-foreground italic">
                  These will appear here as they go live. No timelines promised — no pressure created.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Member Benefits Section */}
        <div className="mb-10">
          <div className="bg-white/80 backdrop-blur-sm border border-gray-200 rounded-xl p-6 shadow-sm">
            <div className="flex items-start gap-4">
              <div className="p-2.5 rounded-lg bg-rose-100">
                <Heart className="w-5 h-5 text-rose-600" />
              </div>
              <div className="flex-1">
                <h2 className="font-semibold text-base mb-2">Member Benefits & Preferred Partners</h2>
                <p className="text-sm text-muted-foreground mb-3">
                  We're securing preferred pricing and trusted partners across:
                </p>
                <ul className="text-sm text-muted-foreground space-y-1 mb-4 grid grid-cols-2">
                  <li>• Financial services</li>
                  <li>• Legal & insurance</li>
                  <li>• Childcare & healthcare</li>
                  <li>• Technology & workspace</li>
                  <li>• Travel & transportation</li>
                  <li>• And more...</li>
                </ul>
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => navigate('/benefits')}
                  className="gap-2"
                >
                  View Member Benefits
                  <ExternalLink className="w-3 h-3" />
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="text-center text-xs text-muted-foreground border-t pt-6">
          <p>
            We're actively improving performance and rolling out new features in stages.
            <br />
            Thank you for being here.
          </p>
        </div>
      </main>
    </div>
  );
}
