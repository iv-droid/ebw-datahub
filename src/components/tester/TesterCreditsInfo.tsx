import { Coins, Zap, Bug, Star } from "lucide-react";

export const TesterCreditsInfo = () => {
  return (
    <div className="bg-gradient-to-r from-primary/10 via-accent/10 to-primary/5 border border-primary/20 rounded-2xl p-6">
      <div className="flex items-center gap-2 mb-4">
        <Coins className="w-5 h-5 text-primary" />
        <h3 className="font-semibold text-foreground">Earn BANXX Credits!</h3>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-card/50 backdrop-blur rounded-xl p-4 border border-border/50">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center">
              <Zap className="w-4 h-4 text-primary" />
            </div>
            <span className="text-2xl font-bold text-primary">25</span>
          </div>
          <p className="text-sm text-muted-foreground">
            Credits for completing your testing session
          </p>
        </div>

        <div className="bg-card/50 backdrop-blur rounded-xl p-4 border border-border/50">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-8 h-8 rounded-lg bg-orange-500/20 flex items-center justify-center">
              <Bug className="w-4 h-4 text-orange-500" />
            </div>
            <span className="text-2xl font-bold text-orange-500">15-25</span>
          </div>
          <p className="text-sm text-muted-foreground">
            Bonus credits per confirmed bug report
          </p>
        </div>

        <div className="bg-card/50 backdrop-blur rounded-xl p-4 border border-border/50">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-8 h-8 rounded-lg bg-yellow-500/20 flex items-center justify-center">
              <Star className="w-4 h-4 text-yellow-500" />
            </div>
            <span className="text-2xl font-bold text-yellow-500">∞</span>
          </div>
          <p className="text-sm text-muted-foreground">
            Your feedback makes a real difference!
          </p>
        </div>
      </div>
    </div>
  );
};
