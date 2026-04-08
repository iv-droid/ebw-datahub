import { useQuery } from "@tanstack/react-query";
import { useSearchParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { InnerPageHeader } from "@/components/layout/InnerPageHeader";
import { CreditCard, DollarSign, Users, TrendingUp, BadgeCheck, Star, Gift, Wallet, Share2 } from "lucide-react";
import { BalanceCard } from "./BalanceCard";
import { TransactionHistory } from "./TransactionHistory";
import { ReferralStats } from "./ReferralStats";
import { EarnMoreCard } from "./EarnMoreCard";
import { ShareReferralLink } from "./ShareReferralLink";
import { CommissionRates } from "./CommissionRates";
import { RealTimeGrowthTracker } from "./RealTimeGrowthTracker";
import { NetworkGrowthTracker } from "./NetworkGrowthTracker";
import { NetworkPulse } from "./NetworkPulse";
import { Leaderboard } from "./Leaderboard";
import { HandleEditor } from "./HandleEditor";
import { LowCreditWarning } from "./LowCreditWarning";
import { AffiliateApiManager } from "./AffiliateApiManager";
import { StripeConnectCard } from "./StripeConnectCard";
import { BadgeDisplay } from "@/components/BadgeDisplay";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useNavigate } from "react-router-dom";
import { getBadgeLabel, type EntrepreneurType, type RevenueLevel } from "@/lib/badgeUtils";

interface WalletDashboardProps {
  userId: string;
}

