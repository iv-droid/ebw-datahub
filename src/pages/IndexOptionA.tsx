import { useState } from "react";
import { Link } from "react-router-dom";
import { UniversalNavbar } from '@/components/layout/UniversalNavbar';
import Footer from "@/components/Footer";
import InvitationCodeModal from "@/components/InvitationCodeModal";
import FoundHers50LoginModal from "@/components/FoundHers50LoginModal";
import { GiftCardRedemptionModal } from "@/components/GiftCardRedemptionModal";
import { Button } from "@/components/ui/button";
import { ArrowRight, Gift, Check } from "lucide-react";

const IndexOptionA = () => {
  const [codeModalOpen, setCodeModalOpen] = useState(false);
  const [foundHersModalOpen, setFoundHersModalOpen] = useState(false);
  const [giftCardModalOpen, setGiftCardModalOpen] = useState(false);

  return (
    <div className="min-h-screen bg-background text-foreground font-sans">
      <UniversalNavbar />

      {/* HERO SECTION */}
      <section className="relative pt-24 pb-16 md:pt-32 md:pb-24 bg-gradient-to-b from-muted/30 to-background">
        <div className="container mx-auto px-4 max-w-4xl text-center">
          <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-display font-bold mb-6 text-foreground leading-tight">
            Personalized Access to Opportunity — On Your Terms
          </h1>
          
          <p className="text-lg md:text-xl text-muted-foreground mb-4 max-w-3xl mx-auto leading-relaxed">
            EBW.ONE helps women understand where they are, what to focus on next, and how to access the right tools, education, and opportunities—without pressure, intimidation, or guesswork.
          </p>
          
          <p className="text-base md:text-lg text-foreground font-medium mb-8 max-w-2xl mx-auto">
            Start gently. Build privately. Share only when you choose.
          </p>

          {/* Primary CTAs */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-6">
            <Link to="/assessment/lite">
              <Button 
                size="lg" 
                className="bg-primary hover:bg-primary/90 text-primary-foreground font-semibold px-8 py-6 text-lg rounded-full shadow-lg"
              >
                Start by Getting Your ONE Signal Free
                <ArrowRight className="ml-2 w-5 h-5" />
              </Button>
            </Link>
            <Link to="/how-it-works">
              <Button 
                size="lg" 
                variant="outline" 
                className="border-foreground/30 text-foreground hover:bg-foreground/10 px-8 py-6 text-lg rounded-full"
              >
                Learn How It Works
              </Button>
            </Link>
          </div>

          {/* Secondary Links */}
          <div className="flex flex-wrap items-center justify-center gap-4 text-sm text-muted-foreground">
            <Link 
              to="/auth" 
              className="hover:text-primary transition-colors underline underline-offset-4"
            >
              Already a member? Sign in
            </Link>
            
            <span className="hidden sm:inline">|</span>
            
            <button
              onClick={() => setGiftCardModalOpen(true)}
              className="hover:text-primary transition-colors underline underline-offset-4 flex items-center gap-1"
            >
              <Gift className="w-3 h-3" />
              Redeem a Gift Card
            </button>
          </div>
        </div>
      </section>

      {/* SECTION 2: THE HUMAN PROBLEM */}
      <section className="py-16 md:py-24 bg-primary">
        <div className="container mx-auto px-4 max-w-3xl text-center">
          <h2 className="text-2xl md:text-3xl lg:text-4xl font-display font-bold mb-6 text-white">
            You are not behind. You just haven't had personalized access.
          </h2>
          
          <p className="text-lg text-white/90 mb-8 leading-relaxed">
            For too long, women have been expected to navigate education, business, and opportunity without clear guidance or a roadmap. EBW.ONE exists to change that.
          </p>

          <div className="text-left max-w-xl mx-auto space-y-3 mb-8">
            <p className="text-white/95 font-medium">We help you:</p>
            {[
              "Understand where you are today",
              "Clarify what actually matters next",
              "Access tools, education, and support aligned to you"
            ].map((item, index) => (
              <div key={index} className="flex items-start gap-3">
                <Check className="w-5 h-5 text-white/80 mt-0.5 flex-shrink-0" />
                <span className="text-white/90">{item}</span>
              </div>
            ))}
          </div>

          <p className="text-white/80 italic">
            No comparison. No pressure. No one-size-fits-all path.
          </p>
        </div>
      </section>

      {/* SECTION 3: HOW IT WORKS */}
      <section className="py-16 md:py-24 bg-background">
        <div className="container mx-auto px-4 max-w-4xl">
          <h2 className="text-2xl md:text-3xl lg:text-4xl font-display font-bold mb-12 text-foreground text-center">
            How It Works
          </h2>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                number: "1",
                title: "Answer a Few Quick Questions",
                description: "Tell us about where you are in your journey. It's free, private, and takes under 10 minutes."
              },
              {
                number: "2",
                title: "WOW! Your IV is plugged in with Your Personalized Badge, Dashboard & Website",
                description: "Instantly receive your ONE Signal Badge, a live personal profile site, and earn 75 BANXX credits already loaded into your wallet."
              },
              {
                number: "3",
                title: "Start Growing — At Your Pace",
                description: "Access the community, connect with experts, attend events, and use tools to build, grow, and earn."
              }
            ].map((step) => (
              <div key={step.number} className="text-center">
                <div className="w-12 h-12 rounded-full bg-primary/10 text-primary font-bold text-xl flex items-center justify-center mx-auto mb-4">
                  {step.number}
                </div>
                <h3 className="text-lg font-semibold text-foreground mb-2">
                  {step.title}
                </h3>
                <p className="text-muted-foreground text-sm leading-relaxed">
                  {step.description}
                </p>
              </div>
            ))}
          </div>

          <p className="text-center text-muted-foreground mt-10 font-medium">
            You decide how far you go and how fast.
          </p>
        </div>
      </section>

      {/* SECTION 4: WHAT YOU GET */}
      <section className="py-16 md:py-24 bg-muted/30">
        <div className="container mx-auto px-4 max-w-3xl">
          <h2 className="text-2xl md:text-3xl lg:text-4xl font-display font-bold mb-8 text-foreground text-center">
            Inside EBW.ONE, you'll find:
          </h2>

          <div className="space-y-4 max-w-xl mx-auto">
            {[
              "A personal dashboard that adapts to you",
              "Mentor IV, your 24/7 AI guide",
              "Tools to build, grow, and earn",
              "Access to ONE University when you're ready",
              "Optional pathways to connect with people and opportunities"
            ].map((item, index) => (
              <div key={index} className="flex items-start gap-3 bg-card p-4 rounded-lg border border-border/50">
                <Check className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                <span className="text-foreground">{item}</span>
              </div>
            ))}
          </div>

          <p className="text-center text-muted-foreground mt-8 italic">
            Everything is designed to support progress—not overwhelm.
          </p>
        </div>
      </section>

      {/* SECTION 5: ONE BLUEPRINT */}
      <section className="py-16 md:py-24 bg-background">
        <div className="container mx-auto px-4 max-w-3xl text-center">
          <h2 className="text-2xl md:text-3xl lg:text-4xl font-display font-bold mb-4 text-foreground">
            When You're Ready for Deeper Clarity
          </h2>
          
          <p className="text-lg text-muted-foreground mb-6 leading-relaxed max-w-2xl mx-auto">
            For women who want a more personalized roadmap, the ONE Blueprint offers a deeper, in-depth assessment that creates a 12-month strategy and helps identify the most supportive educational and growth pathways.
          </p>

          <p className="text-foreground font-medium">
            This is optional.<br />
            It's here when you want it.
          </p>
        </div>
      </section>

      {/* SECTION 6: TRUST & CHOICE */}
      <section className="py-16 md:py-24 bg-muted/30">
        <div className="container mx-auto px-4 max-w-3xl text-center">
          <h2 className="text-2xl md:text-3xl lg:text-4xl font-display font-bold mb-6 text-foreground">
            Your data. Your pace. Your choice.
          </h2>
          
          <div className="space-y-4 text-lg text-muted-foreground max-w-xl mx-auto">
            <p>You can use EBW.ONE privately.</p>
            <p>You choose if and when you share information or engage with opportunities.</p>
          </div>

          <p className="text-foreground font-medium mt-8">
            We believe access should empower—not pressure.
          </p>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="py-16 md:py-24 bg-primary">
        <div className="container mx-auto px-4 max-w-3xl text-center">
          <p className="text-white/80 mb-8 text-lg">
            You decide how deeply you engage, and when.
          </p>
          
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-6">
            <Link to="/assessment/lite">
              <Button 
                size="lg" 
                className="bg-white hover:bg-white/90 text-primary font-semibold px-8 py-6 text-lg rounded-full shadow-lg"
              >
                Start by Getting Your ONE Signal Free
                <ArrowRight className="ml-2 w-5 h-5" />
              </Button>
            </Link>
          </div>
          
          <Link 
            to="/auth" 
            className="text-white/90 hover:text-white transition-colors underline underline-offset-4"
          >
            Already a member? Sign in
          </Link>
        </div>
      </section>

      <Footer />

      {/* Modals */}
      <InvitationCodeModal open={codeModalOpen} onOpenChange={setCodeModalOpen} />
      <FoundHers50LoginModal open={foundHersModalOpen} onOpenChange={setFoundHersModalOpen} />
      <GiftCardRedemptionModal open={giftCardModalOpen} onOpenChange={setGiftCardModalOpen} />
    </div>
  );
};

export default IndexOptionA;
