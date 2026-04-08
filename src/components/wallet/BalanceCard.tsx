import { ReactNode } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { TermTooltip } from "@/components/ui/term-tooltip";

interface BalanceCardProps {
  title: string;
  value: string | number;
  subtitle: string;
  icon: ReactNode;
  variant: "primary" | "success" | "info" | "warning";
  tooltipTerm?: "banxx" | "credits" | "signal" | "connections" | "referrals";
}

const variantStyles = {
  primary: "bg-primary/10 text-primary border-primary/20",
  success: "bg-green-500/10 text-green-600 dark:text-green-400 border-green-500/20",
  info: "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20",
  warning: "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20",
};

const iconStyles = {
  primary: "bg-primary/20",
  success: "bg-green-500/20",
  info: "bg-blue-500/20",
  warning: "bg-amber-500/20",
};

export const BalanceCard = ({ title, value, subtitle, icon, variant, tooltipTerm }: BalanceCardProps) => {
  return (
    <Card className={cn("border-2 transition-all hover:shadow-lg", variantStyles[variant])}>
      <CardContent className="pt-6">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm font-medium text-muted-foreground">
              {tooltipTerm ? (
                <TermTooltip term={tooltipTerm} showIcon={true}>
                  {title}
                </TermTooltip>
              ) : (
                title
              )}
            </p>
            <p className="text-3xl font-bold mt-1">{value}</p>
            <p className="text-xs text-muted-foreground mt-1">{subtitle}</p>
          </div>
          <div className={cn("p-3 rounded-full", iconStyles[variant])}>
            {icon}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
