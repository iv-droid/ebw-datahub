import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useSafeBackNavigation } from '@/hooks/useSafeBackNavigation';
import { UniversalNavbar } from '@/components/layout/UniversalNavbar';
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { ArrowLeft, ArrowRight, ChevronDown, ChevronUp } from "lucide-react";
import whiteBadge from "@/assets/badges/white.png";
import orangeBadge from "@/assets/badges/orange.png";
import blackBadge from "@/assets/badges/black.png";
const Solutions = () => {
  const navigate = useNavigate();
  const handleBack = useSafeBackNavigation();
  const [isExpanded, setIsExpanded] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const pathCards = [
    {
      title: "Creators, Entrepreneurs, Intrapreneurs, Visionaries & Innovators",
      description: "Build, grow, and scale your vision with access to mentorship, community, and a new financial ecosystem designed for you.",
      link: "/creators"
    },
    {
      title: "Investors",
      description: "Access data-driven, women-led opportunities with proven upside and scalable impact.",
      link: "/investors"
    },
    {
      title: "Fortune 2000 Companies",
      description: "Partner with high-performing women-led businesses to drive innovation and growth.",
      link: "/fortune-2000"
    },
    {
      title: "Governments",
      description: "Build economic resilience through inclusive policies and women-led enterprise development.",
      link: "/governments"
    },
    {
      title: "Philanthropists & Donors",
      description: "Maximize your impact by supporting scalable, sustainable women-led initiatives.",
      link: "/philanthropists"
    },
    {
      title: "Community Builders",
      description: "Strengthen your community through collaborative networks and shared resources.",
      link: "/community-builders"
    },
    {
      title: "Networks",
      description: "Expand your reach and influence through strategic partnerships and alliances.",
      link: "/networks"
    }
  ];

  return (
    <div className="min-h-screen bg-background">
      <UniversalNavbar />

      {/* Hero Section - What We Do */}
      <section className="pt-20 pb-16 px-4 md:px-8">
        <div className="max-w-5xl mx-auto space-y-4">
          {/* Back Button */}
          <Button 
            variant="ghost" 
            onClick={handleBack}
            className="mb-2 gap-2 -ml-2 relative z-10"
            type="button"
          >
            <ArrowLeft className="h-4 w-4" />
            Back
          </Button>
          
          {/* Main Headline */}
          <h1 className="font-montserrat text-5xl md:text-6xl lg:text-7xl font-bold text-gradient-gold leading-tight mb-4">
            Solutions
          </h1>

          {/* Subheadline */}
          <p className="text-lg text-muted-foreground">
            Create value. Unlock opportunity. Grow without limits.
          </p>

          {/* Description */}
          <p className="text-lg text-muted-foreground max-w-4xl">
            <span className="font-bold text-foreground">We are architecting and building the last frontier of the global economy. You create, we deliver the always-on infrastructure to make it happen with you.</span>{" "}
            <Link to="/events" className="font-bold text-primary hover:underline">ENGAGE</Link>,{" "}
            <Link to="/sampledashboard" className="font-bold text-primary hover:underline">CREATE</Link>,{" "}
            <Link to="/banxx" className="font-bold text-primary hover:underline">EARN</Link>, and{" "}
            <Link to="/one-board" className="font-bold text-primary hover:underline">GROW</Link>{" "}
            as far as you can imagine, inside a like-minded global community equipped with the right people, tools, technology, resources, and connections to help you succeed.
          </p>

          {/* Bold Statements - Stacked */}
          <div className="space-y-1 pt-2">
            <p className="text-lg md:text-xl font-bold text-foreground">Build what you envision.</p>
            <p className="text-lg md:text-xl font-bold text-foreground">Earn what you deserve.</p>
            <p className="text-lg md:text-xl font-bold text-foreground">Go as far as you're willing to go.</p>
          </div>

          {/* CTAs */}
          <div className="flex flex-wrap gap-4 pt-4">
            <button
              onClick={() => document.getElementById('select-your-path')?.scrollIntoView({ behavior: 'smooth' })}
              className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-primary text-primary-foreground font-semibold rounded-full hover:bg-primary/90 transition-colors"
            >
              For Individuals and Small Teams
              <ArrowRight className="w-5 h-5" />
            </button>
            <Link
              to="/enterprise"
              className="inline-flex items-center justify-center gap-2 px-8 py-4 border-2 border-border text-foreground font-semibold rounded-full hover:bg-muted transition-colors"
            >
              For Enterprise
              <ArrowRight className="w-5 h-5" />
            </Link>
          </div>

          {/* Read More Toggle */}
          <div className="pt-6">
            <button
              onClick={() => setIsExpanded(!isExpanded)}
              className="inline-flex items-center gap-1 text-primary hover:text-primary/80 font-medium transition-colors"
            >
              Read More
              <ChevronDown className={`w-4 h-4 transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
            </button>

            {isExpanded && (
              <div className="mt-6 space-y-4 text-muted-foreground max-w-4xl animate-fade-in">
                <p>
                  EBW.ONE is the core of a virtual and LIVE, fully integrated global intelligence, community, and financial ecosystem—The ONE Network—designed for you.
                </p>
                <p>
                  It brings together data, technology, and AI with human engagement, interaction, and intelligence so you can access opportunity, unlock value, and participate in what represents an estimated $28 trillion in unrealized global economic potential—while innovation accelerates at a pace never before possible.
                </p>
                <p>
                  Through proprietary signals—The ONE Signal and Badge System—your progress, contributions, and capabilities help personalize the opportunities presented to you at scale. This creates a merit-based ecosystem where the value you create naturally attracts capital, contracts, and growth.
                </p>
                <p>
                  Inside The ONE Network, you are empowered to <Link to="/events" className="font-bold text-primary hover:underline">ENGAGE</Link>, <Link to="/sampledashboard" className="font-bold text-primary hover:underline">CREATE</Link>, <Link to="/banxx" className="font-bold text-primary hover:underline">EARN</Link>, and <Link to="/one-board" className="font-bold text-primary hover:underline">GROW</Link> alongside a global community aligned by purpose and possibility—supported by the right community, tools, technology, resources, and connections to move forward with confidence.
                </p>
                <p>
                  Your participation is enabled through BANXX credits, allowing you to engage and advance regardless of geography, background, education, experience, or financial access. As you grow, you can apply earned credits and/or purchase only the capacity that matches your needs, exactly when you need it.
                </p>
                <p className="font-medium text-foreground">
                  Welcome to The ONE Network—where opportunity is unlocked by your merit, and your growth is limited only by your vision.
                </p>
              </div>
            )}
          </div>

          {/* Scroll Indicator */}
          <div className="pt-8 flex flex-col items-center text-muted-foreground">
            <span className="text-sm mb-2">Scroll to explore</span>
            <ChevronDown className="w-6 h-6 animate-bounce" />
          </div>
        </div>
      </section>

      {/* Content Sections - Infrastructure, Value, Signal */}
      <section id="content-sections" className="py-24 bg-secondary/30">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-3 gap-12 max-w-6xl mx-auto">
            <div className="text-center space-y-4">
              <div className="w-16 h-16 mx-auto rounded-full bg-primary/10 flex items-center justify-center mb-6">
                <div className="w-8 h-8 rounded-full bg-primary" />
              </div>
              <h3 className="text-2xl font-display font-bold text-foreground">
                The Infrastructure of Tomorrow
              </h3>
              <p className="text-muted-foreground leading-relaxed">
                EBW Networks is not a platform. It's infrastructure—a system designed to connect, 
                empower, and grow the next generation of leaders, creators, and changemakers. 
                Built on the principles of value creation, trust, and mutual growth.
              </p>
            </div>

            <div className="text-center space-y-4">
              <div className="w-16 h-16 mx-auto rounded-full bg-primary/10 flex items-center justify-center mb-6">
                <div className="w-8 h-8 rounded-full bg-primary" />
              </div>
              <h3 className="text-2xl font-display font-bold text-foreground">
                Where Value Creates Wealth
              </h3>
              <p className="text-muted-foreground leading-relaxed">
                In the ONE ecosystem, wealth isn't just about money—it's about the value you create and share. 
                Every connection, every contribution, every collaboration builds your presence and amplifies your impact.
              </p>
            </div>

            <div className="text-center space-y-4">
              <div className="w-16 h-16 mx-auto rounded-full bg-primary/10 flex items-center justify-center mb-6">
                <div className="w-8 h-8 rounded-full bg-primary" />
              </div>
              <h3 className="text-2xl font-display font-bold text-foreground">
                Your Signal. Your Network. Your Future.
              </h3>
              <p className="text-muted-foreground leading-relaxed">
                The ONE Signal is your entry point—a symbol of readiness, alignment, and intention. 
                When you activate your Signal, you're not just joining a network. You're declaring your presence in a new economy.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Who We Are Banner */}
      <section className="py-8 bg-primary">
        <div className="container mx-auto px-4 max-w-6xl">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4 text-center md:text-left">
            <div>
              <h3 className="text-2xl md:text-3xl font-display font-bold text-primary-foreground mb-2">
                Who We Are
              </h3>
              <p className="text-primary-foreground/90">
                To learn more about the legacy and vision behind Empowering a Billion Women and EBW.ONE.
              </p>
            </div>
            <Link
              to="/about-us#who-we-are"
              className="inline-flex items-center gap-2 px-6 py-3 bg-white text-primary font-semibold rounded-full hover:bg-white/90 transition-colors whitespace-nowrap"
            >
              Click Here
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* How to Get Involved Section */}
      <section className="py-20 bg-secondary/30">
        <div className="container mx-auto px-4 max-w-6xl">
          <h2 className="text-4xl md:text-5xl font-display font-bold text-foreground mb-4">
            How It Works & How to Get Involved: 3 Simple Steps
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
                <h3 className="text-xl font-bold text-foreground mb-2">Answer a Few Quick Questions</h3>
                <p className="text-muted-foreground mb-4">
                  Tell us about where you are in your journey. It's free, private, and takes under 10 minutes. You'll earn your ONE Signal Badge instantly.
                </p>
                <Link to="/assessment/lite" className="inline-flex items-center text-primary font-medium hover:underline">
                  Start here → <ArrowRight className="ml-1 w-4 h-4" />
                </Link>
              </div>
            </div>

            {/* 2. Get Your Dashboard, Website & Profile */}
            <div className="bg-white rounded-2xl overflow-hidden shadow-sm border border-border/50">
              <div className="h-40 bg-secondary/50 flex items-center justify-center">
                <img src={orangeBadge} alt="Activate Badge" className="w-24 h-24 object-contain" />
              </div>
              <div className="p-6">
                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center mb-4">
                  <span className="text-primary text-lg font-bold">2</span>
                </div>
                <h3 className="text-xl font-bold text-foreground mb-2">WOW! Your IV is plugged in with Your Personalized Badge, Dashboard & Website</h3>
                <p className="text-muted-foreground mb-4">
                  Instantly receive your ONE Signal Badge, a live personal profile site, and earn 75 BANXX credits already loaded into your wallet.
                </p>
                <Link to="/sampledashboard" className="inline-flex items-center text-primary font-medium hover:underline">
                  See sample dashboard <ArrowRight className="ml-1 w-4 h-4" />
                </Link>
              </div>
            </div>

            {/* 3. Start Growing */}
            <div className="bg-white rounded-2xl overflow-hidden shadow-sm border border-border/50">
              <div className="h-40 bg-secondary/50 flex items-center justify-center">
                <img src={blackBadge} alt="Black Badge" className="w-20 h-20" />
              </div>
              <div className="p-6">
                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center mb-4">
                  <span className="text-primary text-lg font-bold">3</span>
                </div>
                <h3 className="text-xl font-bold text-foreground mb-2">Start Growing — At Your Pace</h3>
                <p className="text-muted-foreground mb-4">
                  Access the ONE Network community, connect with experts, attend events, and use tools to build, grow, and earn. Upgrade anytime for your Full Blueprint and Certified Status.
                </p>
                <Link to="/banxx" className="inline-flex items-center text-primary font-medium hover:underline">
                  Learn More <ArrowRight className="ml-1 w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Everything You Need to Succeed Section */}
      <section className="py-20 bg-secondary/30">
        <div className="container mx-auto px-4 max-w-6xl text-center">
          <h2 className="text-4xl md:text-5xl font-display font-bold text-foreground mb-4">
            Everything you need to <span className="text-primary">succeed</span>
          </h2>
          <p className="text-xl text-muted-foreground mb-12 max-w-3xl mx-auto">
            From discovery to launch and beyond, we've got the tools, community, and support to help you build something amazing.
          </p>
          
          <div className="grid md:grid-cols-3 gap-6">
            {/* The ONE Blueprint */}
            <div className="bg-white rounded-2xl p-6 text-left shadow-sm border border-border/50">
              <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4">
                <span className="text-primary text-xl">🧭</span>
              </div>
              <h3 className="text-xl font-bold text-foreground mb-2">The ONE Blueprint</h3>
              <p className="text-muted-foreground">
                AI-guided assessment to discover your entrepreneurial strengths and path forward.
              </p>
            </div>

            {/* Launch Support */}
            <div className="bg-white rounded-2xl p-6 text-left shadow-sm border border-border/50">
              <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4">
                <span className="text-primary text-xl">🚀</span>
              </div>
              <h3 className="text-xl font-bold text-foreground mb-2">Launch Support</h3>
              <p className="text-muted-foreground">
                Get your ideas off the ground with mentorship and real-world guidance.
              </p>
            </div>

            {/* Community Network */}
            <div className="bg-white rounded-2xl p-6 text-left shadow-sm border border-border/50">
              <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4">
                <span className="text-primary text-xl">👥</span>
              </div>
              <h3 className="text-xl font-bold text-foreground mb-2">Community Network</h3>
              <p className="text-muted-foreground">
                Connect with founders, mentors, and investors who get it.
              </p>
            </div>

            {/* Resources & Training */}
            <div className="bg-white rounded-2xl p-6 text-left shadow-sm border border-border/50">
              <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4">
                <span className="text-primary text-xl">📚</span>
              </div>
              <h3 className="text-xl font-bold text-foreground mb-2">Resources & Training</h3>
              <p className="text-muted-foreground">
                Curated content and workshops to sharpen your skills.
              </p>
            </div>

            {/* Quick Wins */}
            <div className="bg-white rounded-2xl p-6 text-left shadow-sm border border-border/50">
              <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4">
                <span className="text-primary text-xl">⚡</span>
              </div>
              <h3 className="text-xl font-bold text-foreground mb-2">Quick Wins</h3>
              <p className="text-muted-foreground">
                Actionable tasks to build momentum and earn BANXX credits.
              </p>
            </div>

            {/* Celebrate Wins */}
            <div className="bg-white rounded-2xl p-6 text-left shadow-sm border border-border/50">
              <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4">
                <span className="text-primary text-xl">🎉</span>
              </div>
              <h3 className="text-xl font-bold text-foreground mb-2">Celebrate Wins</h3>
              <p className="text-muted-foreground">
                Recognition and rewards as you hit milestones.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Select Your Path Section */}
      <section id="select-your-path" className="py-16 px-4 md:px-8 bg-muted/30">
        <div className="max-w-5xl mx-auto">
          <h2 className="font-montserrat text-2xl md:text-4xl font-bold text-foreground text-center mb-12">
            Select Your Path
          </h2>

          <div className="grid md:grid-cols-2 gap-6">
            {pathCards.map((path, index) => (
              <Link
                key={index}
                to={path.link}
                className="group bg-white rounded-xl p-6 shadow-sm border border-border hover:border-primary/50 hover:shadow-md transition-all"
              >
                <h3 className="font-montserrat text-lg md:text-xl font-bold text-foreground mb-3">
                  {path.title}
                </h3>
                <p className="text-muted-foreground mb-4">
                  {path.description}
                </p>
                <span className="text-primary font-semibold inline-flex items-center gap-1">
                  Learn More <ArrowRight className="w-4 h-4" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>


      {/* Orange CTA Section */}
      <section className="py-12 px-4 md:px-8 bg-primary">
        <div className="max-w-4xl mx-auto text-center">
          <Link
            to="/assessment/lite"
            className="inline-flex items-center justify-center gap-2 px-10 py-4 bg-white text-primary font-semibold rounded-full hover:bg-white/90 transition-colors"
          >
            Start by Getting Your ONE Signal Free
            <ArrowRight className="w-5 h-5" />
          </Link>
        </div>
      </section>

      {/* EBW Networks CTA Card */}
      <section className="py-16 px-4 md:px-8">
        <div className="max-w-4xl mx-auto">
          <div className="bg-primary rounded-2xl p-8 md:p-12">
            <h3 className="font-playfair text-2xl md:text-3xl font-bold text-white mb-4">
              EBW Networks
            </h3>
            <p className="text-white/90 text-lg mb-6">
              Are you looking for larger scale, custom data, integrated solutions to power your insight, access and growth?
            </p>
            <p className="text-white">
              Visit EBW Networks{" "}
              <a
                href="https://ebwnetworks.com"
                target="_blank"
                rel="noopener noreferrer"
                className="underline font-semibold hover:text-white/80 inline-flex items-center gap-1"
              >
                here <ArrowRight className="w-4 h-4" />
              </a>
            </p>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Solutions;
