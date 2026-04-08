import { useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { UniversalNavbar } from "@/components/layout/UniversalNavbar";
import Footer from "@/components/Footer";
import EcosystemMap from "@/components/ecosystem/EcosystemMap";

const WorldOfOnePage = () => {
  useEffect(() => { window.scrollTo(0, 0); }, []);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <UniversalNavbar />

      <section className="py-12 md:py-16 bg-[hsl(234,33%,14%)]">
        <div className="container mx-auto px-6 max-w-4xl text-center">
          <Link
            to="/discover"
            className="inline-flex items-center gap-2 text-xs font-montserrat uppercase tracking-widest text-muted-foreground hover:text-foreground transition-colors mb-8"
          >
            <ArrowLeft className="w-3 h-3" />
            Back to The ONE Ecosystem
          </Link>

          <h1 className="font-playfair text-3xl md:text-5xl font-bold italic text-white mb-4">
            The ONE Ecosystem
          </h1>
          <p className="text-xs font-body tracking-[0.3em] uppercase text-[hsl(var(--ebw-teal))] mb-6">
            The Ecosystem That Makes Up The $28 Trillion Economy
          </p>
          <p className="font-body text-sm md:text-base text-white/60 leading-relaxed max-w-2xl mx-auto mb-12">
            To create successful leaders, successful businesses, successful engagements that build stronger communities and economies — it takes having access to an ecosystem. Now — regardless of where you are in the world, the resources you start with and/or however far you want to go — the ONE Ecosystem is here, ready for you to tap into and tune on to power your goals.
          </p>
        </div>
      </section>

      <EcosystemMap hideBridge hideMentorIV />

      <Footer />
    </div>
  );
};

export default WorldOfOnePage;
