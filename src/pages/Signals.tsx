import { Link } from "react-router-dom";
import { UniversalNavbar } from "@/components/layout/UniversalNavbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import { motion, type Variants } from "framer-motion";
import OneSignal from "@/components/layout/OneSignal";

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 30 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.08, duration: 0.5, ease: "easeOut" as const },
  }),
};

const beltLevels = [
  {
    color: "white",
    badge: "Emerging",
    label: "White Belt",
    description: "Just getting started. You have a vision and you're ready to explore.",
    hex: "#f5f5f5",
    textColor: "text-foreground",
    borderColor: "border-border",
  },
  {
    color: "yellow",
    badge: "Rising",
    label: "Yellow Belt",
    description: "Building momentum. You're defining your path and gaining clarity.",
    hex: "#fbbf24",
    textColor: "text-foreground",
    borderColor: "border-yellow-400",
  },
  {
    color: "orange",
    badge: "Established",
    label: "Orange Belt",
    description: "You have traction. Revenue is flowing and your model is validated.",
    hex: "#e8630a",
    textColor: "text-white",
    borderColor: "border-orange-500",
  },
  {
    color: "green",
    badge: "Leading",
    label: "Green Belt",
    description: "Scaling operations. You're leading a team and growing sustainably.",
    hex: "#22c55e",
    textColor: "text-white",
    borderColor: "border-green-500",
  },
  {
    color: "blue",
    badge: "Visionary",
    label: "Blue Belt",
    description: "Deal-making level. You're connecting ecosystems and creating leverage.",
    hex: "#3b82f6",
    textColor: "text-white",
    borderColor: "border-blue-500",
  },
  {
    color: "purple",
    badge: "Pioneer",
    label: "Purple Belt",
    description: "Industry pioneer. Scaling impact across borders and sectors.",
    hex: "#a855f7",
    textColor: "text-white",
    borderColor: "border-purple-500",
  },
  {
    color: "black",
    badge: "Trailblazer",
    label: "Black Belt",
    description: "Proven at the highest level. Building legacy and lifting others.",
    hex: "#1a1a1a",
    textColor: "text-white",
    borderColor: "border-foreground/30",
  },
];

const sevenSteps = [
  { num: "1", name: "Assess", description: "Discover where you are with your ONE Signal diagnostic" },
  { num: "2", name: "Build", description: "Create your foundation — profile, site, and digital presence" },
  { num: "3", name: "Ready", description: "Prepare your business model and financials for growth" },
  { num: "4", name: "Invest", description: "Invest in yourself with knowledge, tools, and certifications" },
  { num: "5", name: "Deal", description: "Make the deals — connect, negotiate, and close opportunities" },
  { num: "6", name: "Grow", description: "Scale your operations, team, and impact" },
  { num: "7", name: "Earn", description: "Earn sustainably — revenue, influence, and legacy" },
];

