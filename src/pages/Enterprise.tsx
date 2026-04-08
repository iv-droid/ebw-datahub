import { useEffect } from "react";
import { ArrowRight, ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useSafeBackNavigation } from '@/hooks/useSafeBackNavigation';
import { UniversalNavbar } from '@/components/layout/UniversalNavbar';
import Footer from "@/components/Footer";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";

const enterpriseCards = [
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
  }
];

const Enterprise = () => {
  const navigate = useNavigate();
  const handleBack = useSafeBackNavigation();
  
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);
  
  return (
    <div className="min-h-screen bg-background">
      <UniversalNavbar />
      
      {/* Hero Section */}
      <section className="pt-20 pb-16 px-4 md:px-8">
        <div className="max-w-5xl mx-auto space-y-4">
          {/* Back Button */}
          <Button 
            variant="ghost" 
            onClick={handleBack}
            className="mb-2 gap-2 -ml-2"
          >
            <ArrowLeft className="h-4 w-4" />
            Back
          </Button>
          
          {/* Main Headline */}
          <h1 className="font-montserrat text-5xl md:text-6xl lg:text-7xl font-bold text-gradient-gold leading-tight mb-4">
            Enterprise
          </h1>

          {/* Subheadline */}
          <p className="text-lg text-muted-foreground">
            Strategic partnerships for institutional impact.
          </p>

          {/* Description */}
          <p className="text-lg text-muted-foreground max-w-4xl">
            Connect with a curated network of high-potential women &/or innovation led businesses, backed by verified data, proven methodologies, and scalable solutions designed to drive innovation, growth, and economic resilience.
          </p>
        </div>
      </section>

      <main className="container mx-auto px-4 pb-16">

        <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto mb-16">
          {enterpriseCards.map((card) => (
            <Link 
              key={card.title}
              to={card.link}
              className="group bg-white border border-gray-200 rounded-2xl p-8 hover:shadow-xl hover:border-primary/30 transition-all duration-300"
            >
              <h3 className="text-2xl font-montserrat font-bold text-gray-900 mb-4 group-hover:text-primary transition-colors">
                {card.title}
              </h3>
              <p className="text-gray-600 mb-6">
                {card.description}
              </p>
              <span className="inline-flex items-center text-primary font-semibold group-hover:gap-2 transition-all">
                Learn More <ArrowRight className="ml-1 h-4 w-4" />
              </span>
            </Link>
          ))}
        </div>

        {/* EBW Networks CTA Card */}
        <div className="max-w-4xl mx-auto bg-primary rounded-3xl p-10 text-center">
          <h2 className="text-3xl md:text-4xl font-montserrat font-bold text-white mb-4">
            EBW Networks
          </h2>
          <p className="text-white/90 text-lg mb-6 max-w-2xl mx-auto">
            Are you looking for larger scale, custom data, integrated solutions to power your insight, access and growth?
          </p>
          <p className="text-white">
            Visit EBW Networks{" "}
            <a 
              href="https://ebwnetworks.com" 
              target="_blank" 
              rel="noopener noreferrer"
              className="underline font-semibold hover:text-white/80"
            >
              here
            </a>
          </p>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Enterprise;
