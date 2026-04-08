import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { InnerPageHeader } from '@/components/layout/InnerPageHeader';
import { UniversalNavbar } from '@/components/layout/UniversalNavbar';
import { Footer } from '@/components/community/Footer';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowRight, Globe, Calendar, Image, Sparkles, Coffee, LayoutDashboard, TrendingUp } from 'lucide-react';
import groupPhoto from '@/assets/group-photo.jpg';

// ── SXSW Banner (from Launchpad) ──
function SxswBanner() {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setVisible(true); },
      { threshold: 0.2 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return (
    <section ref={ref} className="relative overflow-hidden">
      <div className="absolute inset-0 bg-ebw-hotpink">
        <div className="absolute -bottom-20 -left-20 w-80 h-80 bg-ebw-orange rounded-full opacity-90" />
        <div className="absolute -top-10 -right-10 w-64 h-64 bg-ebw-yellow rounded-full opacity-85" />
        <div className="absolute bottom-0 right-1/4 w-48 h-48 bg-ebw-lime rounded-full opacity-75" />
        <div className="absolute top-1/2 left-1/3 w-32 h-32 bg-ebw-blue rounded-full opacity-60" />
      </div>
      <div className={`relative z-10 px-6 md:px-12 py-10 md:py-14 text-center transition-all duration-700 ${visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
        <p className="font-display font-black text-sm md:text-base uppercase tracking-[0.3em] text-primary-foreground/80 mb-2">
          Inspired at
        </p>
        <h2 className="font-serif italic text-5xl md:text-7xl lg:text-8xl font-bold text-primary-foreground mb-3" style={{ lineHeight: 0.95 }}>
          SXSW 2026
        </h2>
        <p className="font-display font-semibold text-lg md:text-xl text-primary-foreground/90 tracking-wide">
          The <span className="font-black">EBW</span><span className="font-light">HOUSE</span> × Poppi
        </p>
        <p className="mt-2 text-primary-foreground/70 text-sm font-body max-w-md mx-auto">
          Where Allison Ellsworth reminded us: own the embarrassing moments, have fun, and build the world you want to see. Because no ONE is YOU and THAT is your power.
        </p>
      </div>
    </section>
  );
}

// ── Three Steps (from Launchpad) ──
const steps = [
  {
    number: '1', icon: Coffee,
    title: 'Clarity',
    subtitle: 'Understand exactly where you are right now',
    description: 'Understand exactly where you are right now—skills, business, readiness.',
    colorClass: 'bg-ebw-teal', iconBg: 'bg-ebw-teal/20', iconColor: 'text-ebw-teal',
  },
  {
    number: '2', icon: LayoutDashboard,
    title: 'Align',
    subtitle: 'Get a personalized roadmap',
    description: 'Get a personalized roadmap aligned with your goals, strengths, and opportunities.',
    colorClass: 'bg-ebw-orange', iconBg: 'bg-ebw-orange/20', iconColor: 'text-ebw-orange',
  },
  {
    number: '3', icon: TrendingUp,
    title: 'Grow',
    subtitle: 'Execute daily with guidance',
    description: 'Execute daily with guidance, community, and access to real-world opportunities.',
    colorClass: 'bg-ebw-hotpink', iconBg: 'bg-ebw-hotpink/20', iconColor: 'text-ebw-hotpink',
  },
];

function ThreeSteps() {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setVisible(true); },
      { threshold: 0.12 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return (
    <section className="py-20 md:py-28 px-6 md:px-12 bg-background" ref={ref}>
      <div className="max-w-6xl mx-auto">
        <div className={`text-center mb-14 transition-all duration-700 ${visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
          <p className="text-ebw-orange font-display font-black text-xs uppercase tracking-[0.3em] mb-4">
            In the Time It Takes to Have a Coffee
          </p>
          <h2 className="font-serif italic text-4xl md:text-5xl font-bold text-foreground mb-3" style={{ lineHeight: 1.1 }}>
            How It Works
          </h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
          {steps.map((step, i) => (
            <div
              key={step.number}
              className={`relative rounded-2xl overflow-hidden transition-all duration-700 ${visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}
              style={{ transitionDelay: `${i * 120}ms` }}
            >
              <div className={`${step.colorClass} h-2 w-full`} />
              <div className="bg-card border border-border rounded-b-2xl p-8 md:p-10 h-full flex flex-col">
                <div className="flex items-center gap-4 mb-5">
                  <span className={`text-6xl font-display font-black ${step.iconColor} opacity-25 leading-none`}>
                    {step.number}
                  </span>
                  <div className={`w-14 h-14 rounded-xl ${step.iconBg} flex items-center justify-center`}>
                    <step.icon className={`w-7 h-7 ${step.iconColor}`} />
                  </div>
                </div>
                <h3 className="font-display font-black text-xl md:text-2xl text-foreground mb-1 uppercase tracking-wide">
                  {step.title}
                </h3>
                <p className={`font-serif italic text-sm ${step.iconColor} mb-3 font-semibold`}>
                  {step.subtitle}
                </p>
                <p className="text-muted-foreground text-base font-body leading-relaxed flex-1">
                  {step.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ── Hero (from Launchpad) ──
function CommunityHero() {
  return (
    <section className="relative min-h-[70vh] flex items-center overflow-hidden">
      <div className="absolute inset-0">
        <img src={groupPhoto} alt="EBW community at SXSW" className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-ebw-charcoal/40" />
      </div>
      <div className="relative z-10 px-6 md:px-12 w-full py-24 md:py-32">
        <div className="max-w-3xl">
          <p className="font-display font-black text-lg md:text-xl uppercase tracking-[0.25em] text-ebw-hotpink mb-4">
            #OneBillionStrong
          </p>
          <h1 className="font-serif italic text-5xl md:text-7xl lg:text-8xl font-bold text-primary-foreground mb-6" style={{ lineHeight: 0.95 }}>
            Welcome Home.
          </h1>
          <p className="font-display text-2xl md:text-4xl font-light text-primary-foreground/90 mb-4" style={{ lineHeight: 1.1 }}>
            You belong here. You are seen. Heard. Valued.
          </p>
          <p className="text-lg md:text-xl font-bold text-primary-foreground mb-4">
            Clarity. Align. Grow.
          </p>
          <p className="text-base md:text-lg text-primary-foreground/90 max-w-xl mb-8 leading-relaxed font-body font-medium">
            This isn't a community you visit—it's a builder network you grow within. Collaborate, access opportunity, and evolve alongside women and innovators building real businesses, generating income, and accessing capital AND contracts. You stay connected to opportunity, capital, and growth—long term.
          </p>
          <div className="flex flex-wrap gap-4">
            <Link
              to="/assessment/lite"
              className="bg-ebw-hotpink text-primary-foreground font-display font-bold text-lg px-8 py-4 rounded-full hover:brightness-110 active:scale-[0.97] transition-all duration-200 shadow-xl shadow-ebw-hotpink/30"
            >
              Activate My ONE Profile →
            </Link>
            <Link
              to="/discover"
              className="border-2 border-primary-foreground/40 text-primary-foreground font-display font-semibold text-lg px-8 py-4 rounded-full hover:bg-primary-foreground/10 active:scale-[0.97] transition-all duration-200"
            >
              Learn More
            </Link>
          </div>
          <p className="text-xs text-primary-foreground/50 mt-4 font-body">
            Free to start. Grow at your pace.
          </p>
        </div>
      </div>
    </section>
  );
}

// ── Action Cards ──
const actionCards = [
  {
    icon: Globe, title: 'EBW Worldwide', subtitle: 'The OG Global Community',
    description: 'Chapters, events and a global community that evolved EBW into the brand we are today.',
    href: 'https://ebw2020.com', external: true,
    gradient: 'from-primary/30 to-accent/30',
    iconBg: 'bg-primary/15', iconColor: 'text-primary',
    topBar: 'bg-primary',
  },
  {
    icon: Calendar, title: 'Events Calendar', subtitle: 'Upcoming Events & Programming',
    description: 'View workshops, masterclasses, meetups, and live programming schedules.',
    href: '/events-hidden', external: false,
    gradient: 'from-emerald-500/30 to-green-500/30',
    iconBg: 'bg-emerald-500/15', iconColor: 'text-emerald-600',
    topBar: 'bg-emerald-500',
  },
  {
    icon: Image, title: 'Gallery', subtitle: 'Visual Stories',
    description: 'Explore moments, milestones, and memories from our global community.',
    href: '/gallery', external: false,
    gradient: 'from-pink-500/30 to-rose-500/30',
    iconBg: 'bg-pink-500/15', iconColor: 'text-pink-600',
    topBar: 'bg-pink-500',
  },
  {
    icon: Sparkles, title: 'SPARK Weekly', subtitle: 'Weekly Inspiration',
    description: 'Get your weekly dose of motivation, insights, and actionable business tips.',
    href: '/weekly-spark', external: false,
    gradient: 'from-amber-500/30 to-orange-500/30',
    iconBg: 'bg-amber-500/15', iconColor: 'text-amber-600',
    topBar: 'bg-amber-500',
  },
];

export default function Community() {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <UniversalNavbar />
      <InnerPageHeader title="The Builder Network" subtitle="Collaborate & Build where you are seen, heard, and valued." icon={<Globe className="w-4 h-4 text-primary" />} />

      {/* SXSW Banner */}
      <SxswBanner />

      {/* Three Steps */}
      <ThreeSteps />

      {/* Hero with group photo */}
      <CommunityHero />

      {/* Action Cards Grid */}
      <section className="py-12 pb-24">
        <div className="container">
          <div className="text-center mb-10">
          <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-2">Explore & Connect</h2>
            <p className="text-muted-foreground max-w-xl mx-auto">Collaboration over networking. Opportunity flow over social feeds.</p>
          </div>

          {/* Two-column intro cards */}
          <div className="grid md:grid-cols-2 gap-6 max-w-4xl mx-auto mb-10">
            <div className="rounded-xl border bg-card p-6 flex flex-col gap-3">
              <span className="px-2.5 py-0.5 rounded-full bg-primary/10 text-primary text-[11px] font-semibold uppercase tracking-wide w-fit">
                Open to All
              </span>
              <h3 className="font-display text-lg font-bold text-foreground">The EBW Community</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Be inspired, supported and motivated with a like-minded community of women aspiring to work together to create stronger communities through leadership and entrepreneurship.
              </p>
              <div className="mt-auto pt-2">
                <Button asChild variant="outline" size="sm" className="rounded-full gap-1.5 text-xs">
                  <a href="https://ebw2020.com" target="_blank" rel="noopener noreferrer">
                    Explore Community <ArrowRight className="w-3 h-3" />
                  </a>
                </Button>
              </div>
            </div>
            <div className="rounded-xl border bg-card p-6 flex flex-col gap-3">
              <span className="px-2.5 py-0.5 rounded-full bg-accent/10 text-accent text-[11px] font-semibold uppercase tracking-wide w-fit">
                Members
              </span>
              <h3 className="font-display text-lg font-bold text-foreground">The ONE Network</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Where deal making happens. Home to those ready to grow & scale in a trusted, vetted environment.
              </p>
              <div className="mt-auto pt-2">
                <Button asChild size="sm" className="rounded-full gap-1.5 text-xs">
                  <Link to="/assessment/lite">
                    Get Started <ArrowRight className="w-3 h-3" />
                  </Link>
                </Button>
              </div>
            </div>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
            {actionCards.map((card) => {
              const CardInner = (
                <Card className="h-full transition-all duration-300 hover:shadow-lg hover:-translate-y-1 border-2 hover:border-primary/20 overflow-hidden">
                  <div className={`h-2 ${card.topBar}`} />
                  <CardHeader>
                    <div className="flex items-center gap-3 mb-2">
                      <div className={`p-2.5 rounded-xl ${card.iconBg}`}>
                        <card.icon className={`h-6 w-6 ${card.iconColor}`} />
                      </div>
                      {card.external && (
                        <span className="text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded">External</span>
                      )}
                    </div>
                    <CardTitle className="flex items-center gap-2 group-hover:text-primary transition-colors text-lg">
                      {card.title}
                      <ArrowRight className="h-4 w-4 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all" />
                    </CardTitle>
                    <CardDescription className="font-medium text-foreground/70">{card.subtitle}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground">{card.description}</p>
                  </CardContent>
                </Card>
              );
              return card.external ? (
                <a key={card.title} href={card.href} target="_blank" rel="noopener noreferrer" className="group block">{CardInner}</a>
              ) : (
                <Link key={card.title} to={card.href} className="group block">{CardInner}</Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-primary text-primary-foreground">
        <div className="container text-center">
          <h2 className="text-3xl font-bold mb-4">You're closer than you think.</h2>
          <p className="text-lg opacity-90 mb-8 max-w-2xl mx-auto">
            The tools exist. The network is here. The opportunity is real. Start building your future—alongside women and innovators who've got your back.
          </p>
          <Button asChild size="lg" variant="secondary">
            <Link to="/assessment/lite">Start by Getting Your ONE Signal Free</Link>
          </Button>
        </div>
      </section>
      <Footer />
    </div>
  );
}
