import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import { Link, useNavigate } from 'react-router-dom';

const LandingCTA = () => {
  const navigate = useNavigate();

  return (
    <section className="relative py-16 md:py-20 overflow-hidden">
      {/* Orange gradient background matching the standardized CTA pattern */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary via-primary to-[#F59E0B] opacity-95" />
      
      {/* Subtle noise texture overlay */}
      <div className="absolute inset-0 opacity-10" style={{ 
        backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E")` 
      }} />
      
      {/* Glow effects */}
      <div className="absolute top-0 left-1/4 w-64 h-64 bg-white/10 rounded-full blur-3xl" />
      <div className="absolute bottom-0 right-1/4 w-48 h-48 bg-white/5 rounded-full blur-2xl" />

      <div className="container mx-auto px-4 relative z-10">
        <div className="max-w-3xl mx-auto text-center space-y-6">
          {/* Headline */}
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-white">
            Ready to Start Your Journey?
          </h2>

          {/* Description */}
          <p className="text-lg md:text-xl text-white/90 max-w-2xl mx-auto">
            Create your ONE Signal today and let IV guide you across the bridge to your future.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
            <Link to="/assessment/lite">
              <Button 
                size="lg" 
                className="gap-2 text-base px-8 py-6 bg-white text-foreground hover:bg-white/90 shadow-lg"
              >
                Start by Getting Your ONE Signal Free
                <ArrowRight className="w-5 h-5" />
              </Button>
            </Link>
            <Button 
              size="lg" 
              variant="outline"
              className="gap-2 text-base px-8 py-6 bg-transparent border-2 border-white text-white hover:bg-white/10"
              onClick={() => navigate('/about-us')}
            >
              Learn More
            </Button>
          </div>

          {/* Trust Note */}
          <p className="text-sm text-white/80 pt-2">
            FREE to start • Start earning immediately • Cancel anytime
          </p>
        </div>
      </div>
    </section>
  );
};

export default LandingCTA;
