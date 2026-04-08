import { useState, useEffect, useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useSafeBackNavigation } from '@/hooks/useSafeBackNavigation';
import { Button } from "@/components/ui/button";
import { ArrowLeft, ArrowRight, ChevronDown, Zap, TrendingUp, Heart, Gift, Sparkles, Sun, TreePine, Users } from "lucide-react";

// Seasonal CTA configurations
const getSeasonalGiftCardCTA = () => {
  const now = new Date();
  const month = now.getMonth(); // 0-11
  const day = now.getDate();
  
  // Valentine's: Jan 1 - Feb 14
  if (month === 0 || (month === 1 && day <= 14)) {
    return {
      icon: Heart,
      text: "Buy BANXX Gift Cards for the ONE(s) you love this Valentine's Day!",
      iconFill: true,
    };
  }
  
  // International Women's Day: Feb 15 - Mar 8
  if ((month === 1 && day >= 15) || (month === 2 && day <= 8)) {
    return {
      icon: Users,
      text: "Celebrate International Women's Day—Gift BANXX to women who inspire!",
      iconFill: false,
    };
  }
  
  // Mother's Day: Apr 15 - May 15
  if ((month === 3 && day >= 15) || (month === 4 && day <= 15)) {
    return {
      icon: Heart,
      text: "Gift BANXX to the amazing mom in your life this Mother's Day!",
      iconFill: true,
    };
  }
  
  // Summer/Graduation: May 16 - Jun 30
  if ((month === 4 && day >= 16) || month === 5) {
    return {
      icon: Sparkles,
      text: "Celebrate grads with BANXX Gift Cards—invest in their future!",
      iconFill: false,
    };
  }
  
  // Back to School: Aug 1 - Sep 15
  if (month === 7 || (month === 8 && day <= 15)) {
    return {
      icon: Sparkles,
      text: "Empower entrepreneurs this season with BANXX Gift Cards!",
      iconFill: false,
    };
  }
  
  // Fall/Thanksgiving: Nov 1 - Nov 30
  if (month === 10) {
    return {
      icon: Gift,
      text: "Give thanks with BANXX—Gift Cards for the ones who inspire you!",
      iconFill: false,
    };
  }
  
  // Holiday Season: Dec 1 - Dec 31
  if (month === 11) {
    return {
      icon: TreePine,
      text: "Give the gift of opportunity—BANXX Gift Cards this holiday season!",
      iconFill: false,
    };
  }
  
  // Default year-round
  return {
    icon: Gift,
    text: "Buy BANXX Gift Card(s)!",
    iconFill: false,
  };
};
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { UniversalNavbar } from '@/components/layout/UniversalNavbar';
import Footer from "@/components/Footer";
import InvitationCodeModal from "@/components/InvitationCodeModal";

const creditUsage = [
  { label: 'AI Chat & Analysis', credits: '1-5 per query' },
  { label: 'Connection Requests', credits: '10 each' },
  { label: 'Featured Listing Boost', credits: '50/week' },
  { label: 'Investor Pitch Submission', credits: '100 each' },
];

const earnCredits = [
  { action: 'Daily login', credits: '+5' },
  { action: 'Refer a new member', credits: '+50' },
  { action: 'Complete learning module', credits: '+100' },
  { action: 'Sale on ExpertBoard', credits: '+10% of sale' },
];

