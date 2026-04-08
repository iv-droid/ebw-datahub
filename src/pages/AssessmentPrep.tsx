import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Loader2 } from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { UniversalNavbar } from '@/components/layout/UniversalNavbar';
import Footer from "@/components/Footer";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";

const ASSESSMENT_PRICE_ID = 'price_1SwTo7LRbJoAZbgHTqOoIw88';

const AssessmentPrep = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const handleCheckout = async () => {
    if (!user) {
      toast.info('Please sign in to purchase the assessment');
      navigate('/auth');
      return;
    }

    setIsLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('create-checkout', {
        body: {
          priceId: ASSESSMENT_PRICE_ID,
          mode: 'payment',
          productType: 'assessment',
        },
      });

      if (error) throw error;
      if (data?.url) {
        window.location.href = data.url;
      }
    } catch (err) {
      console.error('Checkout error:', err);
      toast.error('Failed to start checkout. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <UniversalNavbar />
      
      <main className="flex-1 py-8 px-4">
        <div className="max-w-4xl mx-auto">
          {/* Back Button */}
          <Button
            variant="ghost"
            size="sm"
            className="mb-6"
            onClick={() => window.history.back()}
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>

          {/* Hero Section */}
          <div className="text-center mb-10">
            <h1 className="font-montserrat text-3xl md:text-4xl font-bold text-foreground mb-4">
              Before You Begin Your Full Assessment
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-6">
              Take a moment to review the following information to ensure you get the most out of your ONEBlueprint and ONEBadge experience.
            </p>
            <div className="bg-muted/50 border border-border rounded-lg p-6 max-w-3xl mx-auto text-left">
              <p className="text-muted-foreground leading-relaxed">
                <strong className="text-foreground">Please note—</strong> this is not a quick experience but rather an investment of your time now— to go at warp speed as you build and grow going forward. Some people complete this in 2 hours. For some they complete this in 2 hours, others, 2 days, for others it can take up to 2 weeks. You can start and stop as you go, but you <strong className="text-foreground">MUST manually save your work each time you exit</strong> for it to be saved.
              </p>
              <p className="text-muted-foreground leading-relaxed mt-4">
                This patent-pending discovery process enables us to develop a fully customized and personalized gameplay and pathway specific and unique to YOU (hence, why the word blueprint is in its name). It is an investment made by you of your time, attention and care— meant to deep dive with you to understand exactly where you are at and where you want to go.
              </p>
              <p className="text-muted-foreground leading-relaxed mt-4">
                Come back to MentorIV with any questions you have or guidance you like! We are excited and honored to make this happen with you! ❤️
              </p>
            </div>
          </div>

          {/* Accordion Section */}
          <Accordion type="single" collapsible className="space-y-4 mb-10">
            {/* What is The ONE Signal/ ONE Badge? */}
            <AccordionItem value="one-signal" className="bg-card rounded-2xl border border-border px-6">
              <AccordionTrigger className="text-lg font-semibold text-foreground hover:no-underline py-6">
                What is The ONE Signal/ ONE Badge?
              </AccordionTrigger>
              <AccordionContent className="text-muted-foreground pb-6 space-y-4">
                <p>
                  The ONE Signal is the point of singularity—a customized "light switch" if you will—that allows you to become visible when you activate in the ONE Network: A trusted global community where value creation is a natural magnet for wealth. The ONE Signal (aka your ONE Badge) is your "ticket" to get into the world of ONE. It is free to start, you earn credits the more active you are and you can upgrade at any time and pay for exactly what you need.
                </p>
                <div className="bg-muted/50 rounded-lg p-6 mt-4">
                  <h4 className="font-semibold text-foreground mb-2">The Power of ONE</h4>
                  <p className="text-sm">
                    The ONE Signal is more than an identifier—it's your key to a new global financial ecosystem. When activated, it connects you to verified opportunities, aligned capital, and a community building the future together. Create your ONE Signal.
                  </p>
                </div>
              </AccordionContent>
            </AccordionItem>

            {/* How It Works: 3 Simple Steps */}
            <AccordionItem value="how-it-works" className="bg-card rounded-2xl border border-border px-6">
              <AccordionTrigger className="text-lg font-semibold text-foreground hover:no-underline py-6">
                How It Works: 3 Simple Steps
              </AccordionTrigger>
              <AccordionContent className="pb-6">
                <div className="grid md:grid-cols-3 gap-8 pt-4">
                  <div className="text-center space-y-3">
                    <div className="w-14 h-14 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xl font-bold mx-auto">
                      1
                    </div>
                    <h4 className="font-semibold text-foreground">Answer a Few Quick Questions</h4>
                    <p className="text-sm text-muted-foreground">
                      Tell us about where you are in your journey. It's free, private, and takes under 10 minutes.
                    </p>
                  </div>
                  <div className="text-center space-y-3">
                    <div className="w-14 h-14 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xl font-bold mx-auto">
                      2
                    </div>
                    <h4 className="font-semibold text-foreground">WOW! Your IV is plugged in with Your Personalized Badge, Dashboard & Website</h4>
                    <p className="text-sm text-muted-foreground">
                      Instantly receive your ONE Signal Badge, a live personal profile site, and earn 75 BANXX credits already loaded into your wallet.
                    </p>
                  </div>
                  <div className="text-center space-y-3">
                    <div className="w-14 h-14 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xl font-bold mx-auto">
                      3
                    </div>
                    <h4 className="font-semibold text-foreground">Start Growing</h4>
                    <p className="text-sm text-muted-foreground">
                      Access the community, connect with experts, attend events, and use tools to build, grow, and earn. Upgrade anytime for your Full Blueprint and Certified Status.
                    </p>
                  </div>
                </div>
              </AccordionContent>
            </AccordionItem>

            {/* Decoding Your ONE Signal/ ONE Badge */}
            <AccordionItem value="badge-colors" className="bg-card rounded-2xl border border-border px-6">
              <AccordionTrigger className="text-lg font-semibold text-foreground hover:no-underline py-6">
                Decoding Your ONE Signal/ ONE Badge
              </AccordionTrigger>
              <AccordionContent className="text-muted-foreground pb-6 space-y-6">
                {/* Opening explanation */}
                <div className="bg-primary/5 border border-primary/20 rounded-lg p-5">
                  <p className="leading-relaxed">
                    Your Signal is also your Badge—the Badge that shows who you are, where you are from, and where you are headed. It is a visual signal that immediately creates alignment with those seeking the same type of growth and opportunity that you are. Your ONE Signal (aka your ONE Badge) comprises thousands of pieces of qualitative and quantitative data so that we can meet you exactly where you are and help you get to where you want to go. Earning your full color badge is the result of completing the Full Assessment and receiving your customized, personalized ONE Blueprint—a 40+ page strategy and gameplay for success.
                  </p>
                </div>

                {/* Badge Status Codes */}
                <div className="space-y-4">
                  <h4 className="font-semibold text-foreground text-lg">Badge Codes</h4>
                  <div className="space-y-3 bg-muted/30 rounded-lg p-4">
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
                </div>

                {/* Badge Color Meanings */}
                <div className="space-y-4">
                  <h4 className="font-semibold text-foreground text-lg">Color & Belt Variations</h4>
                  <div className="space-y-4">
                    <div className="bg-muted/30 rounded-lg p-4">
                      <h5 className="font-semibold text-foreground mb-2">ONE Color (Solid Badge)</h5>
                      <p>This signals that you are a 1st time entrepreneur. It is possible you have started companies before but not highlighting them.</p>
                    </div>
                    
                    <div className="bg-muted/30 rounded-lg p-4">
                      <h5 className="font-semibold text-foreground mb-2">Belt Variations (Striped Badge)</h5>
                      <p>A colored belt across your badge indicates you're a repeat entrepreneur. The highest level of achievement you have had is the background color and your current venture is the belt color.</p>
                    </div>
                    
                    <div className="bg-muted/30 rounded-lg p-4">
                      <h5 className="font-semibold text-foreground mb-2">Black Belt</h5>
                      <p>When you see a black belt, this means former corporate executive ($10M+ P&L) now building a first venture.</p>
                    </div>
                  </div>
                </div>

                {/* Badge Images */}
                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4 pt-4">
                  <div className="text-center">
                    <img src="https://hub.ebw.one/badges/white.png" alt="White Badge" className="w-16 h-16 mx-auto mb-2" />
                    <p className="font-semibold text-sm">White</p>
                    <p className="text-xs text-muted-foreground">Level 1</p>
                  </div>
                  <div className="text-center">
                    <img src="https://hub.ebw.one/badges/orange.png" alt="Orange Badge" className="w-16 h-16 mx-auto mb-2" />
                    <p className="font-semibold text-sm">Orange</p>
                    <p className="text-xs text-muted-foreground">Level 2</p>
                  </div>
                  <div className="text-center">
                    <img src="https://hub.ebw.one/badges/yellow.png" alt="Yellow Badge" className="w-16 h-16 mx-auto mb-2" />
                    <p className="font-semibold text-sm">Yellow</p>
                    <p className="text-xs text-muted-foreground">Level 3</p>
                  </div>
                  <div className="text-center">
                    <img src="https://hub.ebw.one/badges/green.png" alt="Green Badge" className="w-16 h-16 mx-auto mb-2" />
                    <p className="font-semibold text-sm">Green</p>
                    <p className="text-xs text-muted-foreground">Level 4</p>
                  </div>
                  <div className="text-center">
                    <img src="https://hub.ebw.one/badges/teal.png" alt="Blue Badge" className="w-16 h-16 mx-auto mb-2" />
                    <p className="font-semibold text-sm">Blue</p>
                    <p className="text-xs text-muted-foreground">Level 5</p>
                  </div>
                  <div className="text-center">
                    <img src="https://hub.ebw.one/badges/purple.png" alt="Purple Badge" className="w-16 h-16 mx-auto mb-2" />
                    <p className="font-semibold text-sm">Purple</p>
                    <p className="text-xs text-muted-foreground">Level 6</p>
                  </div>
                  <div className="text-center">
                    <img src="https://hub.ebw.one/badges/black.png" alt="Black Badge" className="w-16 h-16 mx-auto mb-2" />
                    <p className="font-semibold text-sm">Black</p>
                    <p className="text-xs text-muted-foreground">Level 7</p>
                  </div>
                </div>

                {/* ONE University connection */}
                <div className="bg-muted/50 border border-border rounded-lg p-4 mt-2">
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    The 7 Levels are the 7-Step ABRIDGE to Making the Impossible Possible learning system that make up The ONE University. The ONE University is a proven 7-step pathway to start, grow, scale (and exit as you choose) successful ventures. <span className="italic">(Members can find it on your dashboard in Create)</span>
                  </p>
                </div>
              </AccordionContent>
            </AccordionItem>

            {/* Why You Need a ONE Signal */}
            <AccordionItem value="why-one-signal" className="bg-card rounded-2xl border border-border px-6">
              <AccordionTrigger className="text-lg font-semibold text-foreground hover:no-underline py-6">
                Why You Need a ONE Signal
              </AccordionTrigger>
              <AccordionContent className="text-muted-foreground pb-6 space-y-6">
                <Accordion type="single" collapsible className="space-y-3">
                  <AccordionItem value="origin" className="bg-muted/30 rounded-xl border border-border px-4">
                    <AccordionTrigger className="text-base font-semibold text-foreground hover:no-underline py-4 hover:text-primary">
                      The Origin Story & Our Promise
                    </AccordionTrigger>
                    <AccordionContent className="text-muted-foreground pb-4 leading-relaxed">
                      The ONE Network was created as both a calling and a promise our Founder Ingrid Vanderveldt (affectionately known as IV and/or Big Red) made to the mentors who backed her early on—self-made leaders who started small, some with nothing at all, and who became world-renowned leaders through hard work, relationships, and value creation rooted in integrity.
                      <br /><br />
                      Knowing how rare access to the right networks and opportunities truly is—especially for women—their only request of IV was simple: "Give what you've learned back to as many people as you can." That promise is what led to EBW and The ONE Network you see today. (<Link to="/about-us" className="text-primary hover:underline">Read more about her story.</Link>)
                    </AccordionContent>
                  </AccordionItem>

                  <AccordionItem value="activation" className="bg-muted/30 rounded-xl border border-border px-4">
                    <AccordionTrigger className="text-base font-semibold text-foreground hover:no-underline py-4 hover:text-primary">
                      Getting Started & Activation
                    </AccordionTrigger>
                    <AccordionContent className="text-muted-foreground pb-4 leading-relaxed">
                      Creating your ONE Signal (also known as your ONE Badge) is free and begins by telling us a bit about yourself—a process that takes less than five minutes (<Link to="/assessment" className="text-primary hover:underline">start here</Link>). Once completed, your ONE Signal is created, but it must be activated.
                      <br /><br />
                      Activation happens through an invitation, which you may receive from an EBW Ambassador or the ONE Founders team. If you haven't received one, you can easily request it. This invitation-based approach ensures every member enters with at least one meaningful connection from day one.
                    </AccordionContent>
                  </AccordionItem>

                  <AccordionItem value="dashboard" className="bg-muted/30 rounded-xl border border-border px-4">
                    <AccordionTrigger className="text-base font-semibold text-foreground hover:no-underline py-4 hover:text-primary">
                      Create Inside Your Personalized ONELOVE Dashboard
                    </AccordionTrigger>
                    <AccordionContent className="text-muted-foreground pb-4 leading-relaxed">
                      That turns on once you activate your ONE Signal. The command center where you will find the freedom to explore the ecosystem—joining groups, creating your own, and charting your own path.
                      <br /><br />
                      Your journey is supported by Mentor IV, your 24/7 personalized mentor and guide. Think of it as having your own personal executive assistant keeping things organized and prioritized to support your growth every day.
                    </AccordionContent>
                  </AccordionItem>

                  <AccordionItem value="earning-banxx" className="bg-muted/30 rounded-xl border border-border px-4">
                    <AccordionTrigger className="text-base font-semibold text-foreground hover:no-underline py-4 hover:text-primary">
                      Earning BANXX Credits
                    </AccordionTrigger>
                    <AccordionContent className="text-muted-foreground pb-4 leading-relaxed">
                      As a ONE Badge holder, you begin earning BANXX credits from day one. Meaningful actions—participation, contribution, and inviting others—are how credits are earned.
                      <br /><br />
                      These credits can be applied toward purchases, masterclasses, one-on-one mentorship calls, in-person events, membership upgrades, and more.
                    </AccordionContent>
                  </AccordionItem>

                  <AccordionItem value="values" className="bg-muted/30 rounded-xl border border-border px-4">
                    <AccordionTrigger className="text-base font-semibold text-foreground hover:no-underline py-4 hover:text-primary">
                      Our Values & Guidelines
                    </AccordionTrigger>
                    <AccordionContent className="text-muted-foreground pb-4 leading-relaxed">
                      The ONE Network operates on transparency, integrity, authenticity, and mutual appreciation. While we actively encourage wealth creation, we are intentionally not extractive and never money-first. We believe that value creation is a natural magnet for wealth.
                      <br /><br />
                      Please note: The ONE Network operates under clear community guidelines. Failure to uphold these standards may result in removal from the network.
                      <br /><br />
                      Everything is backed by the <Link to="/promise" className="text-primary hover:underline">EBWONE Promise</Link>.
                    </AccordionContent>
                  </AccordionItem>

                  <AccordionItem value="about-ebwone" className="bg-muted/30 rounded-xl border border-border px-4">
                    <AccordionTrigger className="text-base font-semibold text-foreground hover:no-underline py-4 hover:text-primary">
                      About EBWONE
                    </AccordionTrigger>
                    <AccordionContent className="text-muted-foreground pb-4 leading-relaxed">
                      Open to all, EBWONE is the team behind Empowering a Billion Women (EBW). We are led by The #1 ranked global superconnector (Fast Company) and ranked one of Oprah's Top 100 Global Leaders.
                      <br /><br />
                      <Link to="/about-us" className="text-primary hover:underline">Learn more about us →</Link>
                    </AccordionContent>
                  </AccordionItem>
                </Accordion>
              </AccordionContent>
            </AccordionItem>
          </Accordion>

          {/* CTA Section */}
          <div className="bg-orange-50 border border-orange-100 rounded-2xl p-8 shadow-lg">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
              <div className="space-y-3">
                <h3 className="font-montserrat text-2xl md:text-3xl font-bold text-foreground">
                  Full Assessment & ONEBlueprint
                </h3>
                <p className="text-muted-foreground text-lg">
                  Purchase à la carte for <span className="font-bold text-primary">$197</span>, or pay upfront with a membership and your monthly fees reduce accordingly.
                </p>
                <Link 
                  to="/pricing" 
                  className="inline-flex items-center gap-2 text-primary hover:text-primary/80 font-medium text-sm"
                >
                  <span className="text-lg">📊</span>
                  Show me what my monthly fee will be
                </Link>
              </div>
              <div className="flex flex-col sm:flex-row gap-3 shrink-0">
                <Button
                  variant="outline"
                  size="lg"
                  className="border-foreground/20 hover:bg-muted"
                  asChild
                >
                  <Link to="/about-us">
                    Learn More
                    <ArrowLeft className="w-4 h-4 ml-2 rotate-180" />
                  </Link>
                </Button>
                <Button
                  size="lg"
                  className="bg-primary hover:bg-primary/90 text-primary-foreground font-semibold shadow-lg"
                  onClick={handleCheckout}
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Processing...
                    </>
                  ) : (
                    'Get Assessment — $197'
                  )}
                </Button>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default AssessmentPrep;
