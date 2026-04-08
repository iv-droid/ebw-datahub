import { useState, useEffect, useMemo } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Slider } from "@/components/ui/slider";
import { 
  TrendingUp, 
  Users, 
  DollarSign, 
  Award,
  Calculator,
  AlertTriangle,
  CheckCircle2
} from "lucide-react";

interface ProjectionInputs {
  // User Growth
  monthlyNewUsers: number;
  churnRate: number;
  conversionToGold: number;
  conversionToRose: number;
  conversionToBlack: number;
  
  // Pricing
  goldPrice: number;
  rosePrice: number;
  blackPrice: number;
  goldCredits: number;
  roseCredits: number;
  blackCredits: number;
  
  // Credits
  signupCredits: number;
  referralCredits: number;
  assessmentCredits: number;
  dailyLoginCredits: number;
  
  // Burns
  mentorChatBurn: number;
  profileBoostBurn: number;
  introRequestBurn: number;
  
  // Engagement rates
  avgMentorChatsPerUser: number;
  avgBoostsPerUser: number;
  avgIntrosPerUser: number;
  
  // Commission
  referralCommission: number;
  ongoingCommission: number;
  marketplaceCommission: number;
  
  // Costs
  aiCostPerChat: number;
  aiCostPerAssessment: number;
  
  // Timeframe
  months: number;
}

const defaultInputs: ProjectionInputs = {
  monthlyNewUsers: 100,
  churnRate: 5,
  conversionToGold: 15,
  conversionToRose: 5,
  conversionToBlack: 2,
  
  goldPrice: 59,
  rosePrice: 197,
  blackPrice: 497,
  goldCredits: 200,
  roseCredits: 500,
  blackCredits: 2500,
  
  signupCredits: 50,
  referralCredits: 10,
  assessmentCredits: 75,
  dailyLoginCredits: 2,
  
  mentorChatBurn: 5,
  profileBoostBurn: 25,
  introRequestBurn: 50,
  
  avgMentorChatsPerUser: 10,
  avgBoostsPerUser: 2,
  avgIntrosPerUser: 1,
  
  referralCommission: 20,
  ongoingCommission: 2,
  marketplaceCommission: 20,
  
  aiCostPerChat: 0.02,
  aiCostPerAssessment: 0.10,
  
  months: 12
};

interface EcosystemConfig {
  config_key: string;
  config_value: { amount?: number; rate?: number; amount_cents?: number; credits?: number };
  category: string;
}

interface ProjectionCalculatorProps {
  config: EcosystemConfig[];
}

