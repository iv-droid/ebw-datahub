import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AlertTriangle, DollarSign, TrendingUp, Shield } from "lucide-react";
import { Progress } from "@/components/ui/progress";

// OpenAI costs per feature (worst case = voice input at ~$0.006/min for Whisper)
const OPENAI_COSTS = {
  voice_input_per_credit: 0.003, // $0.006/2 credits = $0.003 per credit
  voice_output_per_credit: 0.015, // TTS cost per credit
  mentor_chat_per_credit: 0.0001, // GPT-4 text per credit
};

// Credit costs from ecosystem_config
const CREDIT_COSTS = {
  voice_input: 2,
  voice_output: 1,
  mentor_chat: 1,
};

export function EarnedCreditsLiabilityTracker() {
  // Fetch total credits in circulation
  const { data: walletData } = useQuery({
    queryKey: ["wallet-balances-total"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("wallet_balances")
        .select("credits, lifetime_credits");
      
      if (error) throw error;
      return data || [];
    },
  });

  // Fetch transaction breakdown to understand earned vs purchased
  const { data: transactionData } = useQuery({
    queryKey: ["credit-transactions-breakdown"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("wallet_transactions")
        .select("type, credits, description");
      
      if (error) throw error;
      return data || [];
    },
  });

  // Calculate metrics
  const totalCreditsInCirculation = walletData?.reduce((sum, w) => sum + (w.credits || 0), 0) || 0;
  const totalLifetimeCredits = walletData?.reduce((sum, w) => sum + (w.lifetime_credits || 0), 0) || 0;
  
  // Categorize transactions
  const earnedTypes = ['credit_reward', 'signup_bonus', 'referral_bonus', 'testing_credit', 'engagement'];
  const purchasedTypes = ['credit_purchase', 'membership_credit'];
  const spentTypes = ['credit_spend', 'voice_input', 'voice_output', 'mentor_chat'];
  
  const earnedCredits = transactionData?.filter(t => 
    earnedTypes.some(type => t.type?.includes(type) || t.description?.toLowerCase().includes('earned') || t.description?.toLowerCase().includes('bonus'))
  ).reduce((sum, t) => sum + Math.abs(t.credits || 0), 0) || 0;

  const purchasedCredits = transactionData?.filter(t => 
    purchasedTypes.some(type => t.type?.includes(type) || t.description?.toLowerCase().includes('purchased'))
  ).reduce((sum, t) => sum + Math.abs(t.credits || 0), 0) || 0;

  const spentCredits = transactionData?.filter(t => 
    spentTypes.some(type => t.type?.includes(type)) || (t.credits && t.credits < 0)
  ).reduce((sum, t) => sum + Math.abs(t.credits || 0), 0) || 0;

  // Estimate earned credits still in circulation
  // Assumption: Spent credits come proportionally from earned and purchased
  const earnedRatio = earnedCredits / (earnedCredits + purchasedCredits + 1);
  const estimatedEarnedInCirculation = Math.round(totalCreditsInCirculation * earnedRatio);

  // WORST CASE LIABILITY: All earned credits spent on voice input (most expensive)
  const worstCaseCost = estimatedEarnedInCirculation * OPENAI_COSTS.voice_input_per_credit;
  
  // MEDIUM CASE: 50% voice, 50% text
  const mediumCaseCost = estimatedEarnedInCirculation * (
    0.5 * OPENAI_COSTS.voice_input_per_credit + 
    0.5 * OPENAI_COSTS.mentor_chat_per_credit
  );

  // BEST CASE: All text chat
  const bestCaseCost = estimatedEarnedInCirculation * OPENAI_COSTS.mentor_chat_per_credit;

  // Revenue needed to cover worst case (assuming we need 3x margin for safety)
  const revenueNeededToOffsetRisk = worstCaseCost * 3;
  const membershipsNeededToOffset = Math.ceil(revenueNeededToOffsetRisk / 59); // GOLD tier

  // Risk level calculation
  const riskPercentage = Math.min((worstCaseCost / 1000) * 100, 100); // $1000 = 100% risk threshold
  const riskLevel = worstCaseCost < 100 ? "low" : worstCaseCost < 500 ? "medium" : "high";

  const getRiskColor = () => {
    switch (riskLevel) {
      case "low": return "text-green-500";
      case "medium": return "text-yellow-500";
      case "high": return "text-red-500";
      default: return "text-muted-foreground";
    }
  };

  const getRiskBg = () => {
    switch (riskLevel) {
      case "low": return "bg-green-500";
      case "medium": return "bg-yellow-500";
      case "high": return "bg-red-500";
      default: return "bg-muted";
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Alert */}
      <Card className={`border-2 ${riskLevel === 'high' ? 'border-red-500 bg-red-500/5' : riskLevel === 'medium' ? 'border-yellow-500 bg-yellow-500/5' : 'border-green-500 bg-green-500/5'}`}>
        <CardHeader className="pb-2">
          <CardTitle className="flex items-center gap-2">
            <AlertTriangle className={getRiskColor()} />
            Earned Credits Liability Exposure
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center">
              <p className="text-sm text-muted-foreground mb-1">Worst Case Liability</p>
              <p className={`text-3xl font-bold ${getRiskColor()}`}>
                ${worstCaseCost.toFixed(2)}
              </p>
              <p className="text-xs text-muted-foreground">If 100% spent on voice</p>
            </div>
            <div className="text-center">
              <p className="text-sm text-muted-foreground mb-1">Medium Case</p>
              <p className="text-2xl font-semibold text-yellow-500">
                ${mediumCaseCost.toFixed(2)}
              </p>
              <p className="text-xs text-muted-foreground">50/50 voice/text mix</p>
            </div>
            <div className="text-center">
              <p className="text-sm text-muted-foreground mb-1">Best Case</p>
              <p className="text-2xl font-semibold text-green-500">
                ${bestCaseCost.toFixed(2)}
              </p>
              <p className="text-xs text-muted-foreground">100% text chat</p>
            </div>
          </div>
          
          <div className="mt-4">
            <div className="flex justify-between text-sm mb-1">
              <span>Risk Level</span>
              <span className={`font-semibold ${getRiskColor()}`}>{riskLevel.toUpperCase()}</span>
            </div>
            <Progress value={riskPercentage} className={getRiskBg()} />
          </div>
        </CardContent>
      </Card>

      {/* Credit Breakdown */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-2 mb-2">
              <div className="p-2 bg-blue-500/10 rounded">
                <TrendingUp className="h-4 w-4 text-blue-500" />
              </div>
              <span className="text-sm text-muted-foreground">Total in Circulation</span>
            </div>
            <p className="text-2xl font-bold">{totalCreditsInCirculation.toLocaleString()}</p>
            <p className="text-xs text-muted-foreground">credits across all wallets</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-2 mb-2">
              <div className="p-2 bg-green-500/10 rounded">
                <DollarSign className="h-4 w-4 text-green-500" />
              </div>
              <span className="text-sm text-muted-foreground">Purchased Credits</span>
            </div>
            <p className="text-2xl font-bold text-green-500">{purchasedCredits.toLocaleString()}</p>
            <p className="text-xs text-muted-foreground">revenue-backed (safe)</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-2 mb-2">
              <div className="p-2 bg-orange-500/10 rounded">
                <AlertTriangle className="h-4 w-4 text-orange-500" />
              </div>
              <span className="text-sm text-muted-foreground">Earned Credits</span>
            </div>
            <p className="text-2xl font-bold text-orange-500">{earnedCredits.toLocaleString()}</p>
            <p className="text-xs text-muted-foreground">potential liability</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-2 mb-2">
              <div className="p-2 bg-purple-500/10 rounded">
                <Shield className="h-4 w-4 text-purple-500" />
              </div>
              <span className="text-sm text-muted-foreground">Est. Earned in Circulation</span>
            </div>
            <p className="text-2xl font-bold text-purple-500">{estimatedEarnedInCirculation.toLocaleString()}</p>
            <p className="text-xs text-muted-foreground">~{(earnedRatio * 100).toFixed(0)}% of total</p>
          </CardContent>
        </Card>
      </div>

      {/* Risk Mitigation */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Risk Mitigation Requirements</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex justify-between items-center p-3 bg-muted/50 rounded-lg">
              <div>
                <p className="font-medium">Revenue to Offset Risk (3x margin)</p>
                <p className="text-sm text-muted-foreground">Covers worst-case with safety buffer</p>
              </div>
              <p className="text-xl font-bold">${revenueNeededToOffsetRisk.toFixed(2)}</p>
            </div>
            
            <div className="flex justify-between items-center p-3 bg-muted/50 rounded-lg">
              <div>
                <p className="font-medium">GOLD Memberships Needed</p>
                <p className="text-sm text-muted-foreground">To offset earned credit liability</p>
              </div>
              <p className="text-xl font-bold">{membershipsNeededToOffset}</p>
            </div>

            <div className="flex justify-between items-center p-3 bg-muted/50 rounded-lg">
              <div>
                <p className="font-medium">Earn-to-Burn Ratio</p>
                <p className="text-sm text-muted-foreground">Earned credits vs spent credits</p>
              </div>
              <p className={`text-xl font-bold ${earnedCredits > spentCredits * 2 ? 'text-red-500' : 'text-green-500'}`}>
                {spentCredits > 0 ? (earnedCredits / spentCredits).toFixed(2) : '∞'}:1
              </p>
            </div>
          </div>

          <div className="mt-6 p-4 border rounded-lg bg-blue-500/5 border-blue-500/20">
            <h4 className="font-semibold text-blue-500 mb-2">💡 Profitability Recommendations</h4>
            <ul className="text-sm space-y-1 text-muted-foreground">
              <li>• Keep earn-to-burn ratio below 2:1 to maintain healthy margins</li>
              <li>• Voice credits should be priced at 3x+ OpenAI cost to absorb earned credits</li>
              <li>• Monitor this dashboard weekly to catch liability spikes early</li>
              <li>• Consider capping earned credits per user if ratio exceeds 5:1</li>
            </ul>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
