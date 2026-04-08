import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Copy, Check, Share2, Zap, Heart, Wallet, Users, TrendingUp, DollarSign } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { MyShowRsvps } from './MyShowRsvps';
import { RecentArtifacts } from './RecentArtifacts';
import { AnalysisViewerDialog } from './AnalysisViewerDialog';
import { TodaysMessage } from './TodaysMessage';
import { DailyInspirationCards } from './DailyInspirationCards';
import { TEST_MODE } from '@/config/testMode';

interface CompactSidebarProps {
  userId: string;
  userName?: string;
}

/** Always-mounted credit stat card with loading/error states — never returns null */
const CreditStatCard = ({ icon, label, value, isLoading, isError }: {
  icon: React.ReactNode;
  label: string;
  value: number | undefined | null;
  isLoading: boolean;
  isError: boolean;
}) => {
  let display: React.ReactNode;
  if (isLoading) {
    display = <span className="animate-pulse text-gray-400">…</span>;
  } else if (isError) {
    display = <span className="text-gray-400">—</span>;
  } else if (value === undefined || value === null) {
    display = <span className="text-gray-400">—</span>;
  } else {
    display = value;
  }

  return (
    <div className="bg-white/80 backdrop-blur-sm border border-gray-200 rounded-xl p-3 text-left">
      <div className="flex items-center gap-2 mb-1">
        {icon}
        <span className="text-xs text-gray-500">{label}</span>
      </div>
      <p className="text-xl font-bold text-gray-900">{display}</p>
    </div>
  );
};

