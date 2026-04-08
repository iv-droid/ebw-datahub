import { UniversalNavbar } from '@/components/layout/UniversalNavbar';
import { Footer } from '@/components/community/Footer';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Link } from 'react-router-dom';
import { TrendingUp, Building2, Landmark, Heart, Users, Network, ArrowRight } from 'lucide-react';

const stakeholderPaths = [
  {
    icon: TrendingUp,
    title: 'Investors',
    description: 'Access data-driven, women-led opportunities with proven upside and scalable impact.',
    href: '/solutions/investors',
  },
  {
    icon: Building2,
    title: 'Fortune 2000 Companies',
    description: 'Partner with high-performing women-led businesses to drive innovation and growth.',
    href: '/solutions/fortune2000',
  },
  {
    icon: Landmark,
    title: 'Governments',
    description: 'Build economic resilience through inclusive policies and women-led enterprise development.',
    href: '/solutions/government',
  },
  {
    icon: Heart,
    title: 'Philanthropists & Donors',
    description: 'Maximize your impact by supporting scalable, sustainable women-led initiatives.',
    href: '/solutions/philanthropists',
  },
  {
    icon: Users,
    title: 'Community Builders',
    description: 'Strengthen your community through collaborative networks and shared resources.',
    href: '/solutions/community-builders',
  },
  {
    icon: Network,
    title: 'Networks',
    description: 'Expand your reach and influence through strategic partnerships and alliances.',
    href: '/solutions/networks',
  },
];

export default function FundHers() {
  return (
    <div className="min-h-screen bg-background">
      <UniversalNavbar />
      <div className="h-16" />
      
      {/* Hero Section */}
      <section className="relative py-20 lg:py-32 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-accent/5" />
        <div className="container relative">
          <div className="max-w-4xl mx-auto text-center">
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight mb-8">
              For FundHers
            </h1>
            <p className="text-xl text-muted-foreground mb-8 max-w-3xl mx-auto">
              We know you are trying to do business with us too as when we do— working together we ALL make more money and grow a better global economy. The Access Problem is Data, Trust and Fluency.
            </p>
          </div>
        </div>
      </section>

      {/* Data Points Section */}
      <section className="py-16 bg-muted/30">
        <div className="container">
          <div className="max-w-4xl mx-auto text-center">
            <div className="grid md:grid-cols-2 gap-8 mb-8">
              <div className="bg-background rounded-xl p-8 shadow-sm border">
                <p className="text-4xl font-bold text-primary mb-2">13,000</p>
                <p className="text-muted-foreground">decision makers controlling $53 trillion in GDP</p>
                <p className="text-sm text-muted-foreground mt-2">(who do business in the #iykyk way)</p>
              </div>
              <div className="bg-background rounded-xl p-8 shadow-sm border">
                <p className="text-4xl font-bold text-primary mb-2">175 Million+</p>
                <p className="text-muted-foreground">women entrepreneurs seeking access</p>
                <p className="text-sm text-muted-foreground mt-2">(who also do business in a #iykyk or #iykyDk way)</p>
              </div>
            </div>
            <p className="text-2xl font-semibold mb-4">
              That's a ratio of 1 to 13,461.
            </p>
            <p className="text-xl text-primary font-medium">
              We are fixing that.
            </p>
          </div>
        </div>
      </section>

      {/* Stakeholder Paths Section */}
      <section className="py-16">
        <div className="container">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">Select your path below to learn more</h2>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
            {stakeholderPaths.map((path) => (
              <Card key={path.title} className="hover:shadow-lg transition-shadow cursor-pointer group">
                <CardHeader>
                  <path.icon className="h-10 w-10 text-primary mb-2" />
                  <CardTitle className="flex items-center gap-2">
                    {path.title}
                    <ArrowRight className="h-4 w-4 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription className="text-base">
                    {path.description}
                  </CardDescription>
                  <Button asChild variant="link" className="px-0 mt-4">
                    <Link to={path.href}>Learn More</Link>
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-primary text-primary-foreground">
        <div className="container text-center">
          <h2 className="text-3xl font-bold mb-4">Ready to Connect?</h2>
          <p className="text-lg opacity-90 mb-8 max-w-2xl mx-auto">
            Join the ecosystem and start building meaningful connections with entrepreneurs and innovators.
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
