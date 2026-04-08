import { useState, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Play, RefreshCw, TrendingUp, TrendingDown, DollarSign, 
  Users, AlertTriangle, CheckCircle, Target, Percent
} from "lucide-react";
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, Cell, ReferenceLine
} from "recharts";

interface SimulationParams {
  // User growth
  initialUsers: number;
  monthlyGrowthMin: number;
  monthlyGrowthMax: number;
  churnMin: number;
  churnMax: number;
  
  // Revenue
  membershipPriceMin: number;
  membershipPriceMax: number;
  conversionRateMin: number;
  conversionRateMax: number;
  
  // Credit economy
  creditsEarnedPerUserMin: number;
  creditsEarnedPerUserMax: number;
  creditSpendRateMin: number;
  creditSpendRateMax: number;
  voiceUsageRateMin: number;
  voiceUsageRateMax: number;
  
  // Costs
  fixedMonthlyCosts: number;
  costPerVoiceCreditMin: number;
  costPerVoiceCreditMax: number;
  costPerTextCreditMin: number;
  costPerTextCreditMax: number;
}

interface SimulationResult {
  month: number;
  users: number;
  revenue: number;
  costs: number;
  profit: number;
  creditLiability: number;
  breakeven: boolean;
}

interface MonteCarloResults {
  simulations: SimulationResult[][];
  percentiles: {
    month: number;
    p5: { profit: number; users: number; liability: number };
    p25: { profit: number; users: number; liability: number };
    p50: { profit: number; users: number; liability: number };
    p75: { profit: number; users: number; liability: number };
    p95: { profit: number; users: number; liability: number };
  }[];
  breakevenProbability: number[];
  finalProfitDistribution: number[];
  riskMetrics: {
    probProfitableM12: number;
    probProfitableM24: number;
    probProfitableM36: number;
    expectedProfit: number;
    worstCase5: number;
    bestCase95: number;
    valueAtRisk: number;
  };
}

const DEFAULT_PARAMS: SimulationParams = {
  initialUsers: 111,
  monthlyGrowthMin: 5,
  monthlyGrowthMax: 25,
  churnMin: 3,
  churnMax: 8,
  membershipPriceMin: 49,
  membershipPriceMax: 197,
  conversionRateMin: 10,
  conversionRateMax: 35,
  creditsEarnedPerUserMin: 50,
  creditsEarnedPerUserMax: 200,
  creditSpendRateMin: 20,
  creditSpendRateMax: 80,
  voiceUsageRateMin: 10,
  voiceUsageRateMax: 40,
  fixedMonthlyCosts: 175000,
  costPerVoiceCreditMin: 0.002,
  costPerVoiceCreditMax: 0.005,
  costPerTextCreditMin: 0.0001,
  costPerTextCreditMax: 0.0003,
};

// Random number in range
const randRange = (min: number, max: number) => Math.random() * (max - min) + min;