export const CompactSidebar = ({ userId, userName }: CompactSidebarProps) => {
  const navigate = useNavigate();
  const [copied, setCopied] = useState(false);
  const [viewingAnalysisId, setViewingAnalysisId] = useState<string | null>(null);
  const referralCode = userId.slice(0, 8).toUpperCase();

  // Fetch wallet balance — always fetch fresh on mount, never use stale cache
  const { data: wallet, isLoading: walletLoading, isError: walletError } = useQuery({
    queryKey: ['wallet-balance-full', userId],
    queryFn: async () => {
      const { data: session } = await supabase.auth.getSession();
      if (!session?.session) {
        console.warn('[CompactSidebar] No auth session — throwing to retry');
        throw new Error('No auth session — will retry');
      }
      const { data, error } = await supabase
        .from('wallet_balances')
        .select('credits, cash_balance, lifetime_credits')
        .eq('user_id', userId)
        .maybeSingle();
      if (error) {
        console.error('[CompactSidebar] wallet fetch error:', error);
        throw error;
      }
      if (!data) {
        console.warn('[CompactSidebar] wallet returned null for userId:', userId, 'session present:', !!session?.session);
      }
      console.log('[CompactSidebar] wallet data received:', data);
      return data;
    },
    enabled: !!userId,
    staleTime: 0,
    gcTime: 0,
    refetchOnMount: 'always',
    refetchOnWindowFocus: true,
    retry: 3,
    retryDelay: (attempt) => Math.min(500 * 2 ** attempt, 3000),
  });

  // Fetch referral stats
  const { data: referralStats } = useQuery({
    queryKey: ['referral-stats', userId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('referrals')
        .select('id, status')
        .eq('referrer_id', userId);
      if (error) throw error;
      const activeReferrals = data?.filter(r => ['signed_up', 'converted'].includes(r.status)).length || 0;
      return {
        total: data?.length || 0,
        active: activeReferrals,
        converted: data?.filter(r => r.status === 'converted').length || 0
      };
    },
  });

  // Fetch commission earnings
  const { data: commissions } = useQuery({
    queryKey: ['commission-earnings', userId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('wallet_transactions')
        .select('amount')
        .eq('user_id', userId)
        .eq('type', 'commission');
      if (error) throw error;
      const total = data?.reduce((sum, t) => sum + Number(t.amount), 0) || 0;
      return total;
    },
  });

  // Fetch who invited this user
  const { data: referrer } = useQuery({
    queryKey: ['referrer', userId],
    queryFn: async () => {
      const { data: profile } = await supabase
        .from('profiles')
        .select('referred_by')
        .eq('id', userId)
        .maybeSingle();
      
      if (!profile?.referred_by) return null;
      
      const { data: referrerProfile } = await supabase
        .from('profiles')
        .select('full_name')
        .eq('id', profile.referred_by)
        .maybeSingle();
      
      return referrerProfile;
    },
  });

  const copyReferralCode = async () => {
    if (TEST_MODE.blurInvitationCodes) {
      toast.info('Referral codes will be available soon!');
      return;
    }
    try {
      await navigator.clipboard.writeText(referralCode);
      setCopied(true);
      toast.success('Referral code copied!');
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      toast.error('Failed to copy code');
    }
  };

  return (
    <aside className="w-full flex-shrink-0 space-y-3">
      {/* Welcome & Balance Header */}
      <div className="bg-gradient-to-br from-[hsl(173,80%,45%)]/10 to-[hsl(173,80%,35%)]/5 backdrop-blur-sm border border-[hsl(173,80%,45%)]/20 rounded-xl p-4">
        <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">Welcome back</p>
        <h2 className="font-display text-2xl font-bold text-gray-900 mb-3">
          {userName || 'Friend'}!
        </h2>
        <div className="w-10 h-0.5 bg-[hsl(24,95%,53%)] rounded-full" />
      </div>

      {/* Daily Inspiration: Bible Verse + Overcoming Quote */}
      <DailyInspirationCards />

      {/* EA / Accountability Partner Message */}
      <TodaysMessage userId={userId} />

      {/* Stats Grid — always rendered, never conditionally hidden */}
      <div className="grid grid-cols-2 gap-2">
        <CreditStatCard
          icon={<Wallet className="w-4 h-4 text-[hsl(173,80%,45%)]" />}
          label="Available Credit"
          value={wallet?.credits}
          isLoading={walletLoading}
          isError={walletError}
        />

        <CreditStatCard
          icon={<TrendingUp className="w-4 h-4 text-[hsl(24,95%,53%)]" />}
          label="Lifetime Earned"
          value={wallet?.lifetime_credits}
          isLoading={walletLoading}
          isError={walletError}
        />

        <button 
          onClick={() => navigate('/network')}
          className="bg-white/80 backdrop-blur-sm border border-gray-200 rounded-xl p-3 text-left hover:bg-gray-50 transition-colors group"
        >
          <div className="flex items-center gap-2 mb-1">
            <Users className="w-4 h-4 text-[hsl(217,91%,60%)]" />
            <span className="text-xs text-gray-500">Active Referrals</span>
          </div>
          <p className="text-xl font-bold text-gray-900 group-hover:text-[hsl(217,91%,60%)] transition-colors">
            {referralStats?.active || 0}
          </p>
        </button>

        <div 
          className="bg-white/80 backdrop-blur-sm border border-gray-200 rounded-xl p-3 text-left"
        >
          <div className="flex items-center gap-2 mb-1">
            <DollarSign className="w-4 h-4 text-[hsl(142,71%,45%)]" />
            <span className="text-xs text-gray-500">Commissions Earned</span>
          </div>
          <p className="text-xl font-bold text-gray-900">
            ${(commissions || 0).toFixed(2)}
          </p>
        </div>
      </div>

      {/* Share Link */}
      <div className="bg-white/80 backdrop-blur-sm border border-gray-200 rounded-xl p-3">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-medium text-gray-600">Share & Earn</span>
          <span className="text-xs text-[hsl(24,95%,53%)] font-medium">+10 credits/signup</span>
        </div>
        <div className="bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 mb-2">
          <p className="text-[10px] text-gray-400 uppercase tracking-wide mb-0.5">Your Referral Code</p>
          <p className="text-sm font-mono font-bold text-gray-900">{TEST_MODE.blurInvitationCodes ? '••••••••' : referralCode}</p>
        </div>
        <Button 
          onClick={copyReferralCode}
          variant="outline" 
          size="sm" 
          className={`w-full gap-2 text-xs ${TEST_MODE.blurInvitationCodes ? 'opacity-50 cursor-not-allowed' : ''}`}
          disabled={TEST_MODE.blurInvitationCodes}
        >
          {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
          {TEST_MODE.blurInvitationCodes ? 'Coming Soon' : (copied ? 'Copied!' : 'Copy Referral Code')}
        </Button>
      </div>

      {/* Invited By (if applicable) */}
      {referrer?.full_name && (
        <div className="bg-gradient-to-r from-[hsl(24,95%,53%)]/10 to-transparent backdrop-blur-sm border border-[hsl(24,95%,53%)]/20 rounded-xl p-3">
          <div className="flex items-center gap-2">
            <Heart className="w-4 h-4 text-[hsl(24,95%,53%)]" />
            <div>
              <p className="text-[10px] text-gray-500 uppercase tracking-wide">Invited by</p>
              <p className="text-sm font-medium text-gray-900">{referrer.full_name}</p>
            </div>
          </div>
        </div>
      )}

      {/* Show Reservations */}
      <MyShowRsvps />

      {/* Recent Artifacts */}
      <RecentArtifacts 
        userId={userId} 
        onViewAnalysis={(id) => setViewingAnalysisId(id)} 
      />

      {/* Upgrade CTA */}
      <button 
        onClick={() => navigate('/pricing')}
        className="w-full bg-gradient-to-r from-[hsl(217,91%,60%)] to-[hsl(260,70%,55%)] rounded-xl p-3 text-left hover:opacity-90 transition-opacity"
      >
        <div className="flex items-center gap-2">
          <Zap className="w-4 h-4 text-white" />
          <div>
            <p className="text-sm font-semibold text-white">Upgrade to Pro</p>
            <p className="text-xs text-white/70">Unlock premium features</p>
          </div>
        </div>
      </button>

      {/* Analysis Viewer Dialog */}
      <AnalysisViewerDialog
        artifactId={viewingAnalysisId}
        open={!!viewingAnalysisId}
        onOpenChange={(open) => !open && setViewingAnalysisId(null)}
      />
    </aside>
  );
};
