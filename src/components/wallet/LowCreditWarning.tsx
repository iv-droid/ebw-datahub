import { useCredits, PRICING_TIERS } from "@/hooks/useCredits";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { AlertTriangle, Zap, ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";

interface LowCreditWarningProps {
  threshold?: number;
}

export const LowCreditWarning = ({ threshold = 20 }: LowCreditWarningProps) => {
  const { credits, tier } = useCredits();
  const navigate = useNavigate();

  // Don't show warning if above threshold
  if (credits > threshold) return null;

  const nextTier = tier === "free" ? PRICING_TIERS.gold : 
                   tier === "gold" ? PRICING_TIERS.rose : 
                   tier === "rose" ? PRICING_TIERS.black : null;

  return (
    <Alert variant="destructive" className="mb-6 border-yellow-500/50 bg-yellow-500/10">
      <AlertTriangle className="h-4 w-4 text-yellow-500" />
      <AlertTitle className="text-yellow-600 dark:text-yellow-400">
        Running Low on Credits
      </AlertTitle>
      <AlertDescription className="mt-2">
        <p className="text-sm text-muted-foreground mb-3">
          You have <span className="font-bold text-foreground">{credits} credits</span> remaining. 
          Some actions may require more credits.
        </p>
        <div className="flex flex-wrap gap-2">
          {nextTier && (
            <Button 
              size="sm" 
              onClick={() => navigate("/pricing-analytics")}
              className="bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-600 hover:to-orange-600"
            >
              <Zap className="h-4 w-4 mr-1" />
              Upgrade to {nextTier.name}
              <ArrowRight className="h-4 w-4 ml-1" />
            </Button>
          )}
          <Button 
            size="sm" 
            variant="outline"
            onClick={() => {
              const earnSection = document.getElementById('earn-credits-section');
              earnSection?.scrollIntoView({ behavior: 'smooth' });
            }}
          >
            Earn More Credits
          </Button>
        </div>
      </AlertDescription>
    </Alert>
  );
};