export const ProjectionCalculator = ({ config }: ProjectionCalculatorProps) => {
  const [inputs, setInputs] = useState<ProjectionInputs>(defaultInputs);
  
  // Load config values into inputs
  useEffect(() => {
    if (config.length > 0) {
      const configMap = config.reduce((acc, c) => {
        acc[c.config_key] = c.config_value;
        return acc;
      }, {} as Record<string, any>);
      
      setInputs(prev => ({
        ...prev,
        signupCredits: configMap['credit_award_signup']?.amount || prev.signupCredits,
        referralCredits: configMap['credit_award_referral_signup']?.amount || prev.referralCredits,
        assessmentCredits: configMap['credit_award_assessment_complete']?.amount || prev.assessmentCredits,
        dailyLoginCredits: configMap['credit_award_daily_login']?.amount || prev.dailyLoginCredits,
        mentorChatBurn: configMap['credit_burn_mentor_chat']?.amount || prev.mentorChatBurn,
        profileBoostBurn: configMap['credit_burn_profile_boost']?.amount || prev.profileBoostBurn,
        introRequestBurn: configMap['credit_burn_intro_request']?.amount || prev.introRequestBurn,
        referralCommission: configMap['commission_referral_first_year']?.rate || prev.referralCommission,
        ongoingCommission: configMap['commission_referral_ongoing']?.rate || prev.ongoingCommission,
        marketplaceCommission: configMap['commission_marketplace']?.platform_rate || prev.marketplaceCommission,
        goldPrice: (configMap['pricing_tier_gold']?.amount_cents || 5900) / 100,
        rosePrice: (configMap['pricing_tier_rose']?.amount_cents || 19700) / 100,
        blackPrice: (configMap['pricing_tier_black']?.amount_cents || 49700) / 100,
        goldCredits: configMap['pricing_tier_gold']?.credits || prev.goldCredits,
        roseCredits: configMap['pricing_tier_rose']?.credits || prev.roseCredits,
        blackCredits: configMap['pricing_tier_black']?.credits || prev.blackCredits,
        aiCostPerChat: (configMap['cost_ai_per_chat']?.amount_cents || 2) / 100,
        aiCostPerAssessment: (configMap['cost_ai_per_assessment']?.amount_cents || 10) / 100,
      }));
    }
  }, [config]);
  
  const projections = useMemo(() => {
    const months = inputs.months;
    let totalUsers = 0;
    let freeUsers = 0;
    let goldUsers = 0;
    let roseUsers = 0;
    let blackUsers = 0;
    
    let totalRevenue = 0;
    let subscriptionRevenue = 0;
    let totalCreditsAwarded = 0;
    let totalCreditsBurned = 0;
    let totalAICosts = 0;
    
    const monthlyData = [];
    
    for (let month = 1; month <= months; month++) {
      // New users this month
      const newUsers = inputs.monthlyNewUsers;
      
      // Churn (simplified - apply to paid users)
      const churnedGold = Math.floor(goldUsers * (inputs.churnRate / 100));
      const churnedRose = Math.floor(roseUsers * (inputs.churnRate / 100));
      const churnedBlack = Math.floor(blackUsers * (inputs.churnRate / 100));
      
      goldUsers -= churnedGold;
      roseUsers -= churnedRose;
      blackUsers -= churnedBlack;
      
      // Conversions from new users
      const newGold = Math.floor(newUsers * (inputs.conversionToGold / 100));
      const newRose = Math.floor(newUsers * (inputs.conversionToRose / 100));
      const newBlack = Math.floor(newUsers * (inputs.conversionToBlack / 100));
      const newFree = newUsers - newGold - newRose - newBlack;
      
      goldUsers += newGold;
      roseUsers += newRose;
      blackUsers += newBlack;
      freeUsers += newFree;
      totalUsers = freeUsers + goldUsers + roseUsers + blackUsers;
      
      // Revenue this month
      const monthSubscriptionRevenue = (newGold * inputs.goldPrice) + 
                                       (newRose * inputs.rosePrice) + 
                                       (newBlack * inputs.blackPrice);
      subscriptionRevenue += monthSubscriptionRevenue;
      
      // Credits awarded this month
      const signupCredits = newUsers * inputs.signupCredits;
      const paidCredits = (newGold * inputs.goldCredits) + 
                          (newRose * inputs.roseCredits) + 
                          (newBlack * inputs.blackCredits);
      const monthCreditsAwarded = signupCredits + paidCredits;
      totalCreditsAwarded += monthCreditsAwarded;
      
      // Credits burned this month (by active paid users)
      const activeUsers = goldUsers + roseUsers + blackUsers;
      const mentorChats = activeUsers * inputs.avgMentorChatsPerUser;
      const boosts = activeUsers * inputs.avgBoostsPerUser;
      const intros = activeUsers * inputs.avgIntrosPerUser;
      
      const monthCreditsBurned = (mentorChats * inputs.mentorChatBurn) +
                                  (boosts * inputs.profileBoostBurn) +
                                  (intros * inputs.introRequestBurn);
      totalCreditsBurned += monthCreditsBurned;
      
      // AI costs
      const monthAICost = (mentorChats * inputs.aiCostPerChat) +
                          (newUsers * 0.5 * inputs.aiCostPerAssessment); // 50% do assessment
      totalAICosts += monthAICost;
      
      monthlyData.push({
        month,
        totalUsers,
        freeUsers,
        goldUsers,
        roseUsers,
        blackUsers,
        revenue: monthSubscriptionRevenue,
        creditsAwarded: monthCreditsAwarded,
        creditsBurned: monthCreditsBurned,
        aiCosts: monthAICost,
        netProfit: monthSubscriptionRevenue - monthAICost
      });
    }
    
    totalRevenue = subscriptionRevenue;
    
    return {
      monthlyData,
      summary: {
        totalUsers,
        freeUsers,
        goldUsers,
        roseUsers,
        blackUsers,
        totalRevenue,
        subscriptionRevenue,
        totalCreditsAwarded,
        totalCreditsBurned,
        creditBalance: totalCreditsAwarded - totalCreditsBurned,
        totalAICosts,
        netProfit: totalRevenue - totalAICosts,
        profitMargin: totalRevenue > 0 ? ((totalRevenue - totalAICosts) / totalRevenue * 100) : 0,
        arpu: totalUsers > 0 ? totalRevenue / totalUsers : 0,
        ltv: inputs.churnRate > 0 ? (totalRevenue / totalUsers) * (100 / inputs.churnRate) : 0
      }
    };
  }, [inputs]);
  
  const updateInput = (key: keyof ProjectionInputs, value: number) => {
    setInputs(prev => ({ ...prev, [key]: value }));
  };
  
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calculator className="h-5 w-5" />
            Financial Projection Calculator
          </CardTitle>
          <CardDescription>
            Model different scenarios to project revenue, costs, and profitability
          </CardDescription>
        </CardHeader>
      </Card>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Input Controls */}
        <div className="lg:col-span-2 space-y-4">
          <Tabs defaultValue="growth">
            <TabsList className="grid grid-cols-4">
              <TabsTrigger value="growth">Growth</TabsTrigger>
              <TabsTrigger value="pricing">Pricing</TabsTrigger>
              <TabsTrigger value="credits">Credits</TabsTrigger>
              <TabsTrigger value="costs">Costs</TabsTrigger>
            </TabsList>
            
            <TabsContent value="growth" className="space-y-4 mt-4">
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base">User Growth Assumptions</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <div className="flex justify-between mb-2">
                      <Label>Monthly New Users</Label>
                      <span className="text-sm font-mono">{inputs.monthlyNewUsers}</span>
                    </div>
                    <Slider
                      value={[inputs.monthlyNewUsers]}
                      onValueChange={([v]) => updateInput('monthlyNewUsers', v)}
                      min={10}
                      max={1000}
                      step={10}
                    />
                  </div>
                  
                  <div>
                    <div className="flex justify-between mb-2">
                      <Label>Monthly Churn Rate (%)</Label>
                      <span className="text-sm font-mono">{inputs.churnRate}%</span>
                    </div>
                    <Slider
                      value={[inputs.churnRate]}
                      onValueChange={([v]) => updateInput('churnRate', v)}
                      min={0}
                      max={30}
                      step={1}
                    />
                  </div>
                  
                  <div>
                    <div className="flex justify-between mb-2">
                      <Label>Conversion to GOLD (%)</Label>
                      <span className="text-sm font-mono">{inputs.conversionToGold}%</span>
                    </div>
                    <Slider
                      value={[inputs.conversionToGold]}
                      onValueChange={([v]) => updateInput('conversionToGold', v)}
                      min={0}
                      max={50}
                      step={1}
                    />
                  </div>
                  
                  <div>
                    <div className="flex justify-between mb-2">
                      <Label>Conversion to ROSE (%)</Label>
                      <span className="text-sm font-mono">{inputs.conversionToRose}%</span>
                    </div>
                    <Slider
                      value={[inputs.conversionToRose]}
                      onValueChange={([v]) => updateInput('conversionToRose', v)}
                      min={0}
                      max={25}
                      step={1}
                    />
                  </div>
                  
                  <div>
                    <div className="flex justify-between mb-2">
                      <Label>Conversion to BLACK (%)</Label>
                      <span className="text-sm font-mono">{inputs.conversionToBlack}%</span>
                    </div>
                    <Slider
                      value={[inputs.conversionToBlack]}
                      onValueChange={([v]) => updateInput('conversionToBlack', v)}
                      min={0}
                      max={15}
                      step={1}
                    />
                  </div>
                  
                  <div>
                    <div className="flex justify-between mb-2">
                      <Label>Projection Timeframe (months)</Label>
                      <span className="text-sm font-mono">{inputs.months} mo</span>
                    </div>
                    <Slider
                      value={[inputs.months]}
                      onValueChange={([v]) => updateInput('months', v)}
                      min={3}
                      max={36}
                      step={3}
                    />
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
            
            <TabsContent value="pricing" className="space-y-4 mt-4">
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base">Membership Pricing</CardTitle>
                </CardHeader>
                <CardContent className="grid grid-cols-3 gap-4">
                  <div>
                    <Label className="text-amber-600">GOLD Price</Label>
                    <div className="flex items-center gap-1 mt-1">
                      <span className="text-muted-foreground">$</span>
                      <Input
                        type="number"
                        value={inputs.goldPrice}
                        onChange={(e) => updateInput('goldPrice', Number(e.target.value))}
                        className="font-mono"
                      />
                    </div>
                    <div className="mt-2">
                      <Label className="text-xs">Credits</Label>
                      <Input
                        type="number"
                        value={inputs.goldCredits}
                        onChange={(e) => updateInput('goldCredits', Number(e.target.value))}
                        className="font-mono text-sm"
                      />
                    </div>
                  </div>
                  
                  <div>
                    <Label className="text-pink-600">ROSE Price</Label>
                    <div className="flex items-center gap-1 mt-1">
                      <span className="text-muted-foreground">$</span>
                      <Input
                        type="number"
                        value={inputs.rosePrice}
                        onChange={(e) => updateInput('rosePrice', Number(e.target.value))}
                        className="font-mono"
                      />
                    </div>
                    <div className="mt-2">
                      <Label className="text-xs">Credits</Label>
                      <Input
                        type="number"
                        value={inputs.roseCredits}
                        onChange={(e) => updateInput('roseCredits', Number(e.target.value))}
                        className="font-mono text-sm"
                      />
                    </div>
                  </div>
                  
                  <div>
                    <Label>BLACK Price</Label>
                    <div className="flex items-center gap-1 mt-1">
                      <span className="text-muted-foreground">$</span>
                      <Input
                        type="number"
                        value={inputs.blackPrice}
                        onChange={(e) => updateInput('blackPrice', Number(e.target.value))}
                        className="font-mono"
                      />
                    </div>
                    <div className="mt-2">
                      <Label className="text-xs">Credits</Label>
                      <Input
                        type="number"
                        value={inputs.blackCredits}
                        onChange={(e) => updateInput('blackCredits', Number(e.target.value))}
                        className="font-mono text-sm"
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
            
            <TabsContent value="credits" className="space-y-4 mt-4">
              <div className="grid grid-cols-2 gap-4">
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-base text-green-600">Credit Awards</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex justify-between items-center">
                      <Label>Signup Bonus</Label>
                      <Input
                        type="number"
                        value={inputs.signupCredits}
                        onChange={(e) => updateInput('signupCredits', Number(e.target.value))}
                        className="w-20 font-mono text-right"
                      />
                    </div>
                    <div className="flex justify-between items-center">
                      <Label>Referral Signup</Label>
                      <Input
                        type="number"
                        value={inputs.referralCredits}
                        onChange={(e) => updateInput('referralCredits', Number(e.target.value))}
                        className="w-20 font-mono text-right"
                      />
                    </div>
                    <div className="flex justify-between items-center">
                      <Label>Assessment Complete</Label>
                      <Input
                        type="number"
                        value={inputs.assessmentCredits}
                        onChange={(e) => updateInput('assessmentCredits', Number(e.target.value))}
                        className="w-20 font-mono text-right"
                      />
                    </div>
                    <div className="flex justify-between items-center">
                      <Label>Daily Login</Label>
                      <Input
                        type="number"
                        value={inputs.dailyLoginCredits}
                        onChange={(e) => updateInput('dailyLoginCredits', Number(e.target.value))}
                        className="w-20 font-mono text-right"
                      />
                    </div>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-base text-red-600">Credit Burns</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex justify-between items-center">
                      <Label>Mentor IV Chat</Label>
                      <Input
                        type="number"
                        value={inputs.mentorChatBurn}
                        onChange={(e) => updateInput('mentorChatBurn', Number(e.target.value))}
                        className="w-20 font-mono text-right"
                      />
                    </div>
                    <div className="flex justify-between items-center">
                      <Label>Profile Boost</Label>
                      <Input
                        type="number"
                        value={inputs.profileBoostBurn}
                        onChange={(e) => updateInput('profileBoostBurn', Number(e.target.value))}
                        className="w-20 font-mono text-right"
                      />
                    </div>
                    <div className="flex justify-between items-center">
                      <Label>Intro Request</Label>
                      <Input
                        type="number"
                        value={inputs.introRequestBurn}
                        onChange={(e) => updateInput('introRequestBurn', Number(e.target.value))}
                        className="w-20 font-mono text-right"
                      />
                    </div>
                  </CardContent>
                </Card>
              </div>
              
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base">Usage Rates (per user/month)</CardTitle>
                </CardHeader>
                <CardContent className="grid grid-cols-3 gap-4">
                  <div>
                    <Label>Mentor Chats</Label>
                    <Input
                      type="number"
                      value={inputs.avgMentorChatsPerUser}
                      onChange={(e) => updateInput('avgMentorChatsPerUser', Number(e.target.value))}
                      className="font-mono"
                    />
                  </div>
                  <div>
                    <Label>Profile Boosts</Label>
                    <Input
                      type="number"
                      value={inputs.avgBoostsPerUser}
                      onChange={(e) => updateInput('avgBoostsPerUser', Number(e.target.value))}
                      className="font-mono"
                    />
                  </div>
                  <div>
                    <Label>Intro Requests</Label>
                    <Input
                      type="number"
                      value={inputs.avgIntrosPerUser}
                      onChange={(e) => updateInput('avgIntrosPerUser', Number(e.target.value))}
                      className="font-mono"
                    />
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
            
            <TabsContent value="costs" className="space-y-4 mt-4">
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base">AI Costs</CardTitle>
                </CardHeader>
                <CardContent className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Cost per Mentor Chat</Label>
                    <div className="flex items-center gap-1 mt-1">
                      <span className="text-muted-foreground">$</span>
                      <Input
                        type="number"
                        step="0.01"
                        value={inputs.aiCostPerChat}
                        onChange={(e) => updateInput('aiCostPerChat', Number(e.target.value))}
                        className="font-mono"
                      />
                    </div>
                  </div>
                  <div>
                    <Label>Cost per Assessment</Label>
                    <div className="flex items-center gap-1 mt-1">
                      <span className="text-muted-foreground">$</span>
                      <Input
                        type="number"
                        step="0.01"
                        value={inputs.aiCostPerAssessment}
                        onChange={(e) => updateInput('aiCostPerAssessment', Number(e.target.value))}
                        className="font-mono"
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base">Commission Rates</CardTitle>
                </CardHeader>
                <CardContent className="grid grid-cols-3 gap-4">
                  <div>
                    <Label>Referral (Year 1)</Label>
                    <div className="flex items-center gap-1 mt-1">
                      <Input
                        type="number"
                        value={inputs.referralCommission}
                        onChange={(e) => updateInput('referralCommission', Number(e.target.value))}
                        className="font-mono"
                      />
                      <span className="text-muted-foreground">%</span>
                    </div>
                  </div>
                  <div>
                    <Label>Ongoing</Label>
                    <div className="flex items-center gap-1 mt-1">
                      <Input
                        type="number"
                        value={inputs.ongoingCommission}
                        onChange={(e) => updateInput('ongoingCommission', Number(e.target.value))}
                        className="font-mono"
                      />
                      <span className="text-muted-foreground">%</span>
                    </div>
                  </div>
                  <div>
                    <Label>Marketplace</Label>
                    <div className="flex items-center gap-1 mt-1">
                      <Input
                        type="number"
                        value={inputs.marketplaceCommission}
                        onChange={(e) => updateInput('marketplaceCommission', Number(e.target.value))}
                        className="font-mono"
                      />
                      <span className="text-muted-foreground">%</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
        
        {/* Summary Panel */}
        <div className="space-y-4">
          <Card className="bg-gradient-to-br from-primary/10 to-primary/5 border-primary/20">
            <CardHeader className="pb-2">
              <CardTitle className="text-base flex items-center gap-2">
                <TrendingUp className="h-4 w-4" />
                {inputs.months}-Month Projections
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-background/60 rounded-lg p-3">
                  <div className="text-xs text-muted-foreground flex items-center gap-1">
                    <Users className="h-3 w-3" />
                    Total Users
                  </div>
                  <div className="text-xl font-bold">{projections.summary.totalUsers.toLocaleString()}</div>
                  <div className="text-xs text-muted-foreground">
                    {projections.summary.freeUsers} free
                  </div>
                </div>
                
                <div className="bg-background/60 rounded-lg p-3">
                  <div className="text-xs text-muted-foreground flex items-center gap-1">
                    <DollarSign className="h-3 w-3" />
                    Total Revenue
                  </div>
                  <div className="text-xl font-bold text-green-600">
                    ${projections.summary.totalRevenue.toLocaleString()}
                  </div>
                </div>
                
                <div className="bg-background/60 rounded-lg p-3">
                  <div className="text-xs text-muted-foreground flex items-center gap-1">
                    <Award className="h-3 w-3" />
                    Credits Awarded
                  </div>
                  <div className="text-xl font-bold text-amber-600">
                    {projections.summary.totalCreditsAwarded.toLocaleString()}
                  </div>
                </div>
                
                <div className="bg-background/60 rounded-lg p-3">
                  <div className="text-xs text-muted-foreground">Credits Burned</div>
                  <div className="text-xl font-bold text-red-600">
                    {projections.summary.totalCreditsBurned.toLocaleString()}
                  </div>
                </div>
              </div>
              
              <div className="border-t pt-3 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">AI Costs</span>
                  <span className="font-mono text-red-600">
                    -${projections.summary.totalAICosts.toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Net Profit</span>
                  <span className={`font-mono font-bold ${projections.summary.netProfit >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    ${projections.summary.netProfit.toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Profit Margin</span>
                  <span className={`font-mono ${projections.summary.profitMargin >= 50 ? 'text-green-600' : projections.summary.profitMargin >= 20 ? 'text-amber-600' : 'text-red-600'}`}>
                    {projections.summary.profitMargin.toFixed(1)}%
                  </span>
                </div>
              </div>
              
              <div className="border-t pt-3 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">ARPU</span>
                  <span className="font-mono">${projections.summary.arpu.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Est. LTV</span>
                  <span className="font-mono">${projections.summary.ltv.toFixed(2)}</span>
                </div>
              </div>
            </CardContent>
          </Card>
          
          {/* Health Indicators */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">Credit Economy Health</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="flex items-center gap-2">
                {projections.summary.creditBalance > 0 ? (
                  <>
                    <AlertTriangle className="h-4 w-4 text-amber-500" />
                    <span className="text-sm">Credit inflation: {projections.summary.creditBalance.toLocaleString()} excess</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="h-4 w-4 text-green-500" />
                    <span className="text-sm">Healthy burn rate</span>
                  </>
                )}
              </div>
              
              <div className="flex items-center gap-2">
                {projections.summary.profitMargin >= 50 ? (
                  <>
                    <CheckCircle2 className="h-4 w-4 text-green-500" />
                    <span className="text-sm">Strong margins</span>
                  </>
                ) : projections.summary.profitMargin >= 20 ? (
                  <>
                    <AlertTriangle className="h-4 w-4 text-amber-500" />
                    <span className="text-sm">Moderate margins</span>
                  </>
                ) : (
                  <>
                    <AlertTriangle className="h-4 w-4 text-red-500" />
                    <span className="text-sm">Low margins - review costs</span>
                  </>
                )}
              </div>
            </CardContent>
          </Card>
          
          {/* Tier Breakdown */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">User Mix</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>FREE</span>
                <span className="font-mono">{projections.summary.freeUsers}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-amber-600">GOLD</span>
                <span className="font-mono">{projections.summary.goldUsers}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-pink-600">ROSE</span>
                <span className="font-mono">{projections.summary.roseUsers}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span>BLACK</span>
                <span className="font-mono">{projections.summary.blackUsers}</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};
