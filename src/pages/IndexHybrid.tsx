import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { UniversalNavbar } from "@/components/layout/UniversalNavbar";
import Footer from "@/components/Footer";
import { GiftCardRedemptionModal } from "@/components/GiftCardRedemptionModal";
import FloatingBanxxPill from "@/components/FloatingBanxxPill";
import GetStartedModal from "@/components/home/GetStartedModal";

const IndexHybrid = () => {
  const [giftCardModalOpen, setGiftCardModalOpen] = useState(false);
  const [getStartedOpen, setGetStartedOpen] = useState(false);

  useEffect(() => {
    const handler = () => setGiftCardModalOpen(true);
    window.addEventListener("open-gift-card-modal", handler);
    return () => window.removeEventListener("open-gift-card-modal", handler);
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <UniversalNavbar />

      {/* ─── HERO ─── */}
      <section className="flex items-center px-6 sm:px-10 md:px-20 py-12 md:py-20 relative overflow-hidden min-h-[70vh]">
        {/* Subtle radial glow */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] rounded-full bg-[hsl(var(--ebw-hotpink))]/5 blur-[120px]" />
        </div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, ease: "easeOut" }}
          className="relative z-10 max-w-2xl w-full text-left"
        >
          <p className="text-[10px] font-body tracking-[0.35em] uppercase text-primary/70 mb-6 font-semibold">
            Confidential: Early Access — Invited Leaders
          </p>

          <h1 className="font-montserrat text-4xl sm:text-5xl md:text-6xl font-bold text-foreground leading-[1.08] mb-6">
            Access to the<br />
            <span className="italic text-primary text-[length:inherit]">Extraordinary</span>
          </h1>

          <p className="font-body text-base sm:text-lg text-muted-foreground leading-relaxed max-w-xl mb-4">
            EBW.ONE is the operational ecosystem built by a like-minded community that demystifies personalized access to opportunity & growth with Empowering a Billion Women who've got your back.
          </p>

          <p className="font-body text-base sm:text-lg text-muted-foreground leading-relaxed max-w-xl mb-4">
            The relationships, strategy, and deal flow behind{" "}
            <span className="font-semibold text-foreground">$4B+ in capital</span>{" "}
            — now within reach.
          </p>

          <p className="font-body text-sm sm:text-base text-muted-foreground leading-relaxed max-w-lg mb-4">
            Access to capital and opportunity is no longer the barrier.
          </p>
          <p className="font-montserrat text-lg sm:text-xl font-bold text-foreground mb-10">
            Alignment is.
          </p>

          <button
            onClick={() => setGetStartedOpen(true)}
            className="inline-flex items-center gap-2.5 bg-[hsl(var(--ebw-hotpink))] text-white font-montserrat font-bold text-sm uppercase tracking-[0.18em] px-10 py-4 rounded-full hover:brightness-110 active:scale-[0.97] transition-all duration-200 shadow-xl shadow-[hsl(var(--ebw-hotpink))]/25"
          >
            Start FREE Here: Personalize Your IV into ONE
            <ArrowRight className="h-4 w-4" />
          </button>

          <p className="mt-4 font-body text-sm text-muted-foreground">
            It is <span className="font-semibold text-foreground">FREE</span> to get in. Pay for the exact capacity &amp; support you want as you grow.
          </p>

          <p className="mt-4 text-xs text-muted-foreground">
            <Link to="/auth" className="underline underline-offset-4 hover:text-foreground transition-colors">
              Already a member? Sign in
            </Link>
          </p>

          <p className="mt-8 font-body text-[11px] text-muted-foreground italic max-w-lg leading-relaxed">
            Powered by the #1 Global Superconnector and 7x-$1M+ (of that 2x-$10M+ and 1x-$100M+) self-made builder (with the help of extraordinary mentors). This is the playbook, system, guidance, access &amp; network that made it possible. We'll meet you where you are at and help you get where you want to go. You still have to do the work — but finally — the doors, pathway, network and opportunities can be yours. We seek to find and connect the future leaders with the investors, brands and thought leaders seeking to do business with you.
          </p>
          <p className="mt-3 text-xs text-muted-foreground">
            Want to learn more about our Why and our Story?{" "}
            <Link to="/about-us" className="text-primary underline underline-offset-4 hover:text-foreground transition-colors font-semibold">
              Click here
            </Link>
          </p>
        </motion.div>
      </section>

      {/* ─── THE STORY ─── */}
      <section className="py-20 md:py-28 px-4 sm:px-6 bg-card border-t border-border">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.8 }}
          className="max-w-2xl mx-auto"
        >
          <h2 className="font-playfair text-2xl sm:text-3xl font-bold text-foreground mb-6 text-center">
            Where You Go to <span className="italic text-primary">Align</span>
          </h2>

          <div className="space-y-5 font-body text-sm sm:text-base text-muted-foreground leading-relaxed text-center">
            <p>
              This isn't a list. This is my real network — built over decades — and for the first time, it's opening.
            </p>
            <p>
              For the first time, enterprises, investors, and governments speak the same language as innovators — and vice versa. 
              Personalized access to opportunity that has never before existed.
            </p>
            <p>
              If you're willing to do the work and show up with intention, the right people will want to meet you — and you, them.
            </p>
          </div>
        </motion.div>
      </section>

      {/* ─── WHAT YOU'LL UNLOCK ─── */}
      <section className="py-20 md:py-28 px-4 sm:px-6 bg-background">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.8 }}
          className="max-w-3xl mx-auto text-center"
        >
          <h2 className="font-playfair text-2xl sm:text-3xl font-bold text-foreground mb-2">
            What You'll Unlock
          </h2>
          <p className="font-playfair text-lg sm:text-xl italic text-primary mb-10">
            The Access You Dream &amp; Deserve with an Entirely New World in The ONE Ecosystem
          </p>

          <div className="flex flex-wrap justify-center gap-3">
            {[
              "The $28 Trillion Economy That Has Been Untouched Till Now",
              "Clarity",
              "An Ecosystem Built on Trust",
              "A Proven Pathway",
              "A Customized Gameplan That Meets You Where You Are",
              "Always-On Guidance",
              "24/7 Virtual Mentorship",
              "The Operating System Behind Your Business",
              "A Support System, Finally!",
              "The Playbook of How Business Really Works!",
              "Invitations",
              "Access to The Boardrooms",
              "Events",
              "Like-Minded Community",
              "Women Helping Women",
              "Investor Access",
              "Corporate Access",
              "Innovator Access",
              "Thought Leaders Access",
              "Curated Matches for Growth",
            ].map((item, i) => (
              <motion.span
                key={item}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.3, delay: i * 0.05 }}
                className="inline-block px-5 py-2.5 rounded-full border border-primary/20 bg-primary/5 text-foreground font-montserrat font-semibold text-xs sm:text-sm tracking-wide"
              >
                {item}
              </motion.span>
            ))}
          </div>

          <p className="mt-6 font-body text-sm text-muted-foreground max-w-xl mx-auto">
            Membership is a benefit of having the ONE Platform Operating Ecosystem behind you and your business. Stand alone or plug it into what you already have.
          </p>
        </motion.div>
      </section>

      {/* ─── EARLY ACCESS CLOSE ─── */}
      <section className="py-20 md:py-28 px-4 sm:px-6 bg-[hsl(var(--ebw-charcoal))]">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.8 }}
          className="max-w-xl mx-auto text-center"
        >
          <p className="text-xs font-body tracking-[0.3em] uppercase text-[hsl(var(--ebw-hotpink))] mb-6 font-semibold">
            This Is Early Access
          </p>

          <p className="font-playfair text-xl sm:text-2xl text-white/90 leading-relaxed mb-3">
            We are not perfect. But we are ready.
          </p>

          <p className="font-body text-sm text-white/60 mb-10 leading-relaxed">
            Starting soon, this will open to the broader network.{" "}
            <span className="text-white font-semibold">Right now — your time is now.</span>
          </p>

          <button
            onClick={() => setGetStartedOpen(true)}
            className="inline-flex items-center gap-2.5 bg-[hsl(var(--ebw-hotpink))] text-white font-montserrat font-bold text-sm uppercase tracking-[0.18em] px-10 py-4 rounded-full hover:brightness-110 active:scale-[0.97] transition-all duration-200 shadow-xl shadow-[hsl(var(--ebw-hotpink))]/25"
          >
            Start FREE Here: Personalize Your IV into ONE
            <ArrowRight className="h-4 w-4" />
          </button>

          <p className="mt-8 text-xs text-white/40">
            You are among the first.
          </p>
        </motion.div>
      </section>

      <Footer />
      <FloatingBanxxPill />
      <GiftCardRedemptionModal open={giftCardModalOpen} onOpenChange={setGiftCardModalOpen} />
      <GetStartedModal open={getStartedOpen} onOpenChange={setGetStartedOpen} />
    </div>
  );
};

export default IndexHybrid;
