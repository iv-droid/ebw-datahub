import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Zap, Award, HelpCircle, BookOpen, FileCheck } from "lucide-react";
import EcosystemMap from "@/components/ecosystem/EcosystemMap";
import WorldOfOneVisual from "@/components/ecosystem/WorldOfOneVisual";
import Footer from "@/components/Footer";
import { UniversalNavbar } from '@/components/layout/UniversalNavbar';
import { useEmbedMode } from '@/hooks/useEmbedMode';
import EbwAlwaysOnBanner from "@/components/landing/EbwAlwaysOnBanner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { motion, type Variants } from "framer-motion";
import { useAssessmentCheckout } from "@/hooks/useAssessmentCheckout";
import { AssessmentConfirmDialog } from "@/components/AssessmentConfirmDialog";

// Sub-actions for "It All Starts Here"
const fadeUp: Variants = {
  hidden: { opacity: 0, y: 24 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.1, duration: 0.6, ease: "easeOut" as const },
  }),
};
const badgeSubActions = [
  {
    title: "Create and Activate your ONE Signal",
    description: "Begin your journey by creating your unique ONE Signal — the foundation of your presence in the network.",
    icon: Zap,
    to: "/assessment/lite",
  },
  {
    title: "Take the Full Assessment and Gain Certified Status",
    description: "Get your 12-Month Personalized Game Plan and unlock your Agent team to support you more fully!",
    icon: Award,
    to: "#full-assessment-options",
    opensSubDialog: true,
  },
  {
    title: "What does my Badge Mean?",
    description: "Learn what your badge color represents and how to level up in the ONE Network.",
    icon: HelpCircle,
    to: "#badge-meaning-dialog",
    opensBadgeMeaningDialog: true,
  },
];

const fullAssessmentSubActions = [
  {
    title: "Prep before you take your Assessment. Please read.",
    description: "Review important information to get the most out of your Full Assessment experience.",
    icon: BookOpen,
    to: "/assessment/prep",
  },
  {
    title: "Ready to take your Full Assessment and get your ONE Blueprint? Click here.",
    description: "Start your comprehensive assessment now and receive your personalized 12-month game plan.",
    icon: FileCheck,
    to: "__FULL_ASSESSMENT_CHECKOUT__",
    external: false,
  },
];


