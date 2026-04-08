import { useState } from "react";
import { Link } from "react-router-dom";
import { UniversalNavbar } from '@/components/layout/UniversalNavbar';
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { ArrowRight, Check } from "lucide-react";
import GetStartedModal from "@/components/home/GetStartedModal";

const HowItWorks = () => {
  const [getStartedOpen, setGetStartedOpen] = useState(false);
  return (
    <div className="min-h-screen bg-background text-foreground font-sans">
      <UniversalNavbar />

      {/* Hero */}
      <section className="pt-24 pb-16 md:pt-32 md:pb-24 bg-gradient-to-b from-muted/30 to-background">
        <div className="container mx-auto px-4 max-w-3xl text-center">
          <p className="text-sm font-medium text-primary mb-4 tracking-wide">From where you are → to where you want to go</p>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-display font-bold mb-4 text-foreground">
            Clarity. Align. Grow.
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-2">
            Three steps. One system. Real outcomes—businesses built, income generated, capital accessed, contracts secured.
          </p>
          <p className="text-sm text-muted-foreground max-w-xl mx-auto">
            No guesswork. No wasted time. Just progress.
          </p>
          <Button size="lg" className="rounded-full px-8 py-6 gap-2 text-base mt-8" onClick={() => setGetStartedOpen(true)}>
            Start by Getting Your ONE Signal Free
            <ArrowRight className="w-4 h-4" />
          </Button>
        </div>
      </section>

      {/* Steps */}
      <section className="py-16 md:py-24 bg-background">
        <div className="container mx-auto px-4 max-w-4xl">
          <div className="space-y-16">
            {/* Step 1 — Clarity */}
            <div className="flex flex-col md:flex-row gap-8 items-start">
              <div className="w-16 h-16 rounded-full bg-primary text-primary-foreground font-bold text-2xl flex items-center justify-center flex-shrink-0">
                1
              </div>
              <div>
                <h2 className="text-2xl font-semibold text-foreground mb-1">
                  Clarity
                </h2>
                <p className="text-sm font-medium text-primary mb-3">Understand exactly where you are right now</p>
                <p className="text-muted-foreground leading-relaxed mb-4">
                  Have a virtual coffee with IV and tell her about where you are in your journey. In under 10 minutes, you'll get your ONE Signal—a personalized snapshot of your skills, business readiness, and growth potential. It's completely free, 100% private, and sets the foundation for everything that follows.
                </p>
                <ul className="space-y-2">
                  {["Completely free — no credit card required", "100% private and confidential", "Takes under 10 minutes", "Instantly earn your ONE Signal Badge"].map((item, i) => (
                    <li key={i} className="flex items-center gap-2 text-muted-foreground">
                      <Check className="w-4 h-4 text-primary" />
                      {item}
                    </li>
                  ))}
                </ul>
                <div className="mt-6">
                  <Button className="gap-2 rounded-full" onClick={() => setGetStartedOpen(true)}>
                    Start Your Diagnosis Free ☕
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </div>

            {/* Step 2 — Align */}
            <div className="flex flex-col md:flex-row gap-8 items-start">
              <div className="w-16 h-16 rounded-full bg-primary text-primary-foreground font-bold text-2xl flex items-center justify-center flex-shrink-0">
                2
              </div>
              <div>
                <h2 className="text-2xl font-semibold text-foreground mb-1">
                  Align
                </h2>
                <p className="text-sm font-medium text-primary mb-3">Get a personalized roadmap matched to your goals</p>
                <p className="text-muted-foreground leading-relaxed mb-4">
                  Instantly receive your ONE Signal Badge, a live personal profile site, your AI-powered Dashboard, and 75 BANXX credits loaded into your wallet. Your personalized roadmap aligns your goals, strengths, and the right opportunities—so you know exactly what to do next.
                </p>
                <ul className="space-y-2">
                  {["Live personal website — ready to share", "75 BANXX credits to use across the network", "Personal dashboard with AI mentor (Mentor IV)", "Personalized growth roadmap aligned to your stage"].map((item, i) => (
                    <li key={i} className="flex items-center gap-2 text-muted-foreground">
                      <Check className="w-4 h-4 text-primary" />
                      {item}
                    </li>
                  ))}
                </ul>
                <p className="mt-4 text-sm text-muted-foreground">
                  Your daily guidance with IV lives in your personalized dashboard.{" "}
                  <Link to="/sample-dashboard" className="text-primary underline underline-offset-4 font-semibold hover:text-foreground transition-colors">
                    See a Sample Dashboard here →
                  </Link>
                </p>
              </div>
            </div>

            {/* Step 3 — Grow */}
            <div className="flex flex-col md:flex-row gap-8 items-start">
              <div className="w-16 h-16 rounded-full bg-primary text-primary-foreground font-bold text-2xl flex items-center justify-center flex-shrink-0">
                3
              </div>
              <div>
                <h2 className="text-2xl font-semibold text-foreground mb-1">
                  Grow
                </h2>
                <p className="text-sm font-medium text-primary mb-3">Execute daily with guidance, community, and real-world access</p>
                <p className="text-muted-foreground leading-relaxed mb-4">
                  Build your business, generate income, and access capital AND contracts. Connect with experts, attend events, and leverage tools designed to help you scale. Earn BANXX as you grow—whether you spend money or not. Go as far and as fast as you choose.
                </p>
                <ul className="space-y-2">
                  {["AI-powered daily execution system", "Global community + accountability", "Capital AND contract access pathways", "Earn BANXX as you grow and engage"].map((item, i) => (
                    <li key={i} className="flex items-center gap-2 text-muted-foreground">
                      <Check className="w-4 h-4 text-primary" />
                      {item}
                    </li>
                  ))}
                </ul>
                <p className="mt-4 text-sm text-muted-foreground">
                  Everything lives in your personalized Dashboard.{" "}
                  <Link to="/sample-dashboard" className="text-primary underline underline-offset-4 font-semibold hover:text-foreground transition-colors">
                    Explore everything from there →
                  </Link>
                </p>
              </div>
            </div>
          </div>

          <div className="text-center mt-16 p-8 bg-muted/30 rounded-2xl">
            <p className="text-lg text-foreground font-bold mb-2">
              This is about learning—and building.
            </p>
            <p className="text-muted-foreground">
              Learning the playbook we were never given, and applying it in real time to grow. You build and grow within the ecosystem—and it grows with you as you scale.
            </p>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 md:py-24 bg-primary">
        <div className="container mx-auto px-4 max-w-3xl text-center">
          <h2 className="text-2xl md:text-3xl font-display font-bold mb-4 text-primary-foreground">
            You're closer than you think.
          </h2>
          <p className="text-primary-foreground/80 mb-6">The tools exist. The network is here. The opportunity is real. Now it's your move.</p>
          
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-6">
            <Button 
              size="lg" 
              className="bg-primary-foreground hover:bg-primary-foreground/90 text-primary font-semibold px-8 py-6 text-lg rounded-full shadow-lg"
              onClick={() => setGetStartedOpen(true)}
            >
              Start by Getting Your ONE Signal Free
              <ArrowRight className="ml-2 w-5 h-5" />
            </Button>
          </div>
          
          <Link 
            to="/auth" 
            className="text-primary-foreground/70 hover:text-primary-foreground transition-colors underline underline-offset-4"
          >
            Already a member? Sign in
          </Link>
        </div>
      </section>

      <Footer />
      <GetStartedModal open={getStartedOpen} onOpenChange={setGetStartedOpen} />
    </div>
  );
};

export default HowItWorks;