export const WalletDashboard = ({ userId }: WalletDashboardProps) => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = searchParams.get('tab') || 'overview';

  const handleTabChange = (value: string) => {
    if (value === 'overview') {
      setSearchParams({});
    } else {
      setSearchParams({ tab: value });
    }
  };

  const { data: wallet, isLoading: walletLoading, refetch: refetchWallet } = useQuery({
    queryKey: ["wallet", userId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("wallet_balances")
        .select("*")
        .eq("user_id", userId)
        .maybeSingle();

      if (error) throw error;

      // If no wallet exists, return default values
      if (!data) {
        return {
          credits: 50, // Starting credits per GIVE phase
          lifetime_credits: 50,
          cash_balance: 0,
          lifetime_earnings: 0,
        };
      }
      return data;
    },
  });

  const { data: transactions, isLoading: txLoading, refetch: refetchTransactions } = useQuery({
    queryKey: ["transactions", userId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("wallet_transactions")
        .select("id, type, amount, credits, description, reference_type, created_at, claimed, claimed_at")
        .eq("user_id", userId)
        .order("created_at", { ascending: false })
        .limit(50);

      if (error) throw error;
      return data || [];
    },
  });

  const handleClaimSuccess = () => {
    refetchWallet();
    refetchTransactions();
  };

  const { data: referrals, isLoading: refLoading } = useQuery({
    queryKey: ["referrals", userId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("referrals")
        .select("*")
        .eq("referrer_id", userId);

      if (error) throw error;
      return data || [];
    },
  });

  const { data: networkProfile } = useQuery({
    queryKey: ["network-profile", userId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("network_profiles")
        .select("*")
        .eq("user_id", userId)
        .maybeSingle();

      if (error) throw error;
      return data;
    },
  });

  const { data: profile } = useQuery({
    queryKey: ["profile-status", userId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("profiles")
        .select("foundhers50, is_ambassador")
        .eq("id", userId)
        .maybeSingle();

      if (error) throw error;
      return data;
    },
  });

  const isFoundHers50 = profile?.foundhers50 === true;
  const isAmbassador = profile?.is_ambassador === true;

  const isLoading = txLoading || refLoading;

  // Wallet cards always render — show loading state if wallet still loading
  const walletCredits = walletLoading ? '…' : (wallet?.credits ?? '—');
  const walletLifetime = walletLoading ? '…' : (wallet?.lifetime_credits ?? '—');

  const totalReferrals = referrals?.length || 0;
  // signed_up = they created an account, counts as converted
  const convertedReferrals = referrals?.filter((r) => r.status === "converted" || r.status === "paid" || r.status === "signed_up").length || 0;
  // pending = invited but haven't signed up yet
  const pendingReferrals = referrals?.filter((r) => r.status === "pending").length || 0;
  const totalCommission = referrals?.reduce((sum, r) => sum + Number(r.total_commission || 0), 0) || 0;

  // Map user_type to entrepreneur type for badge display
  const getEntrepreneurType = (userType: string | null): EntrepreneurType => {
    switch (userType) {
      case 'entrepreneur_serial': return 'Serial';
      case 'entrepreneur_proven': return 'Proven';
      case 'entrepreneur_executive': return 'Executive Turned';
      default: return 'First Time';
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <InnerPageHeader 
        title="BANXX" 
        subtitle="Your money hub — track earnings & grow your network" 
        icon={<Wallet className="w-4 h-4 text-primary" />}
        actions={
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={() => navigate("/dashboard")} className="gap-1.5 text-xs">
              <CreditCard className="h-3.5 w-3.5" />
              Dashboard
            </Button>
            <Button variant="outline" size="sm" onClick={() => navigate("/discover")} className="gap-1.5 text-xs">
              <Users className="h-3.5 w-3.5" />
              Community
            </Button>
            <Button variant="outline" size="sm" onClick={() => navigate("/redeem-gift-card")} className="gap-1.5 text-xs hidden sm:inline-flex">
              <Gift className="h-3.5 w-3.5" />
              Redeem Gift Card
            </Button>
          </div>
        }
      />

      <main className="max-w-7xl mx-auto px-4 py-8">
        {/* Low Credit Warning */}
        <LowCreditWarning threshold={25} />

        {/* Balance Cards - Always visible */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <BalanceCard
            title="Available BANXX"
            value={walletCredits}
            subtitle="Use for premium features"
            icon={<CreditCard className="h-5 w-5" />}
            variant="primary"
            tooltipTerm="banxx"
          />
          <BalanceCard
            title="Lifetime Earned"
            value={walletLifetime}
            subtitle="Total BANXX earned to date"
            icon={<TrendingUp className="h-5 w-5" />}
            variant="success"
            tooltipTerm="credits"
          />
          <BalanceCard
            title="Active Referrals"
            value={totalReferrals}
            subtitle={`${convertedReferrals} converted, ${pendingReferrals} pending`}
            icon={<Users className="h-5 w-5" />}
            variant="info"
            tooltipTerm="referrals"
          />
          <BalanceCard
            title="Commission Earned"
            value={`$${totalCommission.toFixed(2)}`}
            subtitle="20% on assessments & memberships"
            icon={<DollarSign className="h-5 w-5" />}
            variant="warning"
          />
        </div>

        {/* Tabbed Content */}
        <Tabs value={activeTab} onValueChange={handleTabChange} className="w-full">
          <TabsList className="mb-6">
            <TabsTrigger value="overview" className="gap-2">
              <Wallet className="h-4 w-4" />
              Overview
            </TabsTrigger>
            <TabsTrigger value="earnings" className="gap-2">
              <DollarSign className="h-4 w-4" />
              Earnings
            </TabsTrigger>
            <TabsTrigger value="transactions" className="gap-2">
              <CreditCard className="h-4 w-4" />
              Transactions
            </TabsTrigger>
            <TabsTrigger value="stripe" className="gap-2">
              <CreditCard className="h-4 w-4" />
              Payouts
            </TabsTrigger>
            <TabsTrigger value="affiliate" className="gap-2">
              <Share2 className="h-4 w-4" />
              Affiliate
            </TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-8">
            {/* Share Referral Link */}
            <ShareReferralLink userId={userId} />

            {/* Growth Trackers - Personal & Network */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <RealTimeGrowthTracker userId={userId} />
              <NetworkGrowthTracker />
            </div>

            {/* Leaderboard & Network Pulse */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Leaderboard currentUserId={userId} />
              <NetworkPulse />
            </div>

            {/* Main Content Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Transaction History - Takes 2 columns */}
              <div className="lg:col-span-2">
                <TransactionHistory transactions={transactions || []} onClaimSuccess={handleClaimSuccess} />
              </div>

              {/* Sidebar */}
              <div className="space-y-6">
                <CommissionRates />
                <ReferralStats
                  total={totalReferrals}
                  converted={convertedReferrals}
                  pending={pendingReferrals}
                  commission={totalCommission}
                />
                <EarnMoreCard />
              </div>
            </div>
          </TabsContent>

          <TabsContent value="earnings" className="space-y-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <RealTimeGrowthTracker userId={userId} />
              <NetworkGrowthTracker />
            </div>
            <CommissionRates />
            <ReferralStats
              total={totalReferrals}
              converted={convertedReferrals}
              pending={pendingReferrals}
              commission={totalCommission}
            />
            <EarnMoreCard />
          </TabsContent>

          <TabsContent value="transactions" className="space-y-8">
            <TransactionHistory transactions={transactions || []} onClaimSuccess={handleClaimSuccess} />
          </TabsContent>

          <TabsContent value="stripe" className="space-y-6">
            <div className="max-w-2xl">
              <h2 className="text-xl font-semibold mb-2">Payouts & Stripe Connection</h2>
              <p className="text-muted-foreground mb-6">
                Connect Stripe to receive payments for referrals, sessions, and sales directly to your bank account. Revenue split: 80% to you, 20% platform fee.
              </p>
              <StripeConnectCard />
            </div>
          </TabsContent>

          <TabsContent value="affiliate" className="space-y-6">
            <div className="max-w-4xl">
              <h2 className="text-xl font-semibold mb-2">Affiliate Program</h2>
              <p className="text-muted-foreground mb-6">
                Share your unique code and earn BANXX + cash for every signup. Manage your API keys for external integrations.
              </p>
              <ShareReferralLink userId={userId} />
              <div className="mt-8">
                <AffiliateApiManager userId={userId} />
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
};
