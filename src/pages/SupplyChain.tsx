import { useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ChevronDown, Globe, Handshake, Shield, TrendingUp, Users } from "lucide-react";
import { UniversalNavbar } from '@/components/layout/UniversalNavbar';
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import reanneAvatar from "@/assets/agents/reanne-avatar.png";

const features = [
  {
    icon: Shield,
    title: "ONEBADGE Certified Suppliers",
    description: "Access pre-vetted, certified & verified ONEBadge holding businesses and the powerful EBW Guarantee.",
  },
  {
    icon: TrendingUp,
    title: "Scalable & Reliable Partners",
    description: "Find suppliers ready to scale with your enterprise needs—from pilot programs to global rollouts.",
  },
  {
    icon: Globe,
    title: "Global Supplier Network",
    description: "Tap into a worldwide network of women-led businesses across industries, geographies, and specializations.",
  },
  {
    icon: Handshake,
    title: "The EBW Guarantee",
    description: "Every listed supplier is backed by our guarantee—ensuring quality, accountability, and performance.",
  },
  {
    icon: Users,
    title: "Streamlined Procurement",
    description: "Reduce vendor discovery time. Our curated directory connects you directly with qualified, ready-to-deliver suppliers.",
  },
];

const SupplyChain = () => {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <UniversalNavbar />
      
      <main className="pt-24 pb-16">
        {/* Hero Section with Inc 5000 Image */}
        <section className="container mx-auto px-4 mb-12">
          <div className="max-w-4xl mx-auto">
            {/* Inc 5000 Hero Image */}
            <div className="rounded-2xl overflow-hidden mb-8 shadow-xl">
              <img 
                src="/src/assets/gallery/inc-5000-2021.png" 
                alt="EBW Inc 5000 Award - #28 Fastest Growing Company in America"
                className="w-full h-auto object-cover"
              />
            </div>
            
            <div className="text-center">
              <h1 className="text-4xl md:text-5xl font-montserrat font-bold text-foreground mb-6">
                Supply Chain Solutions
              </h1>
              
              {/* Origin Story */}
              <div className="bg-gradient-to-r from-primary/5 via-primary/15 to-primary/5 border border-primary/20 rounded-2xl p-8 mb-8">
                <p className="text-lg text-foreground leading-relaxed">
                  When EBW leveraged our community during COVID to solve problems, keep people earning and creating jobs — we created a <span className="font-bold text-primary">soul-to-nuts global supply chain</span> and became the <span className="font-bold text-primary">#28 fastest growing company in America</span> by Inc. Magazine.
                </p>
                <p className="text-xl font-semibold text-primary mt-4">
                  Here, We Make the Impossible, Possible. We guarantee it!
                </p>
              </div>

              <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                Your gateway to enterprise contracts, corporate procurement, and supply chain partnerships designed for women-owned businesses.
              </p>
            </div>
          </div>
        </section>

        {/* Meet Reanne Action Block */}
        <section className="container mx-auto px-4 mb-12">
          <div className="max-w-2xl mx-auto bg-gradient-to-br from-[hsl(210,70%,50%)] to-[hsl(220,65%,40%)] rounded-2xl p-6 md:p-8 text-white text-center">
            <div className="w-20 h-20 rounded-full overflow-hidden border-4 border-white/30 mb-4 mx-auto">
              <img 
                src={reanneAvatar} 
                alt="Reanne - Supply Chain Expert Agent"
                className="w-full h-full object-cover"
              />
            </div>
            <h2 className="text-xl md:text-2xl font-montserrat font-bold mb-2">
              Meet Reanne
            </h2>
            <p className="text-sm font-semibold text-white/90 mb-2">
              Supply Chain Expert Agent
            </p>
            <p className="text-white/80 text-sm mb-4 max-w-md mx-auto">
              Here to answer all your questions and introduce you to the innovators & solutions that meet and surpass your specs.
            </p>
            <Button asChild variant="secondary" size="sm">
              <Link to="/assessment/lite">
                Talk to Reanne <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>
        </section>

        {/* Features Grid */}
        <section className="container mx-auto px-4 mb-16">
          <div className="text-center mb-6">
            <h2 className="text-2xl md:text-3xl font-montserrat font-bold">
              Explore Below
            </h2>
            <p className="text-lg text-primary font-semibold mt-2">
              Opens March 2026
            </p>
            <div className="flex justify-center mt-4">
              <ChevronDown className="h-6 w-6 text-muted-foreground animate-bounce" />
            </div>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {features.map((feature) => (
              <Card key={feature.title} className="border-border/50 hover:border-primary/30 transition-colors">
                <CardContent className="p-6">
                  <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4">
                    <feature.icon className="h-6 w-6 text-primary" />
                  </div>
                  <h3 className="text-lg font-semibold mb-2">{feature.title}</h3>
                  <p className="text-muted-foreground text-sm">{feature.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        {/* Enterprise CTA */}
        <section className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto bg-gradient-to-br from-[hsl(190,70%,45%)] to-[hsl(200,65%,35%)] rounded-2xl p-8 md:p-12 text-white text-center">
            <h2 className="text-2xl md:text-3xl font-montserrat font-bold mb-4">
              Enterprise Partners Welcome
            </h2>
            <p className="text-white/90 mb-6 max-w-xl mx-auto">
              Are you an enterprise buyer or procurement team looking to diversify your supply chain? 
              Let's talk about partnership opportunities.
            </p>
            <Button asChild variant="secondary" size="lg">
              <Link to="/enterprise">
                Learn About Enterprise Solutions <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
            </Button>
          </div>
        </section>
      </main>
      
      <Footer />
    </div>
  );
};

export default SupplyChain;