// Run a single simulation
const runSimulation = (params: SimulationParams, months: number = 36): SimulationResult[] => {
  const results: SimulationResult[] = [];
  let users = params.initialUsers;
  let totalCreditsEarned = 0;
  let totalCreditsSpent = 0;
  
  // Randomize parameters for this simulation run
  const growthRate = randRange(params.monthlyGrowthMin, params.monthlyGrowthMax) / 100;
  const churnRate = randRange(params.churnMin, params.churnMax) / 100;
  const avgMembershipPrice = randRange(params.membershipPriceMin, params.membershipPriceMax);
  const conversionRate = randRange(params.conversionRateMin, params.conversionRateMax) / 100;
  const creditsPerUser = randRange(params.creditsEarnedPerUserMin, params.creditsEarnedPerUserMax);
  const spendRate = randRange(params.creditSpendRateMin, params.creditSpendRateMax) / 100;
  const voiceRate = randRange(params.voiceUsageRateMin, params.voiceUsageRateMax) / 100;
  const voiceCost = randRange(params.costPerVoiceCreditMin, params.costPerVoiceCreditMax);
  const textCost = randRange(params.costPerTextCreditMin, params.costPerTextCreditMax);
  
  for (let m = 1; m <= months; m++) {
    // User dynamics
    const newUsers = Math.round(users * growthRate);
    const churnedUsers = Math.round(users * churnRate);
    users = Math.max(1, users + newUsers - churnedUsers);
    
    // Revenue
    const payingUsers = Math.round(users * conversionRate);
    const revenue = payingUsers * avgMembershipPrice;
    
    // Credit dynamics
    const monthlyEarned = users * creditsPerUser / 12; // Amortized
    const monthlySpent = totalCreditsEarned * spendRate / 12;
    totalCreditsEarned += monthlyEarned;
    totalCreditsSpent += monthlySpent;
    
    // Costs
    const voiceCreditsSpent = monthlySpent * voiceRate;
    const textCreditsSpent = monthlySpent * (1 - voiceRate);
    const variableCosts = (voiceCreditsSpent * voiceCost) + (textCreditsSpent * textCost);
    const totalCosts = params.fixedMonthlyCosts / 100 + variableCosts; // Fixed costs in cents
    
    // Credit liability
    const outstandingCredits = totalCreditsEarned - totalCreditsSpent;
    const maxLiability = outstandingCredits * voiceCost;
    
    const profit = revenue - totalCosts;
    
    results.push({
      month: m,
      users,
      revenue,
      costs: totalCosts,
      profit,
      creditLiability: maxLiability,
      breakeven: profit >= 0,
    });
  }
  
  return results;
};

// Calculate percentile
const percentile = (arr: number[], p: number): number => {
  const sorted = [...arr].sort((a, b) => a - b);
  const index = Math.ceil((p / 100) * sorted.length) - 1;
  return sorted[Math.max(0, index)];
};

