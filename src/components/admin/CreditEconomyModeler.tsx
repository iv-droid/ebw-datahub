import { useState, useMemo, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { 
  AlertTriangle, TrendingUp, TrendingDown, DollarSign, Coins, 
  Users, Zap, AlertCircle, CheckCircle, Settings, Play, Save, Mic, Shield
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useEcosystemConfigQuery } from "@/hooks/useEcosystemConfig";
import { Json } from "@/integrations/supabase/types";
import { VoiceApiCostAnalysis } from "./VoiceApiCostAnalysis";
import { EarnedCreditsLiabilityTracker } from "./EarnedCreditsLiabilityTracker";

interface ModeledConfig {
  // Earning rates
  earn_signup: number;
  earn_assessment: number;
  earn_profile: number;
  earn_daily_login: number;
  earn_video: number;
  earn_referral_click: number;
  earn_referral_signup: number;
  earn_mentor_chat: number;
  earn_session: number;
  earn_connection: number;
  earn_testimonial: number;
  earn_weekly_streak: number;
  
  // Burn rates
  burn_mentor_chat: number;
  burn_premium_content: number;
  burn_profile_boost: number;
  burn_intro_request: number;
  burn_connection: number;
  burn_full_assessment: number;
  burn_badge_renewal: number;
  
  // Behavior assumptions (monthly per-user)
  logins_per_month: number;
  videos_per_month: number;
  chats_per_month: number;
  connections_per_month: number;
  sessions_per_month: number;
  
  // AI Costs (cents)
  ai_cost_per_chat: number;
  ai_cost_per_assessment: number;
}

interface ViralScenario {
  name: string;
  kFactor: number;
  conversionRate: number;
  referralsPerUser: number;
}

const VIRAL_SCENARIOS: ViralScenario[] = [
  { name: "Conservative", kFactor: 0.6, conversionRate: 15, referralsPerUser: 1.5 },
  { name: "Moderate", kFactor: 1.0, conversionRate: 25, referralsPerUser: 2.0 },
  { name: "Aggressive", kFactor: 1.5, conversionRate: 35, referralsPerUser: 2.5 },
  { name: "Viral Explosion", kFactor: 2.5, conversionRate: 50, referralsPerUser: 4.0 },
];

interface Props {
  onActivate?: (config: ModeledConfig) => void;
}

export const CreditEconomyModeler = ({ onActivate }: Props) => {
  const { toast } = useToast();
  const { data: dbConfig, refetch } = useEcosystemConfigQuery();
  const [isSaving, setIsSaving] = useState(false);
  const [selectedScenario, setSelectedScenario] = useState<ViralScenario>(VIRAL_SCENARIOS[1]);
  
  // Initialize config from DB
  const [config, setConfig] = useState<ModeledConfig>({
    earn_signup: 50,
    earn_assessment: 75,
    earn_profile: 25,
    earn_daily_login: 2,
    earn_video: 5,
    earn_referral_click: 1,
    earn_referral_signup: 10,
    earn_mentor_chat: 2,
    earn_session: 15,
    earn_connection: 10,
    earn_testimonial: 25,
    earn_weekly_streak: 25,
    burn_mentor_chat: 5,
    burn_premium_content: 10,
    burn_profile_boost: 25,
    burn_intro_request: 50,
    burn_connection: 15,
    burn_full_assessment: 1000,
    burn_badge_renewal: 100,
    logins_per_month: 12,
    videos_per_month: 3,
    chats_per_month: 8,
    connections_per_month: 2,
    sessions_per_month: 1,
    ai_cost_per_chat: 2,
    ai_cost_per_assessment: 10,
  });

  // Load config from DB when available
  useEffect(() => {
    if (dbConfig) {
      const getValue = (key: string): number => {
        const item = dbConfig.find(c => c.config_key === key);
        if (!item) return 0;
        const val = item.config_value as Record<string, number> | number;
        if (typeof val === 'number') return val;
        return (val?.amount ?? val?.rate ?? val?.amount_cents ?? 0);
      };
      
      setConfig(prev => ({
        ...prev,
        earn_signup: getValue("credit_award_signup") || prev.earn_signup,
        earn_assessment: getValue("credit_award_assessment_complete") || prev.earn_assessment,
        earn_profile: getValue("credit_award_profile_complete") || prev.earn_profile,
        earn_daily_login: getValue("credit_award_daily_login") || prev.earn_daily_login,
        earn_video: getValue("credit_award_video_watch") || prev.earn_video,
        earn_referral_click: getValue("credit_award_referral_click") || prev.earn_referral_click,
        earn_referral_signup: getValue("credit_award_referral_signup") || prev.earn_referral_signup,
        burn_mentor_chat: getValue("credit_burn_mentor_chat") || prev.burn_mentor_chat,
        burn_premium_content: getValue("credit_burn_premium_content") || prev.burn_premium_content,
        burn_profile_boost: getValue("credit_burn_profile_boost") || prev.burn_profile_boost,
        burn_intro_request: getValue("credit_burn_intro_request") || prev.burn_intro_request,
        ai_cost_per_chat: getValue("cost_ai_per_chat") || prev.ai_cost_per_chat,
        ai_cost_per_assessment: getValue("cost_ai_per_assessment") || prev.ai_cost_per_assessment,
      }));
    }
  }, [dbConfig]);

  const update = (key: keyof ModeledConfig, value: number) => {
    setConfig(prev => ({ ...prev, [key]: value }));
  };

  // Calculate credit economics per user per month
  const userMonthlyCredits = useMemo(() => {
    const earnedFromEngagement = 
      (config.earn_daily_login * config.logins_per_month) +
      (config.earn_video * config.videos_per_month) +
      (config.earn_session * config.sessions_per_month) +
      (config.earn_mentor_chat * config.chats_per_month);
    
    const earnedOneTime = config.earn_signup + config.earn_assessment + config.earn_profile;
    
    const earnedFromReferrals = selectedScenario.referralsPerUser * 
      (config.earn_referral_click * 5 + config.earn_referral_signup);
    
    const burned = 
      (config.burn_mentor_chat * config.chats_per_month) +
      (config.burn_connection * config.connections_per_month);
    
    // Amortize one-time earning over 12 months
    const monthlyEarn = earnedFromEngagement + earnedFromReferrals + (earnedOneTime / 12);
    
    return {
      earnedFromEngagement,
      earnedOneTime,
      earnedFromReferrals,
      monthlyEarn,
      burned,
      netMonthly: monthlyEarn - burned,
    };
  }, [config, selectedScenario]);

  // 36-month projection
  const projection = useMemo(() => {
    const months = 36;
    const startingUsers = 111;
    const data: Array<{
      month: number;
      users: number;
      newUsers: number;
      totalCredits: number;
      creditsPerUser: number;
      aiCosts: number;
      creditInflation: boolean;
      healthScore: number;
    }> = [];
    
    let users = startingUsers;
    let totalCredits = 12970; // Current total
    
    for (let m = 1; m <= months; m++) {
      const newUsers = Math.round(users * selectedScenario.referralsPerUser * (selectedScenario.conversionRate / 100));
      const churned = Math.round(users * 0.05); // 5% churn
      users = users + newUsers - churned;
      
      // New user credits
      const newUserCredits = newUsers * (config.earn_signup + config.earn_assessment * 0.5);
      
      // Existing user monthly credits
      const existingUserCredits = (users - newUsers) * userMonthlyCredits.netMonthly;
      
      totalCredits += newUserCredits + existingUserCredits;
      
      // AI costs
      const aiCosts = users * config.chats_per_month * config.ai_cost_per_chat +
        newUsers * 0.4 * config.ai_cost_per_assessment; // 40% take assessment
      
      const creditsPerUser = totalCredits / users;
      const creditInflation = creditsPerUser > 500; // Warning threshold
      
      // Health score (0-100): balance of earn/burn
      const healthScore = Math.max(0, Math.min(100, 
        50 + (userMonthlyCredits.burned / userMonthlyCredits.monthlyEarn * 50) - 
        (creditsPerUser > 1000 ? 30 : 0)
      ));
      
      data.push({
        month: m,
        users,
        newUsers,
        totalCredits: Math.round(totalCredits),
        creditsPerUser: Math.round(creditsPerUser),
        aiCosts: Math.round(aiCosts),
        creditInflation,
        healthScore: Math.round(healthScore),
      });
    }
    
    return data;
  }, [config, selectedScenario, userMonthlyCredits]);

  // Overall health indicators
  const healthIndicators = useMemo(() => {
    const last = projection[projection.length - 1];
    const mid = projection[17]; // Month 18
    
    const burnRatio = userMonthlyCredits.burned / userMonthlyCredits.monthlyEarn;
    
    return {
      burnRatio,
      isHealthy: burnRatio > 0.4 && burnRatio < 0.9,
      isCritical: burnRatio < 0.2 || last.creditsPerUser > 2000,
      finalCreditsPerUser: last.creditsPerUser,
      finalUsers: last.users,
      totalAiCosts: projection.reduce((sum, p) => sum + p.aiCosts, 0),
      inflationMonths: projection.filter(p => p.creditInflation).length,
    };
  }, [projection, userMonthlyCredits]);

  // Save to database
  const handleActivate = async () => {
    setIsSaving(true);
    try {
      const updates: Array<{ key: string; value: Json }> = [
        { key: "credit_award_signup", value: { amount: config.earn_signup } },
        { key: "credit_award_assessment_complete", value: { amount: config.earn_assessment } },
        { key: "credit_award_profile_complete", value: { amount: config.earn_profile } },
        { key: "credit_award_daily_login", value: { amount: config.earn_daily_login } },
        { key: "credit_award_video_watch", value: { amount: config.earn_video } },
        { key: "credit_award_referral_click", value: { amount: config.earn_referral_click } },
        { key: "credit_award_referral_signup", value: { amount: config.earn_referral_signup } },
        { key: "credit_burn_mentor_chat", value: { amount: config.burn_mentor_chat } },
        { key: "credit_burn_premium_content", value: { amount: config.burn_premium_content } },
        { key: "credit_burn_profile_boost", value: { amount: config.burn_profile_boost } },
        { key: "credit_burn_intro_request", value: { amount: config.burn_intro_request } },
        { key: "cost_ai_per_chat", value: { amount_cents: config.ai_cost_per_chat } },
        { key: "cost_ai_per_assessment", value: { amount_cents: config.ai_cost_per_assessment } },
      ];

      for (const { key, value } of updates) {
        await supabase
          .from("ecosystem_config")
          .update({ config_value: value, updated_at: new Date().toISOString() })
          .eq("config_key", key);
      }

      await refetch();
      toast({
        title: "Configuration Activated",
        description: "Credit economy values have been updated across the platform.",
      });
      onActivate?.(config);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to activate configuration.",
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const formatNumber = (num: number) => {
    if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`;
    if (num >= 1000) return `${(num / 1000).toFixed(1)}K`;
    return num.toString();
  };

  return (
    <div className="space-y-6">
      {/* Health Summary */}
      <div className="grid gap-4 md:grid-cols-5">
        <Card className={`${healthIndicators.isHealthy ? 'border-green-500/50 bg-green-500/5' : healthIndicators.isCritical ? 'border-red-500/50 bg-red-500/5' : 'border-amber-500/50 bg-amber-500/5'}`}>
          <CardHeader className="pb-2">
            <CardDescription>Burn Ratio</CardDescription>
            <CardTitle className="text-2xl flex items-center gap-2">
              {(healthIndicators.burnRatio * 100).toFixed(0)}%
              {healthIndicators.isHealthy ? <CheckCircle className="h-5 w-5 text-green-500" /> : 
               healthIndicators.isCritical ? <AlertCircle className="h-5 w-5 text-red-500" /> :
               <AlertTriangle className="h-5 w-5 text-amber-500" />}
            </CardTitle>
          </CardHeader>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Credits/User (M36)</CardDescription>
            <CardTitle className="text-2xl">{formatNumber(healthIndicators.finalCreditsPerUser)}</CardTitle>
          </CardHeader>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Users (M36)</CardDescription>
            <CardTitle className="text-2xl">{formatNumber(healthIndicators.finalUsers)}</CardTitle>
          </CardHeader>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Total AI Costs</CardDescription>
            <CardTitle className="text-2xl">${formatNumber(healthIndicators.totalAiCosts / 100)}</CardTitle>
          </CardHeader>
        </Card>
        
        <Card className={healthIndicators.inflationMonths > 12 ? 'border-red-500/50' : ''}>
          <CardHeader className="pb-2">
            <CardDescription>Inflation Months</CardDescription>
            <CardTitle className="text-2xl flex items-center gap-2">
              {healthIndicators.inflationMonths}/{projection.length}
              {healthIndicators.inflationMonths > 12 && <TrendingUp className="h-5 w-5 text-red-500" />}
            </CardTitle>
          </CardHeader>
        </Card>
      </div>

      {/* Scenario Selector */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="flex items-center gap-2">
            <Zap className="h-5 w-5" />
            Viral Scenario
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-2 flex-wrap">
            {VIRAL_SCENARIOS.map((scenario) => (
              <Button
                key={scenario.name}
                variant={selectedScenario.name === scenario.name ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedScenario(scenario)}
              >
                {scenario.name}
                <Badge variant="secondary" className="ml-2">K={scenario.kFactor}</Badge>
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="earn" className="space-y-4">
        <TabsList className="flex-wrap">
          <TabsTrigger value="earn">Earning Rates</TabsTrigger>
          <TabsTrigger value="burn">Burn Rates</TabsTrigger>
          <TabsTrigger value="liability" className="flex items-center gap-1">
            <Shield className="h-3 w-3" />
            Liability Tracker
          </TabsTrigger>
          <TabsTrigger value="voice">Voice API Costs</TabsTrigger>
          <TabsTrigger value="behavior">User Behavior</TabsTrigger>
          <TabsTrigger value="projection">36-Month Projection</TabsTrigger>
        </TabsList>

        <TabsContent value="liability">
          <EarnedCreditsLiabilityTracker />
        </TabsContent>

        <TabsContent value="earn" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-green-500" />
                Credit Earning Rates
              </CardTitle>
              <CardDescription>
                How users accumulate credits. Monthly earning: ~{Math.round(userMonthlyCredits.monthlyEarn)} credits
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-3">
                {[
                  { key: "earn_signup", label: "Signup Bonus", icon: "🎉" },
                  { key: "earn_assessment", label: "Assessment Complete", icon: "📋" },
                  { key: "earn_profile", label: "Profile Complete", icon: "👤" },
                  { key: "earn_daily_login", label: "Daily Login", icon: "📅" },
                  { key: "earn_video", label: "Video Watch", icon: "🎬" },
                  { key: "earn_referral_click", label: "Referral Click", icon: "🔗" },
                  { key: "earn_referral_signup", label: "Referral Signup", icon: "👥" },
                  { key: "earn_mentor_chat", label: "Mentor Chat Bonus", icon: "💬" },
                  { key: "earn_session", label: "Session Attended", icon: "🎯" },
                ].map(({ key, label, icon }) => (
                  <div key={key} className="space-y-2">
                    <Label className="flex items-center gap-2">
                      <span>{icon}</span> {label}
                    </Label>
                    <div className="flex items-center gap-2">
                      <Input
                        type="number"
                        value={config[key as keyof ModeledConfig]}
                        onChange={(e) => update(key as keyof ModeledConfig, Number(e.target.value))}
                        className="w-24"
                      />
                      <span className="text-muted-foreground text-sm">credits</span>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="burn" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingDown className="h-5 w-5 text-red-500" />
                Credit Burn Rates
              </CardTitle>
              <CardDescription>
                How credits are consumed. Monthly burn: ~{Math.round(userMonthlyCredits.burned)} credits
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-3">
                {[
                  { key: "burn_mentor_chat", label: "AI Mentor Chat", icon: "🤖" },
                  { key: "burn_premium_content", label: "Premium Content", icon: "⭐" },
                  { key: "burn_profile_boost", label: "Profile Boost", icon: "🚀" },
                  { key: "burn_intro_request", label: "Intro Request", icon: "🤝" },
                  { key: "burn_connection", label: "Connection Request", icon: "🔗" },
                  { key: "burn_full_assessment", label: "Full Assessment", icon: "📊" },
                  { key: "burn_badge_renewal", label: "Badge Renewal", icon: "🏅" },
                ].map(({ key, label, icon }) => (
                  <div key={key} className="space-y-2">
                    <Label className="flex items-center gap-2">
                      <span>{icon}</span> {label}
                    </Label>
                    <div className="flex items-center gap-2">
                      <Input
                        type="number"
                        value={config[key as keyof ModeledConfig]}
                        onChange={(e) => update(key as keyof ModeledConfig, Number(e.target.value))}
                        className="w-24"
                      />
                      <span className="text-muted-foreground text-sm">credits</span>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="voice" className="space-y-4">
          <VoiceApiCostAnalysis />
        </TabsContent>

        <TabsContent value="behavior" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5" />
                User Behavior Assumptions
              </CardTitle>
              <CardDescription>
                Average monthly activity per user
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-6 md:grid-cols-2">
                {[
                  { key: "logins_per_month", label: "Logins per month", max: 30 },
                  { key: "videos_per_month", label: "Videos watched per month", max: 20 },
                  { key: "chats_per_month", label: "AI chats per month", max: 30 },
                  { key: "connections_per_month", label: "Connection requests per month", max: 10 },
                  { key: "sessions_per_month", label: "Sessions attended per month", max: 5 },
                ].map(({ key, label, max }) => (
                  <div key={key} className="space-y-2">
                    <div className="flex justify-between">
                      <Label>{label}</Label>
                      <span className="font-mono">{config[key as keyof ModeledConfig]}</span>
                    </div>
                    <Slider
                      value={[config[key as keyof ModeledConfig] as number]}
                      onValueChange={(v) => update(key as keyof ModeledConfig, v[0])}
                      min={0}
                      max={max}
                      step={1}
                    />
                  </div>
                ))}
              </div>
              
              <Separator className="my-6" />
              
              <div className="space-y-4">
                <h4 className="font-semibold flex items-center gap-2">
                  <DollarSign className="h-4 w-4" />
                  AI Costs (Real $)
                </h4>
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label>Cost per AI chat (cents)</Label>
                    <Input
                      type="number"
                      value={config.ai_cost_per_chat}
                      onChange={(e) => update("ai_cost_per_chat", Number(e.target.value))}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Cost per assessment (cents)</Label>
                    <Input
                      type="number"
                      value={config.ai_cost_per_assessment}
                      onChange={(e) => update("ai_cost_per_assessment", Number(e.target.value))}
                    />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="projection" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>36-Month Credit Economy Projection</CardTitle>
              <CardDescription>
                Scenario: {selectedScenario.name} (K-Factor: {selectedScenario.kFactor})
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
                      <TableHead className="text-right">Total Credits</TableHead>
                      <TableHead className="text-right">Credits/User</TableHead>
                      <TableHead className="text-right">AI Cost</TableHead>
                      <TableHead className="text-right">Health</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {projection.filter((_, i) => i % 3 === 0 || i === projection.length - 1).map((row) => (
                      <TableRow 
                        key={row.month}
                        className={row.creditInflation ? 'bg-red-500/10' : ''}
                      >
                        <TableCell className="font-medium">{row.month}</TableCell>
                        <TableCell className="text-right">{formatNumber(row.users)}</TableCell>
                        <TableCell className="text-right text-green-600">+{formatNumber(row.newUsers)}</TableCell>
                        <TableCell className="text-right">{formatNumber(row.totalCredits)}</TableCell>
                        <TableCell className={`text-right ${row.creditInflation ? 'text-red-500 font-bold' : ''}`}>
                          {formatNumber(row.creditsPerUser)}
                        </TableCell>
                        <TableCell className="text-right">${formatNumber(row.aiCosts / 100)}</TableCell>
                        <TableCell className="text-right">
                          <Badge variant={row.healthScore > 60 ? "default" : row.healthScore > 30 ? "secondary" : "destructive"}>
                            {row.healthScore}%
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Activate Button */}
      <Card className="border-2 border-primary/50">
        <CardContent className="pt-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-semibold text-lg">Ready to Activate?</h3>
              <p className="text-sm text-muted-foreground">
                This will update all credit values across the platform in real-time.
              </p>
            </div>
            <Button 
              size="lg" 
              onClick={handleActivate}
              disabled={isSaving}
              className="gap-2"
            >
              {isSaving ? (
                <>Saving...</>
              ) : (
                <>
                  <Play className="h-4 w-4" />
                  Activate Configuration
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
