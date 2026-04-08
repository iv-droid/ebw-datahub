import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ArrowLeft, Crown, Sparkles, TrendingUp, DollarSign, Users, Zap, Calculator, AlertTriangle, CheckCircle2 } from "lucide-react";

// Your actual pricing tiers
const PRICING_TIERS = [
  {
    id: "free",
    name: "FREE",
    subtitle: "For exploring the ecosystem",
    price: 0,
    credits: 50,
    badge: "White/Orange",
    color: "bg-muted",
    borderColor: "border-muted",
    capacityLabel: "Starter capacity",
    features: [
      "LITE Assessment (White Badge)",
      "ONELOVE Dashboard access",
      "ONE Blueprint",
      "BANXX account",
      "Referral code to earn",
      "24/7 Mentor IV",
      "Facebook Community",
      "ONE Network general access",
      "ONEBoard free listing"
    ]
  },
  {
    id: "starter",
    name: "STARTER",
    subtitle: "For getting started",
    price: 20,
    credits: 75,
    badge: "Orange (Level 2)",
    color: "bg-primary/10",
    borderColor: "border-primary",
    capacityLabel: "More capacity",
    features: [
      "Everything in FREE",
      "Expanded AI access",
      "Additional connections",
      "Voice minutes included",
      "Priority network matching",
      "Enhanced profile features",
      "Invitation-level badge"
    ]
  },
  {
    id: "gold",
    name: "GOLD Card",
    subtitle: "For active builders",
    price: 59,
    credits: 200,
    badge: "Yellow (Level 3+)",
    color: "bg-yellow-500/20",
    borderColor: "border-yellow-500",
    popular: true,
    capacityLabel: "Full capacity",
    features: [
      "Everything in STARTER",
      "Custom profile & projects",
      "Priority ONEBoard listing",
      "Virtual learning accelerators",
      "Chapter meeting access",
      "Monthly coaching calls",
      "Host ONETV Shows",
      "Investor access"
    ]
  },
  {
    id: "rose",
    name: "ROSE Card",
    subtitle: "For scaling founders",
    price: 197,
    credits: 500,
    badge: "Green/Blue (Levels 4-5)",
    color: "bg-pink-500/20",
    borderColor: "border-pink-500",
    capacityLabel: "Expanded capacity",
    features: [
      "Everything in GOLD",
      "Advanced profile features",
      "Deal Maker Mindset training",
      "Investor pitch preparation",
      "Featured ONEBoard placement",
      "Dedicated ROSE group calls",
      "Prioritized investor intros"
    ]
  },
  {
    id: "black",
    name: "BLACK Card",
    subtitle: "For proven leaders",
    price: 497,
    credits: 2500,
    badge: "Indigo/Black (Levels 6-7)",
    color: "bg-zinc-900",
    borderColor: "border-zinc-700",
    textColor: "text-white",
    capacityLabel: "Maximum capacity",
    features: [
      "Everything in ROSE",
      "Pro profile features",
      "1:1 strategy calls",
      "Concierge support",
      "Executive & Investor intros",
      "BDFC Accelerator access",
      "Exit strategy guidance"
    ]
  },
  {
    id: "enterprise",
    name: "ENTERPRISE",
    subtitle: "For organizations",
    price: null, // Custom
    credits: null, // Unlimited
    badge: "All Levels",
    color: "bg-gradient-to-r from-purple-500/20 to-pink-500/20",
    borderColor: "border-purple-500",
    capacityLabel: "Unlimited",
    features: [
      "Everything in BLACK",
      "Multi-seat team access",
      "White-label options",
      "Custom network building",
      "Dedicated account manager",
      "API & integration access",
      "Custom reporting"
    ]
  }
];

// Full Assessment (one-time purchase)
const FULL_ASSESSMENT = {
  name: "Smart Assessment",
  subtitle: "Your personalized 40+ page ONE Blueprint",
  price: 197,
  oneTime: true,
  features: [
    "Certified Member status",
    "Full badge color unlocked publicly",
    "40+ page personalized strategy guide",
    "Detailed score breakdown (18+ dimensions)",
    "7-step progression roadmap",
    "Strengths & growth area analysis",
    "Capital readiness assessment",
    "Priority investor matching signals",
    "Non-refundable (proprietary deliverable)"
  ]
};

