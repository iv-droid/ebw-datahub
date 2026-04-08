import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { UniversalNavbar } from '@/components/layout/UniversalNavbar';
import LandingHeader from "@/components/landing/LandingHeader";
import HeroFindTheOne from "@/components/landing/HeroFindTheOne";
import LandingHero from "@/components/landing/LandingHero";
import LandingEcosystem from "@/components/landing/LandingEcosystem";
import LandingCTA from "@/components/landing/LandingCTA";
import Footer from "@/components/Footer";
import { WelcomePopup } from "@/components/landing/WelcomePopup";
import { ActivateSignalModal } from "@/components/landing/ActivateSignalModal";
import InvitationCodeModal from "@/components/InvitationCodeModal";
import { GiftCardRedemptionModal } from "@/components/GiftCardRedemptionModal";
import whiteBadge from "@/assets/badges/white.png";
import orangeBadge from "@/assets/badges/orange.png";
import blackBadge from "@/assets/badges/black.png";

const IndexOptionC = () => {
  const [activateModalOpen, setActivateModalOpen] = useState(false);
  const [codeModalOpen, setCodeModalOpen] = useState(false);
  const [giftCardModalOpen, setGiftCardModalOpen] = useState(false);
  
  return (
    <div className="min-h-screen bg-background">
      <UniversalNavbar />
      <WelcomePopup />
      <LandingHeader />
      <main>
        {/* Hero Section - "Find THE ONE" Animation */}
        <div className="pt-14">
          <HeroFindTheOne 
            onOpenCodeModal={() => setCodeModalOpen(true)}
            onOpenGiftCardModal={() => setGiftCardModalOpen(true)}
          />
        </div>

        {/* Value Proposition Banner */}
        <div className="bg-primary py-6 md:py-8">
          <div className="container mx-auto px-4 text-center">
            <p className="text-white text-xl md:text-2xl lg:text-3xl font-bold mb-2">
              No One Is You and That Is Your Power.
            </p>
            <p className="text-white text-sm md:text-base lg:text-lg">
              ONE delivers access to a world that has never existed before: a virtual and live all-in-one global ecosystem that meets you where you are at and helps you go and grow as far as you want to go with personalized & curated access to opportunity.
            </p>
          </div>
        </div>

        <LandingEcosystem />

        {/* How to Get Involved Section */}
        <section id="how-it-works" className="py-10 bg-secondary/30 scroll-mt-20">
          <div className="container mx-auto px-4 max-w-6xl">
            <h2 className="text-4xl md:text-5xl font-display font-bold text-foreground mb-4">
              How It Works: 3 Simple Steps
            </h2>
            <p className="font-montserrat text-sm text-muted-foreground/70 mb-2">
              Free to start. Pay for the exact capacity you &/or your team needs. No hidden fees.
            </p>
            <p className="font-montserrat text-xs text-muted-foreground/60 mb-12">
              From outside the US? Click here to learn about{' '}
              <a href="/pricing#global-accessibility" className="underline hover:text-foreground transition-colors">
                Global Accessibility (PPP Pricing)
              </a>.
            </p>
            
            <div className="grid md:grid-cols-3 gap-6">
              {/* 1. Create */}
              <div className="bg-white rounded-2xl overflow-hidden shadow-sm border border-border/50">
                <div className="h-40 bg-secondary/50 flex items-center justify-center">
                  <img src={whiteBadge} alt="Create Signal" className="w-24 h-24 object-contain" />
                </div>
                <div className="p-6">
                  <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center mb-4">
                    <span className="text-primary text-lg font-bold">1</span>
                  </div>
                  <h3 className="text-xl font-bold text-foreground mb-2">Create Your Customized ONE Signal</h3>
                  <p className="text-muted-foreground mb-4">
                    Start for FREE by Creating your ONE Signal - your customized "light switch" if you will- that allows you to become visible & participate in The ONE Network. Share a bit about yourself to get going so that opportunities for growth can be personalized to you.
                  </p>
                  <Link to="/assessment/lite" className="inline-flex items-center text-primary font-medium hover:underline">
                    Create Signal <ArrowRight className="ml-1 w-4 h-4" />
                  </Link>
                </div>
              </div>

              {/* 2. Activate */}
              <div className="bg-white rounded-2xl overflow-hidden shadow-sm border border-border/50">
                <div className="h-40 bg-secondary/50 flex items-center justify-center">
                  <img src={orangeBadge} alt="Activate Badge" className="w-24 h-24 object-contain" />
                </div>
                <div className="p-6">
                  <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center mb-4">
                    <span className="text-primary text-lg font-bold">2</span>
                  </div>
                  <h3 className="text-xl font-bold text-foreground mb-2">Turn Your ONE Signal On</h3>
                  <p className="text-muted-foreground mb-4">
                    Enter your invitation code to turn on your unique ONE Signal & Badge. Then, when you come back, you will be redirected to your personalized daily dashboard with IV as your Mentor. Here you can make strategic connections, build value, see & RSVP for events, watch your BANXX account grow and more. Get a snapshot of your dashboard in CREATE.
                  </p>
                  <button 
                    onClick={() => setActivateModalOpen(true)}
                    className="inline-flex items-center text-primary font-medium hover:underline"
                  >
                    Activate Now <ArrowRight className="ml-1 w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* 3. Amplify */}
              <div className="bg-white rounded-2xl overflow-hidden shadow-sm border border-border/50">
                <div className="h-40 bg-secondary/50 flex items-center justify-center">
                  <img src={blackBadge} alt="Black Badge" className="w-20 h-20" />
                </div>
                <div className="p-6">
                  <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center mb-4">
                    <span className="text-primary text-lg font-bold">3</span>
                  </div>
                  <h3 className="text-xl font-bold text-foreground mb-2">Amplify</h3>
                  <p className="text-muted-foreground mb-4">
                    The more value you create inside the ONE Network, the faster bigger opportunities and your BANXX account grow. Upgrade to take the Full Assessment & Get Your detailed ONE Blueprint to give you "Certified Status", Earn a Badge Color beyond Orange (Level 2 of 7) & gain deeper/wider personalization for you.
                  </p>
                  <Link to="/banxx" className="inline-flex items-center text-primary font-medium hover:underline">
                    Learn More <ArrowRight className="ml-1 w-4 h-4" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        <LandingCTA />
      </main>
      <Footer />
      
      {/* Modals */}
      <ActivateSignalModal open={activateModalOpen} onOpenChange={setActivateModalOpen} />
      <InvitationCodeModal open={codeModalOpen} onOpenChange={setCodeModalOpen} />
      <GiftCardRedemptionModal open={giftCardModalOpen} onOpenChange={setGiftCardModalOpen} />
    </div>
  );
};

export default IndexOptionC;
