/**
 * IndexOneSignal — ONE Signal Landing Page (Option B)
 */

import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowRight, Coffee, Globe, Users, TrendingUp, Shield,
  Sparkles, DollarSign, Monitor, Handshake, BookOpen, BadgeCheck, Zap,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { TypewriterText } from "@/components/ui/TypewriterText";
import avatarIngrid from "@/assets/avatar-ingrid.jpg";
import signalOff from "@/assets/signal-off.png";
import badgeImage from "@/assets/one-badge.png";

const IndexOneSignal = () => {
  const navigate = useNavigate();
  const [typewriterDone, setTypewriterDone] = useState(false);

  const handleStart = () => navigate("/assessment/lite");

  const phoneItems = [
    { icon: <Sparkles className="w-5 h-5" />, label: "IV.ONE", sub: "" },
    { icon: <Monitor className="w-5 h-5" />, label: "WOW!", sub: "Your website" },
    { icon: <Users className="w-5 h-5" />, label: "Connect", sub: "Vetted community" },
    { icon: <BookOpen className="w-5 h-5" />, label: "Learn", sub: "Growth paths" },
    { icon: <DollarSign className="w-5 h-5" />, label: "Earn", sub: "Monetize" },
    { icon: <TrendingUp className="w-5 h-5" />, label: "Grow", sub: "Scale up" },
    { icon: <Handshake className="w-5 h-5" />, label: "Sell", sub: "Marketplace" },
    { icon: <Shield className="w-5 h-5" />, label: "Funding", sub: "Contracts, Capital" },
  ];

  const steps = [
    { num: "01", icon: <Coffee className="w-6 h-6" />, title: "Have Coffee With Me", desc: "Share where you are and where you want to go." },
    { num: "02", icon: <BadgeCheck className="w-6 h-6" />, title: "Discover Your ONE Badge", desc: "Your personalized badge identifies your stage and unlocks tailored opportunities." },
    { num: "03", icon: <Zap className="w-6 h-6" />, title: "Get Your Presence Built", desc: "Receive your personalized website and professional profile that works while you sleep." },
    { num: "04", icon: <BookOpen className="w-6 h-6" />, title: "Start Learning & Earning", desc: "Access curated learning pathways, mentorship, and marketplace opportunities." },
    { num: "05", icon: <Users className="w-6 h-6" />, title: "Connect Globally", desc: "Join a trusted network of innovators, investors, executives, and leaders." },
  ];

  return (
    <div className="min-h-screen bg-background text-foreground">

      {/* ───── LOGO BAR ───── */}
      <header className="sticky top-0 z-50 border-b border-border/50 bg-background/80 backdrop-blur-lg">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4 lg:px-8">
          <div className="text-2xl tracking-tight font-display">
            <span className="font-bold text-foreground">EBW</span>
            <span className="font-light text-foreground/70">.ONE</span>
          </div>
          <Button
            onClick={handleStart}
            className="rounded-full bg-[hsl(24,85%,58%)] hover:bg-[hsl(24,85%,50%)] text-white font-semibold px-5 py-2.5 gap-2"
          >
            <Coffee className="h-4 w-4" />
            Let's Have Coffee!
          </Button>
        </div>
      </header>

      {/* ───── HERO ───── */}
      <section className="relative overflow-hidden" style={{ background: "linear-gradient(135deg, hsl(18 70% 95%), hsl(24 60% 92%), hsl(20 50% 90%))" }}>
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_50%_at_70%_-10%,hsl(24_85%_58%/0.08),transparent)]" />
        <div className="relative mx-auto max-w-7xl px-6 py-16 lg:px-8 lg:py-24">
          <div className="grid gap-12 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
            {/* Left — Text */}
            <div className="text-left">
              <motion.h1
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-3xl font-bold leading-tight tracking-tight sm:text-4xl lg:text-5xl font-display"
              >
                The Operating & Financial Infrastructure Powering the{" "}
                <span className="text-[hsl(24,85%,58%)] font-bold">$28 Trillion</span>{" "}
                Economy of Trust
              </motion.h1>

              {/* Chat bubble with typewriter */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="mt-8 flex items-start gap-3"
              >
                <img src={avatarIngrid} alt="Ingrid" className="h-10 w-10 shrink-0 rounded-full object-cover ring-2 ring-[hsl(24,85%,58%)]/20" />
                <div className="rounded-2xl rounded-tl-sm bg-card px-5 py-4 shadow-sm ring-1 ring-border text-base leading-relaxed text-muted-foreground sm:text-lg">
                  <TypewriterText
                    text="In the time it takes to have a coffee, you gain a personalized plan, platform, and access to a curated global network. Share where you are today and receive the tools, connections, and opportunities designed to help you learn, earn, grow, sell, and connect globally. Welcome to IVONE — your personal gateway into the EBW ecosystem."
                    delay={800}
                    speed={20}
                    onComplete={() => setTypewriterDone(true)}
                  />
                </div>
              </motion.div>

              {/* Ingrid bio — appears after typewriter */}
              {typewriterDone && (
                <motion.p
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-6 text-sm text-muted-foreground leading-relaxed"
                >
                  Created by #1 Global Superconnector & 7, 8, 9 figure builder <strong className="text-foreground">Ingrid Vanderveldt</strong> and team. IV is the former Entrepreneur in Residence at Dell Technologies. EBWONE is powered by the global EBW Network. Investors include the Former President of Dell and Founder of Rocket Money.
                </motion.p>
              )}

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
                className="mt-8 flex flex-wrap gap-4"
              >
                <Button
                  onClick={handleStart}
                  size="lg"
                  className="rounded-full bg-[hsl(24,85%,58%)] hover:bg-[hsl(24,85%,50%)] text-white font-semibold px-8 py-6 text-lg gap-2 shadow-lg"
                >
                  <Coffee className="h-5 w-5" />
                  Let's Have Coffee
                  <ArrowRight className="h-5 w-5" />
                </Button>
                <Button
                  onClick={handleStart}
                  variant="outline"
                  size="lg"
                  className="rounded-full px-8 py-6 text-lg border-2"
                >
                  Discover Your ONE Badge
                </Button>
              </motion.div>

              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.7 }}
                className="mt-4 text-sm text-muted-foreground"
              >
                Takes less than 5 minutes · Start free · Your website is created automatically · Pay only for the exact capacity you need as you grow.
              </motion.p>

              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.8 }}
                className="mt-3 space-y-1"
              >
                <p className="text-sm text-muted-foreground">
                  Created by women, designed to empower women, and open to innovators, investors, executives, and allies everywhere.
                </p>
                <p className="text-sm text-muted-foreground">
                  Powered by EBW.ONE, a global ecosystem advancing entrepreneurs across 80+ countries.
                </p>
              </motion.div>
            </div>

            {/* Right — Phone Mockup */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.4 }}
              className="hidden lg:flex flex-col items-center"
            >
              <div className="relative w-full max-w-[280px]">
                {/* Badge overlapping top */}
                <div className="absolute -top-10 left-1/2 -translate-x-1/2 z-20">
                  <img src={badgeImage} alt="ONE Badge" className="w-28 h-28 object-contain drop-shadow-lg" />
                </div>

                {/* Phone frame */}
                <div className="bg-card rounded-[2rem] shadow-2xl border border-border overflow-hidden pt-16 pb-4">
                  {/* Notch */}
                  <div className="mx-auto w-20 h-1.5 rounded-full bg-muted mb-4" />

                  {/* Feature list with colored blocks */}
                  <div className="px-4 space-y-2">
                    {phoneItems.map((item, i) => (
                      <motion.div
                        key={item.label}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.6 + i * 0.08 }}
                        className="flex items-center gap-3 px-3 py-2.5 rounded-xl bg-[hsl(24,85%,58%,0.08)] hover:bg-[hsl(24,85%,58%,0.15)] transition-colors"
                      >
                        <div className="flex items-center justify-center w-9 h-9 rounded-lg bg-[hsl(24,85%,58%,0.15)] text-[hsl(24,85%,58%)] shrink-0">
                          {item.icon}
                        </div>
                        <div>
                          <p className="font-semibold text-sm text-foreground">{item.label}</p>
                          {item.sub && <p className="text-xs text-muted-foreground">{item.sub}</p>}
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ───── SECTION: No One Is You ───── */}
      <section className="py-20 px-6 bg-card">
        <div className="max-w-4xl mx-auto text-center">
          <div className="w-16 h-0.5 bg-[hsl(24,85%,58%)] mx-auto mb-8" />
          <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-6">
            No One Is You — And That Is Your Power
          </h2>
          <blockquote className="text-xl md:text-2xl text-muted-foreground italic mb-8">
            "For decades people have asked: 'Can I grab coffee with you and ask for advice?' Now you can."
          </blockquote>
          <div className="text-left max-w-xl mx-auto space-y-3 text-muted-foreground">
            <p>In the time it takes to have a coffee conversation, you'll be:</p>
            <ul className="space-y-2 ml-4">
              {["Heard", "Understood", "Given a personalized plan", "Connected into the EBW global ecosystem", "Equipped with tools to grow, sell, and scale"].map(item => (
                <li key={item} className="flex items-center gap-2">
                  <span className="text-[hsl(24,85%,58%)]">✓</span> {item}
                </li>
              ))}
            </ul>
            <p className="pt-4 italic">
              IV.ONE is your personal gateway into that ecosystem. Powered by EBW, the platform built to deliver the right connections, opportunities, and resources at the right time.
            </p>
          </div>
        </div>
      </section>

      {/* ───── SECTION: How It Works ───── */}
      <section className="py-20 px-6 bg-background">
        <div className="max-w-4xl mx-auto">
          <p className="text-center text-sm font-semibold tracking-widest text-[hsl(24,85%,58%)] uppercase mb-2">How It Works</p>
          <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground text-center mb-4">
            One Coffee. Five Extraordinary Outcomes.
          </h2>
          <p className="text-center text-muted-foreground mb-12 text-lg">
            In less than 5 minutes you can unlock your place inside the EBW global ecosystem.
          </p>
          <div className="relative space-y-0">
            {steps.map((step, i) => (
              <motion.div
                key={step.num}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="relative flex gap-6 items-start pb-10"
              >
                {/* Vertical connector line */}
                {i < steps.length - 1 && (
                  <div className="absolute left-[22px] top-12 w-0.5 h-full bg-[hsl(24,85%,58%,0.2)]" />
                )}
                {/* Icon circle */}
                <div className="flex items-center justify-center w-11 h-11 rounded-full bg-[hsl(24,85%,58%,0.12)] text-[hsl(24,85%,58%)] shrink-0 z-10">
                  {step.icon}
                </div>
                <div>
                  <p className="text-xs font-bold text-[hsl(24,85%,58%)] mb-1">{step.num}</p>
                  <h3 className="font-display text-xl font-semibold text-foreground mb-1">{step.title}</h3>
                  <p className="text-muted-foreground">{step.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ───── SECTION: Your ONE Badge ───── */}
      <section className="py-20 px-6 bg-card">
        <div className="max-w-5xl mx-auto grid gap-12 lg:grid-cols-2 lg:items-center">
          <div>
            <p className="text-sm font-semibold tracking-widest text-[hsl(24,85%,58%)] uppercase mb-2">Your ONE Badge</p>
            <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-4">
              Your Personalized Key to the EBW Ecosystem
            </h2>
            <p className="text-muted-foreground mb-6">
              Your ONE Badge unlocks your personal growth ecosystem inside EBW.ONE. With it, you receive:
            </p>
            <ul className="space-y-3 mb-6">
              {[
                { emoji: "🌍", text: "A personalized website and professional profile" },
                { emoji: "🎓", text: "Curated learning and growth pathways" },
                { emoji: "💰", text: "Opportunities to monetize your expertise" },
                { emoji: "📈", text: "Tools to grow your business and impact" },
                { emoji: "🛍", text: "Marketplace visibility" },
                { emoji: "🤝", text: "Access to a trusted global network" },
              ].map((item) => (
                <li key={item.text} className="flex items-start gap-3">
                  <span className="text-xl">{item.emoji}</span>
                  <p className="text-muted-foreground">{item.text}</p>
                </li>
              ))}
            </ul>
            <p className="text-sm text-muted-foreground italic">
              All designed to meet you exactly where you are — and help you go as far as you want to go.
            </p>
          </div>

          {/* Badge card */}
          <div className="flex justify-center">
            <div className="bg-background rounded-[2rem] shadow-xl border border-border p-6 w-full max-w-xs text-center">
              <div className="flex justify-center mb-4">
                <img src={badgeImage} alt="ONE Badge" className="w-24 h-24 object-contain" />
              </div>
              <h3 className="font-display text-lg font-bold text-foreground mb-2">Your ONE Badge</h3>
              <p className="text-sm text-muted-foreground mb-4">
                Your personalized key to learning, earning, growing, selling & connecting inside a global network.
              </p>
              <div className="space-y-2">
                {[
                  { icon: <Monitor className="w-4 h-4" />, title: "WOW!", desc: "Free personalized website" },
                  { icon: <Users className="w-4 h-4" />, title: "Connect", desc: "Curated connections" },
                  { icon: <BookOpen className="w-4 h-4" />, title: "Learn", desc: "Curated growth paths" },
                  { icon: <DollarSign className="w-4 h-4" />, title: "Earn", desc: "Monetize your expertise" },
                  { icon: <TrendingUp className="w-4 h-4" />, title: "Grow", desc: "Scale with guidance" },
                  { icon: <Sparkles className="w-4 h-4" />, title: "Sell", desc: "Marketplace visibility" },
                  { icon: <Shield className="w-4 h-4" />, title: "Funding", desc: "Contracts, Capital" },
                ].map((item) => (
                  <div key={item.title} className="flex items-center gap-3 px-3 py-2 rounded-xl bg-[hsl(24,85%,58%,0.08)]">
                    <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-[hsl(24,85%,58%,0.15)] text-[hsl(24,85%,58%)] shrink-0">
                      {item.icon}
                    </div>
                    <div className="text-left">
                      <p className="font-semibold text-xs text-foreground">{item.title}</p>
                      <p className="text-[11px] text-muted-foreground">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ───── SECTION: Signal CTA ───── */}
      <section className="py-20 px-6" style={{ background: "linear-gradient(135deg, hsl(18 70% 95%), hsl(24 60% 92%))" }}>
        <div className="max-w-3xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="relative inline-block mb-8"
          >
            <motion.div
              className="absolute inset-0 -m-8 rounded-full blur-2xl"
              style={{ background: "radial-gradient(circle, rgba(251,191,36,0.3) 0%, transparent 70%)" }}
              animate={{ scale: [1, 1.2, 1], opacity: [0.5, 0.8, 0.5] }}
              transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
            />
            <img src={signalOff} alt="ONE Signal" className="relative z-10 w-28 h-28 object-contain" />
          </motion.div>

          <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-4 leading-tight">
            Access begins by creating your{" "}
            <span className="text-[hsl(24,85%,58%)] text-[inherit]">ONE Signal</span>{" "}
            &amp; your{" "}
            <span className="text-[hsl(24,85%,58%)] text-[inherit]">BANXX Wallet</span>.
          </h2>
          <p className="text-muted-foreground mb-8 max-w-2xl mx-auto">
            The ONE Signal is the point of singularity — a customized "light switch" that allows you to become visible in the ONE Network. From the moment you create it, you begin earning credits you can use in the network.
          </p>

          <Button
            onClick={handleStart}
            size="lg"
            className="rounded-full bg-[hsl(24,85%,58%)] hover:bg-[hsl(24,85%,50%)] text-white font-semibold px-10 py-6 text-lg gap-2 shadow-lg"
          >
            Let's Go
            <ArrowRight className="h-5 w-5" />
          </Button>

          <motion.h3
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="font-display text-2xl md:text-3xl text-foreground/80 leading-tight pt-8"
          >
            <span className="font-light">Be The </span>
            <span className="font-bold text-[hsl(24,85%,58%)]">ONE</span>.
            <span className="font-light"> Find The </span>
            <span className="font-bold text-[hsl(24,85%,58%)]">ONE</span>.
          </motion.h3>
        </div>
      </section>

      {/* ───── FOOTER ───── */}
      <footer className="py-8 px-6 bg-card border-t border-border text-center">
        <p className="text-sm text-muted-foreground">
          Powered by EBW.ONE — A global ecosystem advancing entrepreneurs across 80+ countries.
        </p>
        <p className="text-xs text-muted-foreground/50 mt-2">
          © {new Date().getFullYear()} EBW Networks. All rights reserved.
        </p>
      </footer>
    </div>
  );
};

export default IndexOneSignal;
