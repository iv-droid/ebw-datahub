import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { UniversalNavbar } from '@/components/layout/UniversalNavbar';
import Footer from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { ScrollToTopButton } from '@/components/ui/scroll-to-top-button';
import { useAuth } from '@/hooks/useAuth';
import { ShowRequestForm } from '@/components/onetv/ShowRequestForm';
import { ListingHostingSelection } from '@/components/onetv/ListingHostingSelection';
import {
  ChevronDown,
  Tv,
  Users,
  Shield,
  CheckCircle2,
  ArrowRight,
  ArrowDown,
  Calendar,
} from 'lucide-react';
import onetvHeroBg from '@/assets/onetv-hero-bg.jpeg';
import onetvHero2 from '@/assets/onetv-hero-2.jpeg';
import onetvHero3 from '@/assets/onetv-hero-3.jpeg';
import onetvHero4 from '@/assets/onetv-hero-4.jpeg';

const HERO_IMAGES = [
  { src: onetvHeroBg, position: '70% center' },
  { src: onetvHero2, position: 'center center' },
  { src: onetvHero3, position: 'center center' },
  { src: onetvHero4, position: 'center center' },
];

const collapsibleSections = [
  {
    id: 'why-exists',
    title: 'Why This Exists',
    content: `ONETV and The ONE Board were created to turn learning into trust and trust into action—with EBW.ONE serving as your partner, amplifier, and advocate.\n\nThis is not a passive directory.\nThis is a system designed to help you connect, collaborate, invest, hire, teach, and grow—globally and intentionally.`,
  },
  {
    id: 'what-onetv',
    title: 'What ONETV Is',
    content: `ONETV is EBW.ONE's live and on-demand channel where you can:\n\n• Host expert-led sessions\n• Share what you have learned\n• Teach what works\n• Create value at scale\n\nIf you have experience, insight, or perspective that can help others grow—ONETV gives you the stage to do so.`,
  },
  {
    id: 'what-oneboard',
    title: 'What The ONE Board Is',
    content: `The ONE Board is where connection becomes opportunity.\n\nIt allows you to:\n\n• Discover people you want to work with\n• Be discovered by those seeking what you offer\n• Understand exactly who you are engaging with\n• Move forward with clarity, transparency, and confidence\n\nWhether you are offering expertise or seeking it—this is your entry point.`,
  },
  {
    id: 'how-onetv-works',
    title: 'How ONETV Works',
    content: `1. Host a One-Hour Session (If You Choose)\nYou can select a time slot to host an ONETV session via live video, Zoom, or another approved format.\n\n2. Deliver Value by Sharing What You Have Learned\nAs a ONE Expert Host, you deliver value by sharing what you have learned through your experience, leadership, business, or venture—creating real, actionable growth for others. You do not need to be "famous." You simply need to be willing to share what you know.\n\n3. Make Your Offers Visible—Transparently\nDuring your session, viewers see opportunities to hire you, work with you, or purchase from you. Everything is visible, ethical, and aligned with the value you deliver.\n\n4. Share a Special Opportunity\nAt the end of your session, you may offer a special opportunity exclusively to those who attended.\n\n5. Direct Connections Back to You\nYour session links directly back to your ONE Board profile, your Builder page, your offers and listings.\n\nNote: All shows are recorded and added to your ONEBoard profile listings for others to watch and listen to anytime.`,
  },
  {
    id: 'one-badge',
    title: 'Your ONE Badge: How Others Instantly Understand You',
    content: `When you list on The ONE Board, your ONE Badge immediately communicates who you are, where you are, and how ready you are.\n\nOfficial Member\nSignals that you are an official member of The ONE Network—backed by the EBW Guarantee and Promise.\n\nCertified Member\nSignals that you have completed the Full Assessment, received your ONE Blueprint, and earned Badge Certification. This tells others that you are invested, intentional, and serious about your growth path—and lowers perceived risk.\n\nVerified Member\nSignals that you have submitted financials and that ONE has verified your badge level. This dramatically increases confidence for buyers, partners, and investors who want deeper engagement with you.`,
  },
  {
    id: 'ebw-advocates',
    title: 'EBW Advocates',
    content: `Every interaction inside The ONE Network is supported by the EBW Guarantee and Promise.\n\nThis allows EBW.ONE to:\n• Advocate on your behalf\n• Reduce hesitation others may feel\n• Help you overcome barriers tied to size, geography, or stage\n\nYou are not alone inside this system.`,
  },
  {
    id: 'accountability',
    title: 'Accountability That Protects You',
    content: `You benefit from a two-way rating system:\n\n• You rate those you work with\n• They rate their experience with you\n\nLow-quality behavior is removed—on all sides.\nThis protects you, your time, and your reputation.`,
  },
  {
    id: 'new-way-connect',
    title: 'A New Way to Connect—Without Cold Calls',
    content: `This system was built to replace cold outreach with intentional, value-respecting engagement.\n\nIf you are a corporate leader seeking innovators, an investor looking for aligned founders, a policymaker or philanthropist seeking on-the-ground leaders, or an entrepreneur seeking guidance or capital—you now have a proactive pathway.\n\nInstead of chasing introductions or asking for "just a coffee," you can:\n• Find the right people\n• Understand their badge and readiness\n• Purchase 15–60 minutes of focused time\n• Engage with clarity and mutual respect\n\nThe ONE Network supports real-time, proactive recommendations—based on your ONE Badge, your stated preferences, and alignment and opportunity fit. This is where the real magic happens.`,
  },
  {
    id: 'how-you-earn',
    title: 'How You Earn: Cash, BANXX, or Both',
    content: `You control how you list and earn:\n• Cash\n• BANXX credits\n• Or a combination of both\n\nYou set:\n• Your price\n• Your terms\n• Your structure\n\nThis makes it possible for you—and others anywhere in the world—to participate fully.`,
  },
  {
    id: 'business-model',
    title: 'The Business Model—Aligned With You',
    content: `There is no upfront fee to list.\n\nEBW.ONE earns a 20% service and processing fee only when transactions occur—for:\n• Platform infrastructure\n• Processing and compliance\n• Verification and trust systems\n• Advocacy and amplification\n\nEBW.ONE succeeds when you succeed.`,
  },
];