export default function Signals() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <UniversalNavbar />

      {/* Hero */}
      <section className="pt-24 pb-20 md:pt-32 md:pb-28 bg-gradient-to-b from-muted/30 to-background">
        <div className="container mx-auto px-4 max-w-3xl text-center">
          {/* Pulsating ONE Badge */}
          <div className="flex justify-center mb-8">
            <div className="relative">
              <OneSignal size="lg" />
              <span className="absolute inset-0 rounded-full border-2 border-primary/30 animate-ping" style={{ animationDuration: '2.5s' }} />
              <span className="absolute inset-0 rounded-full border border-primary/20 animate-ping" style={{ animationDuration: '3.5s' }} />
            </div>
          </div>

          <p className="text-sm font-body tracking-[0.2em] uppercase text-primary mb-3">The ONE Badge & Signal</p>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-display font-bold mb-6 text-foreground">
            Your Signal. Your Stage. Your&nbsp;Power.
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-4">
            We don't chase. We Signal to Magnetize the right opportunities at the right time with the right leaders to achieve the growth we envision.
          </p>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-4">
            The ONE Badge is your entrepreneurial fingerprint — a living signal that reflects where you are, what you've built, and what you're ready for next. It's not a score. It's not a ranking. It's <span className="text-foreground font-medium">your signal to the world</span>.
          </p>
          <p className="text-base text-muted-foreground max-w-xl mx-auto mb-8">
            When you take the assessment, your Badge is created from 18+ data points across vision, funding readiness, deal-making ability, and more — giving you a clear picture of your current stage and a roadmap forward.
          </p>
          <Link to="/assessment/lite">
            <Button
              size="lg"
              className="bg-primary text-primary-foreground hover:bg-primary/90 font-bold px-8 rounded-full shadow-lg"
            >
              <ArrowRight className="w-4 h-4 mr-2" />
              Get Your ONE Signal
            </Button>
          </Link>
        </div>
      </section>

      {/* 7-Step Framework */}
      <section className="py-16 md:py-24 bg-background">
        <div className="container mx-auto px-4 max-w-4xl">
          <div className="text-center mb-12">
            <p className="text-sm font-body tracking-[0.2em] uppercase text-primary mb-3">The Framework</p>
            <h2 className="text-2xl md:text-3xl font-display font-bold text-foreground mb-4">
              The 7-Step ABRIDGE System
            </h2>
            <p className="text-muted-foreground max-w-xl mx-auto">
              Created by Ingrid Vanderveldt, the ABRIDGE system is the proven path from vision to legacy.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {sevenSteps.map((step, i) => (
              <motion.div
                key={step.num}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={fadeUp}
                custom={i}
                className="bg-card border border-border/50 rounded-xl p-5 hover:border-primary/30 transition-all"
              >
                <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-sm font-bold text-primary mb-3">
                  {step.num}
                </div>
                <h3 className="font-semibold text-foreground mb-1">{step.name}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{step.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Belt/Badge Levels */}
      <section className="py-16 md:py-24 bg-muted/20">
        <div className="container mx-auto px-4 max-w-4xl">
          <div className="text-center mb-12">
            <p className="text-sm font-body tracking-[0.2em] uppercase text-primary mb-3">Progression</p>
            <h2 className="text-2xl md:text-3xl font-display font-bold text-foreground mb-4">
              Belt & Badge Levels
            </h2>
            <p className="text-muted-foreground max-w-xl mx-auto">
              Each belt represents your current stage. As you grow, your badge evolves — unlocking new tools, connections, and opportunities.
            </p>
          </div>

          <div className="space-y-3">
            {beltLevels.map((level, i) => (
              <motion.div
                key={level.color}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={fadeUp}
                custom={i}
                className={`flex items-center gap-4 border ${level.borderColor} rounded-xl p-4 md:p-5 bg-card hover:shadow-md transition-all`}
              >
                <div
                  className="w-10 h-10 md:w-12 md:h-12 rounded-full shrink-0 border-2"
                  style={{ backgroundColor: level.hex, borderColor: level.hex === '#f5f5f5' ? '#d4d4d4' : level.hex }}
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-baseline gap-2 flex-wrap">
                    <h3 className="font-semibold text-foreground">{level.label}</h3>
                    <span className="text-xs font-medium text-primary bg-primary/10 rounded-full px-2 py-0.5">{level.badge}</span>
                  </div>
                  <p className="text-sm text-muted-foreground mt-0.5">{level.description}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 md:py-24 bg-primary">
        <div className="container mx-auto px-4 max-w-2xl text-center">
          <h2 className="font-display text-2xl md:text-3xl font-bold text-white mb-4">
            Discover Your Signal
          </h2>
          <p className="text-white/80 mb-8">
            Take the free assessment and get your ONE Signal Badge in under 10 minutes.
          </p>
          <Link to="/assessment/lite">
            <Button
              size="xl"
              className="bg-white text-primary hover:bg-white/90 font-bold px-10 rounded-full shadow-xl text-lg"
            >
              <ArrowRight className="w-5 h-5 mr-2" />
              Get Your Signal
            </Button>
          </Link>
        </div>
      </section>

      <Footer />
    </div>
  );
}