const Discover = () => {
  const [showBadgeDialog, setShowBadgeDialog] = useState(false);
  const [showFullAssessmentDialog, setShowFullAssessmentDialog] = useState(false);
  const [showBadgeMeaningDialog, setShowBadgeMeaningDialog] = useState(false);
  const assessmentCheckout = useAssessmentCheckout();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const renderActionCard = (action: typeof badgeSubActions[0] | typeof fullAssessmentSubActions[0], onClose: () => void) => {
    const cardContent = (
      <div className="group relative overflow-hidden rounded-xl border border-white/10 bg-white/5 p-6 cursor-pointer transition-all duration-300 hover:bg-white/10 hover:border-primary/30">
        <div className="flex items-start gap-4">
          <div className="w-11 h-11 rounded-lg bg-primary/15 flex items-center justify-center flex-shrink-0 group-hover:bg-primary/25 transition-colors">
            <action.icon className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-foreground mb-1 group-hover:text-primary transition-colors">{action.title}</h3>
            <p className="text-muted-foreground text-sm leading-relaxed">{action.description}</p>
          </div>
        </div>
      </div>
    );

    if (action.to === '__FULL_ASSESSMENT_CHECKOUT__') {
      return (
        <div key={action.title} onClick={() => { onClose(); assessmentCheckout.initiateCheckout(); }} className="block">
          {cardContent}
        </div>
      );
    }

    if ('external' in action && action.external) {
      return (
        <a key={action.title} href={action.to} target="_blank" rel="noopener noreferrer" onClick={onClose} className="block">
          {cardContent}
        </a>
      );
    }

    return (
      <Link key={action.title} to={action.to} onClick={onClose} className="block">
        {cardContent}
      </Link>
    );
  };

  const isEmbed = useEmbedMode();

  return (
    <div className="min-h-screen bg-background text-foreground">

      {!isEmbed && <UniversalNavbar />}

      {/* ─── EARLY ACCESS BANNER ─── */}
      <div className="bg-[hsl(var(--ebw-charcoal))] border-b border-white/10">
        <div className="container mx-auto px-4 py-2 text-center">
          <p className="text-[10px] font-montserrat tracking-[0.4em] uppercase text-white/50">
            Early Access &nbsp;// &nbsp;Internal Preview
          </p>
        </div>
      </div>

      {/* ─── HERO ─── */}
      <section className="relative min-h-[60vh] flex items-center bg-[hsl(234,33%,14%)] overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-[hsl(234,33%,14%)] via-[hsl(234,30%,16%)] to-[hsl(25,15%,10%)]" />
        
        <div className="relative z-10 container mx-auto px-6 py-20 md:py-28">
          <motion.div initial="hidden" animate="visible" className="text-center max-w-3xl mx-auto">
            <motion.h1
              variants={fadeUp}
              custom={0}
              className="font-playfair text-4xl sm:text-5xl md:text-6xl font-bold text-white leading-[1.08] mb-6"
            >
              Your IV Into{" "}
              <br className="hidden sm:block" />
              <span className="text-gradient-gold italic">The ONE Ecosystem</span>
            </motion.h1>

            <motion.p
              variants={fadeUp}
              custom={1}
              className="font-body text-lg md:text-xl text-white/50 max-w-xl mx-auto mb-4 leading-relaxed"
            >
              Never operate alone. Never without clarity. Never without a pathway. Never without curated connections. Never without growth.
            </motion.p>

            <motion.p
              variants={fadeUp}
              custom={2}
              className="font-body text-sm text-white/35 max-w-md mx-auto mb-10"
            >
              We help investors, corporations, and governments connect and do business with the leaders driving the next generation economy — at the right time, for the right opportunity, for mutual growth.
            </motion.p>

            <motion.div variants={fadeUp} custom={3}>
              <Link to="/assessment/lite">
                <Button
                  size="xl"
                  className="bg-primary text-primary-foreground hover:bg-primary/90 font-bold px-10 rounded-full shadow-2xl shadow-primary/30 text-lg gap-2"
                >
                  Start by Getting Your ONE Signal Free
                  <ArrowRight className="w-5 h-5" />
                </Button>
              </Link>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* ─── SIMPLIFIED VISUAL FLOW ─── */}
      <section className="py-16 md:py-24 bg-[hsl(234,33%,14%)]">
        <div className="container mx-auto px-4">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} className="text-center mb-8">
            <motion.p variants={fadeUp} custom={0} className="text-[10px] font-body tracking-[0.3em] uppercase text-[hsl(30,20%,70%)] mb-2">
              How It All Connects
            </motion.p>
            <motion.h2 variants={fadeUp} custom={1} className="font-playfair text-2xl md:text-3xl font-bold italic text-white mb-2">
              Get Your IV. Tap Into Everything.
            </motion.h2>
            <motion.p variants={fadeUp} custom={2} className="font-body text-sm text-white/40 max-w-lg mx-auto">
              Click any element to explore what's inside
            </motion.p>
          </motion.div>
          <WorldOfOneVisual />
        </div>
      </section>

      {/* ─── HOW IT WORKS ─── */}
      <section className="py-20 md:py-28 bg-background">
        <div className="container mx-auto px-6 max-w-4xl">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }}>
            <motion.p variants={fadeUp} custom={0} className="text-xs font-body tracking-[0.3em] uppercase text-primary font-semibold mb-3">
              How It Works
            </motion.p>
            <motion.h2 variants={fadeUp} custom={1} className="font-playfair text-3xl md:text-4xl font-bold text-foreground mb-4 leading-tight">
              Three steps.{" "}
              <span className="italic text-primary">Less than ten minutes.</span>
            </motion.h2>
            <motion.p variants={fadeUp} custom={2} className="font-body text-muted-foreground text-lg max-w-xl mb-14 leading-relaxed">
              Answer a few quick questions and instantly unlock everything you need — no credit card, no catch.
            </motion.p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                num: "01",
                title: "Answer a Few Quick Questions",
                description: "Tell us about where you are in your journey. It's free, private, and takes under 10 minutes.",
              },
              {
                num: "02",
                title: "WOW! Your IV is plugged in with Your Personalized Badge, Dashboard & Website",
                description: "Instantly receive your ONE Signal Badge, a live personal profile site, and earn 75 BANXX credits already loaded into your wallet.",
              },
              {
                num: "03",
                title: "Access the Community & Grow",
                description: "Enter the ONE Network with your AI mentor, community connections, and tools to build, grow, and earn — at your own pace.",
              },
            ].map((step, i) => (
              <motion.div
                key={step.num}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={fadeUp}
                custom={i}
                className="group"
              >
                <span className="font-playfair text-5xl font-bold text-primary/20 group-hover:text-primary/40 transition-colors">{step.num}</span>
                <h3 className="font-playfair text-xl font-semibold text-foreground mt-2 mb-3">{step.title}</h3>
                <p className="font-body text-muted-foreground leading-relaxed">{step.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── DIVIDER QUOTE ─── */}
      <section className="py-16 bg-[hsl(0,0%,5%)]">
        <div className="container mx-auto px-6 max-w-3xl text-center">
          <p className="font-playfair text-2xl md:text-3xl italic text-white/80 leading-relaxed">
            "You decide how deeply you engage,{" "}
            <span className="text-gradient-gold">and when.</span>"
          </p>
        </div>
      </section>

      {/* ─── WHAT YOU GET ─── */}
      <section className="py-20 md:py-28 bg-background">
        <div className="container mx-auto px-6 max-w-4xl">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }}>
            <motion.p variants={fadeUp} custom={0} className="text-xs font-body tracking-[0.3em] uppercase text-primary font-semibold mb-3">
              Included Free
            </motion.p>
            <motion.h2 variants={fadeUp} custom={1} className="font-playfair text-3xl md:text-4xl font-bold text-foreground mb-12 leading-tight">
              What you get —{" "}
              <span className="italic text-primary">instantly</span>
            </motion.h2>
          </motion.div>

          <div className="grid sm:grid-cols-2 gap-x-12 gap-y-8">
            {[
              { title: "Your ONE Signal Badge", desc: "Shows where you are and unlocks personalized support." },
              { title: "A Live Starter Website", desc: "Your personal profile at ebw.one/u/you, ready to share." },
              { title: "75 BANXX Credits", desc: "Use them for expert sessions, tools, and features across the network." },
              { title: "Mentor IV", desc: "Your 24/7 AI business guide — always ready when you are." },
              { title: "Your Personal Dashboard", desc: "Tools, recommendations, and progress tracking in one place." },
              { title: "The ONE Network", desc: "Community, experts, events, and opportunities worldwide." },
            ].map((item, i) => (
              <motion.div
                key={item.title}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={fadeUp}
                custom={i}
                className="flex items-start gap-4"
              >
                <span className="w-2 h-2 rounded-full bg-primary mt-2.5 shrink-0" />
                <div>
                  <h3 className="font-playfair text-lg font-semibold text-foreground mb-1">{item.title}</h3>
                  <p className="font-body text-muted-foreground leading-relaxed">{item.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── AFTER YOU JOIN ─── */}
      <section className="py-20 md:py-28 bg-muted/20">
        <div className="container mx-auto px-6 max-w-4xl">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }}>
            <motion.p variants={fadeUp} custom={0} className="text-xs font-body tracking-[0.3em] uppercase text-primary font-semibold mb-3">
              What Happens Next
            </motion.p>
            <motion.h2 variants={fadeUp} custom={1} className="font-playfair text-3xl md:text-4xl font-bold text-foreground mb-6 leading-tight">
              You land in your{" "}
              <span className="italic text-primary">Command Center</span>
            </motion.h2>
            <motion.p variants={fadeUp} custom={2} className="font-body text-lg text-muted-foreground max-w-xl mb-10 leading-relaxed">
              Your private space to explore tools, education, community, and opportunities at your own pace.
            </motion.p>
          </motion.div>

          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="grid sm:grid-cols-2 gap-4"
          >
            {[
              "Set up your profile and BANXX wallet",
              "Explore upcoming events and conversations",
              "Browse tools, learning paths, and ways to earn",
              "Decide what to engage with now — and what can wait",
            ].map((item, i) => (
              <motion.div
                key={item}
                variants={fadeUp}
                custom={i}
                className="flex items-center gap-3 bg-card border border-border/50 rounded-xl px-5 py-4"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-primary shrink-0" />
                <p className="font-body text-foreground">{item}</p>
              </motion.div>
            ))}
          </motion.div>

          <motion.p
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="font-playfair text-lg italic text-muted-foreground mt-10 text-center"
          >
            Nothing is required. Everything is optional.
          </motion.p>
        </div>
      </section>

      {/* ─── FINAL CTA ─── */}
      <section className="py-24 md:py-32 bg-[hsl(0,0%,5%)]">
        <div className="container mx-auto px-6 max-w-3xl text-center">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }}>
            <motion.p variants={fadeUp} custom={0} className="text-xs font-body tracking-[0.3em] uppercase text-primary font-semibold mb-4">
              Ready?
            </motion.p>
            <motion.h2 variants={fadeUp} custom={1} className="font-playfair text-3xl md:text-5xl font-bold text-white mb-6 leading-tight">
              Start your{" "}
              <span className="text-gradient-gold italic">extraordinary</span>{" "}
              journey
            </motion.h2>
            <motion.p variants={fadeUp} custom={2} className="font-body text-lg text-white/50 mb-10 max-w-md mx-auto">
              Free. Less than ten minutes. Everything you need to begin.
            </motion.p>
            <motion.div variants={fadeUp} custom={3} className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link to="/assessment/lite">
                <Button size="xl" className="bg-primary text-primary-foreground hover:bg-primary/90 font-bold px-10 rounded-full shadow-2xl shadow-primary/30 text-lg gap-2">
                  Start by Getting Your ONE Signal Free
                  <ArrowRight className="w-5 h-5" />
                </Button>
              </Link>
              <Button
                size="lg"
                variant="outline"
                className="border-white/20 text-white hover:bg-white/10 rounded-full gap-2"
                onClick={() => setShowBadgeDialog(true)}
              >
                Already have a Badge?
              </Button>
            </motion.div>
            <motion.div variants={fadeUp} custom={4} className="mt-6">
              <Link to="/auth" className="text-white/40 hover:text-white/60 transition-colors underline underline-offset-4 text-sm font-body">
                Already a member? Sign in
              </Link>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* ─── IVONE Always-On Banner (IV + Phone) ─── */}
      <EbwAlwaysOnBanner />

      {/* ─── Ecosystem Map (7-Step Journey + Data Radar) ─── */}
      <section id="world-of-one">
        <EcosystemMap />
      </section>

      {!isEmbed && <Footer />}

      {/* Badge Options Dialog */}
      <Dialog open={showBadgeDialog} onOpenChange={setShowBadgeDialog}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto bg-card">
          <DialogHeader>
            <DialogTitle className="font-playfair text-2xl font-bold text-center">
              It All Starts Here
            </DialogTitle>
          </DialogHeader>
          <div className="grid gap-3 py-4">
            {badgeSubActions.map((action) => {
              if ('opensSubDialog' in action && action.opensSubDialog) {
                return (
                  <div key={action.title} className="block cursor-pointer" onClick={() => { setShowBadgeDialog(false); setShowFullAssessmentDialog(true); }}>
                    {renderActionCard(action, () => {})}
                  </div>
                );
              }
              if ('opensBadgeMeaningDialog' in action && action.opensBadgeMeaningDialog) {
                return (
                  <div key={action.title} className="block cursor-pointer" onClick={() => { setShowBadgeDialog(false); setShowBadgeMeaningDialog(true); }}>
                    {renderActionCard(action, () => {})}
                  </div>
                );
              }
              return renderActionCard(action, () => setShowBadgeDialog(false));
            })}
          </div>
        </DialogContent>
      </Dialog>

      {/* Full Assessment Sub-Dialog */}
      <Dialog open={showFullAssessmentDialog} onOpenChange={setShowFullAssessmentDialog}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto bg-card">
          <DialogHeader>
            <DialogTitle className="font-playfair text-2xl font-bold text-center">
              Full Assessment &amp; Certified Status
            </DialogTitle>
          </DialogHeader>
          <div className="grid gap-3 py-4">
            {fullAssessmentSubActions.map((action) =>
              renderActionCard(action, () => setShowFullAssessmentDialog(false))
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* Badge Meaning Dialog */}
      <Dialog open={showBadgeMeaningDialog} onOpenChange={setShowBadgeMeaningDialog}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto bg-card">
          <DialogHeader>
            <DialogTitle className="font-playfair text-2xl font-bold text-center">
              The ONE Signal &amp; Badge
            </DialogTitle>
          </DialogHeader>
          <div className="py-4">
            <Accordion type="single" collapsible className="space-y-3">
              <AccordionItem value="sub-one-signal" className="bg-muted/30 rounded-xl border border-border px-4">
                <AccordionTrigger className="text-base font-semibold text-foreground hover:no-underline py-4 hover:text-primary font-playfair">
                  What is the ONE Signal &amp; Badge™
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground pb-4 space-y-4 font-body leading-relaxed">
                  <p>
                    <strong>For those who grew up with superheroes think about The ONE Signal & Badge as like your "Bat Signal".</strong> When your Signal is turned "on" it magnetizes personalized opportunities to you — AND, you can leverage it to get the help you need. Immediately. Real time — with our always-on team of Experts right here in the EBW.ONE Network.
                  </p>
                  <p>
                    <strong>Get in. Turn On. Grow. That's it.</strong> Go as far and as big as you choose to go — and do it with confidence knowing EBW's Got. Your. Back.
                  </p>
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="sub-decoding" className="bg-muted/30 rounded-xl border border-border px-4">
                <AccordionTrigger className="text-base font-semibold text-foreground hover:no-underline py-4 hover:text-primary font-playfair">
                  Decoding Your Badge
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground pb-4 space-y-6 font-body leading-relaxed">
                  <p>
                    Your Signal is also your Badge — a visual signal that creates alignment with those seeking the same growth and opportunity. Earning your full color badge is the result of completing the Full Assessment and receiving your customized ONE Blueprint.
                  </p>

                  <div className="space-y-3">
                    <h4 className="font-playfair font-semibold text-foreground">Badge Codes</h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex gap-3"><span className="font-semibold text-foreground min-w-[80px]">Official</span><span>Lite assessment completed</span></div>
                      <div className="flex gap-3"><span className="font-semibold text-foreground min-w-[80px]">Certified</span><span>Full assessment / ONE Blueprint</span></div>
                      <div className="flex gap-3"><span className="font-semibold text-foreground min-w-[80px]">Verified</span><span>Submitted and verified financials</span></div>
                    </div>
                  </div>

                  <div className="grid grid-cols-4 md:grid-cols-7 gap-3 pt-2">
                    {["white", "orange", "yellow", "green", "teal", "purple", "black"].map((color, i) => (
                      <div key={color} className="text-center">
                        <img src={`https://hub.ebw.one/badges/${color}.png`} alt={`${color} badge`} className="w-12 h-12 mx-auto mb-1" />
                        <p className="font-semibold text-xs capitalize">{color}</p>
                        <p className="text-[10px] text-muted-foreground">Level {i + 1}</p>
                      </div>
                    ))}
                  </div>
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="sub-why-signal" className="bg-muted/30 rounded-xl border border-border px-4">
                <AccordionTrigger className="text-base font-semibold text-foreground hover:no-underline py-4 hover:text-primary font-playfair">
                  Why You Need a ONE Signal
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground pb-4 font-body leading-relaxed">
                  <Accordion type="single" collapsible className="space-y-2">
                    {[
                      { value: "origin", title: "The Origin Story & Our Promise", content: "The ONE Network was created as both a calling and a promise our Founder Ingrid Vanderveldt made to the mentors who backed her early on — self-made leaders who started small, some with nothing at all, and who became world-renowned leaders. Their only request: \"Give what you've learned back to as many people as you can.\"" },
                      { value: "activation", title: "Getting Started & Activation", content: "Creating your ONE Signal is free and begins by telling us a bit about yourself — a process that takes less than five minutes. Once completed, your ONE Signal is created and your dashboard, website, and wallet are provisioned automatically." },
                      { value: "dashboard", title: "Your Command Center", content: "Your personal command center turns on once you activate your ONE Signal. Think of it as having your own personal executive assistant keeping things organized and prioritized to support your growth every day." },
                      { value: "earning-banxx", title: "Earning BANXX Credits", content: "As a ONE Badge holder, you begin earning BANXX credits from day one. Meaningful actions — participation, contribution, and inviting others — are how credits are earned. These credits can be applied toward purchases, masterclasses, mentorship calls, events, and more." },
                      { value: "values", title: "Our Values & Guidelines", content: "The ONE Network operates on transparency, integrity, authenticity, and mutual appreciation. While we actively encourage wealth creation, we are intentionally not extractive and never money-first. We believe that value creation is a natural magnet for wealth." },
                    ].map((item) => (
                      <AccordionItem key={item.value} value={item.value} className="bg-background rounded-xl border border-border px-4">
                        <AccordionTrigger className="text-sm font-semibold text-foreground hover:no-underline py-3 hover:text-primary">
                          {item.title}
                        </AccordionTrigger>
                        <AccordionContent className="text-muted-foreground pb-3 leading-relaxed text-sm">
                          {item.content}
                        </AccordionContent>
                      </AccordionItem>
                    ))}
                  </Accordion>
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </div>
        </DialogContent>
      </Dialog>

      <AssessmentConfirmDialog
        open={assessmentCheckout.showConfirm}
        onOpenChange={assessmentCheckout.setShowConfirm}
        onConfirm={assessmentCheckout.processCheckout}
        isGoldPlus={assessmentCheckout.isGoldPlus}
        adjustedPrice={assessmentCheckout.adjustedPrice}
      />
    </div>
  );
};

export default Discover;
