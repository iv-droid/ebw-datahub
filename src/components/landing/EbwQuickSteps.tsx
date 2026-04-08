import { Coffee, LayoutDashboard, TrendingUp } from "lucide-react";

const steps = [
  {
    icon: Coffee,
    number: "1",
    title: "Have Virtual Coffee with IV",
    text: "Tell IV where you are. It's free, private, and takes less than 10 minutes. You'll earn your ONE Signal Badge instantly.",
  },
  {
    icon: LayoutDashboard,
    number: "2",
    title: "Activate Your ONE Profile",
    text: "Get your ONEprint (Signal Badge), BANXX Wallet (75 credits), and your AI-powered Dashboard — everything you need, instantly.",
  },
  {
    icon: TrendingUp,
    number: "3",
    title: "Start Growing with Your Daily Personalized Guidance System",
    text: "Opportunities show up. Matches are made. Your next moves are clear. Every single day. You're guided. You still have to show up and do the work — but as you do, we open the path and the right doors to help you go as far as you want to go.",
  },
];

const EbwQuickSteps = () => {
  return (
    <section className="bg-card py-8 md:py-10 border-t border-border/50">
      <div className="container max-w-6xl mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8 items-start">
          {steps.map((s) => (
            <div key={s.number} className="flex items-start gap-4 text-left">
              <div className="flex-shrink-0 w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                <s.icon className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="font-display font-black text-sm uppercase tracking-wide text-foreground mb-1">
                  Step {s.number}: {s.title}
                </p>
                <p className="text-muted-foreground text-sm font-body leading-relaxed">
                  {s.text}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default EbwQuickSteps;
