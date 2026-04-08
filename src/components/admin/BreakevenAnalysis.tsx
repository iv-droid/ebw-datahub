import { useState, useMemo } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Slider } from "@/components/ui/slider";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { 
  DollarSign, 
  Users, 
  TrendingUp, 
  Target, 
  Calculator,
  PiggyBank,
  Building2,
  Cpu,
  CreditCard,
  AlertTriangle,
  CheckCircle,
  Info
} from "lucide-react";
import { motion } from "framer-motion";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

// Animated counter component
const AnimatedNumber = ({ value, prefix = "", suffix = "" }: { value: number; prefix?: string; suffix?: string }) => (
  <motion.span
    key={value}
    initial={{ opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.3 }}
  >
    {prefix}{value.toLocaleString()}{suffix}
  </motion.span>
);

// Core pricing (actual values)
const MEMBERSHIP_PRICING = {
  gold: { monthly: 59, annual: 708, arpu: 59 },
  rose: { monthly: 197, annual: 2364, arpu: 197 },
  black: { monthly: 497, annual: 5964, arpu: 497 },
};

const ASSESSMENT_PRICE = 197;
const COMMISSION_RATE = 0.20; // 20% referral commission

interface FixedCosts {
  debtService: number;
  teamPayroll: number;
  platformOps: number;
  marketing: number;
  legal: number;
  insurance: number;
  other: number;
}

interface VariableCosts {
  cogsPerGold: number;
  cogsPerRose: number;
  cogsPerBlack: number;
  aiCostPerUser: number;
  paymentProcessing: number; // percentage
}

interface TierMix {
  gold: number;
  rose: number;
  black: number;
}

