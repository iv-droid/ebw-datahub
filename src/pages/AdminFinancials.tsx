import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  ArrowLeft, 
  DollarSign, 
  TrendingUp, 
  TrendingDown, 
  Coins, 
  Users, 
  RefreshCw,
  Lock,
  Shield,
  Building2,
  Ticket,
  GraduationCap,
  Megaphone,
  Zap,
  Crown,
  Handshake,
  PiggyBank,
  BarChart3,
  CreditCard,
  Download,
  Calculator,
  Settings,
  Flame,
  Wallet
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Legend } from "recharts";
import { ProjectionCalculator } from "@/components/admin/ProjectionCalculator";
import { EcosystemConfigPanel } from "@/components/admin/EcosystemConfigPanel";
import { CreditEconomyModeler } from "@/components/admin/CreditEconomyModeler";
import { StripeRevenueSync } from "@/components/admin/StripeRevenueSync";
import { RevenueMilestoneCalculator } from "@/components/admin/RevenueMilestoneCalculator";
import { EcosystemConfigProvider } from "@/hooks/useEcosystemConfig";
import { CFOErrorBoundary } from "@/components/admin/CFOErrorBoundary";
import { BreakevenAnalysis } from "@/components/admin/BreakevenAnalysis";
import { MonteCarloSimulator } from "@/components/admin/MonteCarloSimulator";
import { Target, Dices } from "lucide-react";

interface StripeData {
  availableBalance: number;
  pendingBalance: number;
  activeSubscriptions: number;
  monthlyRevenueCents: number;
  recentChargesCount: number;
  lastSynced: Date | null;
}

interface LiveMetrics {
  // Users
  totalUsers: number;
  ambassadors: number;
  foundHers50: number;
  newUsersToday: number;
  newUsersThisWeek: number;
  newUsersThisMonth: number;
  
  // Credits
  totalCreditsCirculating: number;
  totalCreditsAwarded: number;
  totalCreditsSpent: number;
  creditsAwardedToday: number;
  
  // Cash
  totalCashBalance: number;
  lifetimeEarnings: number;
  
  // Referrals
  totalReferrals: number;
  convertedReferrals: number;
  pendingReferrals: number;
  totalCommission: number;
  totalClicks: number;
  clicksToday: number;
  
  // Assessments
  assessmentsCompleted: number;
  assessmentsToday: number;
  
  // Network
  networkProfiles: number;
  
  // Subscriptions (from network_profiles)
  activeSubscribers: number;
  
  // Transaction Breakdown
  transactionsByType: Record<string, { count: number; totalCredits: number }>;
}

interface RevenueConfig {
  // Subscriptions
  goldMonthly: number;
  riseMonthly: number;
  blackMonthly: number;
  enterpriseMonthly: number;
  
  // Credits
  creditsPerDollar: number;
  
  // Fees
  marketplaceCommission: number;
  eventFeeAvg: number;
  classFeeAvg: number;
  sponsorshipAvg: number;
  curatedIntroFee: number;
  certificationFee: number;
  
  // Usage costs (your costs)
  costPerAIMessage: number;
  costPerAssessment: number;
  costPerLovableCredit: number;
  serverCostMonthly: number;
}

const defaultRevenueConfig: RevenueConfig = {
  goldMonthly: 29,
  riseMonthly: 79,
  blackMonthly: 199,
  enterpriseMonthly: 999,
  creditsPerDollar: 100,
  marketplaceCommission: 20,
  eventFeeAvg: 25,
  classFeeAvg: 49,
  sponsorshipAvg: 2500,
  curatedIntroFee: 500,
  certificationFee: 299,
  costPerAIMessage: 0.02,
  costPerAssessment: 1.00,
  costPerLovableCredit: 0.01,
  serverCostMonthly: 200,
};

