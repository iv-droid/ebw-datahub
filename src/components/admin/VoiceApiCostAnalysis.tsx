import { useMemo } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { 
  Mic, Volume2, AlertTriangle, CheckCircle, DollarSign, 
  TrendingUp, Activity, Coins
} from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useEcosystemConfigQuery } from "@/hooks/useEcosystemConfig";

// OpenAI Pricing (as of 2024)
const OPENAI_COSTS = {
  whisper: 0.006, // $0.006 per minute of audio
  tts: 0.015,     // $0.015 per 1K characters (tts-1)
  avgCharsPerResponse: 500, // Average characters in a TTS response
};

export const VoiceApiCostAnalysis = () => {
  const { data: dbConfig } = useEcosystemConfigQuery();
  
  // Get voice transaction data from wallet_transactions
  const { data: voiceUsage } = useQuery({
    queryKey: ["voice-usage-analytics"],
    queryFn: async () => {
      // Get voice input (speech-to-text) transactions
      const { data: voiceInputTx, error: inputError } = await supabase
        .from("wallet_transactions")
        .select("id, credits, created_at")
        .eq("reference_type", "voice_input")
        .gte("created_at", new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString());
      
      if (inputError) throw inputError;
      
      // Get voice output (text-to-speech) transactions
      const { data: voiceOutputTx, error: outputError } = await supabase
        .from("wallet_transactions")
        .select("id, credits, created_at")
        .eq("reference_type", "voice_output")
        .gte("created_at", new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString());
      
      if (outputError) throw outputError;
      
      // Get mentor chat transactions for comparison
      const { data: chatTx, error: chatError } = await supabase
        .from("wallet_transactions")
        .select("id, credits, created_at")
        .eq("reference_type", "mentor_chat")
        .gte("created_at", new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString());
      
      if (chatError) throw chatError;
      
      return {
        voiceInput: voiceInputTx || [],
        voiceOutput: voiceOutputTx || [],
        mentorChat: chatTx || [],
      };
    },
    refetchInterval: 60000, // Refresh every minute
  });
  
  // Get credit costs from ecosystem_config
  const creditCosts = useMemo(() => {
    if (!dbConfig) return { voiceInput: 2, voiceOutput: 1, mentorChat: 1 };
    
    const getConfigValue = (key: string, defaultVal: number) => {
      const config = dbConfig.find(c => c.config_key === key);
      return (config?.config_value as { amount?: number })?.amount ?? defaultVal;
    };
    
    return {
      voiceInput: getConfigValue("credit_burn_voice_input", 2),
      voiceOutput: getConfigValue("credit_burn_voice_output", 1),
      mentorChat: getConfigValue("credit_burn_mentor_chat", 1),
    };
  }, [dbConfig]);
  
  // Calculate costs and profitability
  const analysis = useMemo(() => {
    const voiceInputCount = voiceUsage?.voiceInput?.length || 0;
    const voiceOutputCount = voiceUsage?.voiceOutput?.length || 0;
    const chatCount = voiceUsage?.mentorChat?.length || 0;
    
    // Assume average 30 seconds of audio per voice input
    const avgAudioMinutes = 0.5;
    const estimatedWhisperCost = voiceInputCount * avgAudioMinutes * OPENAI_COSTS.whisper;
    
    // TTS cost calculation
    const estimatedTTSCost = voiceOutputCount * (OPENAI_COSTS.avgCharsPerResponse / 1000) * OPENAI_COSTS.tts;
    
    // Credits burned
    const voiceInputCreditsBurned = voiceInputCount * creditCosts.voiceInput;
    const voiceOutputCreditsBurned = voiceOutputCount * creditCosts.voiceOutput;
    const totalCreditsBurned = voiceInputCreditsBurned + voiceOutputCreditsBurned;
    
    // Total OpenAI cost
    const totalOpenAICost = estimatedWhisperCost + estimatedTTSCost;
    
    // Credit value (assume 1 credit = $0.01 for modeling)
    const creditValueDollars = 0.01;
    const creditValueBurned = totalCreditsBurned * creditValueDollars;
    
    // Profitability ratio
    const profitabilityRatio = totalOpenAICost > 0 
      ? creditValueBurned / totalOpenAICost 
      : creditValueBurned > 0 ? Infinity : 1;
    
    const isProfitable = profitabilityRatio >= 1;
    const profitMargin = totalOpenAICost > 0 
      ? ((creditValueBurned - totalOpenAICost) / totalOpenAICost * 100)
      : 0;
    
    return {
      voiceInputCount,
      voiceOutputCount,
      chatCount,
      estimatedWhisperCost,
      estimatedTTSCost,
      totalOpenAICost,
      voiceInputCreditsBurned,
      voiceOutputCreditsBurned,
      totalCreditsBurned,
      creditValueBurned,
      profitabilityRatio,
      isProfitable,
      profitMargin,
    };
  }, [voiceUsage, creditCosts]);
  
  // Calculate recommended credit pricing
  const recommendations = useMemo(() => {
    // Target 200% margin (2x cost coverage)
    const targetMargin = 2.0;
    const creditValue = 0.01; // $0.01 per credit
    
    // Whisper: $0.006/min, avg 0.5 min = $0.003 per call
    // Need credits worth $0.006 (2x) = 0.6 credits minimum
    const recommendedVoiceInput = Math.ceil((OPENAI_COSTS.whisper * 0.5 * targetMargin) / creditValue);
    
    // TTS: $0.015/1K chars, avg 500 chars = $0.0075 per call
    // Need credits worth $0.015 (2x) = 1.5 credits minimum
    const recommendedVoiceOutput = Math.ceil((OPENAI_COSTS.tts * (OPENAI_COSTS.avgCharsPerResponse / 1000) * targetMargin) / creditValue);
    
    return {
      voiceInput: Math.max(recommendedVoiceInput, 1),
      voiceOutput: Math.max(recommendedVoiceOutput, 1),
    };
  }, []);
  
  return (
    <div className="space-y-6">
      {/* Health Summary */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card className={analysis.isProfitable ? "border-green-500/50 bg-green-500/5" : "border-red-500/50 bg-red-500/5"}>
          <CardHeader className="pb-2">
            <CardDescription>Voice Profitability</CardDescription>
            <CardTitle className="text-2xl flex items-center gap-2">
              {analysis.isProfitable ? (
                <>
                  <CheckCircle className="h-5 w-5 text-green-500" />
                  +{analysis.profitMargin.toFixed(0)}%
                </>
              ) : (
                <>
                  <AlertTriangle className="h-5 w-5 text-red-500" />
                  {analysis.profitMargin.toFixed(0)}%
                </>
              )}
            </CardTitle>
          </CardHeader>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-1">
              <Mic className="h-3 w-3" /> Voice Inputs (30d)
            </CardDescription>
            <CardTitle className="text-2xl">{analysis.voiceInputCount}</CardTitle>
          </CardHeader>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-1">
              <Volume2 className="h-3 w-3" /> Voice Outputs (30d)
            </CardDescription>
            <CardTitle className="text-2xl">{analysis.voiceOutputCount}</CardTitle>
          </CardHeader>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Est. OpenAI Cost</CardDescription>
            <CardTitle className="text-2xl text-red-600">
              ${analysis.totalOpenAICost.toFixed(2)}
            </CardTitle>
          </CardHeader>
        </Card>
      </div>
      
      {/* Cost Breakdown */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <DollarSign className="h-5 w-5 text-amber-500" />
            Voice API Cost vs Credit Burn (30-Day)
          </CardTitle>
          <CardDescription>
            Compare actual OpenAI costs against credits burned
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Feature</TableHead>
                <TableHead className="text-right">Usage</TableHead>
                <TableHead className="text-right">Credits Burned</TableHead>
                <TableHead className="text-right">Est. OpenAI Cost</TableHead>
                <TableHead className="text-right">Credit Value</TableHead>
                <TableHead className="text-right">Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow>
                <TableCell className="font-medium">
                  <div className="flex items-center gap-2">
                    <Mic className="h-4 w-4 text-primary" />
                    Speech-to-Text (Whisper)
                  </div>
                </TableCell>
                <TableCell className="text-right">{analysis.voiceInputCount} calls</TableCell>
                <TableCell className="text-right">
                  <Badge variant="secondary">{analysis.voiceInputCreditsBurned} credits</Badge>
                </TableCell>
                <TableCell className="text-right text-red-600">
                  ${analysis.estimatedWhisperCost.toFixed(3)}
                </TableCell>
                <TableCell className="text-right text-green-600">
                  ${(analysis.voiceInputCreditsBurned * 0.01).toFixed(3)}
                </TableCell>
                <TableCell className="text-right">
                  {analysis.voiceInputCreditsBurned * 0.01 >= analysis.estimatedWhisperCost ? (
                    <Badge className="bg-green-500">Profitable</Badge>
                  ) : (
                    <Badge variant="destructive">Under-priced</Badge>
                  )}
                </TableCell>
              </TableRow>
              <TableRow>
                <TableCell className="font-medium">
                  <div className="flex items-center gap-2">
                    <Volume2 className="h-4 w-4 text-primary" />
                    Text-to-Speech (TTS)
                  </div>
                </TableCell>
                <TableCell className="text-right">{analysis.voiceOutputCount} calls</TableCell>
                <TableCell className="text-right">
                  <Badge variant="secondary">{analysis.voiceOutputCreditsBurned} credits</Badge>
                </TableCell>
                <TableCell className="text-right text-red-600">
                  ${analysis.estimatedTTSCost.toFixed(3)}
                </TableCell>
                <TableCell className="text-right text-green-600">
                  ${(analysis.voiceOutputCreditsBurned * 0.01).toFixed(3)}
                </TableCell>
                <TableCell className="text-right">
                  {analysis.voiceOutputCreditsBurned * 0.01 >= analysis.estimatedTTSCost ? (
                    <Badge className="bg-green-500">Profitable</Badge>
                  ) : (
                    <Badge variant="destructive">Under-priced</Badge>
                  )}
                </TableCell>
              </TableRow>
              <TableRow className="bg-muted/50 font-semibold">
                <TableCell>Total Voice Features</TableCell>
                <TableCell className="text-right">
                  {analysis.voiceInputCount + analysis.voiceOutputCount} calls
                </TableCell>
                <TableCell className="text-right">
                  <Badge>{analysis.totalCreditsBurned} credits</Badge>
                </TableCell>
                <TableCell className="text-right text-red-600">
                  ${analysis.totalOpenAICost.toFixed(3)}
                </TableCell>
                <TableCell className="text-right text-green-600">
                  ${analysis.creditValueBurned.toFixed(3)}
                </TableCell>
                <TableCell className="text-right">
                  {analysis.isProfitable ? (
                    <Badge className="bg-green-500">✓ Profitable</Badge>
                  ) : (
                    <Badge variant="destructive">⚠ Losing Money</Badge>
                  )}
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </CardContent>
      </Card>
      
      {/* Current vs Recommended Pricing */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Coins className="h-5 w-5 text-amber-500" />
            Credit Pricing Analysis
          </CardTitle>
          <CardDescription>
            Current pricing vs recommended (2x cost margin)
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-6 md:grid-cols-2">
            <div className="space-y-4">
              <h4 className="font-semibold flex items-center gap-2">
                <Mic className="h-4 w-4" /> Voice Input (Speech-to-Text)
              </h4>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Current: {creditCosts.voiceInput} credits</span>
                  <span>Recommended: {recommendations.voiceInput} credits</span>
                </div>
                <Progress 
                  value={(creditCosts.voiceInput / Math.max(recommendations.voiceInput, creditCosts.voiceInput)) * 100} 
                  className="h-2"
                />
                {creditCosts.voiceInput >= recommendations.voiceInput ? (
                  <p className="text-xs text-green-600">✓ Pricing covers costs with margin</p>
                ) : (
                  <p className="text-xs text-amber-600">
                    Consider increasing to {recommendations.voiceInput} credits for 2x margin
                  </p>
                )}
              </div>
            </div>
            
            <div className="space-y-4">
              <h4 className="font-semibold flex items-center gap-2">
                <Volume2 className="h-4 w-4" /> Voice Output (Text-to-Speech)
              </h4>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Current: {creditCosts.voiceOutput} credits</span>
                  <span>Recommended: {recommendations.voiceOutput} credits</span>
                </div>
                <Progress 
                  value={(creditCosts.voiceOutput / Math.max(recommendations.voiceOutput, creditCosts.voiceOutput)) * 100} 
                  className="h-2"
                />
                {creditCosts.voiceOutput >= recommendations.voiceOutput ? (
                  <p className="text-xs text-green-600">✓ Pricing covers costs with margin</p>
                ) : (
                  <p className="text-xs text-amber-600">
                    Consider increasing to {recommendations.voiceOutput} credits for 2x margin
                  </p>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
      
      {/* OpenAI Pricing Reference */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="h-5 w-5" />
            OpenAI API Pricing Reference
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2 text-sm">
            <div className="p-4 bg-muted rounded-lg">
              <h4 className="font-semibold mb-2">Whisper (Speech-to-Text)</h4>
              <p className="text-muted-foreground">$0.006 per minute of audio</p>
              <p className="text-xs mt-2">Avg call: ~30 sec = $0.003</p>
            </div>
            <div className="p-4 bg-muted rounded-lg">
              <h4 className="font-semibold mb-2">TTS-1 (Text-to-Speech)</h4>
              <p className="text-muted-foreground">$0.015 per 1,000 characters</p>
              <p className="text-xs mt-2">Avg response: ~500 chars = $0.0075</p>
            </div>
          </div>
          <p className="text-xs text-muted-foreground mt-4">
            💡 At $0.01/credit valuation: Voice Input needs ≥1 credit, Voice Output needs ≥1 credit to break even.
            Your current pricing of {creditCosts.voiceInput}/{creditCosts.voiceOutput} credits provides healthy margin.
          </p>
        </CardContent>
      </Card>
    </div>
  );
};
