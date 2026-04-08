import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ArrowLeft, ArrowRight, ChevronDown, FileText, Download } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { UniversalNavbar } from '@/components/layout/UniversalNavbar';
import Footer from "@/components/Footer";

const carouselWords = [
  "tech",
  "infrastructure",
  "proven pathways",
  "opportunities",
  "know-how",
  "connections",
  "mentorship",
  "networks",
  "community",
  "deal flow",
  "signals",
  "insight"
];

const AboutUs = () => {
  const navigate = useNavigate();
  const [currentWordIndex, setCurrentWordIndex] = useState(0);
  const [badgeModalOpen, setBadgeModalOpen] = useState(false);
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentWordIndex((prev) => (prev + 1) % carouselWords.length);
    }, 2000);
    return () => clearInterval(interval);
  }, []);
  
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <UniversalNavbar />

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 md:pt-40 md:pb-28 px-4 md:px-8 overflow-hidden">
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-primary via-[hsl(var(--chart-2))] to-primary/40" />

        <div className="max-w-5xl mx-auto">
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="text-sm font-medium text-primary mb-6"
          >
            You're Here to Make the Impossible, Possible. So Are We.
          </motion.p>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="font-montserrat text-4xl md:text-5xl lg:text-6xl font-bold text-foreground leading-[1.1] mb-4"
          >
            We invest in you.
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-lg md:text-xl text-muted-foreground max-w-3xl leading-relaxed mt-6 mb-10"
          >
            With the tools, technology, mentorship, and access you need to build your business, create real impact, unlock personalized opportunities, and connect to capital, contracts, and community—on your terms.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="space-y-2 mb-10"
          >
            <p className="text-2xl md:text-3xl font-bold text-foreground">Build what you envision.</p>
            <p className="text-2xl md:text-3xl font-bold text-foreground">Earn what you deserve.</p>
            <p className="text-2xl md:text-3xl font-bold text-foreground">Go as far as you're willing to go.</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="flex flex-wrap gap-4"
          >
            <Link to="/assessment/lite">
              <Button size="lg" className="rounded-full px-8 py-6 gap-2 text-base">
                Start by Getting Your ONE Signal Free
                <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
            <Button
              size="lg"
              variant="outline"
              className="rounded-full px-8 py-6 gap-2 text-base border-border text-foreground hover:bg-muted"
              onClick={() => document.getElementById('who-we-are')?.scrollIntoView({ behavior: 'smooth' })}
            >
              Learn More
            </Button>
          </motion.div>
        </div>
      </section>

      {/* Orange Banner */}
      <section className="bg-primary py-8 px-4">
        <div className="max-w-5xl mx-auto text-center">
          <p className="text-xl md:text-2xl font-semibold text-primary-foreground">
            We exist to build the final frontier of the global economy.
          </p>
        </div>
      </section>

      {/* Who We Are Section */}
      <section id="who-we-are" className="py-20 px-4 md:px-8 bg-muted/20">
        <div className="max-w-4xl mx-auto">
          <h2 className="font-playfair text-3xl md:text-4xl text-gradient-gold text-center mb-4">
            Who We Are
          </h2>
          <p className="text-center text-muted-foreground mb-12">Click to explore each topic</p>

          <Accordion type="single" collapsible className="space-y-4">
            <AccordionItem value="community" className="bg-card rounded-2xl border border-border px-6">
              <AccordionTrigger className="text-lg font-semibold text-foreground hover:no-underline py-6">
                A Community & Ecosystem Open to All
              </AccordionTrigger>
              <AccordionContent className="text-muted-foreground pb-6">
                We are a community and new financial ecosystem inspired by women, focused on women, and open to all. We believe meaningful, lasting impact happens through collaboration—and we are excited to work alongside both women and men who share our commitment to growth, opportunity, and shared prosperity.
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="problem-we-solve" className="bg-card rounded-2xl border border-border px-6">
              <AccordionTrigger className="text-lg font-semibold text-foreground hover:no-underline py-6">
                The Problem We Solve
              </AccordionTrigger>
              <AccordionContent className="text-muted-foreground pb-6 space-y-6">
                <p className="text-xl font-bold text-primary">
                  Personalized Access to Opportunity at Scale.
                </p>
                
                <p>
                  We know you are trying to do business with us too—as when we do, working together we ALL make more money and grow a better global economy.
                </p>

                <div className="space-y-3">
                  <p>
                    There are <span className="font-bold text-foreground">13,000 decision makers</span> controlling <span className="font-bold text-foreground">$53 trillion in GDP</span> (who do business in the #iykyk way).
                  </p>
                  <p>
                    There are over <span className="font-bold text-foreground">175 million women entrepreneurs</span> seeking access (who also do business in a #iykyk or #iykyDk way).
                  </p>
                </div>

                <p className="text-lg font-bold text-foreground">
                  That's a ratio of 1 to 13,461.
                </p>

                <p className="text-xl font-bold text-primary">
                  The Real Access Problem is Data, Trust and Fluency.
                </p>

                <p className="text-lg font-bold text-foreground">
                  We are fixing that.
                </p>
              </AccordionContent>
            </AccordionItem>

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
                    <h4 className="font-semibold text-foreground">Create</h4>
                    <p className="text-sm text-muted-foreground">
                      Start for Free and create your customized "light switch"— Your unique ONE Signal
                    </p>
                  </div>
                  <div className="text-center space-y-3">
                    <div className="w-14 h-14 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xl font-bold mx-auto">
                      2
                    </div>
                    <h4 className="font-semibold text-foreground">Activate</h4>
                    <p className="text-sm text-muted-foreground">
                      Enter your invitation code to activate your unique ONE Signal, build value and start watching your BANXX account grow
                    </p>
                  </div>
                  <div className="text-center space-y-3">
                    <div className="w-14 h-14 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xl font-bold mx-auto">
                      3
                    </div>
                    <h4 className="font-semibold text-foreground">Amplify</h4>
                    <p className="text-sm text-muted-foreground">
                      The more value you create inside the ONE Network, the faster bigger opportunities and your BANXX account grow. Upgrade to take the Full Assessment & Get Your detailed ONE Blueprint to give you "Certified Status", Earn a Badge Color beyond Orange (Level 2 of 7) & gain deeper/wider personalization for you.
                    </p>
                  </div>
                </div>
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="get-started" className="bg-card rounded-2xl border border-border px-6">
              <AccordionTrigger className="text-lg font-semibold text-foreground hover:no-underline py-6">
                Get Started by Creating and Activating your ONE Signal
              </AccordionTrigger>
              <AccordionContent className="text-muted-foreground pb-6 space-y-6">
                <p>
                  The ONE Signal is the point of singularity—a customized "light switch" if you will—that allows you to become visible when you activate in the ONE Network: A trusted global community where value creation is a natural magnet for wealth. The ONE Signal (aka your ONE Badge) is your "ticket" to get into the world of ONE. It is free to start, you earn credits the more active you are and you can upgrade at any time and pay for exactly what you need.
                </p>
                
                <p>
                  The ONE Signal is more than an identifier—it's your key to a new global financial ecosystem. When activated, it connects you to verified opportunities, aligned capital, and a community building the future together. <Link to="/assessment/lite" className="text-primary underline hover:text-primary/80">Create your ONE Signal.</Link>
                </p>
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="helping-grow" className="bg-card rounded-2xl border border-border px-6">
              <AccordionTrigger className="text-lg font-semibold text-foreground hover:no-underline py-6">
                Helping You Grow & Achieve What You Deserve
              </AccordionTrigger>
              <AccordionContent className="text-muted-foreground pb-6">
                We exist to help you grow revenue, profit, market share, and impact—for generations to come achieving what you dream, desire, and deserve in life—built on relationships that create authentic connections & value and that are a natural magnet for wealth.
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="seen-heard" className="bg-card rounded-2xl border border-border px-6">
              <AccordionTrigger className="text-lg font-semibold text-foreground hover:no-underline py-6">
                A Place Where You Are Seen, Heard & Valued
              </AccordionTrigger>
              <AccordionContent className="text-muted-foreground pb-6">
                The ONE Network is a place where you can come—regardless of money, background, education, mentors, or geography—and grow. A place where you are seen, heard, celebrated, sought out, and valued. From women creating and inheriting trillions, to women in parts of the world where they aren't even allowed to hold a bank account.
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="banxx" className="bg-card rounded-2xl border border-border px-6">
              <AccordionTrigger className="text-lg font-semibold text-foreground hover:no-underline py-6">
                BANXX: A Currency Based on Value Creation
              </AccordionTrigger>
              <AccordionContent className="text-muted-foreground pb-6">
                Inside The ONE Network, we use cash and traditional currency as well as leveraging BANXX—a new contribution-based currency that rewards value creation, not just money changing hands. BANXX allows you to earn, access, and unlock opportunity through participation, knowledge-sharing, collaboration, and leadership. When you get your ONE Signal, you immediately start earning credits in your BANXX account that can be redeemed in the ONE Network and places that accept BANXX.
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="connect" className="bg-card rounded-2xl border border-border px-6">
              <AccordionTrigger className="text-lg font-semibold text-foreground hover:no-underline py-6">
                Connect & Do Business Together
              </AccordionTrigger>
              <AccordionContent className="text-muted-foreground pb-6">
                Connect, activate, and do business with impact-focused, wealth-building women leaders, entrepreneurs and innovators with the Fortune 2000, investors, policy makers and philanthropists seeking to do business together.
              </AccordionContent>
            </AccordionItem>

            {/* More About the ONE Signal & Badge — opens as popup */}
            <div className="bg-card rounded-2xl border border-border px-6 py-6">
              <button
                onClick={() => setBadgeModalOpen(true)}
                className="flex items-center justify-between w-full text-lg font-semibold text-foreground hover:text-primary transition-colors"
              >
                More About the ONE Signal & Badge
                <ArrowRight className="w-5 h-5" />
              </button>
            </div>

            <AccordionItem value="about-us" className="bg-card rounded-2xl border border-border px-6">
              <AccordionTrigger className="text-lg font-semibold text-foreground hover:no-underline py-6">
                About Us
              </AccordionTrigger>
              <AccordionContent className="text-muted-foreground pb-6">
                Open to all, EBWONE is a federated enterprise building the final frontier of the global economy—where independent entrepreneurs, enterprises, and institutions scale together. EBWONE operates within EBW Networks and is led by the team behind Empowering a Billion Women (EBW) and our Founder & CEO Ingrid Vanderveldt (IV)—The #1 ranked global superconnector (Fast Company) and ranked one of Oprah's Top 100 Global Leaders. She is a 7-time $1M+ venture builder (with 2 ventures over $100M), and globally recognized expert, speaker and leader in diplomacy efforts on innovation, technology, economic development, women and the future of the global economy. Together she works alongside and builds with our world-class experienced and proven team as well as with the support and guidance from our accountants, bankers, lawyers, advisors and investors. Our team hails from entrepreneurship/innovation, Fortune 2000, investments, government and philanthropy committed to impact at scale. We exist to make the impossible possible—using proven systems, technology, and collaboration to expand opportunity, wealth, and legacy for ONE person at a time—creating a new financial ecosystem at size and scale the world has never seen—accessible to all.
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </div>
      </section>

      {/* The Problem We Solve Section */}
      <section className="py-20 px-4 md:px-8">
        <div className="max-w-5xl mx-auto">
          <div className="space-y-6 mb-16">
            <h2 className="font-playfair text-3xl md:text-4xl text-gradient-gold text-center">
              The Problem We Solve:
            </h2>
            <p className="text-xl md:text-2xl font-bold text-foreground text-center">
              Personalized Access to Opportunity at Scale.
            </p>
            
            <p className="text-lg text-muted-foreground max-w-4xl mx-auto">
              We know you are trying to do business with us too as when we do— working together we ALL make more money and grow a better global economy.
            </p>
            
            <div className="space-y-4 max-w-4xl mx-auto">
              <p className="text-lg text-muted-foreground">
                There are <strong className="text-foreground">13,000 decision makers</strong> controlling $53 trillion in GDP (who do business in the #iykyk way).
              </p>
              <p className="text-lg text-muted-foreground">
                There are over <strong className="text-foreground">175 million women entrepreneurs</strong> seeking access (who also do business in a #iykyk or #iykyDk way).
              </p>
              <p className="text-xl md:text-2xl font-bold text-foreground">
                That's a ratio of 1 to 13,461. The <em>Real</em> Access Problem is Data, Trust and Fluency.
              </p>
              <p className="text-xl font-semibold text-primary">
                We are fixing that.
              </p>
            </div>
            
            <p className="text-lg text-muted-foreground pt-4">
              Select your path below to learn more.
            </p>
          </div>

          {/* Path Cards */}
          <div className="grid md:grid-cols-2 gap-6">
            <Link
              to="/creators"
              className="group bg-card rounded-2xl p-8 border border-border hover:border-primary/30 hover:shadow-lg transition-all"
            >
              <h3 className="font-montserrat text-xl font-bold text-foreground mb-3 group-hover:text-primary transition-colors">
                Creators, Entrepreneurs, Intrapreneurs, Visionaries & Innovators
              </h3>
              <p className="text-muted-foreground mb-4">
                Build, grow, and scale your vision with access to mentorship, community, and a new financial ecosystem designed for you.
              </p>
              <span className="text-primary font-semibold inline-flex items-center gap-1">
                Learn More <ArrowRight className="w-4 h-4" />
              </span>
            </Link>

            <Link
              to="/investors"
              className="group bg-card rounded-2xl p-8 border border-border hover:border-primary/30 hover:shadow-lg transition-all"
            >
              <h3 className="font-montserrat text-xl font-bold text-foreground mb-3 group-hover:text-primary transition-colors">
                Investors
              </h3>
              <p className="text-muted-foreground mb-4">
                Access data-driven, women-led opportunities with proven upside and scalable impact.
              </p>
              <span className="text-primary font-semibold inline-flex items-center gap-1">
                Learn More <ArrowRight className="w-4 h-4" />
              </span>
            </Link>

            <Link
              to="/fortune-2000"
              className="group bg-card rounded-2xl p-8 border border-border hover:border-primary/30 hover:shadow-lg transition-all"
            >
              <h3 className="font-montserrat text-xl font-bold text-foreground mb-3 group-hover:text-primary transition-colors">
                Fortune 2000 Companies
              </h3>
              <p className="text-muted-foreground mb-4">
                Partner with high-performing women-led businesses to drive innovation and growth.
              </p>
              <span className="text-primary font-semibold inline-flex items-center gap-1">
                Learn More <ArrowRight className="w-4 h-4" />
              </span>
            </Link>

            <Link
              to="/governments"
              className="group bg-card rounded-2xl p-8 border border-border hover:border-primary/30 hover:shadow-lg transition-all"
            >
              <h3 className="font-montserrat text-xl font-bold text-foreground mb-3 group-hover:text-primary transition-colors">
                Governments
              </h3>
              <p className="text-muted-foreground mb-4">
                Build economic resilience through inclusive policies and women-led enterprise development.
              </p>
              <span className="text-primary font-semibold inline-flex items-center gap-1">
                Learn More <ArrowRight className="w-4 h-4" />
              </span>
            </Link>

            <Link
              to="/philanthropists"
              className="group bg-card rounded-2xl p-8 border border-border hover:border-primary/30 hover:shadow-lg transition-all"
            >
              <h3 className="font-montserrat text-xl font-bold text-foreground mb-3 group-hover:text-primary transition-colors">
                Philanthropists & Donors
              </h3>
              <p className="text-muted-foreground mb-4">
                Maximize your impact by supporting scalable, sustainable women-led initiatives.
              </p>
              <span className="text-primary font-semibold inline-flex items-center gap-1">
                Learn More <ArrowRight className="w-4 h-4" />
              </span>
            </Link>

            <Link
              to="/community-builders"
              className="group bg-card rounded-2xl p-8 border border-border hover:border-primary/30 hover:shadow-lg transition-all"
            >
              <h3 className="font-montserrat text-xl font-bold text-foreground mb-3 group-hover:text-primary transition-colors">
                Community Builders
              </h3>
              <p className="text-muted-foreground mb-4">
                Strengthen your community through collaborative networks and shared resources.
              </p>
              <span className="text-primary font-semibold inline-flex items-center gap-1">
                Learn More <ArrowRight className="w-4 h-4" />
              </span>
            </Link>

            <Link
              to="/networks"
              className="group bg-card rounded-2xl p-8 border border-border hover:border-primary/30 hover:shadow-lg transition-all md:col-span-2 lg:col-span-1"
            >
              <h3 className="font-montserrat text-xl font-bold text-foreground mb-3 group-hover:text-primary transition-colors">
                Networks
              </h3>
              <p className="text-muted-foreground mb-4">
                Expand your reach and influence through strategic partnerships and alliances.
              </p>
              <span className="text-primary font-semibold inline-flex items-center gap-1">
                Learn More <ArrowRight className="w-4 h-4" />
              </span>
            </Link>
          </div>
        </div>
      </section>

      {/* Inspiring Quotes Section */}
      <section className="py-20 px-4 md:px-8 bg-muted/20">
        <div className="max-w-6xl mx-auto">
          <h2 className="font-montserrat text-2xl md:text-3xl font-bold text-foreground text-center mb-12">
            18 Quotes on Value Creation, Community Building and Wealth
          </h2>

          {/* Quote Grid */}
          <div className="space-y-6">
            {/* Row 1 - Featured Quotes */}
            <div className="grid md:grid-cols-3 gap-6">
              {/* Warren Buffett - Dark Card */}
              <div className="bg-gray-900 text-white rounded-2xl p-8 flex flex-col justify-between min-h-[280px]">
                <blockquote className="font-montserrat text-2xl md:text-3xl font-bold leading-tight">
                  "Women are key to prosperity."
                </blockquote>
                <cite className="text-orange-400 not-italic font-medium text-sm">— Warren Buffett</cite>
              </div>

              {/* Melinda Gates - Pink Card */}
              <div className="bg-pink-100 rounded-2xl p-8 flex flex-col justify-between min-h-[280px]">
                <span className="text-5xl text-pink-400 leading-none font-playfair">"</span>
                <blockquote className="font-playfair text-xl leading-snug text-gray-800">
                  When we invest in women, we invest in a powerful source of global development.
                </blockquote>
                <cite className="text-gray-600 not-italic text-sm">— Melinda Gates</cite>
              </div>

              {/* Ayn Rand - Light Gradient Card */}
              <div className="bg-gradient-to-br from-pink-50 to-orange-50 rounded-2xl p-8 flex flex-col justify-between min-h-[280px]">
                <blockquote className="font-montserrat text-xl text-gray-800 leading-snug">
                  "Money is only a tool. It will take you wherever you wish, but it will not replace you as the driver."
                </blockquote>
                <cite className="text-gray-600 not-italic text-sm">— Ayn Rand</cite>
              </div>
            </div>

            {/* Row 2 - Ingrid Vanderveldt Featured */}
            <div className="grid md:grid-cols-3 gap-6">
              {/* Ingrid Vanderveldt - Featured Orange Card */}
              <div className="bg-primary text-white rounded-2xl p-8 flex flex-col justify-between min-h-[280px]">
                <blockquote className="font-montserrat text-2xl font-bold leading-tight">
                  "The ONE Network is where value creation is a natural magnet for wealth."
                </blockquote>
                <cite className="text-orange-100 not-italic font-medium text-sm">— Ingrid Vanderveldt</cite>
              </div>

              {/* Peter Drucker - Dark Card */}
              <div className="bg-gray-900 text-white rounded-2xl p-8 flex flex-col justify-between min-h-[280px]">
                <blockquote className="font-montserrat text-xl font-bold leading-snug">
                  "Value creation is the only legitimate source of wealth."
                </blockquote>
                <cite className="text-orange-400 not-italic font-medium text-sm">— Peter Drucker</cite>
              </div>

              {/* Naval Ravikant - White Card */}
              <div className="bg-white border border-border rounded-2xl p-8 flex flex-col justify-between min-h-[280px]">
                <blockquote className="font-montserrat text-xl text-gray-800 leading-snug">
                  "Money is a by-product of value creation."
                </blockquote>
                <cite className="text-gray-600 not-italic text-sm">— Naval Ravikant</cite>
              </div>
            </div>

            {/* Row 3 */}
            <div className="grid md:grid-cols-3 gap-6">
              {/* Anonymous - Gradient Card */}
              <div className="bg-gradient-to-br from-pink-50 to-orange-50 rounded-2xl p-8 flex flex-col justify-between min-h-[280px]">
                <blockquote className="font-montserrat text-xl text-gray-800 leading-snug">
                  "Money follows value the way shadows follow light."
                </blockquote>
                <cite className="text-gray-600 not-italic text-sm">— Anonymous (often cited in entrepreneurial circles)</cite>
              </div>

              {/* Tony Robbins - Pink Card */}
              <div className="bg-pink-100 rounded-2xl p-8 flex flex-col justify-between min-h-[280px]">
                <span className="text-5xl text-pink-400 leading-none font-playfair">"</span>
                <blockquote className="font-playfair text-lg leading-snug text-gray-800">
                  The secret of wealth is simple: find a way to do more for others than anyone else does.
                </blockquote>
                <cite className="text-gray-600 not-italic text-sm">— Tony Robbins</cite>
              </div>

              {/* Meaningful Problems - Dark Card */}
              <div className="bg-gray-900 text-white rounded-2xl p-8 flex flex-col justify-between min-h-[280px]">
                <blockquote className="font-montserrat text-xl font-bold leading-snug">
                  "When you solve meaningful problems for enough people, wealth becomes inevitable."
                </blockquote>
                <cite className="text-orange-400 not-italic font-medium text-sm">— Unknown</cite>
              </div>
            </div>

            {/* Row 4 */}
            <div className="grid md:grid-cols-3 gap-6">
              {/* Margaret Bonnano - Pink Card */}
              <div className="bg-pink-100 rounded-2xl p-8 flex flex-col justify-between min-h-[280px]">
                <span className="text-5xl text-pink-400 leading-none font-playfair">"</span>
                <blockquote className="font-playfair text-lg leading-snug text-gray-800">
                  Being rich is having money; being wealthy is having time.
                </blockquote>
                <cite className="text-gray-600 not-italic text-sm">— Margaret Bonnano, Author</cite>
              </div>

              {/* Rhonda Byrne - White Card with Orange Text */}
              <div className="bg-white border border-border rounded-2xl p-8 flex flex-col justify-between min-h-[280px]">
                <blockquote className="text-lg text-primary leading-snug">
                  "To attract money, you must focus on wealth. It is impossible to bring more money into your life when you are noticing you do not have enough, because that means you are thinking thoughts that you do not have enough."
                </blockquote>
                <cite className="text-gray-600 not-italic text-sm">Rhonda Byrne, author of The Secret</cite>
              </div>

              {/* Candace Bushnell - Dark Card */}
              <div className="bg-gray-900 text-white rounded-2xl p-8 flex flex-col justify-between min-h-[280px]">
                <blockquote className="font-montserrat text-lg leading-snug">
                  Money follows art. Money wants what it can't buy. Class and talent. And remember while there's a talent for making money, it takes real talent to know how to spend it.
                </blockquote>
                <cite className="text-orange-400 not-italic font-medium text-sm">Candace Bushnell</cite>
              </div>
            </div>

            {/* Row 5 */}
            <div className="grid md:grid-cols-2 gap-6">
              {/* Oprah - Large Text Quote */}
              <div className="bg-gradient-to-br from-pink-50 to-orange-50 rounded-2xl p-8 flex flex-col justify-between min-h-[280px]">
                <blockquote className="font-montserrat text-xl md:text-2xl text-gray-800 leading-snug">
                  "I had no idea that being my authentic self could make me as rich as I've become. If I had, I would have done it a lot earlier."
                </blockquote>
                <cite className="text-gray-600 not-italic text-sm">— Oprah Winfrey</cite>
              </div>

              {/* Linda Davis Taylor - Simple Quote */}
              <div className="bg-white border border-border rounded-2xl p-8 flex flex-col justify-between min-h-[280px]">
                <blockquote className="font-montserrat text-xl text-gray-800 leading-snug">
                  "Give a woman a dollar, and she can put it to good use. Teach her about how money really works, and she can change the world."
                </blockquote>
                <cite className="text-gray-600 not-italic text-sm">— Linda Davis Taylor, former CEO, Clifford Swan Investment Counselors</cite>
              </div>
            </div>

            {/* Row 6 */}
            <div className="grid md:grid-cols-2 gap-6">
              <div className="bg-pink-100 rounded-2xl p-8 flex flex-col justify-between min-h-[200px]">
                <blockquote className="font-playfair text-xl leading-snug text-gray-800">
                  "A woman's best protection is a little money of her own."
                </blockquote>
                <cite className="text-gray-600 not-italic text-sm">— Clare Boothe Luce</cite>
              </div>

              <div className="bg-white border border-border rounded-2xl p-8 flex flex-col justify-between min-h-[200px]">
                <blockquote className="font-montserrat text-xl text-gray-800 leading-snug">
                  "Friends and good manners will carry you where money won't go."
                </blockquote>
                <cite className="text-gray-600 not-italic text-sm">— Margaret Walker</cite>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Whitepapers Section */}
      <section id="whitepapers" className="py-20 px-4 md:px-8 bg-muted/20">
        <div className="max-w-4xl mx-auto">
          <h2 className="font-playfair text-3xl md:text-4xl text-gradient-gold text-center mb-4">
            Whitepapers & Research
          </h2>
          <p className="text-center text-muted-foreground mb-12">
            Insights and data-driven research from EBW Worldwide
          </p>

          <div className="grid gap-6">
            {/* Whitepaper Card */}
            <a 
              href="/whitepapers/WP_TheRub_Women_and_Spend.pdf" 
              target="_blank" 
              rel="noopener noreferrer"
              className="group bg-card rounded-2xl border border-border p-6 hover:border-primary/50 hover:shadow-lg transition-all duration-300"
            >
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0 group-hover:bg-primary/20 transition-colors">
                  <FileText className="w-6 h-6 text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-lg text-foreground group-hover:text-primary transition-colors mb-2">
                    The RUB: Why Women Drive the Global Economy—But Lack Access to Capital and Contracts
                  </h3>
                  <p className="text-muted-foreground text-sm mb-3">
                    Women influence the majority of global consumer spending, shaping trillions of dollars in annual economic activity. Yet this influence has not translated into proportional access to capital, institutional contracts, or long-term wealth creation. This white paper explains why.
                  </p>
                  <div className="flex items-center gap-4 text-xs text-muted-foreground">
                    <span>EBW.ONE Research & Data Division</span>
                    <span>•</span>
                    <span>January 2026</span>
                    <span className="ml-auto flex items-center gap-1 text-primary font-medium">
                      <Download className="w-3 h-3" /> Download PDF
                    </span>
                  </div>
                </div>
              </div>
            </a>

            {/* Whitepaper Card 2 */}
            <a 
              href="/whitepapers/Strategic_Case_Investing_in_Women.pdf" 
              target="_blank" 
              rel="noopener noreferrer"
              className="group bg-card rounded-2xl border border-border p-6 hover:border-primary/50 hover:shadow-lg transition-all duration-300"
            >
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0 group-hover:bg-primary/20 transition-colors">
                  <FileText className="w-6 h-6 text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-lg text-foreground group-hover:text-primary transition-colors mb-2">
                    Why Capital Should Care: The Strategic Case for Investing in Women's Economic Power
                  </h3>
                  <p className="text-muted-foreground text-sm mb-3">
                    Women represent the largest remaining untapped engine of economic growth, profitability, and stability. This paper outlines why capital providers, corporations, and governments are increasingly compelled to engage women as economic leaders, founders, suppliers, and decision-makers.
                  </p>
                  <div className="flex items-center gap-4 text-xs text-muted-foreground">
                    <span>EBW.ONE Research & Data Division</span>
                    <span>•</span>
                    <span>January 2026</span>
                    <span className="ml-auto flex items-center gap-1 text-primary font-medium">
                      <Download className="w-3 h-3" /> Download PDF
                    </span>
                  </div>
                </div>
              </div>
            </a>
          </div>
        </div>
      </section>

      {/* Closing Statement Section */}
      <section className="py-20 px-4 md:px-8">
        <div className="max-w-4xl mx-auto text-center space-y-8">
          <div className="space-y-4">
            <p className="text-2xl md:text-3xl font-bold text-foreground">Our mindset is growth.</p>
            <p className="text-2xl md:text-3xl font-bold text-foreground">Our mission is access.</p>
            <p className="text-2xl md:text-3xl font-bold text-foreground">Our commitment is to help you start, grow, and scale—in every way.</p>
          </div>

          <div className="space-y-2 pt-8">
            <p className="text-xl text-muted-foreground">This is where contribution becomes currency.</p>
            <p className="text-xl text-muted-foreground">This is where growth is fueled.</p>
            <p className="text-xl text-muted-foreground">This is where The $28T Global Rise is happening —together.</p>
          </div>
        </div>
      </section>

      {/* Final CTA Section */}
      <section className="py-16 px-4 md:px-8 bg-muted/20">
        <div className="max-w-4xl mx-auto text-center">
          <Link to="/assessment/lite">
            <Button className="bg-primary hover:bg-primary/90 text-primary-foreground px-12 py-6 text-lg font-semibold rounded-full">
              Start by Getting Your ONE Signal Free
            </Button>
          </Link>
        </div>
      </section>
      
      {/* ONE Signal & Badge Detail Modal */}
      <Dialog open={badgeModalOpen} onOpenChange={setBadgeModalOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="font-montserrat text-xl">
              More About the ONE Signal & Badge
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-6 max-h-[70vh] overflow-y-auto pr-2">
            <Accordion type="single" collapsible className="space-y-3">
              <AccordionItem value="what" className="bg-muted/30 rounded-xl border border-border px-4">
                <AccordionTrigger className="text-base font-semibold text-foreground hover:no-underline py-4">
                  What is the ONE Signal & Badge™
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground pb-4 space-y-4">
                  <p>
                    <strong>Think of The ONE Signal & Badge as your "Bat Signal."</strong> When your Signal is turned "on" it magnetizes personalized opportunities to you—AND you can leverage it to get the help you need. Immediately. Real time—with our always-on team of Experts right here in the EBW.ONE Network.
                  </p>
                  <p>
                    <strong>Get in. Turn On. Grow. That's it.</strong> Go as far and as big as you choose to go—and do it with confidence knowing EBW's Got. Your. Back.
                  </p>
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="decoding" className="bg-muted/30 rounded-xl border border-border px-4">
                <AccordionTrigger className="text-base font-semibold text-foreground hover:no-underline py-4">
                  Decoding Your ONE Signal / ONE Badge
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground pb-4 space-y-4">
                  <p>
                    Your Signal is also your Badge—the Badge that shows who you are, where you are from, and where you are headed. It comprises thousands of pieces of qualitative and quantitative data so that we can meet you exactly where you are and help you get to where you want to go.
                  </p>
                  <div className="space-y-3 bg-muted/30 rounded-lg p-4 mt-3">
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
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="colors" className="bg-muted/30 rounded-xl border border-border px-4">
                <AccordionTrigger className="text-base font-semibold text-foreground hover:no-underline py-4">
                  Badge Colors & Levels
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground pb-4">
                  <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4 pt-2">
                    {[
                      { name: "White", level: 1 },
                      { name: "Orange", level: 2 },
                      { name: "Yellow", level: 3 },
                      { name: "Green", level: 4 },
                      { name: "Blue", level: 5 },
                      { name: "Purple", level: 6 },
                      { name: "Black", level: 7 },
                    ].map((b) => (
                      <div key={b.name} className="text-center">
                        <img
                          src={`https://hub.ebw.one/badges/${b.name === "Blue" ? "teal" : b.name.toLowerCase()}.png`}
                          alt={`${b.name} Badge`}
                          className="w-14 h-14 mx-auto mb-1"
                        />
                        <p className="font-semibold text-sm">{b.name}</p>
                        <p className="text-xs text-muted-foreground">Level {b.level}</p>
                      </div>
                    ))}
                  </div>
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </div>
        </DialogContent>
      </Dialog>

      <Footer />
    </div>
  );
};

export default AboutUs;
