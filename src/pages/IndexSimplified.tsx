import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, MessageCircle } from "lucide-react";
import { UniversalNavbar } from "@/components/layout/UniversalNavbar";
import IVCoffeeChat from "@/components/home/IVCoffeeChat";
import Footer from "@/components/Footer";
import { GiftCardRedemptionModal } from "@/components/GiftCardRedemptionModal";
import FloatingBanxxPill from "@/components/FloatingBanxxPill";

const IndexSimplified = () => {
  const [giftCardModalOpen, setGiftCardModalOpen] = useState(false);
  const [showChat, setShowChat] = useState(false);

  useEffect(() => {
    const handler = () => setGiftCardModalOpen(true);
    window.addEventListener("open-gift-card-modal", handler);
    return () => window.removeEventListener("open-gift-card-modal", handler);
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <UniversalNavbar />

      {/* ─── HERO: One emotion, one action ─── */}
      <section className="flex-1 relative flex items-center justify-center overflow-hidden">
        {/* Subtle gradient backdrop */}
        <div className="absolute inset-0 bg-gradient-to-b from-background via-card/50 to-background" />
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full bg-primary/5 blur-3xl" />

        <div className="relative z-10 container mx-auto px-4 py-16 md:py-24">
          {!showChat ? (
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1, ease: "easeOut" }}
              className="max-w-2xl mx-auto text-center"
            >
              {/* Eyebrow */}
              <p className="text-xs font-body tracking-[0.3em] uppercase text-primary mb-6 font-semibold">
                Powered by the #1 Global Super Connector
              </p>

              {/* Headline */}
              <h1 className="font-playfair text-5xl md:text-6xl lg:text-7xl font-bold text-foreground leading-[1.05] mb-6">
                Access to the{" "}
                <span className="text-primary italic block">Extraordinary</span>
              </h1>

              {/* One-liner */}
              <p className="font-body text-lg md:text-xl text-muted-foreground max-w-lg mx-auto leading-relaxed mb-10">
                The clarity, confidence, know-how, and connections
                to build something that matters.
              </p>

              {/* Single primary CTA */}
              <motion.button
                onClick={() => setShowChat(true)}
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                className="inline-flex items-center gap-3 bg-primary text-primary-foreground font-display font-bold text-sm uppercase tracking-[0.15em] px-10 py-4 rounded-full shadow-xl shadow-primary/20 hover:brightness-110 transition-all duration-200"
              >
                <MessageCircle className="w-5 h-5" />
                Start by Getting Your ONE Signal Free
                <ArrowRight className="w-4 h-4" />
              </motion.button>

              {/* Subtle proof */}
              <div className="flex items-center justify-center gap-8 mt-12 text-muted-foreground">
                <div className="text-center">
                  <div className="text-lg font-bold text-foreground">13K+</div>
                  <div className="text-[10px] tracking-wider uppercase">Innovators</div>
                </div>
                <div className="w-px h-8 bg-border" />
                <div className="text-center">
                  <div className="text-lg font-bold text-foreground">Free</div>
                  <div className="text-[10px] tracking-wider uppercase">To Start</div>
                </div>
                <div className="w-px h-8 bg-border" />
                <div className="text-center">
                  <div className="text-lg font-bold text-foreground">10 min</div>
                  <div className="text-[10px] tracking-wider uppercase">Setup</div>
                </div>
              </div>

              {/* Secondary links */}
              <div className="mt-8 flex items-center justify-center gap-3 text-[11px] text-muted-foreground">
                <Link to="/auth" className="hover:text-foreground transition-colors underline underline-offset-4">
                  Already a member? Sign in
                </Link>
                <span>·</span>
                <Link to="/discover" className="hover:text-foreground transition-colors underline underline-offset-4">
                  Explore the ecosystem
                </Link>
              </div>
            </motion.div>
          ) : (
            /* ─── Chat takes over the full hero ─── */
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="max-w-2xl mx-auto"
            >
              {/* Back to hero */}
              <button
                onClick={() => setShowChat(false)}
                className="text-xs text-muted-foreground hover:text-foreground transition-colors mb-4 underline underline-offset-4"
              >
                ← Back
              </button>

              <div className="bg-card backdrop-blur-xl border border-border rounded-2xl overflow-hidden shadow-xl shadow-primary/5 min-h-[500px] max-h-[calc(100vh-200px)] flex flex-col">
                <div className="px-5 py-3 border-b border-border bg-muted/30">
                  <p className="text-xs text-muted-foreground text-center">
                    <span className="text-primary font-semibold">Welcome.</span>{" "}
                    IV is your always-on mentor. Just start talking.
                  </p>
                </div>
                <div className="flex-1 min-h-0">
                  <IVCoffeeChat />
                </div>
              </div>
            </motion.div>
          )}
        </div>
      </section>

      <Footer />
      <FloatingBanxxPill />
      <GiftCardRedemptionModal open={giftCardModalOpen} onOpenChange={setGiftCardModalOpen} />
    </div>
  );
};

export default IndexSimplified;
