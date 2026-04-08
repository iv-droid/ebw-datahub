import { useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useSafeBackNavigation } from '@/hooks/useSafeBackNavigation';
import { UniversalNavbar } from '@/components/layout/UniversalNavbar';
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { ArrowLeft, ArrowRight, ExternalLink, ChevronDown } from "lucide-react";

const Philanthropists = () => {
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
          
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-foreground leading-tight mb-8">
            You Seek Sustainable Systems Change. We Built the Infrastructure to Deliver It.
          </h1>
          
          <p className="text-xl md:text-2xl text-muted-foreground mb-6">
            Your mission is access and opportunity for women and girls—across health, education, financial inclusion, and economic mobility.
          </p>
          
          <p className="text-lg text-muted-foreground mb-12 max-w-4xl">
            We operate the global ecosystem that transforms that mission into scalable, measurable systems change—creating pathways that are inclusive, durable, and designed to benefit women and girls while strengthening entire communities.
          </p>

          {/* Bold Statement Lines */}
          <div className="mb-12 space-y-2">
            <p className="text-2xl md:text-3xl font-bold text-foreground">Impact that lasts.</p>
            <p className="text-2xl md:text-3xl font-bold text-foreground">Change that compounds.</p>
          </div>

          {/* CTA Buttons */}
          <div className="flex flex-wrap gap-4 mb-16">
            <Button 
              size="lg" 
              className="bg-primary hover:bg-primary/90 text-primary-foreground px-8 py-6 text-lg rounded-full"
              onClick={() => navigate('/assessment/lite')}
            >
              Get Started
              <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
            <Link to="/about-us#who-we-are">
              <Button 
                size="lg" 
                variant="outline"
                className="px-8 py-6 text-lg rounded-full"
              >
                Learn More
              </Button>
            </Link>
          </div>

          {/* Scroll Down Button */}
          <div className="flex flex-col items-center pt-8">
            <button
              onClick={() => document.getElementById('vision-section')?.scrollIntoView({ behavior: 'smooth' })}
              className="flex flex-col items-center text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
            >
              <span className="text-sm mb-2">Discover More</span>
              <ChevronDown className="h-6 w-6 animate-bounce" />
            </button>
          </div>
        </div>
      </section>

      {/* Vision Section */}
      <section id="vision-section" className="py-20 px-6 bg-gray-50">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-8">The Vision</h2>
          
          <div className="space-y-6 text-lg text-gray-600 leading-relaxed">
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

          <div className="mt-10">
            <Button 
              variant="outline"
              className="border-orange-500 text-orange-500 hover:bg-orange-50"
              onClick={() => window.location.href = '/enterprise'}
            >
              Learn more about EBW Networks
              <ExternalLink className="ml-2 h-4 w-4" />
            </Button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <Footer />
    </div>
  );
};

export default Philanthropists;
