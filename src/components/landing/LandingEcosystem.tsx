import { 
  GraduationCap, 
  Users, 
  Tv, 
  Coins, 
  Building2,
  Bot,
  TrendingUp,
  Cpu,
  Target
} from "lucide-react";

const features = [
  {
    icon: TrendingUp,
    title: "World-Class Investor Network",
    description: "Access our curated network of VCs, angels, family offices, and strategic investors actively seeking innovative founders.",
    badge: "Investor Access",
  },
  {
    icon: Users,
    title: "Global Community",
    description: "Connect with innovators, mentors, and investors from around the world. Behind-closed-doors access, unlocked.",
    badge: "Network",
  },
  {
    icon: Target,
    title: "Clarity & Results",
    description: "Leverage our proven network, connections, insights, and processes to accelerate your path to success.",
    badge: "Results",
  },
  {
    icon: GraduationCap,
    title: "ABRIDGE System",
    description: "Our proven 7-step methodology that creates understanding and fluency between innovators and opportunity-makers.",
    badge: "Core System",
  },
  {
    icon: Cpu,
    title: "AI-Powered App Builder",
    description: "EBW Intelligence helps you maximize your presence, outreach, and sales with smart automation and personalized strategies.",
    badge: "AI Powered",
  },
  {
    icon: Bot,
    title: "Your Dream Team of Agents",
    description: "Meet IV, Sheryl, Melinda, Allison, and more—AI agents named after legendary women who guide you to success.",
    badge: "AI Powered",
  },
  {
    icon: Coins,
    title: "BANXX Credits",
    description: "Earn credits through value creation. Use them to unlock services, access, and opportunities within the network.",
    badge: "Ecosystem",
  },
  {
    icon: Tv,
    title: "ONETV & ONEBOARD",
    description: "Our TV network featuring entrepreneurs—where you can pitch, connect, and sell directly to your audience.",
    badge: "Media",
  },
  {
    icon: Building2,
    title: "Enterprise Solutions",
    description: "Tailored programs for organizations looking to support and invest in diverse innovation pipelines.",
    badge: "Enterprise",
  },
];

const LandingEcosystem = () => {
  return (
    <section className="pt-12 pb-24 bg-muted/30">
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <div className="text-center mb-16 space-y-4">
          <span className="text-primary font-semibold text-sm uppercase tracking-wider">
            The Ecosystem
          </span>
          <h2 className="text-3xl md:text-4xl font-bold text-foreground">
            Everything You Need to Succeed
          </h2>
          <p className="text-muted-foreground max-w-3xl mx-auto">
            From learning to earning, from connecting to closing—ONE is your always-on system for growth. All pieces are organized under your "ride-or-die" Orchestration Agent IV.
          </p>
        </div>

        {/* Features Grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature) => (
            <div
              key={feature.title}
              className="bg-card rounded-xl p-6 border border-border/50 hover:border-primary/30 hover:shadow-lg transition-all duration-300 group"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                  <feature.icon className="w-6 h-6 text-primary" />
                </div>
                <span className="text-xs font-medium text-muted-foreground bg-muted px-2 py-1 rounded-full">
                  {feature.badge}
                </span>
              </div>
              <h3 className="text-lg font-semibold text-foreground mb-2">
                {feature.title}
              </h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default LandingEcosystem;
