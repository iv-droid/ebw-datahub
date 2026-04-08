import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Calculator, TrendingUp, TrendingDown, DollarSign, Coins } from "lucide-react";

interface CreditConfig {
  // Earning (Inflow)
  signupBonus: number;
  assessmentBonus: number;
  referralSignup: number;
  referralConversion: number;
  
  // Spending (Outflow) - credits consumed
  aiChatMessage: number;
  connectionRequest: number;
  fullAssessmentAI: number;
  premiumFeature: number;
  
  // Costs (Your actual costs in $)
  costPerAIChat: number;
  costPerAssessment: number;
  costPerConnection: number;
  
  // Revenue (Credit purchase pricing)
  creditsPerDollar: number;
  
  // Projections
  projectedUsersMonth1: number;
  assessmentCompletionRate: number;
  avgReferralsPerUser: number;
  avgAIChatsPerUser: number;
  avgConnectionsPerUser: number;
}

const defaultConfig: CreditConfig = {
  // Earning
  signupBonus: 50,
  assessmentBonus: 50,
  referralSignup: 25,
  referralConversion: 50,
  
  // Spending
  aiChatMessage: 1,
  connectionRequest: 5,
  fullAssessmentAI: 20,
  premiumFeature: 10,
  
  // Costs
  costPerAIChat: 0.02,
  costPerAssessment: 1.00,
  costPerConnection: 0.00,
  
  // Revenue
  creditsPerDollar: 100,
  
  // Projections
  projectedUsersMonth1: 100,
  assessmentCompletionRate: 60,
  avgReferralsPerUser: 2,
  avgAIChatsPerUser: 50,
  avgConnectionsPerUser: 10,
};