// Badge progression levels
const BADGE_LEVELS = [
  { level: 1, badge: "White", revenue: "Starting out", criteria: "Free signup", status: "Official" },
  { level: 2, badge: "Orange", revenue: "< $100K", criteria: "Max free tier badge", status: "Official (cap)" },
  { level: 3, badge: "Yellow", revenue: "< $500K", criteria: "Certified member", status: "Certified" },
  { level: 4, badge: "Green", revenue: "$500K-$1M", criteria: "Certified member", status: "Certified" },
  { level: 5, badge: "Blue", revenue: "$1M-$5M", criteria: "Certified member", status: "Certified" },
  { level: 6, badge: "Purple", revenue: "$5M-$10M", criteria: "Certified member", status: "Certified" },
  { level: 7, badge: "Black", revenue: "$10M+", criteria: "Certified member", status: "Certified" }
];

const PricingAnalytics = () => {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  
  // Burn rate assumptions (credits consumed per action)
  const [burnRates, setBurnRates] = useState({
    aiChat: 1,
    connectionRequest: 5,
    profileBoost: 25,
    premiumFeature: 10,
    eventAccess: 15
  });
  
  // Usage assumptions per user per month
  const [usagePatterns, setUsagePatterns] = useState({
    aiChatsPerMonth: 30,
    connectionsPerMonth: 5,
    boostsPerMonth: 1,
    premiumUsesPerMonth: 3,
    eventsPerMonth: 2
  });
  
  // Your costs per action (in dollars)
  const [costs, setCosts] = useState({
    costPerAIChat: 0.02,
    costPerConnection: 0.00,
    costPerBoost: 0.00,
    costPerPremium: 0.05,
    costPerEvent: 0.00
  });

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  // Calculate monthly burn for typical user
  const monthlyBurn = 
    (usagePatterns.aiChatsPerMonth * burnRates.aiChat) +
    (usagePatterns.connectionsPerMonth * burnRates.connectionRequest) +
    (usagePatterns.boostsPerMonth * burnRates.profileBoost) +
    (usagePatterns.premiumUsesPerMonth * burnRates.premiumFeature) +
    (usagePatterns.eventsPerMonth * burnRates.eventAccess);

  // Calculate your actual costs per user per month
  const monthlyCostPerUser = 
    (usagePatterns.aiChatsPerMonth * costs.costPerAIChat) +
    (usagePatterns.connectionsPerMonth * costs.costPerConnection) +
    (usagePatterns.boostsPerMonth * costs.costPerBoost) +
    (usagePatterns.premiumUsesPerMonth * costs.costPerPremium) +
    (usagePatterns.eventsPerMonth * costs.costPerEvent);

  // Tier economics
  const tierEconomics = PRICING_TIERS.filter(t => t.price !== null && t.credits !== null).map(tier => {
    const creditsPerDollar = tier.credits! / tier.price!;
    const dollarPerCredit = tier.price! / tier.credits!;
    const monthsOfUsage = tier.credits! / monthlyBurn;
    const netCreditsPerMonth = tier.credits! - monthlyBurn;
    const yourRevenue = tier.price!;
    const yourCost = monthlyCostPerUser;
    const grossProfit = yourRevenue - yourCost;
    const profitMargin = (grossProfit / yourRevenue) * 100;
    
    // If user burns all credits, do they need to buy more?
    const needsTopUp = monthlyBurn > tier.credits!;
    const topUpNeeded = needsTopUp ? monthlyBurn - tier.credits! : 0;
    
    return {
      ...tier,
      creditsPerDollar,
      dollarPerCredit,
      monthsOfUsage,
      netCreditsPerMonth,
      yourRevenue,
      yourCost,
      grossProfit,
      profitMargin,
      needsTopUp,
      topUpNeeded
    };
  });

  const updateBurnRate = (key: keyof typeof burnRates, value: number) => {
    setBurnRates(prev => ({ ...prev, [key]: value }));
  };

  const updateUsage = (key: keyof typeof usagePatterns, value: number) => {
    setUsagePatterns(prev => ({ ...prev, [key]: value }));
  };

  const updateCost = (key: keyof typeof costs, value: number) => {
    setCosts(prev => ({ ...prev, [key]: value }));
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8 max-w-7xl">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <Button variant="ghost" size="icon" onClick={() => navigate("/dashboard")}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-2">
              <Crown className="h-8 w-8 text-yellow-500" />
              Choose Your Plan
            </h1>
            <p className="text-muted-foreground">Start where you are comfortable — upgrade anytime as you grow.</p>
          </div>
        </div>

        <Tabs defaultValue="tiers" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3 max-w-md">
            <TabsTrigger value="tiers">Plans</TabsTrigger>
            <TabsTrigger value="badges">Badge Levels</TabsTrigger>
            <TabsTrigger value="economics">Internal Analytics</TabsTrigger>
          </TabsList>

          {/* Tier Comparison */}
          <TabsContent value="tiers" className="space-y-6">
            {/* Full Assessment — One-Time Purchase */}
            <Card className="border-2 border-primary/40 bg-gradient-to-r from-primary/[0.04] to-transparent overflow-hidden">
              <div className="flex flex-col md:flex-row">
                <div className="flex-1 p-6 md:p-8">
                  <div className="flex items-center gap-3 mb-3">
                    <Badge className="bg-primary text-primary-foreground">One-Time Purchase</Badge>
                    <Badge variant="outline" className="border-emerald-500/40 text-emerald-600">Unlocks Certified Status</Badge>
                  </div>
                  <h3 className="text-2xl font-bold text-foreground">{FULL_ASSESSMENT.name}</h3>
                  <p className="text-muted-foreground mt-1">{FULL_ASSESSMENT.subtitle}</p>
                  <div className="flex items-baseline gap-1 mt-4">
                    <span className="text-4xl font-bold">${FULL_ASSESSMENT.price}</span>
                    <span className="text-muted-foreground">one-time</span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-2">
                    Free members' public badges cap at <strong>Orange</strong>. Complete the Smart Assessment to unlock your full badge color and Certified status.
                  </p>
                  <Button className="mt-4 gap-2" size="lg" onClick={() => navigate('/assessment/full')}>
                    <Crown className="w-4 h-4" /> Get Your Blueprint
                  </Button>
                </div>
                <div className="flex-1 p-6 md:p-8 border-t md:border-t-0 md:border-l border-border/40">
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-3">What You Get</p>
                  <ul className="space-y-2 text-sm">
                    {FULL_ASSESSMENT.features.map((feature, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <CheckCircle2 className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                  <Separator className="my-4" />
                  <div className="text-xs text-muted-foreground space-y-1">
                    <p><strong>Official</strong> — Free member, public badge caps at Orange</p>
                    <p><strong>Certified</strong> — Paid assessment, full badge unlocked</p>
                    <p><strong>Verified</strong> — Validated financials (coming soon)</p>
                  </div>
                </div>
              </div>
            </Card>

            <Separator className="my-2" />
            <h3 className="text-lg font-semibold text-foreground">Monthly Membership Plans</h3>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
              {PRICING_TIERS.map((tier) => (
                <Card 
                  key={tier.id} 
                  className={`relative overflow-hidden ${tier.borderColor} border-2 ${tier.textColor || ""}`}
                >
                  <div className={`absolute inset-0 ${tier.color} opacity-50`} />
                  {(tier as any).popular && (
                    <div className="absolute top-3 right-3 z-10">
                      <Badge className="bg-primary text-primary-foreground text-[10px]">Most Popular</Badge>
                    </div>
                  )}
                  <CardHeader className="relative pb-2">
                    <CardTitle className="text-lg">{tier.name}</CardTitle>
                    {(tier as any).subtitle && (
                      <p className="text-xs text-muted-foreground">{(tier as any).subtitle}</p>
                    )}
                    <div className="flex items-baseline gap-1">
                      {tier.price !== null ? (
                        <>
                          <span className="text-3xl font-bold">${tier.price}</span>
                          <span className="text-muted-foreground">/mo</span>
                        </>
                      ) : (
                        <span className="text-xl font-bold">Custom</span>
                      )}
                    </div>
                  </CardHeader>
                  <CardContent className="relative">
                    <Separator className="my-3" />
                    <ul className="space-y-1.5 text-sm">
                      {tier.features.slice(0, 6).map((feature, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <CheckCircle2 className="h-4 w-4 text-green-500 shrink-0 mt-0.5" />
                          <span>{feature}</span>
                        </li>
                      ))}
                      {tier.features.length > 6 && (
                        <li className="text-muted-foreground">
                          +{tier.features.length - 6} more...
                        </li>
                      )}
                    </ul>
                  </CardContent>
                </Card>
              ))}
            </div>

          </TabsContent>

          {/* Economics Deep Dive */}
          <TabsContent value="economics" className="space-y-6">
            {/* Monthly Usage Summary */}
            <Card className="border-primary/50">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Zap className="h-5 w-5 text-yellow-500" />
                  Typical User Monthly Usage
                </CardTitle>
                <CardDescription>Based on your configured usage patterns</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4 md:grid-cols-3">
                  <div className="p-4 rounded-lg bg-red-500/10 border border-red-500/30">
                    <div className="text-sm text-muted-foreground">Credits Burned/Month</div>
                    <div className="text-3xl font-bold text-red-500">{monthlyBurn}</div>
                  </div>
                  <div className="p-4 rounded-lg bg-orange-500/10 border border-orange-500/30">
                    <div className="text-sm text-muted-foreground">Your Cost/User/Month</div>
                    <div className="text-3xl font-bold text-orange-500">${monthlyCostPerUser.toFixed(2)}</div>
                  </div>
                  <div className="p-4 rounded-lg bg-blue-500/10 border border-blue-500/30">
                    <div className="text-sm text-muted-foreground">Breakeven at</div>
                    <div className="text-3xl font-bold text-blue-500">{monthlyBurn} credits</div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Per-Tier Profitability */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              {tierEconomics.map((tier) => (
                <Card key={tier.id} className={tier.profitMargin > 90 ? "border-green-500" : ""}>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-lg flex items-center justify-between">
                      {tier.name}
                      {tier.profitMargin > 95 && <Sparkles className="h-4 w-4 text-green-500" />}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Revenue</span>
                      <span className="font-medium text-green-600">${tier.yourRevenue}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Your Cost</span>
                      <span className="font-medium text-red-500">-${tier.yourCost.toFixed(2)}</span>
                    </div>
                    <Separator />
                    <div className="flex justify-between">
                      <span className="font-medium">Gross Profit</span>
                      <span className="font-bold text-green-600">${tier.grossProfit.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Margin</span>
                      <span className={`font-medium ${tier.profitMargin > 80 ? "text-green-600" : "text-yellow-600"}`}>
                        {tier.profitMargin.toFixed(1)}%
                      </span>
                    </div>
                    <Separator />
                    <div className="space-y-1 text-sm">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Credits/mo</span>
                        <span>{tier.credits}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">User burns</span>
                        <span>-{monthlyBurn}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Net balance</span>
                        <span className={tier.netCreditsPerMonth >= 0 ? "text-green-600" : "text-red-500"}>
                          {tier.netCreditsPerMonth >= 0 ? "+" : ""}{tier.netCreditsPerMonth}
                        </span>
                      </div>
                    </div>
                    
                    {tier.needsTopUp && (
                      <div className="p-2 rounded bg-yellow-500/10 border border-yellow-500/30 text-sm">
                        <AlertTriangle className="h-4 w-4 inline mr-1 text-yellow-500" />
                        User needs {tier.topUpNeeded} more credits
                      </div>
                    )}
                    
                    {!tier.needsTopUp && tier.netCreditsPerMonth > 100 && (
                      <div className="p-2 rounded bg-blue-500/10 border border-blue-500/30 text-sm">
                        <TrendingUp className="h-4 w-4 inline mr-1 text-blue-500" />
                        ~{tier.monthsOfUsage.toFixed(1)} months of credits
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Insights */}
            <Card>
              <CardHeader>
                <CardTitle>Key Insights</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="p-4 rounded-lg border bg-muted/30">
                    <h4 className="font-medium mb-2">💰 Best Value for Users</h4>
                    <p className="text-sm text-muted-foreground">
                      <strong>BLACK Card</strong> offers {(2500/497).toFixed(2)} credits/$1 — the best credit value.
                      Users get 5x more credits per dollar vs GOLD.
                    </p>
                  </div>
                  <div className="p-4 rounded-lg border bg-muted/30">
                    <h4 className="font-medium mb-2">📊 Your Best Margins</h4>
                    <p className="text-sm text-muted-foreground">
                      All paid tiers have {">"}95% gross margins when AI costs are ~$0.02/chat.
                      The real cost is infrastructure, not credits.
                    </p>
                  </div>
                  <div className="p-4 rounded-lg border bg-muted/30">
                    <h4 className="font-medium mb-2">⚡ Credit Burn Strategy</h4>
                    <p className="text-sm text-muted-foreground">
                      At {monthlyBurn} credits/month burn rate, FREE users run out in ~{(50/monthlyBurn).toFixed(1)} months.
                      They'll need to upgrade or reduce usage.
                    </p>
                  </div>
                  <div className="p-4 rounded-lg border bg-muted/30">
                    <h4 className="font-medium mb-2">🎯 The Lovable Model</h4>
                    <p className="text-sm text-muted-foreground">
                      Unlike Lovable (abstract "messages"), you can make credits tangible:
                      "1 credit = 1 AI chat" or leave it abstract for flexibility.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

          {/* Configuration Section */}
            <div className="grid gap-6 lg:grid-cols-3">
              {/* Burn Rates */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Credit Burn Rates</CardTitle>
                  <CardDescription>Credits consumed per action</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label>AI Chat Message</Label>
                    <Input
                      type="number"
                      value={burnRates.aiChat}
                      onChange={(e) => updateBurnRate("aiChat", Number(e.target.value))}
                    />
                  </div>
                  <div>
                    <Label>Connection Request</Label>
                    <Input
                      type="number"
                      value={burnRates.connectionRequest}
                      onChange={(e) => updateBurnRate("connectionRequest", Number(e.target.value))}
                    />
                  </div>
                  <div>
                    <Label>Profile Boost</Label>
                    <Input
                      type="number"
                      value={burnRates.profileBoost}
                      onChange={(e) => updateBurnRate("profileBoost", Number(e.target.value))}
                    />
                  </div>
                  <div>
                    <Label>Premium Feature Use</Label>
                    <Input
                      type="number"
                      value={burnRates.premiumFeature}
                      onChange={(e) => updateBurnRate("premiumFeature", Number(e.target.value))}
                    />
                  </div>
                  <div>
                    <Label>Event Access</Label>
                    <Input
                      type="number"
                      value={burnRates.eventAccess}
                      onChange={(e) => updateBurnRate("eventAccess", Number(e.target.value))}
                    />
                  </div>
                </CardContent>
              </Card>

              {/* Usage Patterns */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Usage Patterns</CardTitle>
                  <CardDescription>Avg actions per user per month</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label>AI Chats/Month</Label>
                    <Input
                      type="number"
                      value={usagePatterns.aiChatsPerMonth}
                      onChange={(e) => updateUsage("aiChatsPerMonth", Number(e.target.value))}
                    />
                  </div>
                  <div>
                    <Label>Connections/Month</Label>
                    <Input
                      type="number"
                      value={usagePatterns.connectionsPerMonth}
                      onChange={(e) => updateUsage("connectionsPerMonth", Number(e.target.value))}
                    />
                  </div>
                  <div>
                    <Label>Profile Boosts/Month</Label>
                    <Input
                      type="number"
                      value={usagePatterns.boostsPerMonth}
                      onChange={(e) => updateUsage("boostsPerMonth", Number(e.target.value))}
                    />
                  </div>
                  <div>
                    <Label>Premium Uses/Month</Label>
                    <Input
                      type="number"
                      value={usagePatterns.premiumUsesPerMonth}
                      onChange={(e) => updateUsage("premiumUsesPerMonth", Number(e.target.value))}
                    />
                  </div>
                  <div>
                    <Label>Events/Month</Label>
                    <Input
                      type="number"
                      value={usagePatterns.eventsPerMonth}
                      onChange={(e) => updateUsage("eventsPerMonth", Number(e.target.value))}
                    />
                  </div>
                </CardContent>
              </Card>

              {/* Your Costs */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Your Costs ($)</CardTitle>
                  <CardDescription>What each action costs you</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label>Per AI Chat ($)</Label>
                    <Input
                      type="number"
                      step="0.01"
                      value={costs.costPerAIChat}
                      onChange={(e) => updateCost("costPerAIChat", Number(e.target.value))}
                    />
                  </div>
                  <div>
                    <Label>Per Connection ($)</Label>
                    <Input
                      type="number"
                      step="0.01"
                      value={costs.costPerConnection}
                      onChange={(e) => updateCost("costPerConnection", Number(e.target.value))}
                    />
                  </div>
                  <div>
                    <Label>Per Boost ($)</Label>
                    <Input
                      type="number"
                      step="0.01"
                      value={costs.costPerBoost}
                      onChange={(e) => updateCost("costPerBoost", Number(e.target.value))}
                    />
                  </div>
                  <div>
                    <Label>Per Premium Use ($)</Label>
                    <Input
                      type="number"
                      step="0.01"
                      value={costs.costPerPremium}
                      onChange={(e) => updateCost("costPerPremium", Number(e.target.value))}
                    />
                  </div>
                  <div>
                    <Label>Per Event ($)</Label>
                    <Input
                      type="number"
                      step="0.01"
                      value={costs.costPerEvent}
                      onChange={(e) => updateCost("costPerEvent", Number(e.target.value))}
                    />
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Badge Levels */}
          <TabsContent value="badges" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5" />
                  Badge Progression System
                </CardTitle>
                <CardDescription>Revenue-based badge levels and tier requirements</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b">
                        <th className="text-left py-3 px-4">Level</th>
                        <th className="text-left py-3 px-4">Badge</th>
                        <th className="text-left py-3 px-4">Revenue Stage</th>
                        <th className="text-left py-3 px-4">Status Required</th>
                        <th className="text-left py-3 px-4">Public Visibility</th>
                      </tr>
                    </thead>
                    <tbody>
                      {BADGE_LEVELS.map((level) => {
                        const badgeColors: Record<string, string> = {
                          White: "bg-white border text-black",
                          Orange: "bg-orange-500 text-white",
                          Yellow: "bg-yellow-500 text-black",
                          Green: "bg-green-500 text-white",
                          Blue: "bg-blue-500 text-white",
                          Purple: "bg-purple-500 text-white",
                          Black: "bg-black text-white"
                        };
                        const isFreeCap = level.level <= 2;
                        return (
                          <tr key={level.level} className={`border-b hover:bg-muted/50 ${level.level === 2 ? 'bg-amber-500/5' : ''}`}>
                            <td className="py-3 px-4 font-medium">{level.level}</td>
                            <td className="py-3 px-4">
                              <Badge className={badgeColors[level.badge]}>
                                {level.badge}
                              </Badge>
                            </td>
                            <td className="py-3 px-4">{level.revenue}</td>
                            <td className="py-3 px-4">
                              <Badge variant={isFreeCap ? "secondary" : "default"} className={isFreeCap ? "" : "bg-primary"}>
                                {level.status}
                              </Badge>
                            </td>
                            <td className="py-3 px-4 text-muted-foreground text-xs">
                              {isFreeCap ? 'Visible to all' : 'Requires Smart Assessment ($197)'}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>How Badge Status Works</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3 text-sm">
                  <div className="grid gap-4 md:grid-cols-3">
                    <div className="p-4 rounded-lg border bg-muted/30">
                      <p className="font-semibold mb-1">🏅 Official</p>
                      <p className="text-muted-foreground text-xs">
                        Free members. Public badge maxes at <strong>Orange (Level 2)</strong>. 
                        Internal Signal still tracks true level for matching.
                      </p>
                    </div>
                    <div className="p-4 rounded-lg border bg-primary/5 border-primary/20">
                      <p className="font-semibold mb-1 text-primary">✨ Certified</p>
                      <p className="text-muted-foreground text-xs">
                        Completed the <strong>$197 Smart Assessment</strong>. Full badge color unlocked publicly. 
                        40+ page Blueprint with scores, strengths, and 7-step roadmap.
                      </p>
                    </div>
                    <div className="p-4 rounded-lg border bg-emerald-500/5 border-emerald-500/20">
                      <p className="font-semibold mb-1 text-emerald-600">🛡️ Verified</p>
                      <p className="text-muted-foreground text-xs">
                        Validated financials (coming soon). Adds verification layer without changing badge level. 
                        Highest level of credibility in the ecosystem.
                      </p>
                    </div>
                  </div>
                  <Separator className="my-3" />
                  <p><strong>Key:</strong> The Smart Assessment is the source of truth. Badge level, score, strengths, and growth areas all come from the existing assessment engine — the platform displays these outputs, it does not recreate the logic.</p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default PricingAnalytics;
