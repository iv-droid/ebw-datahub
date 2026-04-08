import { UniversalNavbar } from '@/components/layout/UniversalNavbar';
import { Footer } from '@/components/community/Footer';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

export default function FoundHers() {
  return (
    <div className="min-h-screen bg-background">
      <UniversalNavbar />
      <div className="h-16" />
      
      {/* Hero Section */}
      <section className="relative py-24 lg:py-40 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-transparent to-accent/10" />
        <div className="container relative">
          <div className="max-w-4xl mx-auto text-center">
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight mb-8">
              You're Here to Make the Impossible, Possible. So Are We.
            </h1>
            <p className="text-xl md:text-2xl text-muted-foreground mb-6">
              We invest in you.
            </p>
            <p className="text-lg text-muted-foreground mb-10 max-w-3xl mx-auto">
              With the tools, technology, mentorship, and access you need to build your business, create real impact, unlock personalized opportunities, and connect to capital, contracts, and community—on your terms.
            </p>
            
            {/* Three Pillars */}
            <div className="flex flex-col md:flex-row gap-6 justify-center mb-12">
              <div className="bg-muted/50 rounded-xl p-6 flex-1 max-w-xs">
                <p className="text-lg font-semibold">Build what you envision.</p>
              </div>
              <div className="bg-muted/50 rounded-xl p-6 flex-1 max-w-xs">
                <p className="text-lg font-semibold">Earn what you deserve.</p>
              </div>
              <div className="bg-muted/50 rounded-xl p-6 flex-1 max-w-xs">
                <p className="text-lg font-semibold">Go as far as you're willing to go.</p>
              </div>
            </div>
            
            {/* CTAs */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button asChild size="lg">
                <Link to="/assessment/lite">
                  Start by Getting Your ONE Signal Free
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg">
                <Link to="/about">
                  Learn More
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>
      <Footer />
    </div>
  );
}
