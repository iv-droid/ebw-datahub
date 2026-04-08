import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Crown, Sparkles, Zap, Coins, Loader2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { MembershipTier, HOSTING_LIMITS, TIER_HIERARCHY } from "@/hooks/useMembershipTier";

interface HostingUpgradePromptProps {
  isOpen: boolean;
  onClose: () => void;
  currentTier: MembershipTier;
  requiredTier: MembershipTier;
  selectedFrequency: string;
  creditCost: number;
  onPayWithCredits?: () => void;
  isProcessing?: boolean;
}

const TIER_DETAILS: Record<MembershipTier, { name: string; price: string; icon: React.ReactNode; color: string }> = {
  free: { name: 'FREE', price: '$0', icon: null, color: 'gray' },
  gold: { name: 'GOLD', price: '$97/month', icon: <Crown className="w-5 h-5 text-yellow-500" />, color: 'yellow' },
  rose: { name: 'ROSE', price: '$197/month', icon: <Sparkles className="w-5 h-5 text-pink-500" />, color: 'pink' },
  black: { name: 'BLACK', price: '$497/month', icon: <Zap className="w-5 h-5 text-gray-900" />, color: 'black' },
};

const FREQUENCY_LABELS: Record<string, string> = {
  'weekly': 'Weekly',
  'bi-weekly': 'Every 2 Weeks',
  'monthly': 'Monthly',
  'quarterly': 'Quarterly',
  'yearly': 'Yearly',
  'one-time': 'One-Time',
};

export function HostingUpgradePrompt({
  isOpen,
  onClose,
  currentTier,
  requiredTier,
  selectedFrequency,
  creditCost,
  onPayWithCredits,
  isProcessing = false,
}: HostingUpgradePromptProps) {
  const navigate = useNavigate();
  const required = TIER_DETAILS[requiredTier];
  const frequencyLabel = FREQUENCY_LABELS[selectedFrequency] || selectedFrequency;

  // Get upgrade options (tiers >= required tier)
  const upgradeOptions = (['gold', 'rose', 'black'] as MembershipTier[]).filter(
    tier => TIER_HIERARCHY[tier] >= TIER_HIERARCHY[requiredTier]
  );

  const handleUpgrade = (tier: MembershipTier) => {
    navigate(`/pricing?highlight=${tier}`);
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-xl">
            {required.icon}
            Upgrade Required for {frequencyLabel} Hosting
          </DialogTitle>
          <DialogDescription className="text-base pt-2">
            To host <strong>{frequencyLabel.toLowerCase()}</strong> on ONETV requires{' '}
            <strong className="text-primary">{required.name}</strong> membership or higher.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 mt-4">
          {/* Upgrade Options */}
          <div className="space-y-3">
            <p className="text-sm font-medium text-muted-foreground">Choose an upgrade option:</p>
            {upgradeOptions.map((tier) => {
              const details = TIER_DETAILS[tier];
              const limits = HOSTING_LIMITS[tier];
              return (
                <Button
                  key={tier}
                  variant="outline"
                  className={`w-full justify-between h-auto py-3 px-4 ${
                    tier === requiredTier ? 'border-2 border-primary ring-1 ring-primary/20' : ''
                  }`}
                  onClick={() => handleUpgrade(tier)}
                >
                  <div className="flex items-center gap-3">
                    {details.icon}
                    <div className="text-left">
                      <div className="font-semibold">{details.name}</div>
                      <div className="text-xs text-muted-foreground">{limits.description}</div>
                    </div>
                  </div>
                  <span className="text-sm font-medium">{details.price}</span>
                </Button>
              );
            })}
          </div>

          {/* Credit Alternative */}
          {onPayWithCredits && (
            <>
              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <span className="w-full border-t" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-background px-2 text-muted-foreground">or</span>
                </div>
              </div>

              <Button
                variant="secondary"
                className="w-full gap-2"
                onClick={onPayWithCredits}
                disabled={isProcessing}
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Processing...
                  </>
                ) : (
                  <>
                    <Coins className="w-4 h-4" />
                    Pay {creditCost} BANXX Credits for this request
                  </>
                )}
              </Button>
              <p className="text-xs text-center text-muted-foreground">
                This allows a single {frequencyLabel.toLowerCase()} hosting request without upgrading your membership.
              </p>
            </>
          )}

          {/* Note about billing */}
          <div className="bg-muted/50 p-3 rounded-lg">
            <p className="text-xs text-muted-foreground text-center">
              💡 Upgrade now – you can go month-to-month if you like, and your card will only be charged if and once your request is approved.
            </p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
