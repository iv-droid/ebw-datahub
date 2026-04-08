import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Users, UserCheck, Clock, DollarSign } from "lucide-react";

interface ReferralStatsProps {
  total: number;
  converted: number;
  pending: number;
  commission: number;
}

export const ReferralStats = ({ total, converted, pending, commission }: ReferralStatsProps) => {
  const conversionRate = total > 0 ? Math.round((converted / total) * 100) : 0;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg flex items-center gap-2">
          <Users className="h-5 w-5 text-primary" />
          Referral Performance
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Conversion Rate */}
        <div>
          <div className="flex justify-between text-sm mb-2">
            <span className="text-muted-foreground">Conversion Rate</span>
            <span className="font-semibold">{conversionRate}%</span>
          </div>
          <Progress value={conversionRate} className="h-2" />
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 gap-4">
          <div className="p-3 rounded-lg bg-muted/50">
            <div className="flex items-center gap-2 text-muted-foreground mb-1">
              <Users className="h-4 w-4" />
              <span className="text-xs">Total</span>
            </div>
            <p className="text-2xl font-bold">{total}</p>
          </div>
          <div className="p-3 rounded-lg bg-muted/50">
            <div className="flex items-center gap-2 text-muted-foreground mb-1">
              <UserCheck className="h-4 w-4" />
              <span className="text-xs">Converted</span>
            </div>
            <p className="text-2xl font-bold text-green-600">{converted}</p>
          </div>
          <div className="p-3 rounded-lg bg-muted/50">
            <div className="flex items-center gap-2 text-muted-foreground mb-1">
              <Clock className="h-4 w-4" />
              <span className="text-xs">Pending</span>
            </div>
            <p className="text-2xl font-bold text-amber-600">{pending}</p>
          </div>
          <div className="p-3 rounded-lg bg-muted/50">
            <div className="flex items-center gap-2 text-muted-foreground mb-1">
              <DollarSign className="h-4 w-4" />
              <span className="text-xs">Earned</span>
            </div>
            <p className="text-2xl font-bold text-primary">${commission.toFixed(0)}</p>
          </div>
        </div>

        <p className="text-xs text-muted-foreground text-center">
          Earn 20% commission on every purchase made by people you refer!
        </p>
      </CardContent>
    </Card>
  );
};
