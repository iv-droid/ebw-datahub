import { Radio, Zap, TrendingUp } from "lucide-react";

const steps = [
  {
    number: "01",
    icon: Radio,
    title: "Answer a Few Quick Questions",
    description: "Tell us about where you are in your journey. It's free, private, and takes under 10 minutes. You'll earn your ONE Signal Badge instantly.",
    color: "teal" as const,
  },
  {
    number: "02",
    icon: Zap,
    title: "WOW! Your IV is plugged in with Your Personalized Badge, Dashboard & Website",
    description: "Instantly receive your ONE Signal Badge, a live personal profile site, and earn 75 BANXX credits already loaded into your wallet.",
    color: "orange" as const,
  },
  {
    number: "03",
    icon: TrendingUp,
    title: "Start Growing — At Your Pace",
    description: "Access the ONE Network community, connect with experts, attend events, and use tools to build, grow, and earn. Go as far and as fast as you choose.",
    color: "teal" as const,
  },
];

const LandingSteps = () => {
  return (
    <section id="how-it-works" className="relative py-24 bg-muted/30 overflow-hidden">
      {/* Subtle background pattern */}
      <div className="absolute inset-0 opacity-5">
        <div className="absolute top-0 left-1/4 w-96 h-96 rounded-full bg-primary blur-3xl" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 rounded-full bg-feature-teal blur-3xl" />
      </div>

      <div className="container mx-auto px-4 relative z-10">
        {/* Section Header */}
        <div className="text-center mb-16 space-y-4">
          <span className="text-primary font-semibold text-sm uppercase tracking-wider">
            How It Works
          </span>
          <h2 className="text-3xl md:text-4xl font-bold text-foreground">
            Three Simple Steps to Unlock Your Potential
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            No gatekeepers. No guesswork. Just a clear, proven pathway to turn your vision into reality.
          </p>
        </div>

        {/* Steps Grid */}
        <div className="grid md:grid-cols-3 gap-8 lg:gap-12">
          {steps.map((step, index) => (
            <div key={step.number} className="relative group">
              {/* Connector Line (desktop only) */}
              {index < steps.length - 1 && (
                <div className="hidden md:block absolute top-16 left-[60%] w-[calc(100%-20%)] h-0.5 bg-gradient-to-r from-primary/50 to-transparent" />
              )}

              <div className="bg-card rounded-2xl p-8 border border-border/50 hover:border-primary/30 transition-all duration-300 hover:shadow-lg">
                {/* Step Number */}
                <div className="flex items-center gap-4 mb-6">
                  <span className={`text-5xl font-bold ${step.color === 'orange' ? 'text-primary/20' : 'text-feature-teal/20'}`}>
                    {step.number}
                  </span>
                  <div className={`w-14 h-14 rounded-xl flex items-center justify-center ${step.color === 'orange' ? 'bg-primary/10' : 'bg-feature-teal/10'}`}>
                    <step.icon className={`w-7 h-7 ${step.color === 'orange' ? 'text-primary' : 'text-feature-teal'}`} />
                  </div>
                </div>

                {/* Content */}
                <h3 className="text-xl font-semibold text-foreground mb-3">
                  {step.title}
                </h3>
                <p className="text-muted-foreground leading-relaxed">
                  {step.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default LandingSteps;
