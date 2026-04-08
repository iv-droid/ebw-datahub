import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useSafeBackNavigation } from '@/hooks/useSafeBackNavigation';
import { 
  ChevronDown, 
  ChevronLeft, 
  Tv, 
  Users, 
  Shield, 
  Star, 
  CheckCircle2,
  Clock,
  DollarSign,
  Handshake,
  Globe,
  ArrowRight,
  ArrowDown,
  Play,
  Calendar
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { UniversalNavbar } from '@/components/layout/UniversalNavbar';
import { Footer } from "@/components/community/Footer";
import { ScrollToTopButton } from "@/components/ui/scroll-to-top-button";
import { useAuth } from "@/hooks/useAuth";
import { ShowRequestForm } from "@/components/onetv/ShowRequestForm";
import { ListingHostingSelection } from "@/components/onetv/ListingHostingSelection";
// MembershipGate removed — page is now publicly browsable, auth required only for actions
import onetvHeroBg from "@/assets/onetv-hero-bg.jpeg";
import onetvHero2 from "@/assets/onetv-hero-2.jpeg";
import onetvHero3 from "@/assets/onetv-hero-3.jpeg";
import onetvHero4 from "@/assets/onetv-hero-4.jpeg";

// Hero carousel images
const HERO_IMAGES = [
  { src: onetvHeroBg, position: '70% center' },
  { src: onetvHero2, position: 'center center' },
  { src: onetvHero3, position: 'center center' },
  { src: onetvHero4, position: 'center center' },
];

const OnetvOneboard = () => {
  const navigate = useNavigate();
  const handleBack = useSafeBackNavigation();
  const { user } = useAuth();
  const [openSections, setOpenSections] = useState<string[]>([]);
  const [wantsToList, setWantsToList] = useState<boolean | null>(null);
  const [wantsToHost, setWantsToHost] = useState<boolean | null>(null);
  const [showRequestForm, setShowRequestForm] = useState(false);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  // Hero carousel auto-rotate
  useEffect(() => {
    if (HERO_IMAGES.length <= 1) return;
    const interval = setInterval(() => {
      setCurrentImageIndex((prev) => (prev + 1) % HERO_IMAGES.length);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  const toggleSection = (sectionId: string) => {
    setOpenSections(prev => 
      prev.includes(sectionId) 
        ? prev.filter(id => id !== sectionId)
        : [...prev, sectionId]
    );
  };

  const handleListingChoice = (choice: boolean) => {
    setWantsToList(choice);
    if (!choice) {
      setWantsToHost(false);
    }
  };

  const handleHostingChoice = (choice: boolean) => {
    setWantsToHost(choice);
    if (choice && wantsToList) {
      setShowRequestForm(true);
    }
  };

  const handleGetStarted = () => {
    if (!user) {
      navigate('/auth');
    } else {
      document.getElementById('get-started-section')?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const collapsibleSections = [
    {
      id: "why-exists",
      title: "Why This Exists",
      content: `ONETV and The ONE Board were created to turn learning into trust and trust into action—with EBW.ONE serving as your partner, amplifier, and advocate.

This is not a passive directory.
This is a system designed to help you connect, collaborate, invest, hire, teach, and grow—globally and intentionally.`
    },
    {
      id: "what-onetv",
      title: "What ONETV Is",
      content: `ONETV is EBW.ONE's live and on-demand channel where you can:

• Host expert-led sessions
• Share what you have learned
• Teach what works
• Create value at scale

If you have experience, insight, or perspective that can help others grow—ONETV gives you the stage to do so.`
    },
    {
      id: "what-oneboard",
      title: "What The ONE Board Is",
      content: `The ONE Board is where connection becomes opportunity.

It allows you to:

• Discover people you want to work with
• Be discovered by those seeking what you offer
• Understand exactly who you are engaging with
• Move forward with clarity, transparency, and confidence

Whether you are offering expertise or seeking it—this is your entry point.`
    },
    {
      id: "how-onetv-works",
      title: "How ONETV Works",
      content: `1. Host a One-Hour Session (If You Choose)
You can select a time slot to host an ONETV session via live video, Zoom, or another approved format.

2. Deliver Value by Sharing What You Have Learned
As a ONE Expert Host, you deliver value by sharing what you have learned through your experience, leadership, business, or venture—creating real, actionable growth for others. You do not need to be "famous." You simply need to be willing to share what you know.

3. Make Your Offers Visible—Transparently
During your session, viewers see opportunities to hire you, work with you, or purchase from you. Everything is visible, ethical, and aligned with the value you deliver.

4. Share a Special Opportunity
At the end of your session, you may offer a special opportunity exclusively to those who attended.

5. Direct Connections Back to You
Your session links directly back to your ONE Board profile, your Builder page, your offers and listings.

Note: All shows are recorded and added to your ONEBoard profile listings for others to watch and listen to anytime.`
    },
    {
      id: "one-badge",
      title: "Your ONE Badge: How Others Instantly Understand You",
      content: `When you list on The ONE Board, your ONE Badge immediately communicates who you are, where you are, and how ready you are.

Official Member
Signals that you are an official member of The ONE Network—backed by the EBW Guarantee and Promise.

Certified Member
Signals that you have completed the Full Assessment, received your ONE Blueprint, and earned Badge Certification. This tells others that you are invested, intentional, and serious about your growth path—and lowers perceived risk.

Verified Member
Signals that you have submitted financials and that ONE has verified your badge level. This dramatically increases confidence for buyers, partners, and investors who want deeper engagement with you.`
    },
    {
      id: "ebw-advocates",
      title: "EBW Advocates",
      content: `Every interaction inside The ONE Network is supported by the EBW Guarantee and Promise.

This allows EBW.ONE to:
• Advocate on your behalf
• Reduce hesitation others may feel
• Help you overcome barriers tied to size, geography, or stage

You are not alone inside this system.`
    },
    {
      id: "accountability",
      title: "Accountability That Protects You",
      content: `You benefit from a two-way rating system:

• You rate those you work with
• They rate their experience with you

Low-quality behavior is removed—on all sides.
This protects you, your time, and your reputation.`
    },
    {
      id: "new-way-connect",
      title: "A New Way to Connect—Without Cold Calls",
      content: `This system was built to replace cold outreach with intentional, value-respecting engagement.

If you are a corporate leader seeking innovators, an investor looking for aligned founders, a policymaker or philanthropist seeking on-the-ground leaders, or an entrepreneur seeking guidance or capital—you now have a proactive pathway.

Instead of chasing introductions or asking for "just a coffee," you can:
• Find the right people
• Understand their badge and readiness
• Purchase 15–60 minutes of focused time
• Engage with clarity and mutual respect

The ONE Network supports real-time, proactive recommendations—based on your ONE Badge, your stated preferences, and alignment and opportunity fit. This is where the real magic happens.`
    },
    {
      id: "how-you-earn",
      title: "How You Earn: Cash, BANXX, or Both",
      content: `You control how you list and earn:
• Cash
• BANXX credits
• Or a combination of both

You set:
• Your price
• Your terms
• Your structure

This makes it possible for you—and others anywhere in the world—to participate fully.`
    },
    {
      id: "business-model",
      title: "The Business Model—Aligned With You",
      content: `There is no upfront fee to list.

EBW.ONE earns a 20% service and processing fee only when transactions occur—for:
• Platform infrastructure
• Processing and compliance
• Verification and trust systems
• Advocacy and amplification

EBW.ONE succeeds when you succeed.`
    }
  ];

  // OnetvPreview removed — page is now fully public for browsing

  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-orange-50">
      <UniversalNavbar />
      
      {/* Hero Section with Background Image Carousel */}
      <section className="relative min-h-[50vh] overflow-hidden pt-16">
        {/* Background Image Carousel - full color, brightened */}
        {HERO_IMAGES.map((image, index) => (
          <div 
            key={index}
            className={`absolute inset-0 bg-cover transition-opacity duration-1000 ${
              index === currentImageIndex ? 'opacity-100' : 'opacity-0'
            }`}
            style={{ 
              backgroundImage: `url(${image.src})`,
              backgroundPosition: image.position,
              filter: 'brightness(1.15)'
            }}
          />
        ))}
        {/* Gradient overlay - smooth fade from left to transparent on right */}
        <div className="absolute inset-0 bg-gradient-to-r from-white via-white/70 to-transparent" />
        
        {/* Content - positioned to the left, moved up */}
        <div className="relative z-10 container mx-auto max-w-6xl px-4 md:px-8 pt-16 pb-8 min-h-[50vh] flex items-start pt-20">
          <div className="mr-auto w-full md:w-2/3 lg:w-1/2">
            {/* Back Button */}
            <Button 
              variant="ghost"
              type="button"
              onClick={handleBack}
              className="gap-2 relative z-10 mb-6"
            >
              <ChevronLeft className="w-4 h-4" />
              Back
            </Button>

            <h1 className="font-montserrat text-3xl md:text-4xl lg:text-5xl mb-4">
              <span className="font-bold text-orange-500">ONE</span><span className="font-light text-gray-900">TV</span>
              <span className="text-gray-900"> & The </span>
              <span className="font-bold text-orange-500">ONE</span><span className="font-light text-gray-900">BOARD</span>
            </h1>

            <p className="text-xl md:text-2xl font-semibold text-gray-900 mb-6">
              You Create. ONE Amplifies.
            </p>

            <div className="bg-white/30 backdrop-blur-sm rounded-2xl shadow-xl p-6 md:p-8 mb-8">
              <p className="text-gray-800 text-lg leading-relaxed">
                <span className="font-bold text-orange-500">ONETV</span> and <span className="font-bold text-orange-500">The ONE Board</span> exist to do one thing exceptionally well: Make it easier for you to gain personalized access to opportunity with the right people—at the right time, at the right stage, with full transparency to grow.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-4">
              <Button 
                size="lg" 
                className="bg-orange-500 hover:bg-orange-600 text-white gap-2 shadow-lg"
                onClick={handleGetStarted}
              >
                Get Started
                <ArrowRight className="w-4 h-4" />
              </Button>
              <Button 
                size="lg" 
                variant="outline" 
                className="border-orange-500 text-orange-500 hover:bg-orange-50 gap-2"
                onClick={() => navigate('/onetv-schedule')}
              >
                <Calendar className="w-4 h-4" />
                View TV Schedule
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Who This Is For Section - Below the fold */}
      <section className="py-12 px-4 md:px-8 bg-white">
        <div className="container mx-auto max-w-4xl">
          <h2 className="text-2xl md:text-3xl font-semibold text-gray-900 mb-6 text-center">
            Whether you are:
          </h2>
          <ul className="space-y-3 text-gray-700 max-w-2xl mx-auto mb-8">
            <li className="flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-orange-500 shrink-0 mt-0.5" />
              <span>A visionary, creative, innovator, or founder building something new</span>
            </li>
            <li className="flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-orange-500 shrink-0 mt-0.5" />
              <span>An investor looking for aligned opportunities</span>
            </li>
            <li className="flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-orange-500 shrink-0 mt-0.5" />
              <span>A Fortune 2000 executive seeking innovation and talent</span>
            </li>
            <li className="flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-orange-500 shrink-0 mt-0.5" />
              <span>A policymaker or philanthropist creating impact</span>
            </li>
            <li className="flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-orange-500 shrink-0 mt-0.5" />
              <span>A community builder or the owner of your own social network</span>
            </li>
          </ul>
          <p className="text-center text-gray-600 font-medium">
            ONETV and The ONE Board exist to make it easier for you to be seen, trusted, and connected—while honoring the value you bring.
          </p>

          {/* Scroll CTA Card */}
          <div className="mt-10">
            <Card className="border-2 border-orange-400 shadow-lg bg-orange-50">
              <CardContent className="p-6">
                <div className="flex items-start gap-4">
                  <div className="bg-orange-200 p-3 rounded-xl">
                    <Users className="w-6 h-6 text-orange-600" />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">
                      Do you want to list on The ONE Board and/or Host a Show on ONETV?
                    </h3>
                    <p className="text-gray-600 text-sm mb-4">
                      Listing makes you discoverable to investors, executives, entrepreneurs, and collaborators worldwide. You can be hired, booked, and connected through the network.
                    </p>
                    <Button
                      variant="outline"
                      className="border-orange-400 text-orange-600 hover:bg-orange-100 gap-2"
                      onClick={() => {
                        const element = document.getElementById('get-started-section');
                        if (element) {
                          element.scrollIntoView({ behavior: 'smooth' });
                        }
                      }}
                    >
                      <ArrowDown className="w-4 h-4" />
                      Scroll to the bottom to request and reserve your spot
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Collapsible Sections */}
      <section className="pb-12 px-4 md:px-8 bg-orange-50/50">
        <div className="container mx-auto max-w-4xl pt-12">
          <p className="text-center text-gray-500 mb-8">
            Click to explore each topic
          </p>
          
          <div className="space-y-4">
            {collapsibleSections.map((section) => (
              <Collapsible 
                key={section.id} 
                open={openSections.includes(section.id)}
                onOpenChange={() => toggleSection(section.id)}
              >
                <Card className="border border-gray-200 shadow-sm rounded-2xl bg-white">
                  <CollapsibleTrigger className="w-full">
                    <div className="flex items-center justify-between p-6 cursor-pointer hover:bg-gray-50/50 transition-colors rounded-2xl">
                      <span className="text-lg font-medium text-gray-900 text-left">
                        {section.title}
                      </span>
                      <ChevronDown 
                        className={`w-5 h-5 text-gray-400 transition-transform shrink-0 ml-4 ${
                          openSections.includes(section.id) ? 'rotate-180' : ''
                        }`} 
                      />
                    </div>
                  </CollapsibleTrigger>
                  <CollapsibleContent>
                    <div className="px-6 pb-6">
                      <div className="border-t border-gray-100 pt-4">
                        <p className="text-gray-700 whitespace-pre-line">
                          {section.content}
                        </p>
                      </div>
                    </div>
                  </CollapsibleContent>
                </Card>
              </Collapsible>
            ))}
          </div>
        </div>
      </section>

      {/* The Bigger Picture */}
      <section className="py-12 px-4 md:px-8 bg-gradient-to-r from-orange-500 to-orange-600">
        <div className="container mx-auto max-w-4xl text-center text-white">
          <h2 className="font-montserrat text-2xl md:text-3xl font-bold mb-6">
            The Bigger Picture
          </h2>
          <p className="text-lg mb-4">
            At EBW.ONE, we believe value creation is the natural magnet for growth and wealth.
          </p>
          <div className="space-y-2 text-lg">
            <p>Your experience matters.</p>
            <p>Your time matters.</p>
            <p>Your insight matters.</p>
          </div>
          <p className="mt-6 text-lg font-medium">
            This system exists so you can be compensated for your value, respect the value of others, and participate without friction or gatekeeping.
          </p>
        </div>
      </section>

      {/* Get Started Section */}
      <section id="get-started-section" className="py-16 px-4 md:px-8">
        <div className="container mx-auto max-w-4xl">
          <h2 className="font-montserrat text-2xl md:text-3xl font-bold text-gray-900 mb-8 text-center">
            Ready to Get Started?
          </h2>

          {!user ? (
            <Card className="border-0 shadow-lg">
              <CardContent className="p-8 text-center">
                <Shield className="w-12 h-12 text-orange-500 mx-auto mb-4" />
                <h3 className="text-xl font-semibold mb-2">Sign In Required</h3>
                <p className="text-gray-600 mb-6">
                  To list on The ONE Board or request to host on ONETV, please sign in to your account first.
                </p>
                <Button 
                  className="bg-orange-500 hover:bg-orange-600 text-white gap-2"
                  onClick={() => navigate('/auth')}
                >
                  Sign In / Create Account
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-8">
              <ListingHostingSelection
                wantsToList={wantsToList}
                wantsToHost={wantsToHost}
                onListingChoice={handleListingChoice}
                onHostingChoice={handleHostingChoice}
              />

              {wantsToList === true && wantsToHost === false && (
                <Card className="border-0 shadow-lg border-l-4 border-l-green-500">
                  <CardContent className="p-6">
                    <h3 className="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
                      <CheckCircle2 className="w-6 h-6 text-green-500" />
                      Great! Here's How to List on The ONE Board
                    </h3>
                    <div className="space-y-4">
                      <p className="text-gray-600">
                        Listing is simple and straightforward. Follow these steps:
                      </p>
                      <ol className="space-y-3 text-gray-700">
                        <li className="flex gap-3">
                          <span className="bg-orange-500 text-white w-6 h-6 rounded-full flex items-center justify-center shrink-0 text-sm font-bold">1</span>
                          <span>Meet <strong>Alexandra</strong>, your Profile Builder</span>
                        </li>
                        <li className="flex gap-3">
                          <span className="bg-orange-500 text-white w-6 h-6 rounded-full flex items-center justify-center shrink-0 text-sm font-bold">2</span>
                          <span>Complete your professional profile (name, title, bio, photo)</span>
                        </li>
                        <li className="flex gap-3">
                          <span className="bg-orange-500 text-white w-6 h-6 rounded-full flex items-center justify-center shrink-0 text-sm font-bold">3</span>
                          <span>Add your expertise areas and credentials</span>
                        </li>
                        <li className="flex gap-3">
                          <span className="bg-orange-500 text-white w-6 h-6 rounded-full flex items-center justify-center shrink-0 text-sm font-bold">4</span>
                          <span>Set your hourly rate (or leave blank if not offering paid sessions)</span>
                        </li>
                        <li className="flex gap-3">
                          <span className="bg-orange-500 text-white w-6 h-6 rounded-full flex items-center justify-center shrink-0 text-sm font-bold">5</span>
                          <span>Toggle "Available for bookings" to ON</span>
                        </li>
                        <li className="flex gap-3">
                          <span className="bg-orange-500 text-white w-6 h-6 rounded-full flex items-center justify-center shrink-0 text-sm font-bold">6</span>
                          <span>Save your profile—you're now listed!</span>
                        </li>
                      </ol>
                      <Button 
                        className="mt-4 bg-orange-500 hover:bg-orange-600 text-white gap-2"
                        onClick={() => navigate('/profile-builder')}
                      >
                        Meet Alexandra
                        <ArrowRight className="w-4 h-4" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              )}

              {wantsToList === true && wantsToHost === true && (
                <ShowRequestForm userId={user.id} />
              )}

              {wantsToList === false && (
                <Card className="border-0 shadow-lg bg-gray-50">
                  <CardContent className="p-6 text-center">
                    <p className="text-gray-600">
                      No problem! You can still explore The ONE Board and discover experts and opportunities.
                    </p>
                    <Button 
                      className="mt-4 bg-orange-500 hover:bg-orange-600 text-white gap-2"
                      onClick={() => navigate('/one-board')}
                    >
                      Browse The ONE Board
                      <ArrowRight className="w-4 h-4" />
                    </Button>
                  </CardContent>
                </Card>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-12 px-4 md:px-8 bg-gray-900 text-white">
        <div className="container mx-auto max-w-3xl text-center">
          <h2 className="font-montserrat text-2xl md:text-3xl font-bold mb-4">
            What This Ultimately Means—for You
          </h2>
          <p className="text-lg text-gray-300 mb-6">
            ONETV and The ONE Board exist to do one thing exceptionally well:
          </p>
          <p className="text-xl font-medium mb-8">
            Make it easier for you to find the right people, be found by the right people, and do business with confidence—at the right time, at the right stage, with full transparency.
          </p>
          <p className="text-gray-400 italic">
            This is not a platform. It is a global community and financial ecosystem for aligned growth, opportunity, and impact—built for you.
          </p>
        </div>
      </section>

      <Footer />
      <ScrollToTopButton />
    </div>
  );
};

export default OnetvOneboard;