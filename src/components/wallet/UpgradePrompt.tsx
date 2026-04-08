import { useCredits, PRICING_TIERS } from "@/hooks/useCredits";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Zap, Crown, Sparkles, ArrowRight, CreditCard } from "lucide-react";
import { useNavigate } from "react-router-dom";

export const UpgradePrompt = () => {
  const { showUpgradePrompt, setShowUpgradePrompt, promptData, credits } = useCredits();
  const navigate = useNavigate();

  const handleClose = () => {
    setShowUpgradePrompt(false);
  };

  const handleUpgrade = (tier: string) => {
    setShowUpgradePrompt(false);
    // TODO: Navigate to checkout with selected tier
    navigate(`/pricing-analytics?upgrade=${tier}`);
  };

  const handleEarnMore = () => {
    setShowUpgradePrompt(false);
    navigate("/wallet");
  };

  if (!promptData) return null;

  return (
    <Dialog open={showUpgradePrompt} onOpenChange={setShowUpgradePrompt}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-xl">
            <Zap className="h-5 w-5 text-yellow-500" />
            Need More Credits
          </DialogTitle>
          <DialogDescription className="text-base">
            You need <span className="font-semibold text-foreground">{promptData.cost} credits</span> for{" "}
            <span className="font-semibold text-foreground">{promptData.action}</span>, but you only have{" "}
            <span className="font-semibold text-primary">{credits} credits</span>.
          </DialogDescription>
        </DialogHeader>

        <div className="py-4">
          {/* Current Balance */}
          <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50 mb-4">
            <div className="flex items-center gap-2">
              <CreditCard className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm text-muted-foreground">Current Balance</span>
            </div>
            <span className="font-bold text-lg">{credits} credits</span>
          </div>

          <Separator className="my-4" />

          {/* Upgrade Options */}
          <p className="text-sm text-muted-foreground mb-4">
            Upgrade to get more credits and unlock premium features:
          </p>

          <div className="space-y-3">
            {/* GOLD */}
            <button
              onClick={() => handleUpgrade("gold")}
              className="w-full p-4 rounded-lg border-2 border-yellow-500/30 bg-yellow-500/5 hover:bg-yellow-500/10 transition-colors text-left group"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-full bg-yellow-500/20">
                    <Crown className="h-4 w-4 text-yellow-600" />
                  </div>
                  <div>
                    <span className="font-semibold text-foreground">GOLD Card</span>
                    <div className="text-sm text-muted-foreground">
                      Full Assessment + Premium Features
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-bold">${PRICING_TIERS.gold.price}/mo</span>
                  <ArrowRight className="h-4 w-4 opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
              </div>
            </button>

            {/* ROSE */}
            <button
              onClick={() => handleUpgrade("rose")}
              className="w-full p-4 rounded-lg border-2 border-pink-500/30 bg-pink-500/5 hover:bg-pink-500/10 transition-colors text-left group"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-full bg-pink-500/20">
                    <Sparkles className="h-4 w-4 text-pink-600" />
                  </div>
                  <div>
                    <span className="font-semibold text-foreground">ROSE Card</span>
                    <div className="text-sm text-muted-foreground">
                      Premium + Investor Access
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="secondary" className="text-xs">Popular</Badge>
                  <span className="font-bold">${PRICING_TIERS.rose.price}/mo</span>
                  <ArrowRight className="h-4 w-4 opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
              </div>
            </button>

            {/* BLACK */}
            <button
              onClick={() => handleUpgrade("black")}
              className="w-full p-4 rounded-lg border-2 border-zinc-700 bg-zinc-900/50 hover:bg-zinc-900/80 transition-colors text-left group"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-full bg-zinc-800">
                    <Crown className="h-4 w-4 text-white" />
                  </div>
                  <div>
                    <span className="font-semibold text-foreground">BLACK Card</span>
                    <div className="text-sm text-muted-foreground">
                      VIP Access + Unlimited Features
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge className="bg-gradient-to-r from-purple-500 to-pink-500 text-xs">Best Value</Badge>
                  <span className="font-bold">${PRICING_TIERS.black.price}/mo</span>
                  <ArrowRight className="h-4 w-4 opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
              </div>
            </button>
            
            {/* BLACK Card Requirement Notice */}
            <p className="text-xs text-orange-500 mt-2 px-2 leading-relaxed">
              In line with EBW.ONE's ethos of give and then ask, we require all Black Card holders to give back by hosting at least one, one-hour virtual mentoring session per year (Zoom is fine) to mentor those coming up after you. By purchasing, you acknowledge and agree to these terms. You will work with a member of our ONE Expert team to schedule topic(s) and time(s) that work for you. Thank you for joining us in lifting others to achieve!
            </p>
          </div>

          <Separator className="my-4" />

          {/* Earn More Option */}
          <div className="text-center">
            <p className="text-sm text-muted-foreground mb-2">
              Or earn free credits through referrals & engagement
            </p>
            <Button variant="outline" onClick={handleEarnMore} className="w-full">
              <Zap className="h-4 w-4 mr-2" />
              See Ways to Earn Credits
            </Button>
          </div>
        </div>

        <div className="flex justify-end">
          <Button variant="ghost" onClick={handleClose}>
            Maybe Later
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};
