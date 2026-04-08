import { useEffect } from 'react';
import { UniversalNavbar } from '@/components/layout/UniversalNavbar';
import { Button } from '@/components/ui/button';
import { Link, useNavigate } from 'react-router-dom';
import { useSafeBackNavigation } from '@/hooks/useSafeBackNavigation';
import {
  Shield,
  Heart,
  Eye,
  Target,
  Users,
  Building2,
  TrendingUp,
  Scale,
  RefreshCw,
  CreditCard,
  AlertTriangle,
  CheckCircle,
  ArrowRight,
  ArrowLeft,
} from 'lucide-react';

const Promise = () => {
  const navigate = useNavigate();
  const handleBack = useSafeBackNavigation();
  
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);
  
  return (
    <div className="min-h-screen bg-background">
      <UniversalNavbar />

      {/* Hero Section */}
      <section className="relative py-20 lg:py-32 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-accent/5" />
        <div className="container relative">
          <div className="max-w-4xl mx-auto">
            {/* Back Button */}
            <Button 
              variant="ghost" 
              onClick={handleBack}
              className="mb-6 gap-2"
            >
              <ArrowLeft className="h-4 w-4" />
              Back
            </Button>
            
            <div className="text-center">
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight mb-6">
              Our Promise & EBW Guarantee
            </h1>
            <p className="text-xl text-muted-foreground mb-4">
              ...and our Expectations of The Global Community of Members and Those who Shop and Do Business with Us.
            </p>
            <p className="text-lg text-muted-foreground mb-8">
              Together, we are building the final frontier of the global economy anchored in meaningful connections with value-aligned leaders, communities & networks.
            </p>
            <p className="text-xl font-semibold text-primary mb-8">
              With them, a New Financial Ecosystem is our goal.
            </p>
            <p className="text-lg text-muted-foreground mb-4">
              EBW.ONE is building a new financial and economic ecosystem—through the eyes of women and open to all—grounded in integrity, authenticity, transparency, and alignment.
            </p>
            <p className="text-muted-foreground">
              EBW.ONE operates as trusted ecosystem infrastructure, facilitating access, alignment, and visibility between entrepreneurs, enterprises, corporates, governments, and investors.
            </p>
            </div>
          </div>
        </div>
      </section>

      {/* Core Principles */}
      <section className="py-16 bg-muted/30">
        <div className="container">
          <div className="max-w-4xl mx-auto">
            <h2 className="text-3xl font-bold text-center mb-4">Building a New Financial Ecosystem</h2>
            <p className="text-center text-lg text-muted-foreground mb-12">
              EBW.ONE is intentionally designing and operating a global economic platform that differs from traditional financial, investment, and marketplace models.
            </p>

            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              {[
                { icon: Shield, title: 'Integrity', description: 'In representation and engagement' },
                { icon: Heart, title: 'Authenticity', description: 'In participation and disclosure' },
                { icon: Eye, title: 'Transparency', description: 'In process, positioning, and expectations' },
                { icon: Target, title: 'Alignment', description: 'Of incentives across participants' },
              ].map((principle) => (
                <div key={principle.title} className="bg-card rounded-xl border p-6 text-center">
                  <principle.icon className="h-10 w-10 text-primary mx-auto mb-4" />
                  <h3 className="font-bold text-lg mb-2">{principle.title}</h3>
                  <p className="text-muted-foreground text-sm">{principle.description}</p>
                </div>
              ))}
            </div>

            <p className="text-center text-muted-foreground">
              EBW.ONE seeks aligned participants who understand that long-term value creation requires collaboration, trust, and continuous improvement.
            </p>
          </div>
        </div>
      </section>

      {/* Shared Expectations */}
      <section className="py-16">
        <div className="container">
          <div className="max-w-4xl mx-auto">
            <div className="flex items-start gap-4 mb-8">
              <Users className="h-8 w-8 text-primary shrink-0" />
              <div>
                <h2 className="text-2xl font-bold mb-4">Shared Expectations and Participation Standards</h2>
                <p className="text-muted-foreground mb-6">
                  Because EBW.ONE is supporting a new and evolving economic framework, participants acknowledge and accept that:
                </p>
                <ul className="space-y-3">
                  {[
                    'Systems, processes, and outcomes may evolve over time',
                    'Not all engagements will result in the same outcomes',
                    'Continuous refinement is part of responsible innovation',
                  ].map((item, i) => (
                    <li key={i} className="flex items-start gap-3">
                      <CheckCircle className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                      <span className="text-muted-foreground">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            <p className="text-muted-foreground border-l-4 border-primary pl-4">
              Participants are expected to engage in good faith, maintain professional conduct, and communicate constructively. EBW.ONE is committed to responsiveness and accountability and expects the same standard from ecosystem participants.
            </p>
          </div>
        </div>
      </section>

      {/* Risk Alignment */}
      <section className="py-16 bg-muted/30">
        <div className="container">
          <div className="max-w-4xl mx-auto">
            <div className="flex items-start gap-4 mb-8">
              <Scale className="h-8 w-8 text-primary shrink-0" />
              <div>
                <h2 className="text-2xl font-bold mb-4">EBW.ONE's Role in Risk Alignment and Transparency</h2>
                <p className="text-muted-foreground mb-6">
                  EBW.ONE functions as an ecosystem facilitator and alignment layer, helping reduce friction between entrepreneurs, enterprises, corporates, governments, and investors.
                </p>
              </div>
            </div>

            <p className="font-semibold mb-4">EBW.ONE:</p>
            <ul className="space-y-3 mb-8">
              {[
                'Supports entrepreneurs and innovators through access, visibility, and opportunity',
                'Provides corporates, governments, and investors with improved clarity regarding potential alignment, risk considerations, and engagement context',
                'Facilitates introductions and connections designed to improve the likelihood of productive outcomes',
              ].map((item, i) => (
                <li key={i} className="flex items-start gap-3">
                  <CheckCircle className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                  <span className="text-muted-foreground">{item}</span>
                </li>
              ))}
            </ul>

            <div className="bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 rounded-lg p-4 flex items-start gap-3">
              <AlertTriangle className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
              <p className="text-amber-800 dark:text-amber-200 text-sm">
                EBW.ONE does not eliminate risk. Participation in the ecosystem does not guarantee outcomes, performance, or results.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Corporate and Government */}
      <section className="py-16">
        <div className="container">
          <div className="max-w-4xl mx-auto">
            <div className="flex items-start gap-4 mb-8">
              <Building2 className="h-8 w-8 text-primary shrink-0" />
              <div>
                <h2 className="text-2xl font-bold mb-4">Corporate and Government Engagement Commitment</h2>
                <p className="text-muted-foreground mb-6">
                  For corporates and governmental entities, EBW.ONE facilitates curated introductions to enterprises operating within its ecosystem.
                </p>
              </div>
            </div>

            <p className="font-semibold mb-4">EBW.ONE:</p>
            <ul className="space-y-3 mb-8">
              {[
                'Applies qualification and screening standards intended to reduce misalignment',
                'Provides contextual information to support evaluation',
                'Stands behind the integrity of its platform and engagement process',
              ].map((item, i) => (
                <li key={i} className="flex items-start gap-3">
                  <CheckCircle className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                  <span className="text-muted-foreground">{item}</span>
                </li>
              ))}
            </ul>

            <div className="bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 rounded-lg p-4 flex items-start gap-3">
              <AlertTriangle className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
              <p className="text-amber-800 dark:text-amber-200 text-sm">
                EBW.ONE does not guarantee performance or success. Engagement outcomes depend on numerous factors outside EBW.ONE's control.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Replacement and Refund */}
      <section className="py-16 bg-muted/30">
        <div className="container">
          <div className="max-w-4xl mx-auto">
            <div className="flex items-start gap-4 mb-8">
              <RefreshCw className="h-8 w-8 text-primary shrink-0" />
              <div>
                <h2 className="text-2xl font-bold mb-4">Replacement and Refund Process</h2>
                <p className="text-muted-foreground mb-6">
                  If an engagement does not meet stated expectations despite good-faith participation:
                </p>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-6 mb-8">
              <div className="bg-card rounded-xl border p-6">
                <div className="w-10 h-10 bg-primary text-primary-foreground rounded-full flex items-center justify-center font-bold mb-4">
                  1
                </div>
                <p className="text-muted-foreground">
                  The participant agrees to allow EBW.ONE the opportunity to facilitate a replacement engagement with an alternative enterprise within the ecosystem, where reasonably available.
                </p>
              </div>
              <div className="bg-card rounded-xl border p-6">
                <div className="w-10 h-10 bg-primary text-primary-foreground rounded-full flex items-center justify-center font-bold mb-4">
                  2
                </div>
                <p className="text-muted-foreground">
                  If the replacement engagement does not meet expectations, EBW.ONE will refund applicable fees paid for that specific engagement.
                </p>
              </div>
            </div>

            <p className="text-center text-muted-foreground">
              This process is intended to promote fairness while preserving ecosystem integrity.
            </p>
          </div>
        </div>
      </section>

      {/* Platform Access */}
      <section className="py-16">
        <div className="container">
          <div className="max-w-4xl mx-auto">
            <div className="flex items-start gap-4 mb-8">
              <CreditCard className="h-8 w-8 text-primary shrink-0" />
              <h2 className="text-2xl font-bold">Platform Access, Usage Fees, and Satisfaction Policy</h2>
            </div>

            <div className="grid md:grid-cols-3 gap-6 mb-6">
              <div className="bg-card rounded-xl border p-6">
                <h3 className="font-bold text-lg mb-2">Free Access</h3>
                <p className="text-muted-foreground text-sm">
                  Access to the EBW.ONE platform is available at no cost.
                </p>
              </div>
              <div className="bg-card rounded-xl border p-6">
                <h3 className="font-bold text-lg mb-2">Usage-Based Fees</h3>
                <p className="text-muted-foreground text-sm">
                  Certain platform features and services are subject to usage-based fees designed to cover infrastructure and operational costs.
                </p>
              </div>
              <div className="bg-card rounded-xl border p-6">
                <h3 className="font-bold text-lg mb-2">14-Day Satisfaction*</h3>
                <p className="text-muted-foreground text-sm">
                  Monthly subscription programs are subject to a 14-day satisfaction period with full refund available upon request.
                </p>
              </div>
            </div>
            
            {/* Assessment Exclusion Note */}
            <div className="bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 rounded-lg p-4 flex items-start gap-3">
              <AlertTriangle className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
              <div className="text-sm text-amber-800 dark:text-amber-200">
                <strong>*Important:</strong> The Full Assessment & ONE Blueprint ($197 value) is a non-refundable digital deliverable. If you cancel within the 14-day satisfaction period after initiating or receiving your personalized Blueprint, the $197 value will be deducted from any eligible refund. See our <Link to="/terms" className="underline hover:no-underline">Terms of Service</Link> for complete details.
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Investor Disclosures */}
      <section className="py-16 bg-muted/30">
        <div className="container">
          <div className="max-w-4xl mx-auto">
            <div className="flex items-start gap-4 mb-8">
              <TrendingUp className="h-8 w-8 text-primary shrink-0" />
              <div>
                <h2 className="text-2xl font-bold mb-4">Investor Participation and Disclosures</h2>
                <p className="text-muted-foreground mb-6">
                  EBW.ONE may facilitate curated introductions between investors and entrepreneurs or enterprises within the ecosystem.
                </p>
              </div>
            </div>

            <p className="font-semibold mb-4">For the avoidance of doubt:</p>
            <ul className="space-y-3 mb-8">
              {[
                'EBW.ONE is not a broker-dealer, investment adviser, placement agent, or fiduciary',
                'EBW.ONE does not provide investment advice, recommendations, endorsements, or solicitations',
                'All investment decisions are made independently and solely by the investor',
              ].map((item, i) => (
                <li key={i} className="flex items-start gap-3">
                  <CheckCircle className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                  <span className="text-muted-foreground">{item}</span>
                </li>
              ))}
            </ul>

            <p className="text-muted-foreground">
              EBW.ONE's role is limited to facilitating introductions and providing contextual information. Investors are responsible for conducting their own due diligence and for all investment decisions.
            </p>
          </div>
        </div>
      </section>

      {/* No Guarantee */}
      <section className="py-16">
        <div className="container">
          <div className="max-w-4xl mx-auto">
            <div className="bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 rounded-xl p-8">
              <div className="flex items-start gap-4">
                <AlertTriangle className="h-8 w-8 text-amber-600 shrink-0" />
                <div>
                  <h2 className="text-xl font-bold mb-4 text-amber-800 dark:text-amber-200">
                    No Guarantee of Investment Outcomes
                  </h2>
                  <p className="text-amber-800 dark:text-amber-200 mb-4">
                    Participation in the EBW.ONE ecosystem does not constitute an offer to sell or a solicitation to buy securities. EBW.ONE does not guarantee investment performance, financial returns, or capital outcomes.
                  </p>
                  <p className="text-amber-800 dark:text-amber-200 font-semibold mb-4">
                    All investments involve risk, including potential loss of capital.
                  </p>
                  <p className="text-amber-700 dark:text-amber-300 text-sm">
                    Participants are encouraged to consult their own legal, financial, tax, and professional advisors prior to making any investment decisions.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Final Statement */}
      <section className="py-16 bg-primary text-primary-foreground">
        <div className="container">
          <div className="max-w-4xl mx-auto text-center">
            <h2 className="text-3xl font-bold mb-6">Our Commitment</h2>
            <p className="text-lg opacity-90 mb-8">
              EBW.ONE exists to support the development of a more transparent, aligned, and inclusive global economic ecosystem.
            </p>

            <p className="font-semibold mb-4">EBW.ONE's commitment is to:</p>
            <ul className="space-y-2 mb-8 max-w-md mx-auto text-left">
              {[
                'Operate with integrity and transparency',
                'Set clear expectations and boundaries',
                'Facilitate access while respecting participant autonomy',
                'Continuously improve systems and processes',
              ].map((item, i) => (
                <li key={i} className="flex items-center gap-2">
                  <CheckCircle className="h-5 w-5 shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <p className="text-lg opacity-90 mb-8">
              Participation in EBW.ONE reflects acknowledgment and acceptance of these principles.
            </p>

            <Button asChild size="lg" variant="secondary">
              <Link to="/assessment/lite">
                Get Started
                <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Promise;
