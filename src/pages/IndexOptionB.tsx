import { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { UniversalNavbar } from "@/components/layout/UniversalNavbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { ArrowRight, Brain, Compass, Globe, DollarSign, Wrench, BarChart3 } from "lucide-react";
import { GiftCardRedemptionModal } from "@/components/GiftCardRedemptionModal";
import GetStartedModal from "@/components/home/GetStartedModal";

const fadeUp = {
  initial: { opacity: 0, y: 20 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true },
  transition: { duration: 0.6 },
};

const IndexOptionB = () => {
  const [giftCardModalOpen, setGiftCardModalOpen] = useState(false);
  const [getStartedOpen, setGetStartedOpen] = useState(false);

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <UniversalNavbar />

      {/* ═══ SECTION 1 — HERO ═══ */}
      <section className="relative pt-28 pb-16 md:pt-36 md:pb-20 px-4 md:px-8 overflow-hidden">
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-ebw-teal via-primary to-ebw-teal/40" />
        <div className="max-w-5xl mx-auto">
          <motion.p {...fadeUp} className="text-xs md:text-sm font-medium text-ebw-teal mb-4">
            Building the future of the economy by turning 80% of the global consumer spend decisions into organized, capital deployable power.
          </motion.p>

          <motion.h1
            {...fadeUp}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="font-display text-3xl md:text-4xl lg:text-5xl font-bold text-foreground leading-[1.2] mb-4"
          >
            We are building the most powerful economic force of our time—
            <span className="italic text-ebw-teal text-3xl md:text-4xl lg:text-5xl">starting with women + innovators.</span>
          </motion.h1>

          <motion.p
            {...fadeUp}
            transition={{ duration: 0.6, delay: 0.15 }}
            className="text-base md:text-lg text-muted-foreground max-w-3xl leading-relaxed mb-3"
          >
            From idea to income. From ambition to ownership. Build, grow, and scale with the ONE Intelligent System, tools, capital pathways, and global network designed to help you claim your position & help you win. Daily, trusted, proven mentorship, access & guidance so you never build in a vacuum again.
          </motion.p>

          <motion.p
            {...fadeUp}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-lg md:text-xl font-bold text-foreground mb-3"
          >
            Clarity. Align. Grow.
          </motion.p>




          {/* CTAs */}
          <motion.div {...fadeUp} transition={{ duration: 0.6, delay: 0.3 }} className="flex flex-wrap gap-4">
            <Button size="lg" className="rounded-full px-8 py-6 gap-2 text-base bg-ebw-teal hover:bg-ebw-teal/90" onClick={() => setGetStartedOpen(true)}>
              Start by Getting Your ONE Signal Free
              <ArrowRight className="w-4 h-4" />
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="rounded-full px-8 py-6 gap-2 text-base border-border text-foreground hover:bg-muted"
              onClick={() => document.querySelector("#how-it-works")?.scrollIntoView({ behavior: "smooth" })}
            >
              See How It Works
            </Button>
          </motion.div>

          <motion.p
            {...fadeUp}
            transition={{ duration: 0.6, delay: 0.35 }}
            className="mt-6 text-sm md:text-base text-muted-foreground max-w-3xl leading-relaxed"
          >
            We meet you where you are—and take you where you want to go with a personalized, AI-powered system that guides your daily actions and connects you to a global community driving real outcomes. Free to start. Pay for the exact capacity, support and access you need.
          </motion.p>

          {/* Trust Strip */}
          <motion.p
            {...fadeUp}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="mt-8 text-xs text-muted-foreground"
          >
            Trusted by innovators worldwide • Built for women • Open to those ready to build
          </motion.p>
        </div>
      </section>

      {/* ═══ SECTION 2 — THE SHIFT ═══ */}
      <section className="py-16 md:py-24 px-4 md:px-8 bg-foreground text-background">
        <div className="max-w-4xl mx-auto">
          <motion.h2 {...fadeUp} className="font-display text-3xl md:text-4xl lg:text-5xl font-bold mb-8 leading-tight">
            The world wasn't built for you.{" "}
            <span className="text-primary">Now you can build your own.</span>
          </motion.h2>
          <motion.div {...fadeUp} className="space-y-6 text-base md:text-lg text-background/80 leading-relaxed">
            <p>
              For generations, women have driven over 80% of consumer spending—but owned only a fraction of the businesses, capital, and economic power.
            </p>
            <p className="text-xl md:text-2xl font-bold text-background">That changes now.</p>
            <p>
              EBW.ONE flips the script—transforming participation into ownership, and ambition into scalable businesses, capital access, and long-term wealth.
            </p>
            <div className="pt-4 space-y-1">
              <p className="text-xl font-bold text-primary mt-2">👉 This is learning AND execution—combined into one continuous system.</p>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ═══ SECTION 3 — WHAT YOU ACTUALLY GET ═══ */}
      <section className="py-16 md:py-24 px-4 md:px-8">
        <div className="max-w-6xl mx-auto">
          <motion.h2 {...fadeUp} className="font-display text-3xl md:text-4xl font-bold text-foreground text-center mb-4">
            Everything you need to build.{" "}
            <span className="text-gradient-gold">In ONE place.</span>
          </motion.h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mt-12">
            {[
              { icon: Brain, title: "Personalized AI Mentorship (Mentor IV)", desc: "Your always-on guide helping you make decisions, take action, and stay on track daily." },
              { icon: Compass, title: "Your Growth System (Clarity. Align. Grow.)", desc: "Know exactly where you are, what to do next, and how to move forward." },
              { icon: Globe, title: "Global Community + Accountability", desc: "You're surrounded by women and innovators building alongside you—keeping you moving." },
              { icon: DollarSign, title: "Capital + Opportunity Pathways", desc: "Access real pathways to funding, contracts, partnerships, and scale." },
              { icon: Wrench, title: "Tools, Tech & Playbooks", desc: "Everything from idea validation to scaling strategies—built into your workflow." },
              { icon: BarChart3, title: "Your Performance + Progress Tracking", desc: "See your growth, momentum, and readiness in real time." },
            ].map((item, i) => (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                className="p-6 rounded-2xl border border-border bg-card hover:shadow-lg transition-shadow"
              >
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4">
                  <item.icon className="w-6 h-6 text-primary" />
                </div>
                <h3 className="text-lg font-bold text-foreground mb-2">{item.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ SECTION 4 — HOW IT WORKS ═══ */}
      <section id="how-it-works" className="py-16 md:py-24 px-4 md:px-8 bg-muted/40 scroll-mt-20">
        <div className="max-w-5xl mx-auto">
          <motion.h2 {...fadeUp} className="font-display text-3xl md:text-4xl font-bold text-foreground text-center mb-12">
            From where you are → to where you want to go
          </motion.h2>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              { step: "1", label: "Clarity", desc: "Understand exactly where you are right now—skills, business, readiness." },
              { step: "2", label: "Align", desc: "Get a personalized roadmap aligned with your goals, strengths, and opportunities." },
              { step: "3", label: "Grow", desc: "Execute daily with guidance, community, and access to real-world opportunities." },
            ].map((s, i) => (
              <motion.div
                key={s.step}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.15 }}
                className="text-center"
              >
                <div className="w-16 h-16 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-2xl font-bold mx-auto mb-4">
                  {s.step}
                </div>
                <h3 className="text-xl font-bold text-foreground mb-2">{s.label}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{s.desc}</p>
              </motion.div>
            ))}
          </div>

          <motion.p {...fadeUp} className="text-center text-muted-foreground mt-10 text-sm font-medium">
            No guesswork. No wasted time. Just progress.
          </motion.p>
        </div>
      </section>

      {/* ═══ SECTION 5 — REAL OUTCOMES ═══ */}
      <section className="py-16 md:py-24 px-4 md:px-8">
        <div className="max-w-4xl mx-auto">
          <motion.h2 {...fadeUp} className="font-display text-3xl md:text-4xl font-bold text-foreground mb-6">
            This is about learning—<span className="text-gradient-gold">and building.</span>
          </motion.h2>
          <motion.div {...fadeUp} className="space-y-4">
            <p className="text-muted-foreground text-base md:text-lg">
              Learning the playbook we were never given, and applying it in real time to grow.
            </p>
            <p className="text-foreground font-semibold text-lg md:text-xl">
              Inside EBW.ONE, you don't just start something—you continue to evolve, expand, and scale.
            </p>
            <p className="text-foreground font-medium text-base md:text-lg">You build:</p>
            <ul className="space-y-3 text-base md:text-lg text-foreground pl-4">
              {["Businesses", "Revenue pathways", "Strategic relationships", "Access to capital and contracts"].map((item) => (
                <li key={item} className="flex items-center gap-3">
                  <span className="w-2 h-2 rounded-full bg-primary flex-shrink-0" />
                  {item}
                </li>
              ))}
            </ul>
            <p className="text-primary font-bold text-lg pt-4">
              And you stay connected to the system, the network, and the opportunities that help you grow over time.
            </p>
          </motion.div>
        </div>
      </section>

      {/* ═══ SECTION 6 — WHO THIS IS FOR ═══ */}
      <section className="py-16 md:py-24 px-4 md:px-8 bg-muted/40">
        <div className="max-w-6xl mx-auto">
          <motion.h2 {...fadeUp} className="font-display text-3xl md:text-4xl font-bold text-foreground text-center mb-12">
            Built for women. Open to those ready to build.
          </motion.h2>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              { emoji: "👩‍💼", title: "Women Entrepreneurs & Aspiring Builders", desc: "Ready to create, grow, and scale something of your own." },
              { emoji: "🚀", title: "Innovators & Operators", desc: "Looking to build, collaborate, and participate in the next wave of the economy." },
              { emoji: "🏢", title: "Corporations & Partners", desc: "Seeking access to innovation, talent, and scalable opportunities." },
            ].map((item, i) => (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.15 }}
                className="text-center p-8 rounded-2xl border border-border bg-card"
              >
                <div className="text-4xl mb-4">{item.emoji}</div>
                <h3 className="text-lg font-bold text-foreground mb-2">{item.title}</h3>
                <p className="text-sm text-muted-foreground">{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ SECTION 7 — THE BIG VISION ═══ */}
      <section className="py-16 md:py-24 px-4 md:px-8 bg-foreground text-background">
        <div className="max-w-4xl mx-auto text-center">
          <motion.h2 {...fadeUp} className="font-display text-3xl md:text-4xl lg:text-5xl font-bold mb-8">
            A billion women.{" "}
            <span className="text-primary">One global economic shift.</span>
          </motion.h2>
          <motion.div {...fadeUp} className="space-y-6 text-base md:text-lg text-background/80 leading-relaxed max-w-3xl mx-auto">
            <p>
              We are building the largest coordinated network of women builders in the world—powered by data, technology, and real economic opportunity.
            </p>
            <div className="space-y-1 pt-4">
              <p>When women build, economies grow.</p>
              <p>When women scale, industries shift.</p>
            </div>
            <p className="text-primary font-bold text-xl pt-2">👉 This is how the future gets built.</p>
          </motion.div>
        </div>
      </section>

      {/* ═══ SECTION 8 — FLEXIBLE ENTRY ═══ */}
      <section className="py-16 md:py-24 px-4 md:px-8">
        <div className="max-w-4xl mx-auto text-center">
          <motion.h2 {...fadeUp} className="font-display text-3xl md:text-4xl font-bold text-foreground mb-6">
            Start where you are. Scale as you grow.
          </motion.h2>
          <motion.div {...fadeUp} className="space-y-4 text-base md:text-lg text-muted-foreground max-w-2xl mx-auto">
            <p>Use EBW.ONE as your stand-alone operating and growth platform—or plug it into what you already have.</p>
            <p className="text-foreground font-semibold">Start for free. Upgrade only when you need more capacity, access, and opportunity.</p>
            <p>Earn BANXX as you grow—whether you spend money or not. Participation itself creates value, and the ecosystem grows with you.</p>
          </motion.div>
        </div>
      </section>

      {/* ═══ SECTION 9 — FINAL CTA ═══ */}
      <section className="relative py-16 md:py-24 px-4 md:px-8 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary via-primary to-[hsl(var(--ebw-orange))] opacity-95" />
        <div className="absolute inset-0 opacity-10" style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E")`
        }} />
        <div className="relative z-10 max-w-3xl mx-auto text-center">
          <motion.h2 {...fadeUp} className="font-display text-3xl md:text-4xl lg:text-5xl font-bold text-primary-foreground mb-6">
            You're closer than you think.
          </motion.h2>
          <motion.div {...fadeUp} className="space-y-1 text-lg text-primary-foreground/90 mb-8">
            <p>The tools exist.</p>
            <p>The network is here.</p>
            <p>The opportunity is real.</p>
            <p className="text-xl font-bold text-primary-foreground pt-4">Now it's your move.</p>
          </motion.div>
          <motion.div {...fadeUp} className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Button
              size="lg"
              className="rounded-full px-8 py-6 gap-2 text-base bg-primary-foreground text-foreground hover:bg-primary-foreground/90 shadow-lg"
              onClick={() => setGetStartedOpen(true)}
            >
              Start Building Your Future
              <ArrowRight className="w-5 h-5" />
            </Button>
            <Button
              size="lg"
              className="rounded-full px-8 py-6 gap-2 text-base bg-transparent border-2 border-primary-foreground text-primary-foreground hover:bg-primary-foreground/10"
              onClick={() => setGetStartedOpen(true)}
            >
              Start by Getting Your ONE Signal Free
            </Button>
          </motion.div>
        </div>
      </section>

      {/* ═══ SECTION 10 — FOOTER TAGLINE ═══ */}
      <section className="py-8 px-4 bg-muted/40 text-center">
        <p className="text-sm md:text-base font-medium text-muted-foreground">
          Empowering a Billion Women—and the innovators who build alongside them.
        </p>
      </section>

      <Footer />

      {/* Modals */}
      <GiftCardRedemptionModal open={giftCardModalOpen} onOpenChange={setGiftCardModalOpen} />
      <GetStartedModal open={getStartedOpen} onOpenChange={setGetStartedOpen} />
    </div>
  );
};

export default IndexOptionB;
