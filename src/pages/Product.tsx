import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { UniversalNavbar } from "@/components/layout/UniversalNavbar";
import Footer from "@/components/Footer";
import {
  FileText,
  Shield,
  GraduationCap,
  MessageCircle,
  User,
  LayoutDashboard,
  ArrowRight,
  Sparkles,
  PlayCircle,
} from "lucide-react";

const products = [
  {
    id: "start-here",
    icon: PlayCircle,
    title: "START HERE",
    tagline: "ONE Assessment & ONE Blueprint — your first step.",
    description:
      "Start free with a few questions to get your ONE Signal and see where you stand. Ready for more? Upgrade to get your 40+ page customized ONE Blueprint—a personalized strategy and gameplay built from thousands of data points about you, your business, and your goals. Your roadmap to making the impossible, possible.",
    cta: { label: "Start Free Assessment", href: "/assessment/lite" },
  },
  {
    id: "badge",
    icon: Shield,
    title: "ONE Badge & Signal",
    tagline:
      "Your personalized achievement badge and signal to attract the right access at the right time for the right opportunities—as you are ready.",
    description:
      "Think of it as your entrepreneurial fingerprint and magnet. When your Signal is turned 'on,' it magnetizes personalized opportunities to you. Your Badge encodes thousands of qualitative and quantitative data points so the ecosystem can meet you where you are.",
    cta: { label: "Learn More", href: "#badge-detail" },
    hasModal: true,
  },
  {
    id: "blueprint",
    icon: FileText,
    title: "ONE Blueprint",
    tagline: "Your personalized playbook for success.",
    description:
      "A 40+ page customized strategy and gameplay built from thousands of data points about you, your business, and your goals. The ONE Blueprint is your roadmap—designed to meet you exactly where you are and guide you to where you want to go.",
    cta: { label: "Get Your Blueprint", href: "/assessment/lite" },
  },
  {
    id: "university",
    icon: GraduationCap,
    title: "ONE University",
    tagline:
      "7-Step A BRIDGE System to Make Your Impossible, Possible.",
    description:
      "A proven 7-stage learning journey—ASK, BELIEVE, RECEIVE, I AM, DO, GIVE, EVERMORE—mapping revenue stages from < $100K to $10M+. Each stage unlocks coursework, mentorship, and milestones designed to grow with you.",
    cta: { label: "Explore the 7 Steps", href: "/a-bridge" },
  },
  {
    id: "ivone",
    icon: MessageCircle,
    title: "IVONE",
    tagline:
      "Your always-on, 24/7 daily guidance system with Mentor IV.",
    description:
      "Ingrid Vanderveldt ('IV') personally architected the exact playbook she used to build 6, 7, 8 & 9-figure businesses. Now it's yours—always on, powered by AI, and personally guided. Think of it as having your own executive advisor, available whenever you need.",
    cta: { label: "Meet Mentor IV", href: "/ivone" },
  },
  {
    id: "profile",
    icon: User,
    title: "ONE Profile",
    tagline: "Your profile to be found inside ONE.",
    description:
      "Your ONEprint—a polished, shareable public profile that serves as your business presence in the ecosystem. Be discovered by investors, partners, and community members aligned to your stage and goals.",
    cta: { label: "Create Your Profile", href: "/assessment/lite" },
  },
  {
    id: "dashboard",
    icon: LayoutDashboard,
    title: "Your ONE Dashboard",
    tagline: "Your daily checklist and progress dashboard.",
    description:
      "The command center where you track your A BRIDGE journey, manage your daily checklist, connect with Mentor IV, and see your progress in real time. Everything you need, in one place.",
    cta: { label: "See the Dashboard", href: "/sampledashboard" },
  },
];