const Banxx = () => {
  const navigate = useNavigate();
  const handleBack = useSafeBackNavigation();
  const [codeModalOpen, setCodeModalOpen] = useState(false);
  const [creditsOpen, setCreditsOpen] = useState(false);
  const [possibilitiesOpen, setPossibilitiesOpen] = useState(false);
  
  const seasonalCTA = useMemo(() => getSeasonalGiftCardCTA(), []);
  const SeasonalIcon = seasonalCTA.icon;

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const banxxFeatures = [
    { title: "Track Your BANXX", description: "Monitor your earnings, spending, and growth in real time as your value compounds." },
    { title: "Attend Classes & Masterclasses", description: "Access exclusive courses, workshops, and masterclasses from proven leaders and experts." },
    { title: "Join Live Events", description: "Participate in networking events, summits, and gatherings with fellow value creators." },
    { title: "Build Your Profile & Presence", description: "Build your digital presence using your credits so the world can find you." },
    { title: "Build Your Marketing & Sales Machine", description: "Power up your profile with tools and services that amplify your reach and impact." },
    { title: "Purchase from Network Members", description: "Buy products and services from participating members who accept BANXX as payment." },
    { title: "Trade for Services", description: "Exchange your credits for professional services—from design to consulting to coaching." },
    { title: "Apply Credits to Payments", description: "Use BANXX to offset costs for memberships, upgrades, and premium features." },
    { title: "Access Mentorship Programs", description: "Connect with mentors and advisors using your earned credits." },
    { title: "Sponsor & Support Others", description: "Pay it forward by sponsoring emerging leaders and creators in the network." },
    { title: "Unlock Premium Features", description: "Upgrade your experience with advanced tools, AI assistants, and personalized dashboards." },
    { title: "Boost Your Visibility", description: "Promote your profile, projects, and offerings to a targeted network audience." },
  ];

  return (
    <div className="min-h-screen bg-background">
      <UniversalNavbar />

      {/* Sticky Top Bars */}
      <div className="sticky top-[57px] z-40">
        {/* Sticky Login Bar */}
        <div className="bg-gradient-to-r from-orange-500 to-orange-600 text-white py-2.5 px-4 shadow-md">
          <div className="container mx-auto flex items-center justify-between gap-4">
            <p className="font-body text-sm md:text-base">
              <span className="hidden sm:inline">Already a member? </span>
              <span className="font-semibold">Sign in to access your dashboard</span>
            </p>
            <Link to="/auth">
              <Button size="sm" className="bg-white text-orange-600 hover:bg-orange-50 font-semibold gap-2 shrink-0">
                Login Now
                <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
          </div>
        </div>

        {/* Gift Card CTA Banner */}
        <div className="bg-background/80 backdrop-blur border-b border-border py-3 px-4">
          <div className="container mx-auto flex justify-center">
            <Link
              to="/pricing#gift-cards"
              className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-5 py-2 text-foreground shadow-sm hover:shadow-md hover:border-primary/30 transition-all group"
            >
              <SeasonalIcon className={`w-4 h-4 text-primary ${seasonalCTA.iconFill ? 'fill-primary' : ''}`} />
              <span className="text-sm md:text-base font-medium">
                {seasonalCTA.text}
              </span>
              <ArrowRight className="w-4 h-4 text-primary group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
        </div>
      </div>

      {/* Hero Section */}
      <section className="pt-12 pb-8 px-4 md:px-8">
        <div className="max-w-5xl mx-auto space-y-6">
          {/* Back Button */}
          <Button 
            variant="ghost" 
            onClick={handleBack}
            className="mb-4 gap-2 -ml-2 relative z-10"
            type="button"
          >
            <ArrowLeft className="h-4 w-4" />
            Back
          </Button>
          
          {/* Main Headline */}
          <h1 className="font-playfair text-5xl md:text-6xl lg:text-7xl font-medium text-gradient-gold leading-tight mb-4">
            BANXX
          </h1>

          {/* Subheadline */}
          <p className="text-xl md:text-2xl text-primary font-medium">
            A New Kind of Currency. One Based on Value Creation.
          </p>

          {/* Description */}
          <p className="text-lg text-muted-foreground max-w-4xl">
            Once you turn on your ONE Signal, your contributions become currency. Track earnings, monitor growth, and compound your wealth as you participate in The ONE Network.
          </p>

          {/* Bold Statements - Stacked */}
          <div className="space-y-1 pt-2">
            <p className="text-lg md:text-xl font-bold text-foreground">Start for free.</p>
            <p className="text-lg md:text-xl font-bold text-foreground">Earn through contribution.</p>
            <p className="text-lg md:text-xl font-bold text-foreground">Build lasting wealth.</p>
          </div>

          {/* CTAs */}
          <div className="flex flex-wrap gap-4 pt-4">
            <Link to="/assessment/lite">
              <Button className="rounded-full px-8 py-6 bg-primary text-primary-foreground hover:bg-primary/90 gap-2">
                Start by Getting Your ONE Signal Free <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
            <Link to="/auth">
              <Button
                variant="outline"
                className="rounded-full px-8 py-6 text-foreground border-border hover:bg-muted"
              >
                Members Access BANXX Here
              </Button>
            </Link>
          </div>

          {/* Invitation Code Link */}
          <p className="text-muted-foreground pt-2">
            Have an invitation code?{" "}
            <button
              onClick={() => setCodeModalOpen(true)}
              className="text-primary underline underline-offset-2 hover:text-primary/80 transition-colors"
            >
              Enter it here
            </button>
          </p>

          {/* Scroll Indicator */}
          <div className="pt-6 flex flex-col items-center text-muted-foreground">
            <span className="text-sm mb-2">Scroll to learn more</span>
            <ChevronDown className="w-6 h-6 animate-bounce" />
          </div>
        </div>
      </section>

      {/* The Story Section */}
      <section id="the-story" className="py-12 px-4 md:px-8 bg-muted/20">
        <div className="max-w-4xl mx-auto">
          <h2 className="font-montserrat text-3xl md:text-4xl font-bold text-foreground mb-4">
            The Bigger Picture
          </h2>
          <h3 className="text-xl md:text-2xl text-primary font-medium mb-6">
            BANXX Is the Currency
          </h3>
          <p className="text-lg text-muted-foreground mb-6">
            When you get your ONE Signal, you immediately start earning credits in your BANXX account that can be redeemed in the ONE Network and places that accept BANXX. In addition to BANXX, as part of the ONE Network and/or as you choose to list on The ONEBOARD you have the opportunity to earn traditional cash payments as you are matched, found, hired, contracted, funded and more.
          </p>
          <p className="text-lg text-muted-foreground">
            To activate your free BANXX account, you must activate (turn on) your ONE Signal which happens with an{" "}
            <button
              onClick={() => setCodeModalOpen(true)}
              className="text-primary underline underline-offset-2 hover:text-primary/80 transition-colors"
            >
              invitation code
            </button>
            {" "}or for those who do not have one, you can{" "}
            <Link
              to="/assessment/lite"
              className="text-primary underline underline-offset-2 hover:text-primary/80 transition-colors"
            >
              request one here
            </Link>.
          </p>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-20 px-4 md:px-8">
        <div className="max-w-5xl mx-auto">
          <h2 className="font-montserrat text-3xl md:text-4xl font-bold text-foreground text-center mb-12">
            How Value Flows
          </h2>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-2xl font-bold mx-auto">
                1
              </div>
              <h3 className="font-bold text-xl text-foreground">Get Your Badge & Signal</h3>
              <p className="text-muted-foreground">
                Opening a BANXX account is free—and you earn credits upon opening. You must be a ONE Badge holder with your Signal turned "ON".
              </p>
            </div>

            <div className="text-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-2xl font-bold mx-auto">
                2
              </div>
              <h3 className="font-bold text-xl text-foreground">Contribute & Create Value</h3>
              <p className="text-muted-foreground">
                Value is measured through activity and contribution. Earn credits based on what you create and share. The more value you contribute, the more opportunity you unlock.
              </p>
            </div>

            <div className="text-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-2xl font-bold mx-auto">
                3
              </div>
              <h3 className="font-bold text-xl text-foreground">Track, Grow & Compound</h3>
              <p className="text-muted-foreground">
                Track earnings, spending, and growth in real time. Credits can be redeemed across the ecosystem. Many value creators grow their wallets without requiring upfront capital.
              </p>
            </div>
          </div>

          {/* Ready to EARN Card */}
          <div className="mt-12 max-w-2xl mx-auto">
            <Link to="/earn-preview" className="block">
              <div className="bg-gradient-to-br from-[hsl(45,90%,50%)] to-[hsl(24,95%,53%)] rounded-2xl p-8 text-white hover:scale-[1.02] transition-transform cursor-pointer shadow-lg">
                <div className="w-14 h-14 rounded-xl bg-white/20 flex items-center justify-center mb-6">
                  <TrendingUp className="w-7 h-7 text-white" />
                </div>
                <h3 className="text-2xl font-bold mb-3">Ready to EARN?</h3>
                <p className="text-white/90 text-lg">
                  Explore all the ways to grow your income — referrals, marketplace sales, hosting, and more.
                </p>
              </div>
            </Link>
          </div>

          {/* How Credits Work Card - Moved directly under Ready to EARN */}
          <div className="mt-6 max-w-2xl mx-auto">
            <Collapsible open={creditsOpen} onOpenChange={setCreditsOpen}>
              <CollapsibleTrigger className="w-full">
                <div className="bg-gradient-to-br from-[hsl(173,80%,45%)] to-[hsl(173,70%,35%)] rounded-2xl p-8 text-white hover:scale-[1.02] transition-transform cursor-pointer shadow-lg">
                  <div className="flex items-center justify-between">
                    <div className="flex items-start gap-6">
                      <div className="w-14 h-14 rounded-xl bg-white/20 flex items-center justify-center flex-shrink-0">
                        <Zap className="w-7 h-7 text-white" />
                      </div>
                      <div className="text-left">
                        <h3 className="text-2xl font-bold mb-2">How BANXX Credits Work</h3>
                        <p className="text-white/90 text-lg">Use them, earn them, roll them over</p>
                      </div>
                    </div>
                    <ChevronDown className={`h-6 w-6 text-white/80 transition-transform flex-shrink-0 ${creditsOpen ? 'rotate-180' : ''}`} />
                  </div>
                </div>
              </CollapsibleTrigger>
              <CollapsibleContent className="mt-4">
                <div className="bg-card rounded-xl border p-6">
                  <div className="grid md:grid-cols-2 gap-8 mb-6">
                    <div>
                      <h4 className="font-semibold mb-4 flex items-center gap-2">
                        <Zap className="h-5 w-5 text-primary" />
                        Use Credits For
                      </h4>
                      <ul className="space-y-2">
                        {creditUsage.map((item, i) => (
                          <li key={i} className="flex justify-between text-sm">
                            <span>{item.label}</span>
                            <span className="text-muted-foreground">{item.credits}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <h4 className="font-semibold mb-4 flex items-center gap-2">
                        <TrendingUp className="h-5 w-5 text-green-500" />
                        Earn Credits By
                      </h4>
                      <ul className="space-y-2">
                        {earnCredits.map((item, i) => (
                          <li key={i} className="flex justify-between text-sm">
                            <span>{item.action}</span>
                            <span className="text-green-600 font-medium">{item.credits}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <p className="text-sm text-muted-foreground text-center">
                    Credits roll over monthly. Need more? Purchase additional credits anytime.
                  </p>
                </div>
              </CollapsibleContent>
            </Collapsible>
          </div>

          {/* The Possibilities Section - Moved close to How Credits Work */}
          <div className="mt-6 max-w-2xl mx-auto">
            <Collapsible open={possibilitiesOpen} onOpenChange={setPossibilitiesOpen}>
              <CollapsibleTrigger className="w-full">
                <div className="bg-gradient-to-br from-[hsl(340,75%,55%)] to-[hsl(340,65%,45%)] rounded-2xl p-8 text-white hover:scale-[1.02] transition-transform cursor-pointer shadow-lg">
                  <div className="flex items-center justify-between">
                    <div className="flex items-start gap-6">
                      <div className="w-14 h-14 rounded-xl bg-white/20 flex items-center justify-center flex-shrink-0">
                        <Sparkles className="w-7 h-7 text-white" />
                      </div>
                      <div className="text-left">
                        <h3 className="text-2xl font-bold mb-2">The Possibilities</h3>
                        <p className="text-white/90 text-lg">What you can do with BANXX credits</p>
                      </div>
                    </div>
                    <ChevronDown className={`h-6 w-6 text-white/80 transition-transform flex-shrink-0 ${possibilitiesOpen ? 'rotate-180' : ''}`} />
                  </div>
                </div>
              </CollapsibleTrigger>
              <CollapsibleContent className="mt-4">
                <div className="bg-card rounded-xl border p-6">
                  <p className="text-center text-muted-foreground mb-4">
                    Start for free, create value and build wealth of every kind—relationships, impact, reach, money, knowledge, community and more.
                  </p>
                  <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {banxxFeatures.map((item, index) => (
                      <div
                        key={index}
                        className="bg-muted/50 rounded-lg p-4 border border-border"
                      >
                        <h3 className="font-bold text-foreground mb-1 text-sm">{item.title}</h3>
                        <p className="text-xs text-muted-foreground">{item.description}</p>
                      </div>
                    ))}
                  </div>
                  <div className="text-center mt-6 space-y-1">
                    <p className="text-sm font-medium text-foreground">
                      The more value you create, the more BANXX you earn.
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Start building your wealth today—one contribution at a time.
                    </p>
                  </div>
                </div>
              </CollapsibleContent>
            </Collapsible>
          </div>

          {/* Additional Member Benefits Action Card */}
          <div className="mt-6 max-w-2xl mx-auto">
            <Link to="/benefits" className="block">
              <div className="bg-gradient-to-br from-[hsl(210,80%,50%)] to-[hsl(220,75%,40%)] rounded-2xl p-8 text-white hover:scale-[1.02] transition-transform cursor-pointer shadow-lg">
                <div className="w-14 h-14 rounded-xl bg-white/20 flex items-center justify-center mb-6">
                  <Heart className="w-7 h-7 text-white" />
                </div>
                <h3 className="text-2xl font-bold mb-3">Additional Member Benefits</h3>
                <p className="text-white/90 text-lg">
                  Sometimes we wear capes. Trust us— we got your back.
                </p>
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-20 px-4 md:px-8">
        <div className="max-w-5xl mx-auto">
          <div className="grid md:grid-cols-3 gap-8 mb-12">
            <div className="text-center">
              <p className="text-4xl md:text-5xl font-bold text-primary mb-2">$30T+</p>
              <p className="text-muted-foreground">Women making and inheriting wealth globally</p>
            </div>
            <div className="text-center">
              <p className="text-4xl md:text-5xl font-bold text-primary mb-2">$28T</p>
              <p className="text-muted-foreground">Potential McKinsey identified when women reach full potential</p>
            </div>
            <div className="text-center">
              <p className="text-4xl md:text-5xl font-bold text-primary mb-2">1B</p>
              <p className="text-muted-foreground">Women to empower through the ONE Network</p>
            </div>
          </div>

          {/* The ONE Network Statement */}
          <div className="bg-card rounded-2xl p-8 border border-border space-y-4 max-w-3xl mx-auto">
            <h4 className="font-montserrat text-xl font-bold text-foreground text-center">The ONE</h4>
            <p className="text-muted-foreground">
              The ONE Network is the place where you can come—regardless of access to money, background, education, mentors, or geography—and earn BANXX through contribution.
            </p>
            <p className="text-muted-foreground">
              A place where you are seen, heard, celebrated, sought out, and valued.
            </p>
            <p className="text-foreground font-medium">
              BANXX rewards value creation even without money exchanging hands—a currency that helps you start, grow, and scale safely and securely.
            </p>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 px-4 md:px-8 bg-primary">
        <div className="max-w-4xl mx-auto text-center space-y-6">
          <h2 className="font-montserrat text-3xl md:text-4xl font-bold text-primary-foreground">
            You, Your Value and Your Wealth Grows Here
          </h2>
          <p className="text-primary-foreground/80">
            BANXX by Vanderveldt.Co
          </p>
          <Link to="/assessment/lite">
            <Button 
              size="lg"
              className="bg-white text-primary hover:bg-white/90 rounded-full px-8 py-6 font-semibold gap-2"
            >
              Start by Getting Your ONE Signal Free
              <ArrowRight className="w-5 h-5" />
            </Button>
          </Link>
        </div>
      </section>

      <Footer />

      {/* Modals */}
      <InvitationCodeModal open={codeModalOpen} onOpenChange={setCodeModalOpen} />
    </div>
  );
};

export default Banxx;