export function MonteCarloSimulator() {
  const [params, setParams] = useState<SimulationParams>(DEFAULT_PARAMS);
  const [numSimulations, setNumSimulations] = useState(1000);
  const [isRunning, setIsRunning] = useState(false);
  const [results, setResults] = useState<MonteCarloResults | null>(null);

  const runMonteCarloSimulation = () => {
    setIsRunning(true);
    
    // Use setTimeout to allow UI to update
    setTimeout(() => {
      const simulations: SimulationResult[][] = [];
      
      for (let i = 0; i < numSimulations; i++) {
        simulations.push(runSimulation(params));
      }
      
      // Calculate percentiles for each month
      const percentiles = [];
      for (let m = 0; m < 36; m++) {
        const monthProfits = simulations.map(s => s[m].profit);
        const monthUsers = simulations.map(s => s[m].users);
        const monthLiability = simulations.map(s => s[m].creditLiability);
        
        percentiles.push({
          month: m + 1,
          p5: { 
            profit: percentile(monthProfits, 5), 
            users: percentile(monthUsers, 5),
            liability: percentile(monthLiability, 5)
          },
          p25: { 
            profit: percentile(monthProfits, 25), 
            users: percentile(monthUsers, 25),
            liability: percentile(monthLiability, 25)
          },
          p50: { 
            profit: percentile(monthProfits, 50), 
            users: percentile(monthUsers, 50),
            liability: percentile(monthLiability, 50)
          },
          p75: { 
            profit: percentile(monthProfits, 75), 
            users: percentile(monthUsers, 75),
            liability: percentile(monthLiability, 75)
          },
          p95: { 
            profit: percentile(monthProfits, 95), 
            users: percentile(monthUsers, 95),
            liability: percentile(monthLiability, 95)
          },
        });
      }
      
      // Breakeven probability by month
      const breakevenProbability = [];
      for (let m = 0; m < 36; m++) {
        const profitable = simulations.filter(s => s[m].profit >= 0).length;
        breakevenProbability.push((profitable / numSimulations) * 100);
      }
      
      // Final profit distribution for histogram
      const finalProfits = simulations.map(s => s[35].profit);
      
      // Risk metrics
      const m12Profits = simulations.map(s => s[11].profit);
      const m24Profits = simulations.map(s => s[23].profit);
      const m36Profits = simulations.map(s => s[35].profit);
      
      const riskMetrics = {
        probProfitableM12: (m12Profits.filter(p => p >= 0).length / numSimulations) * 100,
        probProfitableM24: (m24Profits.filter(p => p >= 0).length / numSimulations) * 100,
        probProfitableM36: (m36Profits.filter(p => p >= 0).length / numSimulations) * 100,
        expectedProfit: m36Profits.reduce((a, b) => a + b, 0) / numSimulations,
        worstCase5: percentile(m36Profits, 5),
        bestCase95: percentile(m36Profits, 95),
        valueAtRisk: -percentile(m36Profits, 5), // VaR as positive number
      };
      
      setResults({
        simulations,
        percentiles,
        breakevenProbability,
        finalProfitDistribution: finalProfits,
        riskMetrics,
      });
      
      setIsRunning(false);
    }, 100);
  };

  const updateParam = (key: keyof SimulationParams, value: number) => {
    setParams(prev => ({ ...prev, [key]: value }));
  };

  // Create histogram data
  const histogramData = useMemo(() => {
    if (!results) return [];
    
    const profits = results.finalProfitDistribution;
    const min = Math.min(...profits);
    const max = Math.max(...profits);
    const bucketSize = (max - min) / 20;
    
    const buckets: { range: string; count: number; profitable: boolean }[] = [];
    
    for (let i = 0; i < 20; i++) {
      const bucketMin = min + i * bucketSize;
      const bucketMax = bucketMin + bucketSize;
      const count = profits.filter(p => p >= bucketMin && p < bucketMax).length;
      buckets.push({
        range: `$${(bucketMin / 1000).toFixed(0)}K`,
        count,
        profitable: bucketMin >= 0,
      });
    }
    
    return buckets;
  }, [results]);

  // Confidence band data for chart
  const confidenceBandData = useMemo(() => {
    if (!results) return [];
    
    return results.percentiles.map(p => ({
      month: p.month,
      p5: p.p5.profit,
      p25: p.p25.profit,
      p50: p.p50.profit,
      p75: p.p75.profit,
      p95: p.p95.profit,
    }));
  }, [results]);

  const formatCurrency = (value: number) => {
    if (Math.abs(value) >= 1000000) return `$${(value / 1000000).toFixed(1)}M`;
    if (Math.abs(value) >= 1000) return `$${(value / 1000).toFixed(0)}K`;
    return `$${value.toFixed(0)}`;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card className="bg-gradient-to-r from-purple-500/10 to-blue-500/10 border-purple-500/20">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="h-6 w-6 text-purple-500" />
            Monte Carlo Profitability Simulator
          </CardTitle>
          <CardDescription>
            Run {numSimulations.toLocaleString()} randomized scenarios to understand probability distributions and risk exposure
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <Label>Simulations:</Label>
              <Input
                type="number"
                value={numSimulations}
                onChange={(e) => setNumSimulations(Number(e.target.value))}
                className="w-24"
                min={100}
                max={10000}
                step={100}
              />
            </div>
            <Button 
              onClick={runMonteCarloSimulation} 
              disabled={isRunning}
              className="bg-purple-600 hover:bg-purple-700"
            >
              {isRunning ? (
                <>
                  <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                  Running...
                </>
              ) : (
                <>
                  <Play className="h-4 w-4 mr-2" />
                  Run Simulation
                </>
              )}
            </Button>
            <Button variant="outline" onClick={() => setParams(DEFAULT_PARAMS)}>
              Reset Defaults
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Parameters */}
      <Tabs defaultValue="growth" className="space-y-4">
        <TabsList>
          <TabsTrigger value="growth">Growth Parameters</TabsTrigger>
          <TabsTrigger value="revenue">Revenue Parameters</TabsTrigger>
          <TabsTrigger value="credits">Credit Economy</TabsTrigger>
          <TabsTrigger value="costs">Cost Structure</TabsTrigger>
        </TabsList>

        <TabsContent value="growth">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5" />
                User Growth Parameters
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid gap-6 md:grid-cols-2">
                <div className="space-y-2">
                  <Label>Initial Users</Label>
                  <Input
                    type="number"
                    value={params.initialUsers}
                    onChange={(e) => updateParam('initialUsers', Number(e.target.value))}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Monthly Growth Range: {params.monthlyGrowthMin}% - {params.monthlyGrowthMax}%</Label>
                  <Slider
                    value={[params.monthlyGrowthMin, params.monthlyGrowthMax]}
                    onValueChange={([min, max]) => {
                      updateParam('monthlyGrowthMin', min);
                      updateParam('monthlyGrowthMax', max);
                    }}
                    min={0}
                    max={50}
                    step={1}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Monthly Churn Range: {params.churnMin}% - {params.churnMax}%</Label>
                  <Slider
                    value={[params.churnMin, params.churnMax]}
                    onValueChange={([min, max]) => {
                      updateParam('churnMin', min);
                      updateParam('churnMax', max);
                    }}
                    min={0}
                    max={20}
                    step={1}
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="revenue">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <DollarSign className="h-5 w-5" />
                Revenue Parameters
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid gap-6 md:grid-cols-2">
                <div className="space-y-2">
                  <Label>Avg Membership Price: ${params.membershipPriceMin} - ${params.membershipPriceMax}</Label>
                  <Slider
                    value={[params.membershipPriceMin, params.membershipPriceMax]}
                    onValueChange={([min, max]) => {
                      updateParam('membershipPriceMin', min);
                      updateParam('membershipPriceMax', max);
                    }}
                    min={29}
                    max={497}
                    step={10}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Conversion Rate: {params.conversionRateMin}% - {params.conversionRateMax}%</Label>
                  <Slider
                    value={[params.conversionRateMin, params.conversionRateMax]}
                    onValueChange={([min, max]) => {
                      updateParam('conversionRateMin', min);
                      updateParam('conversionRateMax', max);
                    }}
                    min={5}
                    max={80}
                    step={5}
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="credits">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Percent className="h-5 w-5" />
                Credit Economy Parameters
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid gap-6 md:grid-cols-2">
                <div className="space-y-2">
                  <Label>Credits Earned/User/Year: {params.creditsEarnedPerUserMin} - {params.creditsEarnedPerUserMax}</Label>
                  <Slider
                    value={[params.creditsEarnedPerUserMin, params.creditsEarnedPerUserMax]}
                    onValueChange={([min, max]) => {
                      updateParam('creditsEarnedPerUserMin', min);
                      updateParam('creditsEarnedPerUserMax', max);
                    }}
                    min={0}
                    max={500}
                    step={10}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Credit Spend Rate: {params.creditSpendRateMin}% - {params.creditSpendRateMax}%</Label>
                  <Slider
                    value={[params.creditSpendRateMin, params.creditSpendRateMax]}
                    onValueChange={([min, max]) => {
                      updateParam('creditSpendRateMin', min);
                      updateParam('creditSpendRateMax', max);
                    }}
                    min={0}
                    max={100}
                    step={5}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Voice Usage Rate: {params.voiceUsageRateMin}% - {params.voiceUsageRateMax}%</Label>
                  <Slider
                    value={[params.voiceUsageRateMin, params.voiceUsageRateMax]}
                    onValueChange={([min, max]) => {
                      updateParam('voiceUsageRateMin', min);
                      updateParam('voiceUsageRateMax', max);
                    }}
                    min={0}
                    max={100}
                    step={5}
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="costs">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingDown className="h-5 w-5" />
                Cost Structure
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid gap-6 md:grid-cols-2">
                <div className="space-y-2">
                  <Label>Fixed Monthly Costs</Label>
                  <Input
                    type="number"
                    value={params.fixedMonthlyCosts}
                    onChange={(e) => updateParam('fixedMonthlyCosts', Number(e.target.value))}
                  />
                  <p className="text-xs text-muted-foreground">Platform ops, payroll, debt service (in cents)</p>
                </div>
                <div className="space-y-2">
                  <Label>Cost per Voice Credit: ${params.costPerVoiceCreditMin.toFixed(4)} - ${params.costPerVoiceCreditMax.toFixed(4)}</Label>
                  <Slider
                    value={[params.costPerVoiceCreditMin * 1000, params.costPerVoiceCreditMax * 1000]}
                    onValueChange={([min, max]) => {
                      updateParam('costPerVoiceCreditMin', min / 1000);
                      updateParam('costPerVoiceCreditMax', max / 1000);
                    }}
                    min={0.5}
                    max={10}
                    step={0.5}
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Results */}
      {results && (
        <div className="space-y-6">
          {/* Risk Summary Cards */}
          <div className="grid gap-4 md:grid-cols-4">
            <Card className={results.riskMetrics.probProfitableM36 >= 70 ? 'border-green-500/50 bg-green-500/5' : results.riskMetrics.probProfitableM36 >= 40 ? 'border-yellow-500/50 bg-yellow-500/5' : 'border-red-500/50 bg-red-500/5'}>
              <CardContent className="pt-6">
                <div className="flex items-center gap-2 mb-2">
                  {results.riskMetrics.probProfitableM36 >= 70 ? (
                    <CheckCircle className="h-5 w-5 text-green-500" />
                  ) : (
                    <AlertTriangle className="h-5 w-5 text-yellow-500" />
                  )}
                  <span className="text-sm text-muted-foreground">Profit Probability (M36)</span>
                </div>
                <p className="text-3xl font-bold">{results.riskMetrics.probProfitableM36.toFixed(0)}%</p>
                <Progress 
                  value={results.riskMetrics.probProfitableM36} 
                  className="mt-2"
                />
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-2 mb-2">
                  <Target className="h-5 w-5 text-blue-500" />
                  <span className="text-sm text-muted-foreground">Expected Profit (M36)</span>
                </div>
                <p className={`text-3xl font-bold ${results.riskMetrics.expectedProfit >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                  {formatCurrency(results.riskMetrics.expectedProfit)}
                </p>
                <p className="text-xs text-muted-foreground mt-1">Average across all simulations</p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-2 mb-2">
                  <TrendingDown className="h-5 w-5 text-red-500" />
                  <span className="text-sm text-muted-foreground">Worst Case (5th %ile)</span>
                </div>
                <p className="text-3xl font-bold text-red-500">
                  {formatCurrency(results.riskMetrics.worstCase5)}
                </p>
                <p className="text-xs text-muted-foreground mt-1">Value at Risk</p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-2 mb-2">
                  <TrendingUp className="h-5 w-5 text-green-500" />
                  <span className="text-sm text-muted-foreground">Best Case (95th %ile)</span>
                </div>
                <p className="text-3xl font-bold text-green-500">
                  {formatCurrency(results.riskMetrics.bestCase95)}
                </p>
                <p className="text-xs text-muted-foreground mt-1">Upside potential</p>
              </CardContent>
            </Card>
          </div>

          {/* Probability Timeline */}
          <Card>
            <CardHeader>
              <CardTitle>Profitability Probability Over Time</CardTitle>
              <CardDescription>
                Percentage of simulations that are profitable at each month
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex gap-4 mb-4">
                <Badge variant={results.riskMetrics.probProfitableM12 >= 50 ? "default" : "destructive"}>
                  M12: {results.riskMetrics.probProfitableM12.toFixed(0)}%
                </Badge>
                <Badge variant={results.riskMetrics.probProfitableM24 >= 50 ? "default" : "destructive"}>
                  M24: {results.riskMetrics.probProfitableM24.toFixed(0)}%
                </Badge>
                <Badge variant={results.riskMetrics.probProfitableM36 >= 50 ? "default" : "destructive"}>
                  M36: {results.riskMetrics.probProfitableM36.toFixed(0)}%
                </Badge>
              </div>
              <ResponsiveContainer width="100%" height={200}>
                <AreaChart data={results.breakevenProbability.map((p, i) => ({ month: i + 1, probability: p }))}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis dataKey="month" tick={{ fill: 'hsl(var(--muted-foreground))' }} />
                  <YAxis tick={{ fill: 'hsl(var(--muted-foreground))' }} domain={[0, 100]} />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'hsl(var(--background))', 
                      border: '1px solid hsl(var(--border))' 
                    }}
                    formatter={(value: number) => [`${value.toFixed(1)}%`, 'Probability']}
                  />
                  <ReferenceLine y={50} stroke="hsl(var(--muted-foreground))" strokeDasharray="5 5" />
                  <Area 
                    type="monotone" 
                    dataKey="probability" 
                    stroke="hsl(var(--primary))" 
                    fill="hsl(var(--primary))" 
                    fillOpacity={0.3} 
                  />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Confidence Bands */}
          <Card>
            <CardHeader>
              <CardTitle>Profit Confidence Intervals (36 Months)</CardTitle>
              <CardDescription>
                5th, 25th, 50th (median), 75th, and 95th percentiles across {numSimulations} simulations
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={confidenceBandData}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis dataKey="month" tick={{ fill: 'hsl(var(--muted-foreground))' }} />
                  <YAxis 
                    tick={{ fill: 'hsl(var(--muted-foreground))' }} 
                    tickFormatter={(v) => formatCurrency(v)}
                  />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'hsl(var(--background))', 
                      border: '1px solid hsl(var(--border))' 
                    }}
                    formatter={(value: number, name: string) => [formatCurrency(value), name]}
                  />
                  <ReferenceLine y={0} stroke="hsl(var(--destructive))" strokeWidth={2} />
                  <Area type="monotone" dataKey="p95" stackId="1" stroke="none" fill="hsl(142, 76%, 36%)" fillOpacity={0.2} name="95th %ile" />
                  <Area type="monotone" dataKey="p75" stackId="2" stroke="none" fill="hsl(142, 76%, 36%)" fillOpacity={0.3} name="75th %ile" />
                  <Area type="monotone" dataKey="p50" stackId="3" stroke="hsl(var(--primary))" fill="hsl(var(--primary))" fillOpacity={0.5} name="Median" />
                  <Area type="monotone" dataKey="p25" stackId="4" stroke="none" fill="hsl(0, 84%, 60%)" fillOpacity={0.3} name="25th %ile" />
                  <Area type="monotone" dataKey="p5" stackId="5" stroke="none" fill="hsl(0, 84%, 60%)" fillOpacity={0.2} name="5th %ile" />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Profit Distribution Histogram */}
          <Card>
            <CardHeader>
              <CardTitle>Final Profit Distribution (Month 36)</CardTitle>
              <CardDescription>
                Distribution of outcomes across all {numSimulations} simulations
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={histogramData}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis dataKey="range" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 10 }} />
                  <YAxis tick={{ fill: 'hsl(var(--muted-foreground))' }} />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'hsl(var(--background))', 
                      border: '1px solid hsl(var(--border))' 
                    }}
                  />
                  <ReferenceLine x="$0K" stroke="hsl(var(--foreground))" strokeWidth={2} />
                  <Bar dataKey="count" name="Simulations">
                    {histogramData.map((entry, index) => (
                      <Cell 
                        key={`cell-${index}`} 
                        fill={entry.profitable ? 'hsl(142, 76%, 36%)' : 'hsl(0, 84%, 60%)'} 
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