const AdminFinancials = () => {
  const { user, loading, isHubAdmin } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [password, setPassword] = useState("");
  const [metrics, setMetrics] = useState<LiveMetrics | null>(null);
  const [config, setConfig] = useState<RevenueConfig>(defaultRevenueConfig);
  const [loadingMetrics, setLoadingMetrics] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [autoRefresh, setAutoRefresh] = useState(false);
  const [refreshInterval, setRefreshInterval] = useState(30); // seconds
  const [stripeData, setStripeData] = useState<StripeData | null>(null);
  const [loadingStripe, setLoadingStripe] = useState(false);
  const [trendData, setTrendData] = useState<{ date: string; users: number; credits: number; clicks: number }[]>([]);
  const [ecosystemConfig, setEcosystemConfig] = useState<any[]>([]);
  const [activeMainTab, setActiveMainTab] = useState("dashboard");
  const [isValidating, setIsValidating] = useState(false);

  useEffect(() => {
    if (!loading && !user) {
      navigate("/auth");
    }
  }, [user, loading, navigate]);

  useEffect(() => {
    if (isAuthenticated && isHubAdmin) {
      fetchMetrics();
      fetchStripeData();
      fetchTrendData();
      fetchEcosystemConfig();
    }
  }, [isAuthenticated, isHubAdmin]);

  const fetchEcosystemConfig = async () => {
    const { data } = await supabase.from('ecosystem_config').select('*');
    if (data) setEcosystemConfig(data);
  };

  // Load saved config from localStorage
  useEffect(() => {
    const savedAutoRefresh = localStorage.getItem("adminAutoRefresh");
    const savedInterval = localStorage.getItem("adminRefreshInterval");
    if (savedAutoRefresh) setAutoRefresh(savedAutoRefresh === "true");
    if (savedInterval) setRefreshInterval(Number(savedInterval));
  }, []);

  // Save auto-refresh settings
  useEffect(() => {
    localStorage.setItem("adminAutoRefresh", String(autoRefresh));
    localStorage.setItem("adminRefreshInterval", String(refreshInterval));
  }, [autoRefresh, refreshInterval]);

  // Auto-refresh interval
  useEffect(() => {
    if (!autoRefresh || !isAuthenticated || !isHubAdmin) return;
    
    const intervalId = setInterval(() => {
      fetchMetrics();
    }, refreshInterval * 1000);
    
    return () => clearInterval(intervalId);
  }, [autoRefresh, refreshInterval, isAuthenticated, isHubAdmin]);

  useEffect(() => {
    const saved = localStorage.getItem("adminRevenueConfig");
    if (saved) {
      try {
        setConfig(JSON.parse(saved));
      } catch {
        // ignore
      }
    }
  }, []);

  useEffect(() => {
    localStorage.setItem("adminRevenueConfig", JSON.stringify(config));
  }, [config]);

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsValidating(true);
    try {
      const { data, error } = await supabase.functions.invoke('password-gate', {
        body: { gate: 'admin', password }
      });
      
      if (error) throw error;
      
      if (data?.ok) {
        setIsAuthenticated(true);
        toast({ title: "Access Granted", description: "Welcome to the CFO Dashboard" });
      } else {
        toast({ title: "Access Denied", description: "Incorrect password", variant: "destructive" });
      }
    } catch (error) {
      console.error('Password validation error:', error);
      toast({ title: "Error", description: "Failed to validate password", variant: "destructive" });
    } finally {
      setIsValidating(false);
    }
  };

  const fetchMetrics = async () => {
    setLoadingMetrics(true);
    try {
      const now = new Date();
      const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).toISOString();
      const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString();
      const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000).toISOString();

      // Fetch all metrics in parallel
      const [
        { count: totalUsers },
        { data: profileFlags },
        { data: profileDates },
        { data: walletData },
        { data: referralData },
        { data: clickData },
        { count: clicksToday },
        { count: assessmentsCompleted },
        { count: assessmentsToday },
        { count: networkProfiles },
        { data: networkSubscriptions },
        { data: transactionData },
        { data: todayTransactions }
      ] = await Promise.all([
        supabase.from('profiles').select('*', { count: 'exact', head: true }),
        supabase.from('profiles').select('is_ambassador, foundhers50'),
        supabase.from('profiles').select('created_at'),
        supabase.from('wallet_balances').select('credits, lifetime_credits, cash_balance, lifetime_earnings'),
        supabase.from('referrals').select('status, total_commission'),
        supabase.from('referral_clicks').select('id'),
        supabase.from('referral_clicks').select('*', { count: 'exact', head: true }).gte('created_at', todayStart),
        supabase.from('assessment_data').select('*', { count: 'exact', head: true }),
        supabase.from('assessment_data').select('*', { count: 'exact', head: true }).gte('created_at', todayStart),
        supabase.from('network_profiles').select('*', { count: 'exact', head: true }),
        supabase.from('network_profiles').select('subscription_status'),
        supabase.from('wallet_transactions').select('type, reference_type, credits'),
        supabase.from('wallet_transactions').select('credits').gte('created_at', todayStart)
      ]);

      // Calculate profile flags
      const ambassadors = profileFlags?.filter(p => p.is_ambassador).length || 0;
      const foundHers50 = profileFlags?.filter(p => p.foundhers50).length || 0;

      // Calculate new users by timeframe
      const newUsersToday = profileDates?.filter(p => p.created_at >= todayStart).length || 0;
      const newUsersThisWeek = profileDates?.filter(p => p.created_at >= weekAgo).length || 0;
      const newUsersThisMonth = profileDates?.filter(p => p.created_at >= monthAgo).length || 0;

      // Calculate wallet totals
      const totalCreditsCirculating = walletData?.reduce((sum, w) => sum + (w.credits || 0), 0) || 0;
      const totalCreditsAwarded = walletData?.reduce((sum, w) => sum + (w.lifetime_credits || 0), 0) || 0;
      const totalCashBalance = walletData?.reduce((sum, w) => sum + Number(w.cash_balance || 0), 0) || 0;
      const lifetimeEarnings = walletData?.reduce((sum, w) => sum + Number(w.lifetime_earnings || 0), 0) || 0;

      // Credits awarded today
      const creditsAwardedToday = todayTransactions?.reduce((sum, t) => sum + (t.credits || 0), 0) || 0;

      // Calculate referral metrics
      const totalReferrals = referralData?.length || 0;
      const convertedReferrals = referralData?.filter(r => r.status === 'converted').length || 0;
      const pendingReferrals = referralData?.filter(r => r.status === 'pending' || r.status === 'signed_up').length || 0;
      const totalCommission = referralData?.reduce((sum, r) => sum + Number(r.total_commission || 0), 0) || 0;
      const totalClicks = clickData?.length || 0;

      // Active subscribers
      const activeSubscribers = networkSubscriptions?.filter(n => 
        n.subscription_status === 'active' || n.subscription_status === 'trialing'
      ).length || 0;

      // Transaction breakdown by reference_type
      const transactionsByType: Record<string, { count: number; totalCredits: number }> = {};
      transactionData?.forEach(t => {
        const type = t.reference_type || t.type || 'other';
        if (!transactionsByType[type]) {
          transactionsByType[type] = { count: 0, totalCredits: 0 };
        }
        transactionsByType[type].count++;
        transactionsByType[type].totalCredits += t.credits || 0;
      });

      setMetrics({
        totalUsers: totalUsers || 0,
        ambassadors,
        foundHers50,
        newUsersToday,
        newUsersThisWeek,
        newUsersThisMonth,
        totalCreditsCirculating,
        totalCreditsAwarded,
        totalCreditsSpent: totalCreditsAwarded - totalCreditsCirculating,
        creditsAwardedToday,
        totalCashBalance,
        lifetimeEarnings,
        totalReferrals,
        convertedReferrals,
        pendingReferrals,
        totalCommission,
        totalClicks,
        clicksToday: clicksToday || 0,
        assessmentsCompleted: assessmentsCompleted || 0,
        assessmentsToday: assessmentsToday || 0,
        networkProfiles: networkProfiles || 0,
        activeSubscribers,
        transactionsByType
      });

      setLastUpdated(new Date());
    } catch (error) {
      console.error('Error fetching metrics:', error);
      toast({ title: "Error", description: "Failed to fetch metrics", variant: "destructive" });
    } finally {
      setLoadingMetrics(false);
    }
  };

  const fetchStripeData = async () => {
    setLoadingStripe(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return;

      const { data, error } = await supabase.functions.invoke('stripe-sync', {
        body: { action: 'get_summary' },
      });

      if (error) throw error;

      if (data?.success && data?.summary) {
        setStripeData({
          ...data.summary,
          lastSynced: new Date(),
        });
      }
    } catch (error) {
      console.error('Error fetching Stripe data:', error);
      // Don't show error toast for Stripe - it may not be fully configured yet
    } finally {
      setLoadingStripe(false);
    }
  };

  const syncStripePayments = async () => {
    setLoadingStripe(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return;

      const { data, error } = await supabase.functions.invoke('stripe-sync', {
        body: { action: 'sync_recent', days: 30 },
      });

      if (error) throw error;

      if (data?.success) {
        toast({ 
          title: "Stripe Synced", 
          description: `Synced ${data.synced.totalEvents} payment events` 
        });
        // Refresh the summary
        await fetchStripeData();
      }
    } catch (error) {
      console.error('Error syncing Stripe:', error);
      toast({ title: "Sync Error", description: "Failed to sync Stripe data", variant: "destructive" });
    } finally {
      setLoadingStripe(false);
    }
  };

  const fetchTrendData = async () => {
    try {
      // Generate trend data from the last 7 days based on actual data
      const now = new Date();
      const trends: { date: string; users: number; credits: number; clicks: number }[] = [];
      
      for (let i = 6; i >= 0; i--) {
        const date = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
        const dateStr = date.toISOString().split('T')[0];
        const dayStart = new Date(date.getFullYear(), date.getMonth(), date.getDate()).toISOString();
        const dayEnd = new Date(date.getFullYear(), date.getMonth(), date.getDate() + 1).toISOString();

        const [
          { count: newUsers },
          { data: creditsData },
          { count: clicks }
        ] = await Promise.all([
          supabase.from('profiles').select('*', { count: 'exact', head: true })
            .gte('created_at', dayStart).lt('created_at', dayEnd),
          supabase.from('wallet_transactions').select('credits')
            .gte('created_at', dayStart).lt('created_at', dayEnd),
          supabase.from('referral_clicks').select('*', { count: 'exact', head: true })
            .gte('created_at', dayStart).lt('created_at', dayEnd),
        ]);

        const dayCredits = creditsData?.reduce((sum, t) => sum + (t.credits || 0), 0) || 0;

        trends.push({
          date: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
          users: newUsers || 0,
          credits: dayCredits,
          clicks: clicks || 0,
        });
      }

      setTrendData(trends);
    } catch (error) {
      console.error('Error fetching trend data:', error);
    }
  };

  const updateConfig = (key: keyof RevenueConfig, value: number) => {
    setConfig(prev => ({ ...prev, [key]: value }));
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!user) return null;

  if (!isHubAdmin) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <Shield className="h-12 w-12 text-destructive mx-auto mb-2" />
            <CardTitle>Access Denied</CardTitle>
            <CardDescription>You do not have permission to view this page.</CardDescription>
          </CardHeader>
          <CardContent>
            <Button onClick={() => navigate("/dashboard")} className="w-full">
              Return to Dashboard
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <Lock className="h-12 w-12 text-primary mx-auto mb-2" />
            <CardTitle>CFO Dashboard Access</CardTitle>
            <CardDescription>Enter the admin password to view financial metrics</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handlePasswordSubmit} className="space-y-4">
              <div>
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter admin password"
                />
              </div>
              <Button type="submit" className="w-full">
                <Lock className="h-4 w-4 mr-2" />
                Unlock Dashboard
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Calculate derived metrics
  const creditValue = 1 / config.creditsPerDollar;
  const potentialCreditLiability = (metrics?.totalCreditsCirculating || 0) * creditValue;
  const estimatedMonthlyCost = config.serverCostMonthly + 
    ((metrics?.assessmentsCompleted || 0) * config.costPerAssessment / 12) +
    ((metrics?.totalUsers || 0) * 50 * config.costPerAIMessage); // estimate 50 AI msgs/user/month

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8 max-w-7xl">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={() => navigate("/dashboard")}>
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div>
              <h1 className="text-3xl font-bold flex items-center gap-2">
                <PiggyBank className="h-8 w-8 text-primary" />
                CFO Financial Dashboard
              </h1>
              <p className="text-muted-foreground">
                Live economics matrix • EBW.ONE Ecosystem
                {lastUpdated && (
                  <span className="ml-2 text-xs">
                    Updated: {lastUpdated.toLocaleTimeString()}
                  </span>
                )}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            {/* Main Tab Navigation */}
            <Tabs value={activeMainTab} onValueChange={setActiveMainTab}>
              <TabsList>
                <TabsTrigger value="dashboard" className="gap-1">
                  <BarChart3 className="h-4 w-4" />
                  Dashboard
                </TabsTrigger>
                <TabsTrigger value="credits" className="gap-1">
                  <Flame className="h-4 w-4" />
                  Credits
                </TabsTrigger>
                <TabsTrigger value="stripe" className="gap-1">
                  <Wallet className="h-4 w-4" />
                  Stripe
                </TabsTrigger>
                <TabsTrigger value="projections" className="gap-1">
                  <Calculator className="h-4 w-4" />
                  Projections
                </TabsTrigger>
                <TabsTrigger value="breakeven" className="gap-1">
                  <Target className="h-4 w-4" />
                  Breakeven
                </TabsTrigger>
                <TabsTrigger value="monte-carlo" className="gap-1">
                  <Dices className="h-4 w-4" />
                  Monte Carlo
                </TabsTrigger>
                <TabsTrigger value="config" className="gap-1">
                  <Settings className="h-4 w-4" />
                  Config
                </TabsTrigger>
              </TabsList>
            </Tabs>
            
            {/* Auto-refresh controls */}
            <div className="flex items-center gap-3 px-3 py-2 bg-muted/50 rounded-lg">
              <div className="flex items-center gap-2">
                <Switch
                  checked={autoRefresh}
                  onCheckedChange={setAutoRefresh}
                  id="auto-refresh"
                />
                <Label htmlFor="auto-refresh" className="text-sm cursor-pointer">
                  Auto
                </Label>
              </div>
              {autoRefresh && (
                <div className="flex items-center gap-1">
                  <select
                    value={refreshInterval}
                    onChange={(e) => setRefreshInterval(Number(e.target.value))}
                    className="h-8 px-2 text-sm bg-background border rounded-md"
                  >
                    <option value={10}>10s</option>
                    <option value={30}>30s</option>
                    <option value={60}>1m</option>
                    <option value={120}>2m</option>
                    <option value={300}>5m</option>
                  </select>
                </div>
              )}
              {autoRefresh && (
                <div className="flex items-center gap-1">
                  <div className="h-2 w-2 rounded-full bg-green-500 animate-pulse" />
                  <span className="text-xs text-muted-foreground">Live</span>
                </div>
              )}
            </div>
            <Button onClick={fetchMetrics} disabled={loadingMetrics}>
              <RefreshCw className={`h-4 w-4 mr-2 ${loadingMetrics ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
          </div>
        </div>

        {/* Tab Content */}
        {activeMainTab === 'credits' && (
          <CFOErrorBoundary fallbackTitle="Credit Economy Error">
            <CreditEconomyModeler onActivate={() => fetchEcosystemConfig()} />
          </CFOErrorBoundary>
        )}
        
        {activeMainTab === 'stripe' && (
          <CFOErrorBoundary fallbackTitle="Stripe Sync Error">
            <StripeRevenueSync />
          </CFOErrorBoundary>
        )}
        
        {activeMainTab === 'projections' && (
          <CFOErrorBoundary fallbackTitle="Projections Error">
            <EcosystemConfigProvider>
              <div className="space-y-6">
                <RevenueMilestoneCalculator />
                <ProjectionCalculator config={ecosystemConfig} />
              </div>
            </EcosystemConfigProvider>
          </CFOErrorBoundary>
        )}
        
        {activeMainTab === 'config' && (
          <CFOErrorBoundary fallbackTitle="Config Panel Error">
            <EcosystemConfigPanel config={ecosystemConfig} onRefresh={fetchEcosystemConfig} />
          </CFOErrorBoundary>
        )}

        {activeMainTab === 'breakeven' && (
          <CFOErrorBoundary fallbackTitle="Breakeven Analysis Error">
            <BreakevenAnalysis />
          </CFOErrorBoundary>
        )}

        {activeMainTab === 'monte-carlo' && (
          <CFOErrorBoundary fallbackTitle="Monte Carlo Simulator Error">
            <MonteCarloSimulator />
          </CFOErrorBoundary>
        )}
        
        {activeMainTab === 'dashboard' && (
        <>
        {/* Live Metrics Grid */}
        <div className="grid gap-4 md:grid-cols-4 mb-8">
          <MetricCard
            icon={Users}
            label="Total Users"
            value={metrics?.totalUsers || 0}
            subtext={`+${metrics?.newUsersToday || 0} today • +${metrics?.newUsersThisWeek || 0} this week`}
            color="primary"
          />
          <MetricCard
            icon={Coins}
            label="Credits Circulating"
            value={metrics?.totalCreditsCirculating?.toLocaleString() || '0'}
            subtext={`+${metrics?.creditsAwardedToday || 0} today • Liability: $${potentialCreditLiability.toFixed(2)}`}
            color="warning"
          />
          <MetricCard
            icon={DollarSign}
            label="Cash in Wallets"
            value={`$${(metrics?.totalCashBalance || 0).toFixed(2)}`}
            subtext={`Lifetime: $${(metrics?.lifetimeEarnings || 0).toFixed(2)}`}
            color="success"
          />
          <MetricCard
            icon={Handshake}
            label="Referrals"
            value={metrics?.totalReferrals || 0}
            subtext={`${metrics?.convertedReferrals || 0} converted • $${(metrics?.totalCommission || 0).toFixed(2)} commission`}
            color="accent"
          />
        </div>

        {/* Second Row - More Metrics */}
        <div className="grid gap-4 md:grid-cols-5 mb-8">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3 mb-2">
                <div className="p-2 rounded-lg bg-orange-500/10 text-orange-600">
                  <Crown className="h-5 w-5" />
                </div>
                <span className="text-sm text-muted-foreground">Ambassadors</span>
              </div>
              <div className="text-2xl font-bold">{metrics?.ambassadors || 0}</div>
              <div className="text-xs text-muted-foreground mt-1">FoundHers50: {metrics?.foundHers50 || 0}</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3 mb-2">
                <div className="p-2 rounded-lg bg-blue-500/10 text-blue-600">
                  <Zap className="h-5 w-5" />
                </div>
                <span className="text-sm text-muted-foreground">Subscribers</span>
              </div>
              <div className="text-2xl font-bold">{metrics?.activeSubscribers || 0}</div>
              <div className="text-xs text-muted-foreground mt-1">Active paid members</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3 mb-2">
                <div className="p-2 rounded-lg bg-green-500/10 text-green-600">
                  <TrendingUp className="h-5 w-5" />
                </div>
                <span className="text-sm text-muted-foreground">Referral Clicks</span>
              </div>
              <div className="text-2xl font-bold">{metrics?.totalClicks || 0}</div>
              <div className="text-xs text-muted-foreground mt-1">+{metrics?.clicksToday || 0} today</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3 mb-2">
                <div className="p-2 rounded-lg bg-purple-500/10 text-purple-600">
                  <GraduationCap className="h-5 w-5" />
                </div>
                <span className="text-sm text-muted-foreground">Assessments</span>
              </div>
              <div className="text-2xl font-bold">{metrics?.assessmentsCompleted || 0}</div>
              <div className="text-xs text-muted-foreground mt-1">+{metrics?.assessmentsToday || 0} today</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3 mb-2">
                <div className="p-2 rounded-lg bg-teal-500/10 text-teal-600">
                  <Building2 className="h-5 w-5" />
                </div>
                <span className="text-sm text-muted-foreground">Network Profiles</span>
              </div>
              <div className="text-2xl font-bold">{metrics?.networkProfiles || 0}</div>
              <div className="text-xs text-muted-foreground mt-1">Active in directory</div>
            </CardContent>
          </Card>
        </div>

        {/* Stripe Revenue & Trend Charts */}
        <div className="grid gap-6 lg:grid-cols-2 mb-8">
          {/* Stripe Revenue Card */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <CreditCard className="h-5 w-5 text-purple-500" />
                  Stripe Revenue
                </div>
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={syncStripePayments}
                  disabled={loadingStripe}
                >
                  <Download className={`h-4 w-4 mr-2 ${loadingStripe ? 'animate-spin' : ''}`} />
                  Sync
                </Button>
              </CardTitle>
              <CardDescription>
                Live payment data from Stripe
                {stripeData?.lastSynced && (
                  <span className="ml-2 text-xs">
                    • Synced: {stripeData.lastSynced.toLocaleTimeString()}
                  </span>
                )}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {stripeData ? (
                <div className="grid gap-4 grid-cols-2">
                  <div className="p-4 bg-green-500/10 rounded-lg">
                    <div className="text-2xl font-bold text-green-600">
                      ${((stripeData.monthlyRevenueCents || 0) / 100).toFixed(2)}
                    </div>
                    <div className="text-sm text-muted-foreground">30-Day Revenue</div>
                  </div>
                  <div className="p-4 bg-blue-500/10 rounded-lg">
                    <div className="text-2xl font-bold text-blue-600">
                      {stripeData.activeSubscriptions || 0}
                    </div>
                    <div className="text-sm text-muted-foreground">Active Subs</div>
                  </div>
                  <div className="p-4 bg-purple-500/10 rounded-lg">
                    <div className="text-2xl font-bold text-purple-600">
                      ${((stripeData.availableBalance || 0) / 100).toFixed(2)}
                    </div>
                    <div className="text-sm text-muted-foreground">Available</div>
                  </div>
                  <div className="p-4 bg-yellow-500/10 rounded-lg">
                    <div className="text-2xl font-bold text-yellow-600">
                      ${((stripeData.pendingBalance || 0) / 100).toFixed(2)}
                    </div>
                    <div className="text-sm text-muted-foreground">Pending</div>
                  </div>
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  {loadingStripe ? (
                    <div className="flex items-center justify-center gap-2">
                      <RefreshCw className="h-4 w-4 animate-spin" />
                      Loading Stripe data...
                    </div>
                  ) : (
                    <div>
                      <p>Click "Sync" to fetch Stripe data</p>
                      <p className="text-xs mt-1">Requires Stripe to be configured</p>
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>

          {/* 7-Day Trend Chart */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5 text-blue-500" />
                7-Day Activity Trends
              </CardTitle>
              <CardDescription>New users, credits awarded, and clicks</CardDescription>
            </CardHeader>
            <CardContent>
              {trendData.length > 0 ? (
                <ResponsiveContainer width="100%" height={200}>
                  <AreaChart data={trendData}>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                    <XAxis dataKey="date" className="text-xs" />
                    <YAxis className="text-xs" />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: 'hsl(var(--card))', 
                        border: '1px solid hsl(var(--border))',
                        borderRadius: '8px'
                      }} 
                    />
                    <Legend />
                    <Area 
                      type="monotone" 
                      dataKey="users" 
                      stackId="1"
                      stroke="hsl(var(--primary))" 
                      fill="hsl(var(--primary))" 
                      fillOpacity={0.3}
                      name="New Users"
                    />
                    <Area 
                      type="monotone" 
                      dataKey="clicks" 
                      stackId="2"
                      stroke="#22c55e" 
                      fill="#22c55e" 
                      fillOpacity={0.3}
                      name="Clicks"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-[200px] flex items-center justify-center text-muted-foreground">
                  <RefreshCw className="h-4 w-4 animate-spin mr-2" />
                  Loading trends...
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          {/* Revenue Streams Config */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-green-500" />
                Revenue Streams Configuration
              </CardTitle>
              <CardDescription>Configure pricing for all revenue sources</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-6 md:grid-cols-2">
                {/* Subscriptions */}
                <div>
                  <h4 className="font-medium mb-3 flex items-center gap-2">
                    <Crown className="h-4 w-4 text-yellow-500" />
                    Subscriptions (Monthly)
                  </h4>
                  <div className="space-y-2">
                    <ConfigInput label="GOLD Tier" value={config.goldMonthly} onChange={(v) => updateConfig('goldMonthly', v)} prefix="$" />
                    <ConfigInput label="RISE Tier" value={config.riseMonthly} onChange={(v) => updateConfig('riseMonthly', v)} prefix="$" />
                    <ConfigInput label="BLACK Tier" value={config.blackMonthly} onChange={(v) => updateConfig('blackMonthly', v)} prefix="$" />
                    <ConfigInput label="Enterprise" value={config.enterpriseMonthly} onChange={(v) => updateConfig('enterpriseMonthly', v)} prefix="$" />
                  </div>
                </div>

                {/* Events & Classes */}
                <div>
                  <h4 className="font-medium mb-3 flex items-center gap-2">
                    <Ticket className="h-4 w-4 text-purple-500" />
                    Events & Classes
                  </h4>
                  <div className="space-y-2">
                    <ConfigInput label="Avg Event Fee" value={config.eventFeeAvg} onChange={(v) => updateConfig('eventFeeAvg', v)} prefix="$" />
                    <ConfigInput label="Avg Class Fee" value={config.classFeeAvg} onChange={(v) => updateConfig('classFeeAvg', v)} prefix="$" />
                    <ConfigInput label="Certification Fee" value={config.certificationFee} onChange={(v) => updateConfig('certificationFee', v)} prefix="$" />
                  </div>
                </div>

                {/* Sponsorships & Intros */}
                <div>
                  <h4 className="font-medium mb-3 flex items-center gap-2">
                    <Megaphone className="h-4 w-4 text-orange-500" />
                    Sponsorships & Curated Intros
                  </h4>
                  <div className="space-y-2">
                    <ConfigInput label="Avg Sponsorship" value={config.sponsorshipAvg} onChange={(v) => updateConfig('sponsorshipAvg', v)} prefix="$" />
                    <ConfigInput label="Curated Intro Fee" value={config.curatedIntroFee} onChange={(v) => updateConfig('curatedIntroFee', v)} prefix="$" />
                    <p className="text-xs text-muted-foreground mt-1">
                      Intros: Investors, Policy Makers, Philanthropists, Fortune 2000
                    </p>
                  </div>
                </div>

                {/* Marketplace & Credits */}
                <div>
                  <h4 className="font-medium mb-3 flex items-center gap-2">
                    <Building2 className="h-4 w-4 text-blue-500" />
                    Marketplace & Credits
                  </h4>
                  <div className="space-y-2">
                    <ConfigInput label="Marketplace Commission" value={config.marketplaceCommission} onChange={(v) => updateConfig('marketplaceCommission', v)} suffix="%" />
                    <ConfigInput label="Credits per $1" value={config.creditsPerDollar} onChange={(v) => updateConfig('creditsPerDollar', v)} />
                    <p className="text-xs text-muted-foreground">
                      1 credit = ${creditValue.toFixed(4)}
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Cost Structure */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingDown className="h-5 w-5 text-red-500" />
                Cost Structure
              </CardTitle>
              <CardDescription>Your operational costs</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h4 className="font-medium mb-3 flex items-center gap-2">
                  <Zap className="h-4 w-4 text-yellow-500" />
                  Usage Costs
                </h4>
                <div className="space-y-2">
                  <ConfigInput label="Per AI Message" value={config.costPerAIMessage} onChange={(v) => updateConfig('costPerAIMessage', v)} prefix="$" step={0.01} />
                  <ConfigInput label="Per Assessment" value={config.costPerAssessment} onChange={(v) => updateConfig('costPerAssessment', v)} prefix="$" step={0.01} />
                  <ConfigInput label="Per Lovable Credit" value={config.costPerLovableCredit} onChange={(v) => updateConfig('costPerLovableCredit', v)} prefix="$" step={0.001} />
                </div>
              </div>
              
              <Separator />
              
              <div>
                <h4 className="font-medium mb-3">Fixed Costs</h4>
                <ConfigInput label="Server/Month" value={config.serverCostMonthly} onChange={(v) => updateConfig('serverCostMonthly', v)} prefix="$" />
              </div>

              <Separator />

              <div className="p-4 bg-destructive/10 rounded-lg">
                <div className="flex justify-between items-center">
                  <span className="font-medium">Est. Monthly Cost</span>
                  <span className="text-xl font-bold text-destructive">
                    ${estimatedMonthlyCost.toFixed(2)}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Credit Economy Summary */}
        <Card className="mt-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5 text-primary" />
              Credit Economy Health
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-5 mb-6">
              <div className="text-center p-4 bg-green-500/10 rounded-lg">
                <div className="text-2xl font-bold text-green-600">
                  {metrics?.totalCreditsAwarded?.toLocaleString() || 0}
                </div>
                <div className="text-sm text-muted-foreground">Total Awarded</div>
              </div>
              <div className="text-center p-4 bg-red-500/10 rounded-lg">
                <div className="text-2xl font-bold text-red-600">
                  {metrics?.totalCreditsSpent?.toLocaleString() || 0}
                </div>
                <div className="text-sm text-muted-foreground">Total Spent</div>
              </div>
              <div className="text-center p-4 bg-yellow-500/10 rounded-lg">
                <div className="text-2xl font-bold text-yellow-600">
                  {metrics?.totalCreditsCirculating?.toLocaleString() || 0}
                </div>
                <div className="text-sm text-muted-foreground">Circulating</div>
              </div>
              <div className="text-center p-4 bg-blue-500/10 rounded-lg">
                <div className="text-2xl font-bold text-blue-600">
                  {metrics?.activeSubscribers || 0}
                </div>
                <div className="text-sm text-muted-foreground">Subscribers</div>
              </div>
              <div className="text-center p-4 bg-purple-500/10 rounded-lg">
                <div className="text-2xl font-bold text-purple-600">
                  {((metrics?.convertedReferrals || 0) / Math.max(metrics?.totalReferrals || 1, 1) * 100).toFixed(1)}%
                </div>
                <div className="text-sm text-muted-foreground">Referral Conversion</div>
              </div>
            </div>

            {/* Transaction Breakdown */}
            {metrics?.transactionsByType && Object.keys(metrics.transactionsByType).length > 0 && (
              <div>
                <h4 className="font-medium mb-3">Credit Distribution by Source</h4>
                <div className="grid gap-2 md:grid-cols-3 lg:grid-cols-4">
                  {Object.entries(metrics.transactionsByType)
                    .sort((a, b) => b[1].totalCredits - a[1].totalCredits)
                    .map(([type, data]) => (
                      <div key={type} className="flex justify-between items-center p-3 bg-muted/50 rounded-lg">
                        <span className="text-sm capitalize">{type.replace(/_/g, ' ')}</span>
                        <div className="text-right">
                          <div className="font-semibold">{data.totalCredits.toLocaleString()}</div>
                          <div className="text-xs text-muted-foreground">{data.count} txns</div>
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
        </>
        )}
      </div>
    </div>
  );
};

// Helper Components
interface MetricCardProps {
  icon: React.ElementType;
  label: string;
  value: string | number;
  subtext: string;
  color: 'primary' | 'success' | 'warning' | 'accent';
}

const MetricCard = ({ icon: Icon, label, value, subtext, color }: MetricCardProps) => {
  const colorClasses = {
    primary: 'bg-primary/10 text-primary',
    success: 'bg-green-500/10 text-green-600',
    warning: 'bg-yellow-500/10 text-yellow-600',
    accent: 'bg-purple-500/10 text-purple-600'
  };

  return (
    <Card>
      <CardContent className="pt-6">
        <div className="flex items-center gap-3 mb-2">
          <div className={`p-2 rounded-lg ${colorClasses[color]}`}>
            <Icon className="h-5 w-5" />
          </div>
          <span className="text-sm text-muted-foreground">{label}</span>
        </div>
        <div className="text-2xl font-bold">{value}</div>
        <div className="text-xs text-muted-foreground mt-1">{subtext}</div>
      </CardContent>
    </Card>
  );
};

interface ConfigInputProps {
  label: string;
  value: number;
  onChange: (value: number) => void;
  prefix?: string;
  suffix?: string;
  step?: number;
}

const ConfigInput = ({ label, value, onChange, prefix, suffix, step = 1 }: ConfigInputProps) => (
  <div className="flex items-center gap-2">
    <Label className="text-sm w-32 shrink-0">{label}</Label>
    <div className="flex items-center gap-1 flex-1">
      {prefix && <span className="text-muted-foreground text-sm">{prefix}</span>}
      <Input
        type="number"
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="h-8"
      />
      {suffix && <span className="text-muted-foreground text-sm">{suffix}</span>}
    </div>
  </div>
);

export default AdminFinancials;
