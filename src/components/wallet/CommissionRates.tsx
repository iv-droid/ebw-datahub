import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DollarSign, Percent, Users, Building2, FileText, Briefcase, Info } from "lucide-react";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

export const CommissionRates = () => {
  return (
    <Card className="border-green-500/20 bg-gradient-to-br from-green-500/5 to-transparent">
      <CardHeader className="pb-3">
        <CardTitle className="text-lg flex items-center gap-2">
          <DollarSign className="h-5 w-5 text-green-500" />
          Your Commission Rates
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Commission-Eligible Products */}
        <div className="p-3 rounded-lg bg-green-500/10 border border-green-500/20">
          <p className="text-xs font-medium text-green-700 dark:text-green-400 mb-2 flex items-center gap-1">
            <Info className="h-3 w-3" />
            Commissions apply to:
          </p>
          <div className="flex flex-wrap gap-2">
            <span className="text-xs px-2 py-1 rounded-full bg-background border flex items-center gap-1">
              <FileText className="h-3 w-3" /> Full Assessment & Blueprint
            </span>
            <span className="text-xs px-2 py-1 rounded-full bg-background border flex items-center gap-1">
              <Users className="h-3 w-3" /> Memberships
            </span>
            <span className="text-xs px-2 py-1 rounded-full bg-background border flex items-center gap-1">
              <Briefcase className="h-3 w-3" /> Corporate Sponsorships
            </span>
          </div>
        </div>

        <div className="grid gap-3">
          <div className="flex items-center justify-between p-3 rounded-lg bg-background/50">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-full bg-primary/10">
                <Users className="h-4 w-4 text-primary" />
              </div>
              <div>
                <p className="font-medium text-sm">Membership & Assessment Referrals</p>
                <p className="text-xs text-muted-foreground">First 12 months</p>
              </div>
            </div>
            <span className="text-xl font-bold text-green-500">20%</span>
          </div>

          <div className="flex items-center justify-between p-3 rounded-lg bg-background/50">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-full bg-accent/10">
                <Percent className="h-4 w-4 text-accent" />
              </div>
              <div>
                <p className="font-medium text-sm">Month 13 & Beyond</p>
                <p className="text-xs text-muted-foreground">Ongoing "mailbox money"</p>
              </div>
            </div>
            <span className="text-xl font-bold text-green-500">2%</span>
          </div>

          <div className="flex items-center justify-between p-3 rounded-lg bg-background/50">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-full bg-purple-500/10">
                <Building2 className="h-4 w-4 text-purple-500" />
              </div>
              <div>
                <p className="font-medium text-sm">Chapter Attendance Fees</p>
                <p className="text-xs text-muted-foreground">As Chapter Leader</p>
              </div>
            </div>
            <span className="text-xl font-bold text-green-500">50%</span>
          </div>
        </div>

        <div className="pt-2 border-t border-border space-y-1">
          <p className="text-xs text-muted-foreground">
            💰 <span className="text-foreground font-medium">Elevated experiences</span> (dinners, special events) — you keep 100%!
          </p>
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <p className="text-xs text-muted-foreground cursor-help underline decoration-dotted">
                  ℹ️ What's not included in commissions?
                </p>
              </TooltipTrigger>
              <TooltipContent className="max-w-xs">
                <p className="text-sm">
                  Commissions do not apply to: ONE Board bookings, gift cards, usage upgrades, philanthropic donations (EBW ONE matches these for scholarships!), or investments.
                </p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
      </CardContent>
    </Card>
  );
};
