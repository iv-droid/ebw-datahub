import { useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useSafeBackNavigation } from '@/hooks/useSafeBackNavigation';
import { UniversalNavbar } from '@/components/layout/UniversalNavbar';
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { ArrowLeft, ArrowRight, ExternalLink, ChevronDown } from "lucide-react";

const CommunityBuilders = () => {
  const navigate = useNavigate();
  const handleBack = useSafeBackNavigation();
  
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <UniversalNavbar />

      {/* Hero Section */}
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
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-foreground leading-tight">
            Grow Your Community—and Your Business—Together.
          </h1>
          
          <p className="text-xl md:text-2xl text-muted-foreground">
            You want to curate meaningful engagement, deliver value, and scale sustainably.
          </p>
          
          <p className="text-lg text-muted-foreground max-w-4xl">
            We provide the tools, technology, and resources to help your community thrive—while strengthening your business model.
          </p>

          {/* Bold Statement Lines */}
          <div className="space-y-1 pt-2">
            <p className="text-lg md:text-xl font-bold text-foreground">Connection with purpose.</p>
            <p className="text-lg md:text-xl font-bold text-foreground">Growth with structure.</p>
          </div>

          {/* CTA Buttons */}
          <div className="flex flex-wrap gap-4 pt-4">
            <Button 
              className="rounded-full px-8 py-6 bg-primary text-primary-foreground hover:bg-primary/90 gap-2"
              onClick={() => navigate('/assessment/lite')}
            >
              Get Started for Free
              <ArrowRight className="w-4 h-4" />
            </Button>
            <Link to="/about-us#who-we-are">
              <Button 
                variant="outline"
                className="rounded-full px-8 py-6 text-foreground border-border hover:bg-muted"
              >
                Learn More
              </Button>
            </Link>
          </div>

          {/* Scroll Down Button */}
          <div className="pt-12 flex flex-col items-center">
            <button
              onClick={() => document.getElementById('vision-section')?.scrollIntoView({ behavior: 'smooth' })}
              className="flex flex-col items-center text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
            >
              <span className="text-sm mb-2">Discover More</span>
              <ChevronDown className="w-6 h-6 animate-bounce" />
            </button>
          </div>
        </div>
      </section>

      {/* Vision Section */}
      <section id="vision-section" className="py-20 px-6 bg-muted/30">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-8">The Vision</h2>
          
          <div className="space-y-6 text-lg text-muted-foreground leading-relaxed">
            <p>
              Created by and for proven women, investors, developers, policy makers, Fortune 2000 execs and philanthropists—The ONE Network is open to all, delivering personalized access to opportunities based on a proven pathway, value creation and merit. We are building a global ecosystem where value creation naturally attracts wealth and we further advocate for that value creation by offering and accepting BANXX credits.
            </p>
            
            <p>
              From the woman accessing The ONE Network from an internet center in Uganda to the billionaire in Texas—EBW.ONE opens doors based on preferences that are built off value creation and merit (i.e. show me startups in Uganda or established companies in the US) enabling all sides to build dreams, create impact, and build lasting value and wealth—regardless of current financial resources, geography, education, or background.
            </p>
            
            <p>
              We do not take this responsibility lightly. That is why EBW.ONE was built on EBW Networks—the security, data, and AI infrastructure behind powering the $28 trillion global economic rise.
            </p>
          </div>

          <a 
            href="https://ebwnetworks.com" 
            target="_blank" 
            rel="noopener noreferrer"
            className="inline-flex items-center mt-8 text-primary hover:text-primary/80 font-medium transition-colors"
          >
            Learn more about EBW Networks
            <ExternalLink className="ml-2 h-4 w-4" />
          </a>
        </div>
      </section>

      {/* Footer */}
      <Footer />
    </div>
  );
};

export default CommunityBuilders;