const CreditCalculator = () => {
  const { user, loading, isHubAdmin } = useAuth();
  const navigate = useNavigate();
  const [config, setConfig] = useState<CreditConfig>(defaultConfig);

  useEffect(() => {
    // Load saved config from localStorage
    const saved = localStorage.getItem("creditCalculatorConfig");
    if (saved) {
      try {
        setConfig(JSON.parse(saved));
      } catch {
        // ignore parse errors
      }
    }
  }, []);

  useEffect(() => {
    // Save config to localStorage on change
    localStorage.setItem("creditCalculatorConfig", JSON.stringify(config));
  }, [config]);

  useEffect(() => {
    if (!loading && !user) {
      navigate("/auth");
    }
  }, [user, loading, navigate]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!user) return null;

  const updateConfig = (key: keyof CreditConfig, value: number) => {
    setConfig((prev) => ({ ...prev, [key]: value }));
  };

  // Calculate projections
  const users = config.projectedUsersMonth1;
  const completers = Math.round(users * (config.assessmentCompletionRate / 100));
  const totalReferrals = users * config.avgReferralsPerUser;
  
  // Credits given out (cost to you)
  const creditsFromSignup = users * config.signupBonus;
  const creditsFromAssessment = completers * config.assessmentBonus;
  const creditsFromReferrals = totalReferrals * config.referralSignup;
  const totalCreditsGiven = creditsFromSignup + creditsFromAssessment + creditsFromReferrals;
  
  // Credits consumed (usage)
  const creditsUsedAI = users * config.avgAIChatsPerUser * config.aiChatMessage;
  const creditsUsedConnections = users * config.avgConnectionsPerUser * config.connectionRequest;
  const creditsUsedAssessment = completers * config.fullAssessmentAI;
  const totalCreditsUsed = creditsUsedAI + creditsUsedConnections + creditsUsedAssessment;
  
  // Net credits (negative means users need to buy more)
  const netCredits = totalCreditsGiven - totalCreditsUsed;
  const creditsDeficit = Math.max(0, -netCredits);
  
  // Your actual costs
  const actualCostAI = users * config.avgAIChatsPerUser * config.costPerAIChat;
  const actualCostAssessment = completers * config.costPerAssessment;
  const actualCostConnections = users * config.avgConnectionsPerUser * config.costPerConnection;
  const totalActualCost = actualCostAI + actualCostAssessment + actualCostConnections;
  
  // Revenue needed to break even (from credit purchases)
  const revenueFromDeficit = creditsDeficit / config.creditsPerDollar;
  const profitMargin = revenueFromDeficit - totalActualCost;
  
  // Per-user economics
  const creditsGivenPerUser = (config.signupBonus + (config.assessmentCompletionRate / 100) * config.assessmentBonus);
  const creditsUsedPerUser = (config.avgAIChatsPerUser * config.aiChatMessage) + 
                              (config.avgConnectionsPerUser * config.connectionRequest) +
                              ((config.assessmentCompletionRate / 100) * config.fullAssessmentAI);
  const netCreditsPerUser = creditsGivenPerUser - creditsUsedPerUser;

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8 max-w-6xl">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <Button variant="ghost" size="icon" onClick={() => navigate("/dashboard")}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-2">
              <Calculator className="h-8 w-8 text-primary" />
              Credit Economy Calculator
            </h1>
            <p className="text-muted-foreground">Model your credit system economics</p>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Left Column - Configuration */}
          <div className="space-y-6">
            {/* Earning Credits */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-lg">
                  <TrendingUp className="h-5 w-5 text-green-500" />
                  Credits Earned (Inflow)
                </CardTitle>
                <CardDescription>How users earn free credits</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="signupBonus">Signup Bonus</Label>
                    <Input
                      id="signupBonus"
                      type="number"
                      value={config.signupBonus}
                      onChange={(e) => updateConfig("signupBonus", Number(e.target.value))}
                    />
                  </div>
                  <div>
                    <Label htmlFor="assessmentBonus">Assessment Bonus</Label>
                    <Input
                      id="assessmentBonus"
                      type="number"
                      value={config.assessmentBonus}
                      onChange={(e) => updateConfig("assessmentBonus", Number(e.target.value))}
                    />
                  </div>
                  <div>
                    <Label htmlFor="referralSignup">Per Referral Signup</Label>
                    <Input
                      id="referralSignup"
                      type="number"
                      value={config.referralSignup}
                      onChange={(e) => updateConfig("referralSignup", Number(e.target.value))}
                    />
                  </div>
                  <div>
                    <Label htmlFor="referralConversion">Per Referral Convert</Label>
                    <Input
                      id="referralConversion"
                      type="number"
                      value={config.referralConversion}
                      onChange={(e) => updateConfig("referralConversion", Number(e.target.value))}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Spending Credits */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-lg">
                  <TrendingDown className="h-5 w-5 text-red-500" />
                  Credits Spent (Outflow)
                </CardTitle>
                <CardDescription>What costs credits to use</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="aiChatMessage">AI Chat Message</Label>
                    <Input
                      id="aiChatMessage"
                      type="number"
                      value={config.aiChatMessage}
                      onChange={(e) => updateConfig("aiChatMessage", Number(e.target.value))}
                    />
                  </div>
                  <div>
                    <Label htmlFor="connectionRequest">Connection Request</Label>
                    <Input
                      id="connectionRequest"
                      type="number"
                      value={config.connectionRequest}
                      onChange={(e) => updateConfig("connectionRequest", Number(e.target.value))}
                    />
                  </div>
                  <div>
                    <Label htmlFor="fullAssessmentAI">Full Assessment (AI)</Label>
                    <Input
                      id="fullAssessmentAI"
                      type="number"
                      value={config.fullAssessmentAI}
                      onChange={(e) => updateConfig("fullAssessmentAI", Number(e.target.value))}
                    />
                  </div>
                  <div>
                    <Label htmlFor="premiumFeature">Premium Feature</Label>
                    <Input
                      id="premiumFeature"
                      type="number"
                      value={config.premiumFeature}
                      onChange={(e) => updateConfig("premiumFeature", Number(e.target.value))}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Your Costs */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-lg">
                  <DollarSign className="h-5 w-5 text-orange-500" />
                  Your Actual Costs ($)
                </CardTitle>
                <CardDescription>What each action costs you (Lovable AI, etc.)</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="costPerAIChat">Per AI Chat ($)</Label>
                    <Input
                      id="costPerAIChat"
                      type="number"
                      step="0.01"
                      value={config.costPerAIChat}
                      onChange={(e) => updateConfig("costPerAIChat", Number(e.target.value))}
                    />
                  </div>
                  <div>
                    <Label htmlFor="costPerAssessment">Per Assessment ($)</Label>
                    <Input
                      id="costPerAssessment"
                      type="number"
                      step="0.01"
                      value={config.costPerAssessment}
                      onChange={(e) => updateConfig("costPerAssessment", Number(e.target.value))}
                    />
                  </div>
                  <div>
                    <Label htmlFor="costPerConnection">Per Connection ($)</Label>
                    <Input
                      id="costPerConnection"
                      type="number"
                      step="0.01"
                      value={config.costPerConnection}
                      onChange={(e) => updateConfig("costPerConnection", Number(e.target.value))}
                    />
                  </div>
                  <div>
                    <Label htmlFor="creditsPerDollar">Credits per $1</Label>
                    <Input
                      id="creditsPerDollar"
                      type="number"
                      value={config.creditsPerDollar}
                      onChange={(e) => updateConfig("creditsPerDollar", Number(e.target.value))}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Projections Inputs */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Coins className="h-5 w-5 text-purple-500" />
                  Usage Projections
                </CardTitle>
                <CardDescription>Expected user behavior</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="projectedUsersMonth1">Users (Month 1)</Label>
                    <Input
                      id="projectedUsersMonth1"
                      type="number"
                      value={config.projectedUsersMonth1}
                      onChange={(e) => updateConfig("projectedUsersMonth1", Number(e.target.value))}
                    />
                  </div>
                  <div>
                    <Label htmlFor="assessmentCompletionRate">Assessment Rate (%)</Label>
                    <Input
                      id="assessmentCompletionRate"
                      type="number"
                      value={config.assessmentCompletionRate}
                      onChange={(e) => updateConfig("assessmentCompletionRate", Number(e.target.value))}
                    />
                  </div>
                  <div>
                    <Label htmlFor="avgReferralsPerUser">Avg Referrals/User</Label>
                    <Input
                      id="avgReferralsPerUser"
                      type="number"
                      step="0.1"
                      value={config.avgReferralsPerUser}
                      onChange={(e) => updateConfig("avgReferralsPerUser", Number(e.target.value))}
                    />
                  </div>
                  <div>
                    <Label htmlFor="avgAIChatsPerUser">Avg AI Chats/User</Label>
                    <Input
                      id="avgAIChatsPerUser"
                      type="number"
                      value={config.avgAIChatsPerUser}
                      onChange={(e) => updateConfig("avgAIChatsPerUser", Number(e.target.value))}
                    />
                  </div>
                  <div className="col-span-2">
                    <Label htmlFor="avgConnectionsPerUser">Avg Connections/User</Label>
                    <Input
                      id="avgConnectionsPerUser"
                      type="number"
                      value={config.avgConnectionsPerUser}
                      onChange={(e) => updateConfig("avgConnectionsPerUser", Number(e.target.value))}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right Column - Results */}
          <div className="space-y-6">
            {/* Per User Economics */}
            <Card className="border-primary/50">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg">Per User Economics</CardTitle>
                <CardDescription>Average credits per user lifecycle</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Credits Given</span>
                    <span className="font-medium text-green-600">+{creditsGivenPerUser.toFixed(0)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Credits Used</span>
                    <span className="font-medium text-red-600">-{creditsUsedPerUser.toFixed(0)}</span>
                  </div>
                  <Separator />
                  <div className="flex justify-between">
                    <span className="font-medium">Net Credits</span>
                    <span className={`font-bold ${netCreditsPerUser >= 0 ? "text-green-600" : "text-red-600"}`}>
                      {netCreditsPerUser >= 0 ? "+" : ""}{netCreditsPerUser.toFixed(0)}
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {netCreditsPerUser >= 0 
                      ? "⚠️ Users have excess credits - they may never need to buy more"
                      : `✅ Users need to buy ~${Math.abs(netCreditsPerUser).toFixed(0)} credits ($${(Math.abs(netCreditsPerUser) / config.creditsPerDollar).toFixed(2)})`
                    }
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Monthly Projections */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-lg">Month 1 Projections ({users} users)</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <h4 className="font-medium text-green-600 mb-2">Credits Given Out</h4>
                    <div className="space-y-1 text-sm">
                      <div className="flex justify-between">
                        <span>Signup bonuses</span>
                        <span>{creditsFromSignup.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Assessment bonuses ({completers} completers)</span>
                        <span>{creditsFromAssessment.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Referral rewards ({totalReferrals.toFixed(0)} referrals)</span>
                        <span>{creditsFromReferrals.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between font-medium border-t pt-1">
                        <span>Total Given</span>
                        <span className="text-green-600">{totalCreditsGiven.toLocaleString()}</span>
                      </div>
                    </div>
                  </div>

                  <Separator />

                  <div>
                    <h4 className="font-medium text-red-600 mb-2">Credits Consumed</h4>
                    <div className="space-y-1 text-sm">
                      <div className="flex justify-between">
                        <span>AI chats</span>
                        <span>{creditsUsedAI.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Connections</span>
                        <span>{creditsUsedConnections.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Assessments</span>
                        <span>{creditsUsedAssessment.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between font-medium border-t pt-1">
                        <span>Total Used</span>
                        <span className="text-red-600">{totalCreditsUsed.toLocaleString()}</span>
                      </div>
                    </div>
                  </div>

                  <Separator />

                  <div className="flex justify-between text-lg font-bold">
                    <span>Net Credits</span>
                    <span className={netCredits >= 0 ? "text-amber-600" : "text-green-600"}>
                      {netCredits >= 0 ? "+" : ""}{netCredits.toLocaleString()}
                    </span>
                  </div>
                  {netCredits >= 0 && (
                    <p className="text-sm text-amber-600">
                      ⚠️ Users have {netCredits.toLocaleString()} excess credits - no purchases needed
                    </p>
                  )}
                  {netCredits < 0 && (
                    <p className="text-sm text-green-600">
                      ✅ Credit deficit of {Math.abs(netCredits).toLocaleString()} - users will need to purchase
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Financial Summary */}
            <Card className={profitMargin >= 0 ? "border-green-500/50 bg-green-500/5" : "border-red-500/50 bg-red-500/5"}>
              <CardHeader className="pb-3">
                <CardTitle className="text-lg">💰 Financial Summary</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Your Costs (AI, etc.)</span>
                    <span className="font-medium text-red-600">-${totalActualCost.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Revenue (credit purchases)</span>
                    <span className="font-medium text-green-600">+${revenueFromDeficit.toFixed(2)}</span>
                  </div>
                  <Separator />
                  <div className="flex justify-between text-lg">
                    <span className="font-medium">Profit/Loss</span>
                    <span className={`font-bold ${profitMargin >= 0 ? "text-green-600" : "text-red-600"}`}>
                      {profitMargin >= 0 ? "+" : ""}${profitMargin.toFixed(2)}
                    </span>
                  </div>
                  {profitMargin < 0 && (
                    <p className="text-sm text-red-600">
                      ⚠️ Losing ${Math.abs(profitMargin).toFixed(2)}/month - adjust credit values
                    </p>
                  )}
                  {profitMargin >= 0 && netCredits < 0 && (
                    <p className="text-sm text-green-600">
                      ✅ Profitable! Earning ${profitMargin.toFixed(2)}/month
                    </p>
                  )}
                  {profitMargin >= 0 && netCredits >= 0 && (
                    <p className="text-sm text-amber-600">
                      ⚠️ No revenue - users have excess credits
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Quick Actions */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-lg">Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <Button 
                  variant="outline" 
                  className="w-full justify-start"
                  onClick={() => setConfig(defaultConfig)}
                >
                  Reset to Defaults
                </Button>
                <Button 
                  variant="outline" 
                  className="w-full justify-start"
                  onClick={() => {
                    const json = JSON.stringify(config, null, 2);
                    navigator.clipboard.writeText(json);
                  }}
                >
                  Copy Config as JSON
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CreditCalculator;
