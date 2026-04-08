import { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useSafeBackNavigation } from '@/hooks/useSafeBackNavigation';
import { useAuth } from "@/hooks/useAuth";
import { useEcosystemConfig } from "@/hooks/useEcosystemConfig";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Slider } from "@/components/ui/slider";
import { Badge } from "@/components/ui/badge";
import { 
  ArrowLeft, TrendingUp, Rocket, Target, DollarSign, Users, 
  Zap, Share2, Calculator, Coins, ArrowRight, Sparkles, Globe, Percent
} from "lucide-react";

// Current ecosystem data
const CURRENT_STATE = {
  totalUsers: 111,
  totalCredits: 12935,
  avgCreditsPerUser: 117,
};

// PPP Tiers - Manual control for regional pricing
const PPP_TIERS = {
  tier1: { name: "Tier 1 (US, UK, EU, AU)", discount: 0, countries: ["US", "GB", "DE", "FR", "AU", "CA", "NL", "CH", "SE", "NO"] },
  tier2: { name: "Tier 2 (Eastern EU, LATAM)", discount: 0.30, countries: ["PL", "MX", "BR", "AR", "CL", "CZ", "HU", "PT", "ES", "IT"] },
  tier3: { name: "Tier 3 (Asia, Africa)", discount: 0.50, countries: ["IN", "PH", "VN", "ID", "TH", "NG", "KE", "ZA", "EG", "PK"] },
  tier4: { name: "Tier 4 (Emerging)", discount: 0.70, countries: ["BD", "NP", "GH", "TZ", "UG", "MW", "ZM", "RW", "ET", "MM"] },
};

// Enterprise tiers (static for now)
const ENTERPRISE_TIERS = {
  individual: 6500,
  team: 15000,
  department: 30000,
  enterprise: 100000,
};

interface GrowthConfig {
  startingUsers: number;
  referralsPerUser: number;
  conversionRate: number;
  monthlyChurn: number;
  avgRevenuePerPaidUser: number;
  paidConversionRate: number;
  fullAssessmentPrice: number;
  fullAssessmentCredits: number;
  assessmentTakeRate: number;
  projectionMonths: number;
  pppEnabled: boolean;
  pppTier2Percent: number;
  pppTier3Percent: number;
  pppTier4Percent: number;
}

const defaultConfig: GrowthConfig = {
  startingUsers: 111,
  referralsPerUser: 2.5,
  conversionRate: 25,
  monthlyChurn: 5,
  avgRevenuePerPaidUser: 99,
  paidConversionRate: 15,
  fullAssessmentPrice: 197,
  fullAssessmentCredits: 1000,
  assessmentTakeRate: 40,
  projectionMonths: 36,
  pppEnabled: true,
  pppTier2Percent: 20, // % of users in Tier 2
  pppTier3Percent: 15, // % of users in Tier 3
  pppTier4Percent: 5,  // % of users in Tier 4
};