/* ── Badge modal content (reused from AboutUs accordion) ── */
function BadgeModalContent() {
  return (
    <div className="space-y-6 max-h-[70vh] overflow-y-auto pr-2">
      <Accordion type="single" collapsible className="space-y-3">
        <AccordionItem value="what" className="bg-muted/30 rounded-xl border border-border px-4">
          <AccordionTrigger className="text-base font-semibold text-foreground hover:no-underline py-4">
            What is the ONE Signal & Badge™
          </AccordionTrigger>
          <AccordionContent className="text-muted-foreground pb-4 space-y-4">
            <p>
              <strong>Think of The ONE Signal & Badge as your "Bat Signal."</strong> When your Signal is turned "on" it magnetizes personalized opportunities to you—AND you can leverage it to get the help you need. Immediately. Real time—with our always-on team of Experts right here in the EBW.ONE Network.
            </p>
            <p>
              <strong>Get in. Turn On. Grow. That's it.</strong> Go as far and as big as you choose to go—and do it with confidence knowing EBW's Got. Your. Back.
            </p>
          </AccordionContent>
        </AccordionItem>

        <AccordionItem value="decoding" className="bg-muted/30 rounded-xl border border-border px-4">
          <AccordionTrigger className="text-base font-semibold text-foreground hover:no-underline py-4">
            Decoding Your ONE Signal / ONE Badge
          </AccordionTrigger>
          <AccordionContent className="text-muted-foreground pb-4 space-y-4">
            <p>
              Your Signal is also your Badge—the Badge that shows who you are, where you are from, and where you are headed. It comprises thousands of pieces of qualitative and quantitative data so that we can meet you exactly where you are and help you get to where you want to go.
            </p>
            <div className="space-y-3 bg-muted/30 rounded-lg p-4 mt-3">
              <div className="flex gap-4">
                <span className="font-semibold text-foreground min-w-[80px]">Official:</span>
                <span>LITE assessment completed</span>
              </div>
              <div className="flex gap-4">
                <span className="font-semibold text-foreground min-w-[80px]">Certified:</span>
                <span>Completed full assessment / ONE Blueprint</span>
              </div>
              <div className="flex gap-4">
                <span className="font-semibold text-foreground min-w-[80px]">Verified:</span>
                <span>Submitted and verified financials</span>
              </div>
            </div>
          </AccordionContent>
        </AccordionItem>

        <AccordionItem value="colors" className="bg-muted/30 rounded-xl border border-border px-4">
          <AccordionTrigger className="text-base font-semibold text-foreground hover:no-underline py-4">
            Badge Colors & Levels
          </AccordionTrigger>
          <AccordionContent className="text-muted-foreground pb-4">
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4 pt-2">
              {[
                { name: "White", level: 1 },
                { name: "Orange", level: 2 },
                { name: "Yellow", level: 3 },
                { name: "Green", level: 4 },
                { name: "Blue", level: 5 },
                { name: "Purple", level: 6 },
                { name: "Black", level: 7 },
              ].map((b) => (
                <div key={b.name} className="text-center">
                  <img
                    src={`https://hub.ebw.one/badges/${b.name === "Blue" ? "teal" : b.name.toLowerCase()}.png`}
                    alt={`${b.name} Badge`}
                    className="w-14 h-14 mx-auto mb-1"
                  />
                  <p className="font-semibold text-sm">{b.name}</p>
                  <p className="text-xs text-muted-foreground">Level {b.level}</p>
                </div>
              ))}
            </div>
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </div>
  );
}

const Product = () => {
  const [badgeOpen, setBadgeOpen] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <UniversalNavbar />

      {/* Hero */}
      <section className="relative pt-32 pb-16 md:pt-40 md:pb-24 px-4 overflow-hidden">
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-primary via-[hsl(var(--chart-2))] to-primary/40" />

        <div className="max-w-5xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 text-sm font-medium text-primary mb-4"
          >
            <Sparkles className="w-4 h-4" />
            Your Operating System for Growth
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="font-montserrat text-4xl md:text-5xl lg:text-6xl font-bold text-foreground leading-[1.1] mb-4"
          >
            Everything you need to build.{" "}
            <span className="text-gradient-gold">In ONE place.</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            className="text-xl md:text-2xl font-bold text-foreground mb-4"
          >
            Clarity. Align. Grow.
          </motion.p>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-base md:text-lg text-muted-foreground max-w-3xl mx-auto leading-relaxed mb-4"
          >
            EBW.ONE is not a tool—it's a continuous operating system you grow within. AI-powered mentorship, capital AND contract pathways, a global builder network, and a personalized daily execution system—all designed to help you build, generate income, access capital and contracts, and scale over time.
          </motion.p>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25 }}
            className="text-sm text-muted-foreground mb-10"
          >
            Start for free and pay for the exact capacity you need.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="flex flex-wrap justify-center gap-4"
          >
            <Link to="/assessment/lite">
              <Button size="lg" className="rounded-full font-montserrat font-semibold tracking-wide">
                Start by Getting Your ONE Signal Free
              </Button>
            </Link>
            <Link to="/plans">
              <Button variant="outline" size="lg" className="rounded-full font-montserrat font-semibold tracking-wide">
                See Our Plans <ArrowRight className="ml-2 w-4 h-4" />
              </Button>
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Product cards */}
      <section className="pb-24 px-4">
        <div className="max-w-6xl mx-auto grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          {products.map((p, i) => {
            const Icon = p.icon;
            const card = (
              <motion.div
                key={p.id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
                className="group bg-card border border-border rounded-2xl p-8 flex flex-col hover:shadow-xl hover:border-primary/30 transition-all duration-300"
              >
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-5">
                  <Icon className="w-6 h-6 text-primary" />
                </div>
                <h3 className="font-montserrat text-xl font-bold text-foreground mb-2">
                  {p.title}
                </h3>
                <p className="text-sm font-medium text-primary/80 mb-3">
                  {p.tagline}
                </p>
                <p className="text-sm text-muted-foreground leading-relaxed flex-1 mb-6">
                  {p.description}
                </p>
                {p.hasModal ? (
                  <Button
                    variant="outline"
                    className="w-full rounded-full font-montserrat text-sm"
                    onClick={() => setBadgeOpen(true)}
                  >
                    {p.cta.label} <ArrowRight className="ml-2 w-4 h-4" />
                  </Button>
                ) : (
                  <Link to={p.cta.href} className="mt-auto">
                    <Button variant="outline" className="w-full rounded-full font-montserrat text-sm">
                      {p.cta.label} <ArrowRight className="ml-2 w-4 h-4" />
                    </Button>
                  </Link>
                )}
              </motion.div>
            );
            return card;
          })}
        </div>
      </section>

      {/* Badge & Signal Detail Modal */}
      <Dialog open={badgeOpen} onOpenChange={setBadgeOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="font-montserrat text-xl">
              More About the ONE Signal & Badge
            </DialogTitle>
          </DialogHeader>
          <BadgeModalContent />
        </DialogContent>
      </Dialog>

      <Footer />
    </div>
  );
};

export default Product;
