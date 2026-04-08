import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { 
  CreditCard, 
  DollarSign, 
  Users, 
  Award, 
  ShoppingBag, 
  Sparkles, 
  Gift, 
  Check, 
  Loader2,
  MessageSquare,
  Calendar,
  UserCheck,
  Star,
  Target,
  Flame,
  Trophy,
  Video,
  LogIn,
  Share2,
  MousePointer
} from "lucide-react";
import { format } from "date-fns";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";

interface Transaction {
  id: string;
  type: string;
  amount: number;
  credits: number;
  description: string;
  reference_type: string | null;
  created_at: string;
  claimed: boolean;
  claimed_at: string | null;
}

interface TransactionHistoryProps {
  transactions: Transaction[];
  onClaimSuccess?: () => void;
}

// Extended type icons for all engagement credit types
const typeIcons: Record<string, React.ReactNode> = {
  credit_earn: <Sparkles className="h-4 w-4 text-primary" />,
  credit_spend: <CreditCard className="h-4 w-4 text-muted-foreground" />,
  commission: <DollarSign className="h-4 w-4 text-green-500" />,
  sale: <ShoppingBag className="h-4 w-4 text-blue-500" />,
  referral_bonus: <Users className="h-4 w-4 text-amber-500" />,
  activity_reward: <Award className="h-4 w-4 text-purple-500" />,
  credit: <Sparkles className="h-4 w-4 text-primary" />,
  // New engagement types
  daily_login: <LogIn className="h-4 w-4 text-amber-500" />,
  mentor_chat: <MessageSquare className="h-4 w-4 text-purple-500" />,
  video_watched: <Video className="h-4 w-4 text-red-500" />,
  session_attended: <Calendar className="h-4 w-4 text-teal-500" />,
  first_connection: <UserCheck className="h-4 w-4 text-indigo-500" />,
  testimonial_given: <Star className="h-4 w-4 text-yellow-500" />,
  weekly_streak: <Flame className="h-4 w-4 text-orange-500" />,
  milestone_badge: <Trophy className="h-4 w-4 text-rose-500" />,
  profile_complete: <Target className="h-4 w-4 text-emerald-500" />,
  referral_click: <MousePointer className="h-4 w-4 text-cyan-500" />,
  referral_signup: <Share2 className="h-4 w-4 text-green-500" />,
  signup_bonus: <Gift className="h-4 w-4 text-primary" />,
  lite_assessment: <Award className="h-4 w-4 text-blue-500" />,
  full_assessment: <Target className="h-4 w-4 text-emerald-500" />,
  banxx_account_setup: <Sparkles className="h-4 w-4 text-primary" />,
};

const typeBadgeVariants: Record<string, "default" | "secondary" | "outline" | "destructive"> = {
  credit_earn: "default",
  credit_spend: "secondary",
  commission: "default",
  sale: "default",
  referral_bonus: "default",
  activity_reward: "default",
  credit: "default",
  daily_login: "default",
  mentor_chat: "default",
  video_watched: "default",
  session_attended: "default",
  first_connection: "default",
  testimonial_given: "default",
  weekly_streak: "default",
  milestone_badge: "default",
  profile_complete: "default",
  referral_click: "default",
  referral_signup: "default",
  signup_bonus: "default",
  lite_assessment: "default",
  full_assessment: "default",
  banxx_account_setup: "default",
};

// Reference types that are auto-claimed (no manual claim needed)
const AUTO_CLAIM_TYPES = ['signup_bonus', 'lite_assessment', 'banxx_account_setup', 'full_assessment'];