export const BreakevenAnalysis = () => {
  // Fixed costs (monthly)
  const [fixedCosts, setFixedCosts] = useState<FixedCosts>({
    debtService: 25000,
    teamPayroll: 100000,
    platformOps: 50000,
    marketing: 20000,
    legal: 8000,
    insurance: 5000,
    other: 10000,
  });

  // Variable costs per user
  const [variableCosts, setVariableCosts] = useState<VariableCosts>({
    cogsPerGold: 7, // ~$82/year ÷ 12
    cogsPerRose: 20, // ~$240/year ÷ 12
    cogsPerBlack: 222, // ~$2662/year ÷ 12
    aiCostPerUser: 2,
    paymentProcessing: 2.9, // Stripe %
  });

  // Expected tier distribution
  const [tierMix, setTierMix] = useState<TierMix>({
    gold: 70,
    rose: 20,
    black: 10,
  });

  // Target scenarios
  const [targetNetMargin, setTargetNetMargin] = useState(20); // %
  const [debtPayoffMonths, setDebtPayoffMonths] = useState(24);
  const [totalDebt, setTotalDebt] = useState(480000);

  // Calculations
  const calculations = useMemo(() => {
    const totalFixedMonthly = Object.values(fixedCosts).reduce((a, b) => a + b, 0);
    const totalFixedAnnual = totalFixedMonthly * 12;

    // Weighted ARPU based on tier mix
    const weightedARPU = 
      (tierMix.gold / 100) * MEMBERSHIP_PRICING.gold.arpu +
      (tierMix.rose / 100) * MEMBERSHIP_PRICING.rose.arpu +
      (tierMix.black / 100) * MEMBERSHIP_PRICING.black.arpu;

    // Weighted COGS per user
    const weightedCOGS = 
      (tierMix.gold / 100) * variableCosts.cogsPerGold +
      (tierMix.rose / 100) * variableCosts.cogsPerRose +
      (tierMix.black / 100) * variableCosts.cogsPerBlack +
      variableCosts.aiCostPerUser;

    // Payment processing cost
    const paymentCostPerUser = (variableCosts.paymentProcessing / 100) * weightedARPU;

    // Commission cost (assuming 30% of users are referred)
    const referralRate = 0.30;
    const commissionCostPerUser = referralRate * COMMISSION_RATE * weightedARPU;

    // Total variable cost per user per month
    const totalVariableCostPerUser = weightedCOGS + paymentCostPerUser + commissionCostPerUser;

    // Net revenue per user
    const netRevenuePerUser = weightedARPU - totalVariableCostPerUser;

    // Gross margin per user
    const grossMarginPerUser = weightedARPU - weightedCOGS - paymentCostPerUser;
    const grossMarginPercent = (grossMarginPerUser / weightedARPU) * 100;

    // Breakeven users (just to cover fixed costs)
    const breakevenUsers = Math.ceil(totalFixedMonthly / netRevenuePerUser);

    // Users needed for target net margin
    const targetRevenueMultiplier = 1 / (1 - targetNetMargin / 100);
    const usersForMargin = Math.ceil((totalFixedMonthly * targetRevenueMultiplier) / netRevenuePerUser);

    // Debt payoff scenario
    const monthlyDebtPayment = totalDebt / debtPayoffMonths;
    const totalMonthlyWithDebt = totalFixedMonthly + monthlyDebtPayment;
    const usersForDebtPayoff = Math.ceil(totalMonthlyWithDebt / netRevenuePerUser);

    // Revenue at different user levels
    const revenueScenarios = [100, 500, 1000, 5000, 10000, 25000, 50000, 100000].map(users => {
      const grossRevenue = users * weightedARPU;
      const totalVariableCosts = users * totalVariableCostPerUser;
      const netRevenue = grossRevenue - totalVariableCosts - totalFixedMonthly;
      const netMargin = (netRevenue / grossRevenue) * 100;
      return {
        users,
        grossRevenue,
        totalVariableCosts,
        fixedCosts: totalFixedMonthly,
        netRevenue,
        netMargin,
        profitable: netRevenue > 0,
      };
    });

    return {
      totalFixedMonthly,
      totalFixedAnnual,
      weightedARPU,
      weightedCOGS,
      paymentCostPerUser,
      commissionCostPerUser,
      totalVariableCostPerUser,
      netRevenuePerUser,
      grossMarginPerUser,
      grossMarginPercent,
      breakevenUsers,
      usersForMargin,
      usersForDebtPayoff,
      monthlyDebtPayment,
      revenueScenarios,
    };
  }, [fixedCosts, variableCosts, tierMix, targetNetMargin, debtPayoffMonths, totalDebt]);

  const formatCurrency = (value: number) => {
    if (value >= 1000000) return `$${(value / 1000000).toFixed(1)}M`;
    if (value >= 1000) return `$${(value / 1000).toFixed(1)}K`;
    return `$${value.toFixed(0)}`;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <Target className="h-6 w-6 text-primary" />
            Breakeven Analysis
          </h2>
          <p className="text-muted-foreground">
            Model profitability based on your actual cost structure
          </p>
        </div>
      </div>

      {/* Key Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="border-2 border-red-500/30 bg-red-500/5">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-red-500" />
              Monthly Burn
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">
              <AnimatedNumber value={calculations.totalFixedMonthly} prefix="$" />
            </div>
            <p className="text-xs text-muted-foreground">
              {formatCurrency(calculations.totalFixedAnnual)}/year
            </p>
          </CardContent>
        </Card>

        <Card className="border-2 border-yellow-500/30 bg-yellow-500/5">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Users className="h-4 w-4 text-yellow-600" />
              Breakeven Users
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">
              <AnimatedNumber value={calculations.breakevenUsers} />
            </div>
            <p className="text-xs text-muted-foreground">
              Paying members to cover costs
            </p>
          </CardContent>
        </Card>

        <Card className="border-2 border-green-500/30 bg-green-500/5">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-green-600" />
              Net Revenue/User
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              <AnimatedNumber value={Math.round(calculations.netRevenuePerUser)} prefix="$" suffix="/mo" />
            </div>
            <p className="text-xs text-muted-foreground">
              After all variable costs
            </p>
          </CardContent>
        </Card>

        <Card className="border-2 border-blue-500/30 bg-blue-500/5">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Target className="h-4 w-4 text-blue-600" />
              For {targetNetMargin}% Margin
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">
              <AnimatedNumber value={calculations.usersForMargin} /> users
            </div>
            <p className="text-xs text-muted-foreground">
              To achieve target profitability
            </p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="assumptions" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="assumptions">
            <Calculator className="h-4 w-4 mr-2" />
            Assumptions
          </TabsTrigger>
          <TabsTrigger value="costs">
            <DollarSign className="h-4 w-4 mr-2" />
            Cost Structure
          </TabsTrigger>
          <TabsTrigger value="scenarios">
            <TrendingUp className="h-4 w-4 mr-2" />
            Scenarios
          </TabsTrigger>
          <TabsTrigger value="debt">
            <PiggyBank className="h-4 w-4 mr-2" />
            Debt Payoff
          </TabsTrigger>
        </TabsList>

        {/* Assumptions Tab */}
        <TabsContent value="assumptions" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Pricing Assumptions */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CreditCard className="h-5 w-5" />
                  Current Pricing
                </CardTitle>
                <CardDescription>
                  Revenue per user by tier (actual values)
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 rounded-lg bg-yellow-500/10 border border-yellow-500/20">
                    <div>
                      <span className="font-semibold">GOLD Card</span>
                      <Badge variant="outline" className="ml-2">
                        {tierMix.gold}% of users
                      </Badge>
                    </div>
                    <span className="font-bold">${MEMBERSHIP_PRICING.gold.monthly}/mo</span>
                  </div>
                  <div className="flex items-center justify-between p-3 rounded-lg bg-pink-500/10 border border-pink-500/20">
                    <div>
                      <span className="font-semibold">ROSE Card</span>
                      <Badge variant="outline" className="ml-2">
                        {tierMix.rose}% of users
                      </Badge>
                    </div>
                    <span className="font-bold">${MEMBERSHIP_PRICING.rose.monthly}/mo</span>
                  </div>
                  <div className="flex items-center justify-between p-3 rounded-lg bg-zinc-800/50 border border-zinc-700">
                    <div>
                      <span className="font-semibold text-white">BLACK Card</span>
                      <Badge variant="outline" className="ml-2">
                        {tierMix.black}% of users
                      </Badge>
                    </div>
                    <span className="font-bold text-white">${MEMBERSHIP_PRICING.black.monthly}/mo</span>
                  </div>
                </div>
                <Separator />
                <div className="flex items-center justify-between p-3 rounded-lg bg-primary/10 border border-primary/20">
                  <span className="font-semibold">Weighted ARPU</span>
                  <span className="font-bold text-lg">${calculations.weightedARPU.toFixed(2)}/mo</span>
                </div>
              </CardContent>
            </Card>

            {/* Tier Mix Sliders */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5" />
                  Expected Tier Distribution
                </CardTitle>
                <CardDescription>
                  Adjust based on expected customer mix
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <Label>GOLD %</Label>
                    <span className="font-bold">{tierMix.gold}%</span>
                  </div>
                  <Slider
                    value={[tierMix.gold]}
                    onValueChange={([v]) => setTierMix({ ...tierMix, gold: v, rose: Math.min(tierMix.rose, 100 - v - tierMix.black) })}
                    max={100}
                    step={5}
                    className="[&_[role=slider]]:bg-yellow-500"
                  />
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <Label>ROSE %</Label>
                    <span className="font-bold">{tierMix.rose}%</span>
                  </div>
                  <Slider
                    value={[tierMix.rose]}
                    onValueChange={([v]) => setTierMix({ ...tierMix, rose: v, gold: Math.max(0, 100 - v - tierMix.black) })}
                    max={100 - tierMix.black}
                    step={5}
                    className="[&_[role=slider]]:bg-pink-500"
                  />
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <Label>BLACK %</Label>
                    <span className="font-bold">{tierMix.black}%</span>
                  </div>
                  <Slider
                    value={[tierMix.black]}
                    onValueChange={([v]) => setTierMix({ ...tierMix, black: v, gold: Math.max(0, 100 - v - tierMix.rose) })}
                    max={100 - tierMix.rose}
                    step={5}
                    className="[&_[role=slider]]:bg-zinc-600"
                  />
                </div>
                <div className="p-3 rounded-lg bg-muted text-sm">
                  <Info className="h-4 w-4 inline mr-2" />
                  Total: {tierMix.gold + tierMix.rose + tierMix.black}% (must equal 100%)
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Unit Economics Summary */}
          <Card>
            <CardHeader>
              <CardTitle>Unit Economics Breakdown</CardTitle>
              <CardDescription>Per-user monthly economics based on current assumptions</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Metric</TableHead>
                    <TableHead className="text-right">Amount</TableHead>
                    <TableHead className="text-right">% of ARPU</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  <TableRow>
                    <TableCell className="font-medium">Weighted ARPU</TableCell>
                    <TableCell className="text-right font-bold">${calculations.weightedARPU.toFixed(2)}</TableCell>
                    <TableCell className="text-right">100%</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell className="text-muted-foreground">− COGS (Weighted)</TableCell>
                    <TableCell className="text-right text-red-500">-${calculations.weightedCOGS.toFixed(2)}</TableCell>
                    <TableCell className="text-right">{((calculations.weightedCOGS / calculations.weightedARPU) * 100).toFixed(1)}%</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell className="text-muted-foreground">− Payment Processing ({variableCosts.paymentProcessing}%)</TableCell>
                    <TableCell className="text-right text-red-500">-${calculations.paymentCostPerUser.toFixed(2)}</TableCell>
                    <TableCell className="text-right">{variableCosts.paymentProcessing}%</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell className="text-muted-foreground">− Referral Commission (~30% referred × 20%)</TableCell>
                    <TableCell className="text-right text-red-500">-${calculations.commissionCostPerUser.toFixed(2)}</TableCell>
                    <TableCell className="text-right">{((calculations.commissionCostPerUser / calculations.weightedARPU) * 100).toFixed(1)}%</TableCell>
                  </TableRow>
                  <TableRow className="border-t-2">
                    <TableCell className="font-bold">Gross Margin</TableCell>
                    <TableCell className="text-right font-bold text-green-600">${calculations.grossMarginPerUser.toFixed(2)}</TableCell>
                    <TableCell className="text-right font-bold text-green-600">{calculations.grossMarginPercent.toFixed(1)}%</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell className="font-bold">Net Contribution/User</TableCell>
                    <TableCell className="text-right font-bold text-primary">${calculations.netRevenuePerUser.toFixed(2)}</TableCell>
                    <TableCell className="text-right">{((calculations.netRevenuePerUser / calculations.weightedARPU) * 100).toFixed(1)}%</TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Cost Structure Tab */}
        <TabsContent value="costs" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Fixed Costs */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Building2 className="h-5 w-5" />
                  Fixed Costs (Monthly)
                </CardTitle>
                <CardDescription>
                  Costs that don't scale with users
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {Object.entries(fixedCosts).map(([key, value]) => (
                  <div key={key} className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <Label className="capitalize">{key.replace(/([A-Z])/g, ' $1').trim()}</Label>
                      <span className="font-mono">${value.toLocaleString()}</span>
                    </div>
                    <Slider
                      value={[value]}
                      onValueChange={([v]) => setFixedCosts({ ...fixedCosts, [key]: v })}
                      max={key === 'teamPayroll' ? 300000 : key === 'platformOps' ? 150000 : 100000}
                      step={1000}
                    />
                  </div>
                ))}
                <Separator />
                <div className="flex justify-between p-3 bg-red-500/10 rounded-lg">
                  <span className="font-semibold">Total Monthly Fixed</span>
                  <span className="font-bold text-red-600">${calculations.totalFixedMonthly.toLocaleString()}</span>
                </div>
              </CardContent>
            </Card>

            {/* Variable Costs */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Cpu className="h-5 w-5" />
                  Variable Costs (Per User)
                </CardTitle>
                <CardDescription>
                  Costs that scale with each user
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>COGS per GOLD user/mo</Label>
                  <div className="flex gap-2">
                    <Input
                      type="number"
                      value={variableCosts.cogsPerGold}
                      onChange={(e) => setVariableCosts({ ...variableCosts, cogsPerGold: Number(e.target.value) })}
                      className="font-mono"
                    />
                    <span className="text-muted-foreground self-center">$/mo</span>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>COGS per ROSE user/mo</Label>
                  <div className="flex gap-2">
                    <Input
                      type="number"
                      value={variableCosts.cogsPerRose}
                      onChange={(e) => setVariableCosts({ ...variableCosts, cogsPerRose: Number(e.target.value) })}
                      className="font-mono"
                    />
                    <span className="text-muted-foreground self-center">$/mo</span>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>COGS per BLACK user/mo</Label>
                  <div className="flex gap-2">
                    <Input
                      type="number"
                      value={variableCosts.cogsPerBlack}
                      onChange={(e) => setVariableCosts({ ...variableCosts, cogsPerBlack: Number(e.target.value) })}
                      className="font-mono"
                    />
                    <span className="text-muted-foreground self-center">$/mo</span>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>AI Cost per user/mo</Label>
                  <div className="flex gap-2">
                    <Input
                      type="number"
                      value={variableCosts.aiCostPerUser}
                      onChange={(e) => setVariableCosts({ ...variableCosts, aiCostPerUser: Number(e.target.value) })}
                      className="font-mono"
                    />
                    <span className="text-muted-foreground self-center">$/mo</span>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Payment Processing %</Label>
                  <div className="flex gap-2">
                    <Input
                      type="number"
                      step="0.1"
                      value={variableCosts.paymentProcessing}
                      onChange={(e) => setVariableCosts({ ...variableCosts, paymentProcessing: Number(e.target.value) })}
                      className="font-mono"
                    />
                    <span className="text-muted-foreground self-center">%</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Scenarios Tab */}
        <TabsContent value="scenarios" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Revenue Scenarios by User Count</CardTitle>
              <CardDescription>
                See profitability at different scale levels
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Users</TableHead>
                    <TableHead className="text-right">Gross Revenue</TableHead>
                    <TableHead className="text-right">Variable Costs</TableHead>
                    <TableHead className="text-right">Fixed Costs</TableHead>
                    <TableHead className="text-right">Net Income</TableHead>
                    <TableHead className="text-right">Net Margin</TableHead>
                    <TableHead className="text-center">Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {calculations.revenueScenarios.map((scenario) => (
                    <TableRow key={scenario.users} className={scenario.profitable ? '' : 'bg-red-500/5'}>
                      <TableCell className="font-medium">{scenario.users.toLocaleString()}</TableCell>
                      <TableCell className="text-right">{formatCurrency(scenario.grossRevenue)}</TableCell>
                      <TableCell className="text-right text-muted-foreground">{formatCurrency(scenario.totalVariableCosts)}</TableCell>
                      <TableCell className="text-right text-muted-foreground">{formatCurrency(scenario.fixedCosts)}</TableCell>
                      <TableCell className={`text-right font-bold ${scenario.profitable ? 'text-green-600' : 'text-red-600'}`}>
                        {formatCurrency(scenario.netRevenue)}
                      </TableCell>
                      <TableCell className={`text-right ${scenario.profitable ? 'text-green-600' : 'text-red-600'}`}>
                        {scenario.netMargin.toFixed(1)}%
                      </TableCell>
                      <TableCell className="text-center">
                        {scenario.profitable ? (
                          <Badge className="bg-green-500">
                            <CheckCircle className="h-3 w-3 mr-1" />
                            Profitable
                          </Badge>
                        ) : (
                          <Badge variant="destructive">
                            <AlertTriangle className="h-3 w-3 mr-1" />
                            Loss
                          </Badge>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Target Net Margin</CardTitle>
                <CardDescription>Users needed for profitability target</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <Label>Target Net Margin</Label>
                    <span className="font-bold">{targetNetMargin}%</span>
                  </div>
                  <Slider
                    value={[targetNetMargin]}
                    onValueChange={([v]) => setTargetNetMargin(v)}
                    min={5}
                    max={50}
                    step={5}
                  />
                </div>
                <div className="p-4 rounded-lg bg-primary/10 text-center">
                  <p className="text-sm text-muted-foreground mb-1">Users needed for {targetNetMargin}% margin</p>
                  <p className="text-3xl font-bold text-primary">{calculations.usersForMargin.toLocaleString()}</p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Key Milestones</CardTitle>
                <CardDescription>User targets for major goals</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between p-3 rounded-lg bg-red-500/10">
                  <span>Breakeven (covers fixed costs)</span>
                  <span className="font-bold">{calculations.breakevenUsers.toLocaleString()} users</span>
                </div>
                <div className="flex justify-between p-3 rounded-lg bg-yellow-500/10">
                  <span>$1M Annual Revenue</span>
                  <span className="font-bold">{Math.ceil(1000000 / 12 / calculations.weightedARPU).toLocaleString()} users</span>
                </div>
                <div className="flex justify-between p-3 rounded-lg bg-green-500/10">
                  <span>$10M Annual Revenue</span>
                  <span className="font-bold">{Math.ceil(10000000 / 12 / calculations.weightedARPU).toLocaleString()} users</span>
                </div>
                <div className="flex justify-between p-3 rounded-lg bg-blue-500/10">
                  <span>$100M Annual Revenue</span>
                  <span className="font-bold">{Math.ceil(100000000 / 12 / calculations.weightedARPU).toLocaleString()} users</span>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Debt Payoff Tab */}
        <TabsContent value="debt" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <PiggyBank className="h-5 w-5" />
                  Debt Parameters
                </CardTitle>
                <CardDescription>
                  Configure debt payoff timeline
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Total Outstanding Debt</Label>
                  <div className="flex gap-2">
                    <Input
                      type="number"
                      value={totalDebt}
                      onChange={(e) => setTotalDebt(Number(e.target.value))}
                      className="font-mono"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <Label>Payoff Timeline</Label>
                    <span className="font-bold">{debtPayoffMonths} months</span>
                  </div>
                  <Slider
                    value={[debtPayoffMonths]}
                    onValueChange={([v]) => setDebtPayoffMonths(v)}
                    min={6}
                    max={60}
                    step={6}
                  />
                </div>
                <Separator />
                <div className="space-y-2">
                  <div className="flex justify-between p-3 rounded-lg bg-muted">
                    <span>Monthly Debt Payment</span>
                    <span className="font-bold">${Math.round(calculations.monthlyDebtPayment).toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between p-3 rounded-lg bg-muted">
                    <span>Total Monthly (Ops + Debt)</span>
                    <span className="font-bold">${Math.round(calculations.totalFixedMonthly + calculations.monthlyDebtPayment).toLocaleString()}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Debt Payoff Analysis</CardTitle>
                <CardDescription>
                  Users needed to cover operations AND pay down debt
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="p-6 rounded-lg bg-primary/10 text-center">
                  <p className="text-sm text-muted-foreground mb-2">Users needed to cover all costs + debt</p>
                  <p className="text-4xl font-bold text-primary">{calculations.usersForDebtPayoff.toLocaleString()}</p>
                  <p className="text-sm text-muted-foreground mt-2">
                    at ${calculations.netRevenuePerUser.toFixed(2)} net/user/mo
                  </p>
                </div>

                <div className="p-4 rounded-lg border">
                  <h4 className="font-semibold mb-3">Payoff Timeline at Different User Counts</h4>
                  <div className="space-y-2 text-sm">
                    {[1000, 2500, 5000, 10000].map(users => {
                      const monthlyContribution = users * calculations.netRevenuePerUser;
                      const surplusAfterFixed = monthlyContribution - calculations.totalFixedMonthly;
                      const monthsToPayoff = surplusAfterFixed > 0 ? Math.ceil(totalDebt / surplusAfterFixed) : Infinity;
                      return (
                        <div key={users} className="flex justify-between">
                          <span>{users.toLocaleString()} users</span>
                          <span className={surplusAfterFixed > 0 ? 'text-green-600' : 'text-red-600'}>
                            {surplusAfterFixed > 0 ? `${monthsToPayoff} months` : 'Not profitable'}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};
