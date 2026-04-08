import { ReactNode } from "react";
import { useCredits, CreditAction } from "@/hooks/useCredits";
import { Badge } from "@/components/ui/badge";
import { Zap } from "lucide-react";

interface CreditGatedActionProps {
  action: CreditAction;
  actionLabel: string;
  children: ReactNode;
  onAction: () => void;
  showCost?: boolean;
}

/**
 * Wraps any action that requires credits.
 * If user can afford it, executes the action.
 * If not, triggers the upgrade prompt.
 */
export const CreditGatedAction = ({
  action,
  actionLabel,
  children,
  onAction,
  showCost = true,
}: CreditGatedActionProps) => {
  const { checkAndPrompt, getCost, canAfford } = useCredits();
  const cost = getCost(action);
  const affordable = canAfford(action);

  const handleClick = () => {
    if (checkAndPrompt(action, actionLabel)) {
      onAction();
    }
    // If checkAndPrompt returns false, it already showed the upgrade prompt
  };

  return (
    <div className="relative inline-block">
      <div onClick={handleClick} className="cursor-pointer">
        {children}
      </div>
      {showCost && (
        <Badge
          variant={affordable ? "secondary" : "destructive"}
          className="absolute -top-2 -right-2 text-xs px-1.5 py-0.5"
        >
          <Zap className="h-3 w-3 mr-0.5" />
          {cost}
        </Badge>
      )}
    </div>
  );
};