export const TransactionHistory = ({ transactions, onClaimSuccess }: TransactionHistoryProps) => {
  const [claimingId, setClaimingId] = useState<string | null>(null);
  const [claimingAll, setClaimingAll] = useState(false);
  const [claimedIds, setClaimedIds] = useState<Set<string>>(new Set());

  const unclaimedTransactions = transactions.filter(
    tx => !tx.claimed && !claimedIds.has(tx.id) && tx.credits > 0
  );
  const hasUnclaimedCredits = unclaimedTransactions.length > 0;
  const totalUnclaimedCredits = unclaimedTransactions.reduce((sum, tx) => sum + tx.credits, 0);

  const handleClaim = async (transactionId: string, credits: number) => {
    setClaimingId(transactionId);
    
    try {
      const { data, error } = await supabase.rpc('claim_credits', {
        transaction_id: transactionId
      });

      if (error) throw error;

      if (data) {
        setClaimedIds(prev => new Set([...prev, transactionId]));
        toast({
          title: "Credits Claimed! 🎉",
          description: `You've successfully claimed ${credits} credits!`,
        });
        onClaimSuccess?.();
      } else {
        toast({
          title: "Claim Failed",
          description: "Unable to claim these credits. They may have already been claimed.",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("Error claiming credits:", error);
      toast({
        title: "Error",
        description: "Failed to claim credits. Please try again.",
        variant: "destructive",
      });
    } finally {
      setClaimingId(null);
    }
  };

  const handleClaimAll = async () => {
    if (unclaimedTransactions.length === 0) return;
    
    setClaimingAll(true);
    let claimedCount = 0;
    let claimedCredits = 0;
    
    try {
      for (const tx of unclaimedTransactions) {
        const { data, error } = await supabase.rpc('claim_credits', {
          transaction_id: tx.id
        });

        if (!error && data) {
          setClaimedIds(prev => new Set([...prev, tx.id]));
          claimedCount++;
          claimedCredits += tx.credits;
        }
      }

      if (claimedCount > 0) {
        toast({
          title: "All Credits Claimed! 🎉",
          description: `You've successfully claimed ${claimedCredits} credits from ${claimedCount} rewards!`,
        });
        onClaimSuccess?.();
      }
    } catch (error) {
      console.error("Error claiming all credits:", error);
      toast({
        title: "Error",
        description: "Failed to claim some credits. Please try again.",
        variant: "destructive",
      });
    } finally {
      setClaimingAll(false);
    }
  };

  if (transactions.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Recent Activity</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-12 text-muted-foreground">
            <Sparkles className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p className="font-medium">No activity yet</p>
            <p className="text-sm mt-1">Start earning by completing your assessment and sharing your referral link!</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className={hasUnclaimedCredits ? "border-primary/50 ring-1 ring-primary/20" : ""}>
      <CardHeader>
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg flex items-center gap-2">
              {hasUnclaimedCredits ? (
                <>
                  <Gift className="h-5 w-5 text-primary animate-pulse" />
                  <span>Claim Your Earned Credits</span>
                </>
              ) : (
                "Recent Activity"
              )}
            </CardTitle>
            {hasUnclaimedCredits && (
              <Badge variant="default" className="bg-primary animate-pulse">
                {totalUnclaimedCredits} credits available
              </Badge>
            )}
          </div>
          {hasUnclaimedCredits && unclaimedTransactions.length > 1 && (
            <Button
              onClick={handleClaimAll}
              disabled={claimingAll}
              className="w-full bg-primary hover:bg-primary/90"
              size="lg"
            >
              {claimingAll ? (
                <Loader2 className="h-5 w-5 animate-spin mr-2" />
              ) : (
                <Gift className="h-5 w-5 mr-2" />
              )}
              Claim All {totalUnclaimedCredits} Credits
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[400px] pr-4">
          <div className="space-y-4">
            {transactions.map((tx) => {
              const isClaimable = !tx.claimed && !claimedIds.has(tx.id) && tx.credits > 0;
              const isClaiming = claimingId === tx.id;
              const justClaimed = claimedIds.has(tx.id);

              return (
                <div
                  key={tx.id}
                  className={`flex items-center justify-between p-4 rounded-lg transition-all ${
                    isClaimable 
                      ? "bg-primary/10 border-2 border-primary/30 hover:border-primary/50 cursor-pointer" 
                      : justClaimed
                        ? "bg-green-500/10 border border-green-500/30"
                        : "bg-muted/50 hover:bg-muted"
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <div className={`p-2 rounded-full ${isClaimable ? "bg-primary/20" : "bg-background"}`}>
                      {isClaimable ? (
                        <Gift className="h-4 w-4 text-primary" />
                      ) : justClaimed ? (
                        <Check className="h-4 w-4 text-green-500" />
                      ) : (
                        typeIcons[tx.type] || <CreditCard className="h-4 w-4" />
                      )}
                    </div>
                    <div>
                      <p className="font-medium text-sm">{tx.description}</p>
                      <p className="text-xs text-muted-foreground">
                        {format(new Date(tx.created_at), "MMM d, yyyy 'at' h:mm a")}
                      </p>
                    </div>
                  </div>
                <div className="text-right flex items-center gap-3">
                  {isClaimable ? (
                    <Button
                      size="sm"
                      onClick={() => handleClaim(tx.id, tx.credits)}
                      disabled={isClaiming}
                      className="bg-primary hover:bg-primary/90"
                    >
                      {isClaiming ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <>Claim {tx.credits} Credits</>
                      )}
                    </Button>
                  ) : (
                    <>
                      {tx.credits !== 0 && (
                        <Badge 
                          variant={typeBadgeVariants[tx.type]} 
                          className={justClaimed ? "bg-green-500" : ""}
                        >
                          {tx.credits > 0 ? "+" : ""}{tx.credits} credits
                        </Badge>
                      )}
                      {justClaimed && (
                        <span className="text-xs text-green-600">Claimed!</span>
                      )}
                    </>
                  )}
                  {Number(tx.amount) !== 0 && (
                    <p className={`text-sm font-semibold ${Number(tx.amount) > 0 ? "text-green-600" : "text-muted-foreground"}`}>
                      {Number(tx.amount) > 0 ? "+" : ""}${Number(tx.amount).toFixed(2)}
                    </p>
                  )}
                </div>
                </div>
              );
            })}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
};