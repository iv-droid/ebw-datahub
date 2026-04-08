import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useSafeBackNavigation } from '@/hooks/useSafeBackNavigation';
import { Button } from "@/components/ui/button";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { UniversalNavbar } from '@/components/layout/UniversalNavbar';
import Footer from "@/components/Footer";
import OneSignal from "@/components/OneSignal";
import { ArrowLeft, ChevronDown, ArrowRight } from "lucide-react";
import starryBackground from "@/assets/starry-background.jpg";
import oneBadge from "@/assets/one-badge.png";

const GetStarted = () => {
  const navigate = useNavigate();
  const handleBack = useSafeBackNavigation();
  
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);
  
  const scrollToContent = () => {
    document.getElementById('learn-more')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-[hsl(222,47%,6%)] text-white overflow-hidden">
      <UniversalNavbar />
      
      {/* Starry Background with subtle animation */}
      <div className="fixed inset-0 z-0">
        <img 
          src={starryBackground} 
          alt="" 
          className="w-full h-full object-cover animate-slow-zoom"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[hsl(222,47%,6%)]/30 via-transparent to-[hsl(222,47%,6%)]" />
      </div>

      {/* Twinkling stars overlay */}
      <div className="stars-overlay z-[1]" />

      {/* Hero Section */}
      <section className="relative z-10 min-h-screen flex flex-col items-center justify-center px-4 py-20">
        <div className="max-w-4xl mx-auto text-center animate-fade-up">
          {/* Back Button */}
          <div className="absolute top-24 left-4 md:left-8">
            <Button 
              variant="ghost" 
              onClick={handleBack}
              className="gap-2 text-gray-300 hover:text-white hover:bg-white/10"
            >
              <ArrowLeft className="h-4 w-4" />
              Back
            </Button>
          </div>
          
          {/* ONE Badge */}
          <div className="mb-8 animate-subtle-float">
            <OneSignal size="lg" />
          </div>

          <h1 className="font-playfair text-5xl md:text-6xl lg:text-7xl font-bold mb-8 text-gradient-gold">
            The ONE Signal
          </h1>

          <p className="font-montserrat text-lg md:text-xl text-gray-300 mb-10 max-w-3xl mx-auto leading-relaxed">
            The ONE Signal is the point of singularity—a customized "light switch" if you will—that allows you to become visible when you activate in the ONE Network: A trusted global community where value creation is a natural magnet for wealth. The ONE Signal (aka your ONE Badge) is your "ticket" to get into the world of ONE. It is free to start, you earn credits the more active you are and you can upgrade at any time and pay for exactly what you need.
          </p>

          <Button 
            asChild 
            size="lg" 
            className="bg-gradient-to-r from-[hsl(25,90%,50%)] to-[hsl(30,95%,55%)] hover:from-[hsl(25,90%,55%)] hover:to-[hsl(30,95%,60%)] text-white font-montserrat font-semibold px-8 py-6 text-lg rounded-full shadow-[0_0_30px_rgba(255,140,50,0.4)] mb-10"
          >
            <Link to="/assessment/lite">
              Create Your ONE Signal
              <ArrowRight className="ml-2 h-5 w-5" />
            </Link>
          </Button>

          <button 
            onClick={scrollToContent}
            className="w-full flex flex-col items-center text-gray-400 hover:text-white transition-colors cursor-pointer"
          >
            <span className="font-montserrat text-sm mb-2 text-center">To learn more about the powerful ONE Signal please scroll down</span>
            <ChevronDown className="h-6 w-6 animate-bounce" />
          </button>
        </div>
      </section>

      {/* Learn More Section */}
      <section id="learn-more" className="relative z-10 py-20 bg-[hsl(222,47%,8%)]/90">
        <div className="container max-w-4xl mx-auto px-4">
          <h2 className="font-playfair text-4xl md:text-5xl font-bold text-center mb-8 text-gradient-gold">
            The Power of ONE
          </h2>
          <p className="font-montserrat text-lg text-gray-300 text-center max-w-3xl mx-auto leading-relaxed">
            The ONE Signal is more than an identifier—it's your key to a new global financial ecosystem. When activated, it connects you to verified opportunities, aligned capital, and a community building the future together.
          </p>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="relative z-10 py-20 bg-[hsl(222,47%,6%)]/95">
        <div className="container max-w-5xl mx-auto px-4">
          <h2 className="font-playfair text-4xl font-bold text-center mb-16 text-white">
            How It Works
          </h2>

          <div className="grid md:grid-cols-3 gap-8">
            {/* Step 1 - ONE Badge with ripple effect */}
            <div className="text-center">
              <div className="w-24 h-24 mx-auto mb-6 flex items-center justify-center">
                <OneSignal size="lg" />
              </div>
              <h3 className="font-montserrat text-xl font-bold text-white mb-3">Create</h3>
              <p className="font-montserrat text-gray-400">
                Start for Free and create your customized "light switch"— Your unique ONE Signal
              </p>
            </div>

            {/* Step 2 */}
            <div className="text-center">
              <div className="w-20 h-20 mx-auto mb-6 bg-gradient-to-br from-[hsl(25,90%,50%)] to-[hsl(30,95%,60%)] rounded-full flex items-center justify-center shadow-[0_0_30px_rgba(255,140,50,0.3)]">
                <span className="font-montserrat text-3xl font-bold text-white">2</span>
              </div>
              <h3 className="font-montserrat text-xl font-bold text-white mb-3">Activate</h3>
              <p className="font-montserrat text-gray-400">
                Enter your invitation code to activate your unique ONE Signal, build value and start watching your BANXX account grow
              </p>
            </div>

            {/* Step 3 */}
            <div className="text-center">
              <div className="w-20 h-20 mx-auto mb-6 bg-gradient-to-br from-[hsl(25,90%,50%)] to-[hsl(30,95%,60%)] rounded-full flex items-center justify-center shadow-[0_0_30px_rgba(255,140,50,0.3)]">
                <span className="font-montserrat text-3xl font-bold text-white">3</span>
              </div>
              <h3 className="font-montserrat text-xl font-bold text-white mb-3">Amplify</h3>
              <p className="font-montserrat text-gray-400">
                The more value you create inside the ONE Network, the faster bigger opportunities and your BANXX account grow. Upgrade to take the Full Assessment & Get Your detailed ONE Blueprint to give you "Certified Status", Earn a Badge Color beyond Orange (Level 2 of 7) & gain deeper/wider personalization for you.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Learn More - Accordion Section */}
      <section className="relative z-10 py-20 bg-[hsl(222,47%,8%)]/90">
        <div className="container max-w-4xl mx-auto px-4">
          <h2 className="font-playfair text-4xl font-bold text-center mb-4 text-white">
            Why You Need a ONE Signal
          </h2>
          <p className="font-montserrat text-gray-400 text-center mb-12">
            Click to explore each topic
          </p>

          <Accordion type="single" collapsible className="space-y-4">
            <AccordionItem value="origin" className="border border-[hsl(222,30%,20%)] rounded-xl bg-[hsl(222,47%,10%)]/80 px-6 overflow-hidden">
              <AccordionTrigger className="font-montserrat text-lg font-semibold text-white hover:text-[hsl(25,90%,55%)] py-6 hover:no-underline">
                The Origin Story & Our Promise
              </AccordionTrigger>
              <AccordionContent className="font-montserrat text-gray-300 pb-6 leading-relaxed">
                The ONE Network was created as both a calling and a promise our Founder Ingrid Vanderveldt (affectionately known as IV and/or Big Red) made to the mentors who backed her early on—self-made leaders who started small, some with nothing at all, and who became world-renowned leaders through hard work, relationships, and value creation rooted in integrity.
                <br /><br />
                Knowing how rare access to the right networks and opportunities truly is—especially for women—their only request of IV was simple: "Give what you've learned back to as many people as you can." That promise is what led to EBW and The ONE Network you see today. (<Link to="/about-us" className="text-[hsl(25,90%,55%)] hover:underline">Read more about her story.</Link>)
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="activation" className="border border-[hsl(222,30%,20%)] rounded-xl bg-[hsl(222,47%,10%)]/80 px-6 overflow-hidden">
              <AccordionTrigger className="font-montserrat text-lg font-semibold text-white hover:text-[hsl(25,90%,55%)] py-6 hover:no-underline">
                Getting Started & Activation
              </AccordionTrigger>
              <AccordionContent className="font-montserrat text-gray-300 pb-6 leading-relaxed">
                Creating your ONE Signal (also known as your ONE Badge) is free and begins by telling us a bit about yourself—a process that takes less than five minutes (<Link to="/assessment" className="text-[hsl(25,90%,55%)] hover:underline">start here</Link>). Once completed, your ONE Signal is created, but it must be activated.
                <br /><br />
                Activation happens through an invitation, which you may receive from an EBW Ambassador or the ONE Founders team. If you haven't received one, you can easily request it. This invitation-based approach ensures every member enters with at least one meaningful connection from day one.
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="dashboard" className="border border-[hsl(222,30%,20%)] rounded-xl bg-[hsl(222,47%,10%)]/80 px-6 overflow-hidden">
              <AccordionTrigger className="font-montserrat text-lg font-semibold text-white hover:text-[hsl(25,90%,55%)] py-6 hover:no-underline">
                Create Inside Your Personalized ONELOVE Dashboard
              </AccordionTrigger>
              <AccordionContent className="font-montserrat text-gray-300 pb-6 leading-relaxed">
                That turns on once you activate your ONE Signal. The command center where you will find the freedom to explore the ecosystem—joining groups, creating your own, and charting your own path.
                <br /><br />
                Your journey is supported by Mentor IV, your 24/7 personalized mentor and guide. Think of it as having your own personal executive assistant keeping things organized and prioritized to support your growth every day.
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="banxx" className="border border-[hsl(222,30%,20%)] rounded-xl bg-[hsl(222,47%,10%)]/80 px-6 overflow-hidden">
              <AccordionTrigger className="font-montserrat text-lg font-semibold text-white hover:text-[hsl(25,90%,55%)] py-6 hover:no-underline">
                Earning BANXX Credits
              </AccordionTrigger>
              <AccordionContent className="font-montserrat text-gray-300 pb-6 leading-relaxed">
                As a ONE Badge holder, you begin earning BANXX credits from day one. Meaningful actions—participation, contribution, and inviting others—are how credits are earned.
                <br /><br />
                These credits can be applied toward purchases, masterclasses, one-on-one mentorship calls, in-person events, membership upgrades, and more.
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="values" className="border border-[hsl(222,30%,20%)] rounded-xl bg-[hsl(222,47%,10%)]/80 px-6 overflow-hidden">
              <AccordionTrigger className="font-montserrat text-lg font-semibold text-white hover:text-[hsl(25,90%,55%)] py-6 hover:no-underline">
                Our Values & Guidelines
              </AccordionTrigger>
              <AccordionContent className="font-montserrat text-gray-300 pb-6 leading-relaxed">
                The ONE Network operates on transparency, integrity, authenticity, and mutual appreciation. While we actively encourage wealth creation, we are intentionally not extractive and never money-first. We believe that value creation is a natural magnet for wealth.
                <br /><br />
                Please note: The ONE Network operates under clear community guidelines. Failure to uphold these standards may result in removal from the network.
                <br /><br />
                Everything is backed by the <Link to="/promise" className="text-[hsl(25,90%,55%)] hover:underline">EBWONE Promise</Link>.
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="about" className="border border-[hsl(222,30%,20%)] rounded-xl bg-[hsl(222,47%,10%)]/80 px-6 overflow-hidden">
              <AccordionTrigger className="font-montserrat text-lg font-semibold text-white hover:text-[hsl(25,90%,55%)] py-6 hover:no-underline">
                About EBWONE
              </AccordionTrigger>
              <AccordionContent className="font-montserrat text-gray-300 pb-6 leading-relaxed">
                Open to all, EBWONE is the team behind Empowering a Billion Women (EBW). We are led by The #1 ranked global superconnector (Fast Company) and ranked one of Oprah's Top 100 Global Leaders.
                <br /><br />
                <Link to="/about-us" className="text-[hsl(25,90%,55%)] hover:underline">Learn more about us →</Link>
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </div>
      </section>

      {/* Secondary CTA Section */}
      <section className="relative z-10 py-20 bg-gradient-to-b from-[hsl(222,47%,8%)]/90 to-[hsl(222,47%,6%)]">
        <div className="container max-w-4xl mx-auto px-4 text-center">
          <Button 
            asChild 
            size="lg" 
            className="bg-gradient-to-r from-[hsl(25,90%,50%)] to-[hsl(30,95%,55%)] hover:from-[hsl(25,90%,55%)] hover:to-[hsl(30,95%,60%)] text-white font-montserrat font-semibold px-10 py-6 text-lg rounded-full shadow-[0_0_30px_rgba(255,140,50,0.4)]"
          >
            <Link to="/assessment/lite">
              Create Your ONE Signal
              <ArrowRight className="ml-2 h-5 w-5" />
            </Link>
          </Button>
        </div>
      </section>

      <Footer variant="dark" />
    </div>
  );
};

export default GetStarted;