const GrowthProjections = () => {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const handleBack = useSafeBackNavigation();
  const ecosystemConfig = useEcosystemConfig();
  const [config, setConfig] = useState<GrowthConfig>(defaultConfig);

  // Build dynamic revenue streams from ecosystem config
  const REVENUE_STREAMS = useMemo(() => ({
    assessment: {
      basePrice: ecosystemConfig.pricing.assessment.amount_cents / 100,
      credits: ecosystemConfig.pricing.assessment.credits,
      referralCommission: ecosystemConfig.commissions.referral_first_year / 100,
    },
    memberships: {
      gold: { 
        price: ecosystemConfig.pricing.gold.amount_cents / 100, 
        referralCommissionY1: ecosystemConfig.commissions.referral_first_year / 100, 
        referralCommissionOngoing: ecosystemConfig.commissions.referral_ongoing / 100 
      },
      rose: { 
        price: ecosystemConfig.pricing.rose.amount_cents / 100, 
        referralCommissionY1: ecosystemConfig.commissions.referral_first_year / 100, 
        referralCommissionOngoing: ecosystemConfig.commissions.referral_ongoing / 100 
      },
      black: { 
        price: ecosystemConfig.pricing.black.amount_cents / 100, 
        referralCommissionY1: ecosystemConfig.commissions.referral_first_year / 100, 
        referralCommissionOngoing: ecosystemConfig.commissions.referral_ongoing / 100 
      },
    },
    enterprise: ENTERPRISE_TIERS,
    marketplace: {
      platformFee: ecosystemConfig.commissions.marketplace / 100,
    },
  }), [ecosystemConfig]);

  // Build dynamic credit economics from ecosystem config
  const CREDIT_ECONOMICS = useMemo(() => ({
    earn: {
      signup: ecosystemConfig.credits.earn.signup,
      liteAssessment: ecosystemConfig.credits.earn.assessment_complete,
      profileComplete: ecosystemConfig.credits.earn.profile_complete,
      dailyLogin: ecosystemConfig.credits.earn.daily_login,
      videoWatch: ecosystemConfig.credits.earn.video_watch,
      referralClick: ecosystemConfig.credits.earn.referral_click,
      referralSignup: ecosystemConfig.credits.earn.referral_signup,
    },
    burn: {
      mentorChat: ecosystemConfig.credits.burn.mentor_chat,
      premiumContent: ecosystemConfig.credits.burn.premium_content,
      profileBoost: ecosystemConfig.credits.burn.profile_boost,
      introRequest: ecosystemConfig.credits.burn.intro_request,
      connectionRequest: ecosystemConfig.credits.burn.connection_request,
      badgeRenewal: ecosystemConfig.credits.burn.badge_renewal,
      fullAssessment: ecosystemConfig.credits.burn.full_assessment,
    },
  }), [ecosystemConfig]);

  // Sync config with ecosystem values when loaded
  useEffect(() => {
    if (!ecosystemConfig.isLoading) {
      setConfig(prev => ({
        ...prev,
        fullAssessmentPrice: ecosystemConfig.pricing.assessment.amount_cents / 100,
        fullAssessmentCredits: ecosystemConfig.pricing.assessment.credits,
        avgRevenuePerPaidUser: ecosystemConfig.pricing.gold.amount_cents / 100,
      }));
    }
  }, [ecosystemConfig.isLoading, ecosystemConfig.pricing]);

  useEffect(() => {
    if (!loading && !user) {
      navigate("/auth");
    }
  }, [user, loading, navigate]);

  if (loading || ecosystemConfig.isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!user) return null;

  const updateConfig = (key: keyof GrowthConfig, value: number | boolean) => {
    setConfig((prev) => ({ ...prev, [key]: value }));
  };

  // Calculate PPP-adjusted price
  const getPPPAdjustedPrice = (basePrice: number) => {
    if (!config.pppEnabled) return basePrice;
    
    const tier1Percent = 100 - config.pppTier2Percent - config.pppTier3Percent - config.pppTier4Percent;
    const avgPrice = 
      (tier1Percent / 100 * basePrice) +
      (config.pppTier2Percent / 100 * basePrice * (1 - PPP_TIERS.tier2.discount)) +
      (config.pppTier3Percent / 100 * basePrice * (1 - PPP_TIERS.tier3.discount)) +
      (config.pppTier4Percent / 100 * basePrice * (1 - PPP_TIERS.tier4.discount));
    
    return avgPrice;
  };

  // === VIRAL GROWTH MODEL (36 months) ===
  const calculateViralGrowth = (months: number) => {
    const results = [];
    let users = config.startingUsers;
    let totalRevenue = 0;
    let totalCommissionsPaid = 0;
    let totalCreditsInCirculation = CURRENT_STATE.totalCredits;
    
    const adjustedAssessmentPrice = getPPPAdjustedPrice(config.fullAssessmentPrice);
    const adjustedMembershipPrice = getPPPAdjustedPrice(config.avgRevenuePerPaidUser);
    
    for (let month = 1; month <= months; month++) {
      const newReferrals = Math.round(users * config.referralsPerUser * (config.conversionRate / 100));
      const churned = Math.round(users * (config.monthlyChurn / 100));
      users = users + newReferrals - churned;
      
      // Paid conversions
      const paidUsers = Math.round(users * (config.paidConversionRate / 100));
      const subscriptionRevenue = paidUsers * adjustedMembershipPrice;
      
      // Assessment revenue
      const assessmentBuyers = Math.round(newReferrals * (config.assessmentTakeRate / 100));
      const cashBuyers = Math.round(assessmentBuyers * 0.4);
      const creditBuyers = assessmentBuyers - cashBuyers;
      const assessmentRevenue = cashBuyers * adjustedAssessmentPrice;
      
      // Commissions paid out (20% on memberships + 20% on assessments)
      const membershipCommissions = subscriptionRevenue * REVENUE_STREAMS.memberships.gold.referralCommissionY1;
      const assessmentCommissions = assessmentRevenue * REVENUE_STREAMS.assessment.referralCommission;
      const monthlyCommissions = membershipCommissions + assessmentCommissions;
      totalCommissionsPaid += monthlyCommissions;
      
      // Net revenue (after commissions)
      const grossRevenue = subscriptionRevenue + assessmentRevenue;
      const netRevenue = grossRevenue - monthlyCommissions;
      
      // Credits economics
      const creditsAwarded = newReferrals * (CREDIT_ECONOMICS.earn.signup + CREDIT_ECONOMICS.earn.liteAssessment);
      const creditsBurned = creditBuyers * config.fullAssessmentCredits;
      totalCreditsInCirculation += creditsAwarded - creditsBurned;
      
      totalRevenue += grossRevenue;
      
      results.push({
        month,
        users,
        newReferrals,
        churned,
        paidUsers,
        subscriptionRevenue,
        assessmentBuyers,
        assessmentRevenue,
        grossRevenue,
        commissionsPaid: monthlyCommissions,
        netRevenue,
        totalRevenue,
        totalCommissionsPaid,
        totalCredits: totalCreditsInCirculation,
        avgCredits: Math.round(totalCreditsInCirculation / users),
      });
    }
    
    return results;
  };

  // Calculate K-factor
  const kFactor = config.referralsPerUser * (config.conversionRate / 100);
  const isViral = kFactor > 1;

  // Growth projections
  const growthData = calculateViralGrowth(config.projectionMonths);
  
  // Find milestones
  const find1M = growthData.find(d => d.totalRevenue >= 1000000);
  const find10M = growthData.find(d => d.totalRevenue >= 10000000);
  const find100M = growthData.find(d => d.totalRevenue >= 100000000);
  const find500M = growthData.find(d => d.totalRevenue >= 500000000);

  const formatCurrency = (amount: number) => {
    if (amount >= 1000000) return `$${(amount / 1000000).toFixed(1)}M`;
    if (amount >= 1000) return `$${(amount / 1000).toFixed(0)}K`;
    return `$${amount.toFixed(0)}`;
  };

  const formatNumber = (num: number) => {
    if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`;
    if (num >= 1000) return `${(num / 1000).toFixed(1)}K`;
    return num.toString();
  };

  // Credit sustainability
  const avgCreditsEarnedPerUser = CREDIT_ECONOMICS.earn.signup + CREDIT_ECONOMICS.earn.liteAssessment + 
    (CREDIT_ECONOMICS.earn.dailyLogin * 20) + (CREDIT_ECONOMICS.earn.referralSignup * config.referralsPerUser);
  
  const avgCreditsBurnedPerUser = (CREDIT_ECONOMICS.burn.mentorChat * 10) + 
    (config.assessmentTakeRate / 100 * config.fullAssessmentCredits * 0.6);
  
  const creditBalance = avgCreditsEarnedPerUser - avgCreditsBurnedPerUser;

  // Last month stats
  const lastMonth = growthData[growthData.length - 1];

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8 max-w-7xl">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <Button variant="ghost" size="icon" onClick={handleBack}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div className="flex-1">
            <h1 className="text-3xl font-bold flex items-center gap-2">
              <Rocket className="h-8 w-8 text-primary" />
              Growth & Revenue Projections
            </h1>
            <p className="text-muted-foreground">
              {config.projectionMonths}-month modeling • $197 Assessment • 20% Referral Commissions • PPP Pricing
            </p>
          </div>
        </div>

        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="growth">Viral Growth</TabsTrigger>
            <TabsTrigger value="revenue">Revenue Streams</TabsTrigger>
            <TabsTrigger value="ppp">PPP Pricing</TabsTrigger>
            <TabsTrigger value="credits">Credit Economy</TabsTrigger>
          </TabsList>

          {/* OVERVIEW TAB */}
          <TabsContent value="overview" className="space-y-6">
            {/* Current State */}
            <div className="grid gap-4 md:grid-cols-5">
              <Card className="bg-gradient-to-br from-blue-500/10 to-purple-500/10 border-blue-500/30">
                <CardHeader className="pb-2">
                  <CardDescription>Current Users</CardDescription>
                  <CardTitle className="text-3xl">{CURRENT_STATE.totalUsers}</CardTitle>
                </CardHeader>
              </Card>
              <Card className="bg-gradient-to-br from-green-500/10 to-emerald-500/10 border-green-500/30">
                <CardHeader className="pb-2">
                  <CardDescription>Month {config.projectionMonths} Users</CardDescription>
                  <CardTitle className="text-3xl">{formatNumber(lastMonth?.users || 0)}</CardTitle>
                </CardHeader>
              </Card>
              <Card className="bg-gradient-to-br from-amber-500/10 to-orange-500/10 border-amber-500/30">
                <CardHeader className="pb-2">
                  <CardDescription>Projected Revenue</CardDescription>
                  <CardTitle className="text-3xl">{formatCurrency(lastMonth?.totalRevenue || 0)}</CardTitle>
                </CardHeader>
              </Card>
              <Card className="bg-gradient-to-br from-red-500/10 to-pink-500/10 border-red-500/30">
                <CardHeader className="pb-2">
                  <CardDescription>Commissions Paid</CardDescription>
                  <CardTitle className="text-3xl">{formatCurrency(lastMonth?.totalCommissionsPaid || 0)}</CardTitle>
                </CardHeader>
              </Card>
              <Card className={`bg-gradient-to-br ${isViral ? 'from-emerald-500/10 to-green-500/10 border-emerald-500/30' : 'from-red-500/10 to-orange-500/10 border-red-500/30'}`}>
                <CardHeader className="pb-2">
                  <CardDescription>K-Factor</CardDescription>
                  <CardTitle className="text-3xl flex items-center gap-2">
                    {kFactor.toFixed(2)}
                    {isViral ? <Zap className="h-5 w-5 text-green-500" /> : null}
                  </CardTitle>
                </CardHeader>
              </Card>
            </div>

            {/* Revenue Milestones */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Target className="h-5 w-5" />
                  Revenue Milestones ({config.projectionMonths} months)
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4 md:grid-cols-4">
                  <div className={`p-4 border rounded-lg text-center ${find1M ? 'bg-green-500/10 border-green-500' : ''}`}>
                    <div className="text-2xl font-bold text-green-500">$1M</div>
                    <div className="text-sm text-muted-foreground">
                      {find1M ? `Month ${find1M.month}` : `${config.projectionMonths}+ months`}
                    </div>
                    <div className="text-xs mt-1">
                      {find1M ? `${formatNumber(find1M.users)} users` : "Increase growth"}
                    </div>
                  </div>
                  <div className={`p-4 border rounded-lg text-center ${find10M ? 'bg-blue-500/10 border-blue-500' : ''}`}>
                    <div className="text-2xl font-bold text-blue-500">$10M</div>
                    <div className="text-sm text-muted-foreground">
                      {find10M ? `Month ${find10M.month}` : `${config.projectionMonths}+ months`}
                    </div>
                  </div>
                  <div className={`p-4 border rounded-lg text-center ${find100M ? 'bg-purple-500/10 border-purple-500' : ''}`}>
                    <div className="text-2xl font-bold text-purple-500">$100M</div>
                    <div className="text-sm text-muted-foreground">
                      {find100M ? `Month ${find100M.month}` : `${config.projectionMonths}+ months`}
                    </div>
                  </div>
                  <div className={`p-4 border rounded-lg text-center bg-gradient-to-br from-amber-500/10 to-orange-500/10 ${find500M ? 'border-amber-500' : ''}`}>
                    <div className="text-2xl font-bold text-amber-500">$500M</div>
                    <div className="text-sm text-muted-foreground">
                      {find500M ? `Month ${find500M.month}` : `${config.projectionMonths}+ months`}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Quick Config */}
            <Card>
              <CardHeader>
                <CardTitle>Quick Model Adjustments</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid gap-6 md:grid-cols-3">
                  <div>
                    <Label>Projection Period: {config.projectionMonths} months</Label>
                    <Slider
                      value={[config.projectionMonths]}
                      onValueChange={(v) => updateConfig("projectionMonths", v[0])}
                      min={12}
                      max={60}
                      step={6}
                      className="mt-2"
                    />
                  </div>
                  <div>
                    <Label>Referrals per User: {config.referralsPerUser}</Label>
                    <Slider
                      value={[config.referralsPerUser]}
                      onValueChange={(v) => updateConfig("referralsPerUser", v[0])}
                      min={0.5}
                      max={5}
                      step={0.1}
                      className="mt-2"
                    />
                  </div>
                  <div>
                    <Label>Conversion Rate: {config.conversionRate}%</Label>
                    <Slider
                      value={[config.conversionRate]}
                      onValueChange={(v) => updateConfig("conversionRate", v[0])}
                      min={5}
                      max={50}
                      step={1}
                      className="mt-2"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* VIRAL GROWTH TAB */}
          <TabsContent value="growth" className="space-y-6">
            <div className="grid gap-6 lg:grid-cols-3">
              {/* Config Panel */}
              <Card className="lg:col-span-1">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Share2 className="h-5 w-5" />
                    Growth Parameters
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label>Starting Users</Label>
                    <Input
                      type="number"
                      value={config.startingUsers}
                      onChange={(e) => updateConfig("startingUsers", Number(e.target.value))}
                    />
                  </div>
                  <div>
                    <Label>Referrals per User</Label>
                    <Input
                      type="number"
                      step="0.1"
                      value={config.referralsPerUser}
                      onChange={(e) => updateConfig("referralsPerUser", Number(e.target.value))}
                    />
                  </div>
                  <div>
                    <Label>Conversion Rate (%)</Label>
                    <Input
                      type="number"
                      value={config.conversionRate}
                      onChange={(e) => updateConfig("conversionRate", Number(e.target.value))}
                    />
                  </div>
                  <div>
                    <Label>Monthly Churn (%)</Label>
                    <Input
                      type="number"
                      value={config.monthlyChurn}
                      onChange={(e) => updateConfig("monthlyChurn", Number(e.target.value))}
                    />
                  </div>
                  <Separator />
                  <div>
                    <Label>Paid Conversion (%)</Label>
                    <Input
                      type="number"
                      value={config.paidConversionRate}
                      onChange={(e) => updateConfig("paidConversionRate", Number(e.target.value))}
                    />
                  </div>
                  <div>
                    <Label>Assessment Take Rate (%)</Label>
                    <Input
                      type="number"
                      value={config.assessmentTakeRate}
                      onChange={(e) => updateConfig("assessmentTakeRate", Number(e.target.value))}
                    />
                  </div>
                </CardContent>
              </Card>

              {/* Growth Table */}
              <Card className="lg:col-span-2">
                <CardHeader>
                  <CardTitle>{config.projectionMonths}-Month Growth Projection</CardTitle>
                  <CardDescription>
                    K-Factor: <span className={isViral ? "text-green-500 font-bold" : "text-amber-500"}>{kFactor.toFixed(2)}</span>
                    {isViral && " (Viral!)"}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="max-h-[500px] overflow-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Month</TableHead>
                          <TableHead className="text-right">Users</TableHead>
                          <TableHead className="text-right">New</TableHead>
                          <TableHead className="text-right">Gross $</TableHead>
                          <TableHead className="text-right">Commissions</TableHead>
                          <TableHead className="text-right">Net $</TableHead>
                          <TableHead className="text-right">Total $</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {growthData.map((row) => (
                          <TableRow 
                            key={row.month} 
                            className={
                              row.totalRevenue >= 1000000 && growthData[row.month - 2]?.totalRevenue < 1000000 
                                ? "bg-green-500/10" 
                                : row.totalRevenue >= 10000000 && growthData[row.month - 2]?.totalRevenue < 10000000
                                ? "bg-blue-500/10"
                                : ""
                            }
                          >
                            <TableCell className="font-medium">{row.month}</TableCell>
                            <TableCell className="text-right">{formatNumber(row.users)}</TableCell>
                            <TableCell className="text-right text-green-600">+{formatNumber(row.newReferrals)}</TableCell>
                            <TableCell className="text-right">{formatCurrency(row.grossRevenue)}</TableCell>
                            <TableCell className="text-right text-red-500">-{formatCurrency(row.commissionsPaid)}</TableCell>
                            <TableCell className="text-right">{formatCurrency(row.netRevenue)}</TableCell>
                            <TableCell className="text-right font-medium">{formatCurrency(row.totalRevenue)}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* REVENUE STREAMS TAB */}
          <TabsContent value="revenue" className="space-y-6">
            <div className="grid gap-6 md:grid-cols-2">
              {/* Consumer Revenue */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Users className="h-5 w-5" />
                    Consumer Revenue
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Product</TableHead>
                        <TableHead className="text-right">Price</TableHead>
                        <TableHead className="text-right">Commission</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      <TableRow className="bg-primary/10">
                        <TableCell className="font-medium">Full Assessment</TableCell>
                        <TableCell className="text-right">${REVENUE_STREAMS.assessment.basePrice}</TableCell>
                        <TableCell className="text-right text-amber-600">20%</TableCell>
                      </TableRow>
                      <TableRow>
                        <TableCell>GOLD Membership</TableCell>
                        <TableCell className="text-right">${REVENUE_STREAMS.memberships.gold.price}/mo</TableCell>
                        <TableCell className="text-right text-amber-600">20% Y1, 2% ongoing</TableCell>
                      </TableRow>
                      <TableRow>
                        <TableCell>ROSE Membership</TableCell>
                        <TableCell className="text-right">${REVENUE_STREAMS.memberships.rose.price}/mo</TableCell>
                        <TableCell className="text-right text-amber-600">20% Y1, 2% ongoing</TableCell>
                      </TableRow>
                      <TableRow>
                        <TableCell>BLACK Membership</TableCell>
                        <TableCell className="text-right">${REVENUE_STREAMS.memberships.black.price}/mo</TableCell>
                        <TableCell className="text-right text-amber-600">20% Y1, 2% ongoing</TableCell>
                      </TableRow>
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>

              {/* Enterprise Revenue */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <DollarSign className="h-5 w-5" />
                    Enterprise Revenue
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Tier</TableHead>
                        <TableHead className="text-right">Price</TableHead>
                        <TableHead className="text-right">Target</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      <TableRow>
                        <TableCell>Individual Seat</TableCell>
                        <TableCell className="text-right">${REVENUE_STREAMS.enterprise.individual.toLocaleString()}</TableCell>
                        <TableCell className="text-right text-muted-foreground">Investors, Advisors</TableCell>
                      </TableRow>
                      <TableRow>
                        <TableCell>Team License</TableCell>
                        <TableCell className="text-right">${REVENUE_STREAMS.enterprise.team.toLocaleString()}</TableCell>
                        <TableCell className="text-right text-muted-foreground">Small Firms</TableCell>
                      </TableRow>
                      <TableRow>
                        <TableCell>Department</TableCell>
                        <TableCell className="text-right">${REVENUE_STREAMS.enterprise.department.toLocaleString()}</TableCell>
                        <TableCell className="text-right text-muted-foreground">Corp Programs</TableCell>
                      </TableRow>
                      <TableRow className="bg-primary/10">
                        <TableCell className="font-medium">Enterprise</TableCell>
                        <TableCell className="text-right font-bold">${REVENUE_STREAMS.enterprise.enterprise.toLocaleString()}</TableCell>
                        <TableCell className="text-right text-muted-foreground">Fortune 2000, Gov</TableCell>
                      </TableRow>
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </div>

            {/* Platform Fees */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Percent className="h-5 w-5" />
                  Platform Fees & Commissions
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4 md:grid-cols-3">
                  <div className="p-4 border rounded-lg">
                    <h4 className="font-semibold mb-2">ONE Board Marketplace</h4>
                    <div className="text-3xl font-bold text-primary">20%</div>
                    <p className="text-sm text-muted-foreground">Platform fee on all bookings</p>
                  </div>
                  <div className="p-4 border rounded-lg">
                    <h4 className="font-semibold mb-2">Referral Commission (Year 1)</h4>
                    <div className="text-3xl font-bold text-amber-500">20%</div>
                    <p className="text-sm text-muted-foreground">On memberships + assessments</p>
                  </div>
                  <div className="p-4 border rounded-lg">
                    <h4 className="font-semibold mb-2">Ongoing Commission</h4>
                    <div className="text-3xl font-bold text-green-500">2%</div>
                    <p className="text-sm text-muted-foreground">Month 13+ forever</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* PPP PRICING TAB */}
          <TabsContent value="ppp" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Globe className="h-5 w-5" />
                  Purchasing Power Parity (PPP) Pricing
                </CardTitle>
                <CardDescription>
                  Adjust prices by region to maximize global accessibility while maintaining revenue
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex items-center gap-4">
                  <Badge variant={config.pppEnabled ? "default" : "outline"}>
                    {config.pppEnabled ? "PPP Enabled" : "PPP Disabled"}
                  </Badge>
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => updateConfig("pppEnabled", !config.pppEnabled)}
                  >
                    {config.pppEnabled ? "Disable" : "Enable"} PPP
                  </Button>
                </div>

                <div className="grid gap-6 md:grid-cols-2">
                  {/* Tier Configuration */}
                  <div className="space-y-4">
                    <h4 className="font-semibold">User Distribution by Tier</h4>
                    
                    <div className="p-4 border rounded-lg bg-green-500/5">
                      <div className="flex justify-between mb-2">
                        <span>{PPP_TIERS.tier1.name}</span>
                        <span className="font-bold">{100 - config.pppTier2Percent - config.pppTier3Percent - config.pppTier4Percent}%</span>
                      </div>
                      <div className="text-sm text-muted-foreground">Full price: ${REVENUE_STREAMS.assessment.basePrice}</div>
                    </div>
                    
                    <div>
                      <div className="flex justify-between mb-2">
                        <span>{PPP_TIERS.tier2.name}</span>
                        <span>{config.pppTier2Percent}%</span>
                      </div>
                      <Slider
                        value={[config.pppTier2Percent]}
                        onValueChange={(v) => updateConfig("pppTier2Percent", v[0])}
                        min={0}
                        max={40}
                        step={5}
                      />
                      <div className="text-sm text-muted-foreground mt-1">
                        Price: ${Math.round(REVENUE_STREAMS.assessment.basePrice * (1 - PPP_TIERS.tier2.discount))} ({PPP_TIERS.tier2.discount * 100}% off)
                      </div>
                    </div>
                    
                    <div>
                      <div className="flex justify-between mb-2">
                        <span>{PPP_TIERS.tier3.name}</span>
                        <span>{config.pppTier3Percent}%</span>
                      </div>
                      <Slider
                        value={[config.pppTier3Percent]}
                        onValueChange={(v) => updateConfig("pppTier3Percent", v[0])}
                        min={0}
                        max={30}
                        step={5}
                      />
                      <div className="text-sm text-muted-foreground mt-1">
                        Price: ${Math.round(REVENUE_STREAMS.assessment.basePrice * (1 - PPP_TIERS.tier3.discount))} ({PPP_TIERS.tier3.discount * 100}% off)
                      </div>
                    </div>
                    
                    <div>
                      <div className="flex justify-between mb-2">
                        <span>{PPP_TIERS.tier4.name}</span>
                        <span>{config.pppTier4Percent}%</span>
                      </div>
                      <Slider
                        value={[config.pppTier4Percent]}
                        onValueChange={(v) => updateConfig("pppTier4Percent", v[0])}
                        min={0}
                        max={20}
                        step={5}
                      />
                      <div className="text-sm text-muted-foreground mt-1">
                        Price: ${Math.round(REVENUE_STREAMS.assessment.basePrice * (1 - PPP_TIERS.tier4.discount))} ({PPP_TIERS.tier4.discount * 100}% off)
                      </div>
                    </div>
                  </div>

                  {/* Impact Preview */}
                  <div className="space-y-4">
                    <h4 className="font-semibold">Revenue Impact</h4>
                    
                    <div className="p-4 border rounded-lg">
                      <div className="text-sm text-muted-foreground mb-1">Full Assessment</div>
                      <div className="flex justify-between items-center">
                        <span>Base Price:</span>
                        <span className="font-bold">${REVENUE_STREAMS.assessment.basePrice}</span>
                      </div>
                      <div className="flex justify-between items-center text-primary">
                        <span>PPP-Adjusted Avg:</span>
                        <span className="font-bold">${getPPPAdjustedPrice(REVENUE_STREAMS.assessment.basePrice).toFixed(0)}</span>
                      </div>
                      <div className="text-xs text-muted-foreground mt-2">
                        Revenue reduction: {((1 - getPPPAdjustedPrice(REVENUE_STREAMS.assessment.basePrice) / REVENUE_STREAMS.assessment.basePrice) * 100).toFixed(0)}%
                      </div>
                    </div>

                    <div className="p-4 border rounded-lg">
                      <div className="text-sm text-muted-foreground mb-1">GOLD Membership</div>
                      <div className="flex justify-between items-center">
                        <span>Base Price:</span>
                        <span className="font-bold">${REVENUE_STREAMS.memberships.gold.price}/mo</span>
                      </div>
                      <div className="flex justify-between items-center text-primary">
                        <span>PPP-Adjusted Avg:</span>
                        <span className="font-bold">${getPPPAdjustedPrice(REVENUE_STREAMS.memberships.gold.price).toFixed(0)}/mo</span>
                      </div>
                    </div>

                    <div className="p-4 bg-amber-500/10 border border-amber-500 rounded-lg">
                      <h5 className="font-semibold mb-2">💡 Implementation Note</h5>
                      <p className="text-sm text-muted-foreground">
                        PPP is detected by country at checkout. Stripe handles currency conversion automatically. 
                        Users see prices in their local currency. You receive funds in your account currency.
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Country Tiers Table */}
            <Card>
              <CardHeader>
                <CardTitle>PPP Tier Countries</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4 md:grid-cols-4">
                  {Object.entries(PPP_TIERS).map(([key, tier]) => (
                    <div key={key} className="p-4 border rounded-lg">
                      <h4 className="font-semibold text-sm mb-2">{tier.name}</h4>
                      <div className="text-lg font-bold mb-2">
                        {tier.discount === 0 ? "Full Price" : `${tier.discount * 100}% Off`}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {tier.countries.join(", ")}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* CREDIT ECONOMY TAB */}
          <TabsContent value="credits" className="space-y-6">
            <div className="grid gap-6 lg:grid-cols-2">
              {/* Earning */}
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="flex items-center gap-2 text-green-500">
                    <TrendingUp className="h-5 w-5" />
                    Credits Earned (Inflow)
                  </CardTitle>
                  <CardDescription>"Earn fast early, slow down"</CardDescription>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Action</TableHead>
                        <TableHead className="text-right">Credits</TableHead>
                        <TableHead className="text-right">Frequency</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {Object.entries(CREDIT_ECONOMICS.earn).map(([action, credits]) => (
                        <TableRow key={action}>
                          <TableCell className="capitalize">{action.replace(/([A-Z])/g, ' $1')}</TableCell>
                          <TableCell className="text-right text-green-500">+{credits}</TableCell>
                          <TableCell className="text-right text-muted-foreground">
                            {action === 'dailyLogin' ? 'Daily' : action.includes('referral') ? 'Per event' : 'Once'}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                  <div className="mt-4 p-3 bg-green-500/10 rounded-lg">
                    <div className="text-sm">
                      <strong>Typical new user earns:</strong> {avgCreditsEarnedPerUser.toFixed(0)} credits/month
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Burning */}
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="flex items-center gap-2 text-red-500">
                    <Coins className="h-5 w-5" />
                    Credits Spent (Burn)
                  </CardTitle>
                  <CardDescription>High-value actions consume credits</CardDescription>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Action</TableHead>
                        <TableHead className="text-right">Credits</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {Object.entries(CREDIT_ECONOMICS.burn).map(([action, credits]) => (
                        <TableRow key={action} className={action === 'fullAssessment' ? 'bg-amber-500/10' : ''}>
                          <TableCell className="capitalize">
                            {action.replace(/([A-Z])/g, ' $1')}
                            {action === 'fullAssessment' && ' ⭐'}
                          </TableCell>
                          <TableCell className="text-right text-red-500 font-medium">-{credits}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                  <div className="mt-4 p-3 bg-red-500/10 rounded-lg">
                    <div className="text-sm">
                      <strong>Typical active user burns:</strong> {avgCreditsBurnedPerUser.toFixed(0)} credits/month
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Credit Balance */}
            <Card className={creditBalance > 0 ? "border-amber-500" : "border-green-500"}>
              <CardContent className="pt-6">
                <div className="text-center">
                  <h3 className="text-xl font-bold mb-2">
                    Net Credit Balance: {creditBalance > 0 ? "+" : ""}{creditBalance.toFixed(0)}/user/month
                  </h3>
                  <p className="text-muted-foreground">
                    {creditBalance > 0 
                      ? "⚠️ Credits accumulating faster than spent. Need more burn mechanisms."
                      : "✅ Credit economy is sustainable."}
                  </p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default GrowthProjections;