const OSN = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [openSections, setOpenSections] = useState<string[]>([]);
  const [wantsToList, setWantsToList] = useState<boolean | null>(null);
  const [wantsToHost, setWantsToHost] = useState<boolean | null>(null);
  const [showRequestForm, setShowRequestForm] = useState(false);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  useEffect(() => {
    if (HERO_IMAGES.length <= 1) return;
    const interval = setInterval(() => {
      setCurrentImageIndex((prev) => (prev + 1) % HERO_IMAGES.length);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  const toggleSection = (sectionId: string) => {
    setOpenSections((prev) =>
      prev.includes(sectionId) ? prev.filter((id) => id !== sectionId) : [...prev, sectionId]
    );
  };

  const handleListingChoice = (choice: boolean) => {
    setWantsToList(choice);
    if (!choice) setWantsToHost(false);
  };

  const handleHostingChoice = (choice: boolean) => {
    setWantsToHost(choice);
    if (choice && wantsToList) setShowRequestForm(true);
  };

  const handleGetStarted = () => {
    if (!user) {
      navigate('/auth');
    } else {
      document.getElementById('get-started-section')?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <UniversalNavbar />

      {/* Hero with carousel */}
      <section className="relative min-h-[50vh] overflow-hidden">
        {HERO_IMAGES.map((image, index) => (
          <div
            key={index}
            className={`absolute inset-0 bg-cover transition-opacity duration-1000 ${index === currentImageIndex ? 'opacity-100' : 'opacity-0'}`}
            style={{ backgroundImage: `url(${image.src})`, backgroundPosition: image.position, filter: 'brightness(1.15)' }}
          />
        ))}
        <div className="absolute inset-0 bg-gradient-to-r from-background via-background/70 to-transparent" />

        <div className="relative z-10 container mx-auto max-w-6xl px-4 md:px-8 min-h-[50vh] flex items-center">
          <div className="mr-auto w-full md:w-2/3 lg:w-1/2 py-20">
            <p className="text-xs font-montserrat font-black uppercase tracking-[0.35em] text-primary mb-3">
              ONE Shopping Network
            </p>
            <h1 className="font-playfair italic text-4xl md:text-5xl lg:text-6xl font-bold text-foreground mb-4">
              OSN
            </h1>
            <p className="text-xl md:text-2xl font-semibold text-foreground mb-6">
              You Create. ONE Amplifies.
            </p>
            <div className="bg-card/30 backdrop-blur-sm rounded-2xl shadow-xl p-6 md:p-8 mb-8 border border-border/50">
              <p className="text-foreground text-lg leading-relaxed">
                <span className="font-bold text-primary">ONETV</span> and{' '}
                <span className="font-bold text-primary">The ONE Board</span> exist to do one thing
                exceptionally well: Make it easier for you to gain personalized access to opportunity
                with the right people—at the right time, at the right stage, with full transparency to
                grow.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-4">
              <Button size="lg" className="gap-2 shadow-lg" onClick={handleGetStarted}>
                Get Started
                <ArrowRight className="w-4 h-4" />
              </Button>
              <Button size="lg" variant="outline" className="gap-2" onClick={() => navigate('/onetv-schedule')}>
                <Calendar className="w-4 h-4" />
                View TV Schedule
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Who This Is For */}
      <section className="py-12 px-4 md:px-8 bg-card">
        <div className="container mx-auto max-w-4xl">
          <h2 className="text-2xl md:text-3xl font-semibold text-foreground mb-6 text-center">Whether you are:</h2>
          <ul className="space-y-3 text-foreground max-w-2xl mx-auto mb-8">
            {[
              'A visionary, creative, innovator, or founder building something new',
              'An investor looking for aligned opportunities',
              'A Fortune 2000 executive seeking innovation and talent',
              'A policymaker or philanthropist creating impact',
              'A community builder or the owner of your own social network',
            ].map((item) => (
              <li key={item} className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
          <p className="text-center text-muted-foreground font-medium">
            ONETV and The ONE Board exist to make it easier for you to be seen, trusted, and connected—while honoring the value you bring.
          </p>

          {/* Scroll CTA */}
          <div className="mt-10">
            <Card className="border-2 border-primary/40 shadow-lg bg-primary/5">
              <CardContent className="p-6">
                <div className="flex items-start gap-4">
                  <div className="bg-primary/20 p-3 rounded-xl">
                    <Users className="w-6 h-6 text-primary" />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-foreground mb-2">
                      Do you want to list on The ONE Board and/or Host a Show on ONETV?
                    </h3>
                    <p className="text-muted-foreground text-sm mb-4">
                      Listing makes you discoverable to investors, executives, entrepreneurs, and collaborators worldwide.
                    </p>
                    <Button
                      variant="outline"
                      className="gap-2"
                      onClick={() => document.getElementById('get-started-section')?.scrollIntoView({ behavior: 'smooth' })}
                    >
                      <ArrowDown className="w-4 h-4" />
                      Scroll to request and reserve your spot
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Quick glance cards: ONE TV & ONE Board */}
      <section className="py-12 md:py-16 bg-muted/30">
        <div className="container mx-auto px-4 max-w-5xl">
          <div className="grid md:grid-cols-2 gap-8">
            {/* ONE TV */}
            <div className="space-y-4 text-center">
              <div className="flex items-center justify-center gap-2 mb-2">
                <Tv className="h-6 w-6 text-primary" />
                <h3 className="font-playfair italic text-2xl font-bold text-foreground">ONE TV — Your Stage</h3>
              </div>
              <p className="text-muted-foreground">
                Host live shows, masterclasses, and expert sessions. Teach what you know, sell what you build, and earn BANXX credits.
              </p>
              <div className="grid gap-3">
                {[
                  { title: 'Host Live Shows', desc: 'Broadcast your expertise to the community in real-time.' },
                  { title: 'Teach & Earn', desc: 'Create masterclasses and workshops — earn BANXX per session.' },
                  { title: 'Sell Products', desc: 'Showcase and sell your products during live sessions.' },
                ].map((item) => (
                  <div key={item.title} className="p-4 rounded-xl border border-border bg-card text-left">
                    <h4 className="font-semibold text-foreground mb-1 text-sm">{item.title}</h4>
                    <p className="text-xs text-muted-foreground">{item.desc}</p>
                  </div>
                ))}
              </div>
              <Button variant="outline" className="mt-2 gap-2" onClick={() => navigate('/onetv-schedule')}>
                View ONE TV Schedule <ArrowRight className="h-4 w-4" />
              </Button>
            </div>

            {/* ONE Board */}
            <div className="space-y-4 text-center">
              <div className="flex items-center justify-center gap-2 mb-2">
                <Users className="h-6 w-6 text-primary" />
                <h3 className="font-playfair italic text-2xl font-bold text-foreground">ONE Board — Your Marketplace</h3>
              </div>
              <p className="text-muted-foreground">
                Get listed on the ONE Board marketplace. Your WOW profile becomes your storefront — clients discover you, book sessions, and pay through the platform.
              </p>
              <div className="grid gap-3">
                {[
                  { title: 'Auto-Listed', desc: 'Your WOW profile syncs directly — no extra setup needed.' },
                  { title: 'Set Your Rate', desc: 'Choose your hourly rate, session duration, and availability.' },
                  { title: 'Earn 25 BANXX', desc: 'Get instant BANXX credits when you list for the first time.' },
                ].map((item) => (
                  <div key={item.title} className="p-4 rounded-xl border border-border bg-card text-left">
                    <h4 className="font-semibold text-foreground mb-1 text-sm">{item.title}</h4>
                    <p className="text-xs text-muted-foreground">{item.desc}</p>
                  </div>
                ))}
              </div>
              <Button variant="outline" className="mt-2 gap-2" onClick={() => navigate('/one-board')}>
                Browse ONE Board <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Collapsible Sections */}
      <section className="py-12 px-4 md:px-8 bg-muted/10">
        <div className="container mx-auto max-w-4xl">
          <p className="text-center text-muted-foreground mb-8">Click to explore each topic</p>
          <div className="space-y-4">
            {collapsibleSections.map((section) => (
              <Collapsible
                key={section.id}
                open={openSections.includes(section.id)}
                onOpenChange={() => toggleSection(section.id)}
              >
                <Card className="border border-border shadow-sm rounded-2xl bg-card">
                  <CollapsibleTrigger className="w-full">
                    <div className="flex items-center justify-between p-6 cursor-pointer hover:bg-muted/30 transition-colors rounded-2xl">
                      <span className="text-lg font-medium text-foreground text-left">{section.title}</span>
                      <ChevronDown
                        className={`w-5 h-5 text-muted-foreground transition-transform shrink-0 ml-4 ${openSections.includes(section.id) ? 'rotate-180' : ''}`}
                      />
                    </div>
                  </CollapsibleTrigger>
                  <CollapsibleContent>
                    <div className="px-6 pb-6">
                      <div className="border-t border-border pt-4">
                        <p className="text-muted-foreground whitespace-pre-line">{section.content}</p>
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
      <section className="py-12 px-4 md:px-8 bg-primary">
        <div className="container mx-auto max-w-4xl text-center text-primary-foreground">
          <h2 className="font-playfair italic text-2xl md:text-3xl font-bold mb-6">The Bigger Picture</h2>
          <p className="text-lg mb-4">At EBW.ONE, we believe value creation is the natural magnet for growth and wealth.</p>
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
          <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-8 text-center">Ready to Get Started?</h2>

          {!user ? (
            <Card className="border-0 shadow-lg">
              <CardContent className="p-8 text-center">
                <Shield className="w-12 h-12 text-primary mx-auto mb-4" />
                <h3 className="text-xl font-semibold mb-2 text-foreground">Sign In Required</h3>
                <p className="text-muted-foreground mb-6">
                  To list on The ONE Board or request to host on ONETV, please sign in to your account first.
                </p>
                <Button className="gap-2" onClick={() => navigate('/auth')}>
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
                    <h3 className="text-xl font-semibold text-foreground mb-4 flex items-center gap-2">
                      <CheckCircle2 className="w-6 h-6 text-green-500" />
                      Great! Here's How to List on The ONE Board
                    </h3>
                    <div className="space-y-4">
                      <p className="text-muted-foreground">Listing is simple and straightforward. Follow these steps:</p>
                      <ol className="space-y-3 text-foreground">
                        {[
                          'Meet Alexandra, your Profile Builder',
                          'Complete your professional profile (name, title, bio, photo)',
                          'Add your expertise areas and credentials',
                          'Set your hourly rate (or leave blank if not offering paid sessions)',
                          'Toggle "Available for bookings" to ON',
                          "Save your profile—you're now listed!",
                        ].map((step, i) => (
                          <li key={i} className="flex gap-3">
                            <span className="bg-primary text-primary-foreground w-6 h-6 rounded-full flex items-center justify-center shrink-0 text-sm font-bold">
                              {i + 1}
                            </span>
                            <span dangerouslySetInnerHTML={{ __html: i === 0 ? 'Meet <strong>Alexandra</strong>, your Profile Builder' : step }} />
                          </li>
                        ))}
                      </ol>
                      <Button className="mt-4 gap-2" onClick={() => navigate('/profile-builder')}>
                        Meet Alexandra
                        <ArrowRight className="w-4 h-4" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              )}

              {wantsToList === true && wantsToHost === true && <ShowRequestForm userId={user.id} />}

              {wantsToList === false && (
                <Card className="border-0 shadow-lg bg-muted/30">
                  <CardContent className="p-6 text-center">
                    <p className="text-muted-foreground">
                      No problem! You can still explore The ONE Board and discover experts and opportunities.
                    </p>
                    <Button className="mt-4 gap-2" onClick={() => navigate('/one-board')}>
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
      <section className="py-12 px-4 md:px-8 bg-[hsl(var(--ebw-charcoal))]">
        <div className="container mx-auto max-w-3xl text-center">
          <h2 className="font-playfair italic text-2xl md:text-3xl font-bold text-white mb-4">
            What This Ultimately Means—for You
          </h2>
          <p className="text-lg text-white/70 mb-6">ONETV and The ONE Board exist to do one thing exceptionally well:</p>
          <p className="text-xl font-medium text-white mb-8">
            Make it easier for you to find the right people, be found by the right people, and do business with confidence—at the right time, at the right stage, with full transparency.
          </p>
          <p className="text-white/50 italic">
            This is not a platform. It is a global community and financial ecosystem for aligned growth, opportunity, and impact—built for you.
          </p>
        </div>
      </section>

      <Footer />
      <ScrollToTopButton />
    </div>
  );
};

export default OSN;
