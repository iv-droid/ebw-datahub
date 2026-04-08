import { useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { UniversalNavbar } from "@/components/layout/UniversalNavbar";
import Footer from "@/components/Footer";
import EbwAlwaysOnBanner from "@/components/landing/EbwAlwaysOnBanner";
import mentorIvAvatar from "@/assets/mentor-iv-avatar.jpg";

const IVOnePage = () => {
  useEffect(() => { window.scrollTo(0, 0); }, []);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <UniversalNavbar />

      <section className="py-12 md:py-16 bg-[hsl(234,33%,14%)]">
        <div className="container mx-auto px-6 max-w-4xl">
          <div className="text-center mb-8">
            <Link
              to="/discover"
              className="inline-flex items-center gap-2 text-xs font-montserrat uppercase tracking-widest text-muted-foreground hover:text-foreground transition-colors mb-8"
            >
              <ArrowLeft className="w-3 h-3" />
              Back to The ONE Ecosystem
            </Link>
          </div>

          {/* About IV Section */}
          <div className="max-w-3xl mx-auto mb-12 rounded-xl border px-5 py-6"
            style={{
              borderColor: 'hsl(30 100% 97% / 0.15)',
              background: 'hsl(30 100% 97% / 0.06)',
            }}
          >
            <p className="text-center font-body text-[10px] tracking-[0.2em] uppercase mb-4" style={{ color: 'hsl(30 100% 97% / 0.5)' }}>
              About Your Guide & Trusted Mentor
            </p>

            <div className="flex flex-col md:flex-row items-center gap-6">
              <div
                className="w-24 h-24 md:w-28 md:h-28 rounded-full flex-shrink-0 overflow-hidden"
                style={{ border: '2px solid hsl(30 100% 97% / 0.2)' }}
              >
                <img src={mentorIvAvatar} alt="Ingrid Vanderveldt — IV" className="w-full h-full object-cover" />
              </div>

              <div className="text-center md:text-left">
                <p className="font-playfair text-lg md:text-xl font-bold italic text-[hsl(30,100%,97%)] mb-2">
                  Ingrid Vanderveldt — "IV"
                </p>
                <p className="font-body text-sm text-[hsl(30,100%,97%)]/60 leading-relaxed mb-3">
                  Honored to be your personal guide as you grow. I architected, designed & built the exact playbook I've used to build
                  6, 7, 8 & 9-figure businesses. Now it's yours — always on, powered by AI, and personally guided by me.
                </p>
                <div className="flex flex-wrap gap-1.5 justify-center md:justify-start">
                  {[
                    '7x $1M+ Builder',
                    'Former EIR of Dell',
                    'Former CNBC Host',
                    '#1 Super Connector — Fast Company',
                    'Oprah Top 100',
                    'EBW — #28 Fastest Growing Co.',
                    'Patent-Pending',
                  ].map((cred) => (
                    <span
                      key={cred}
                      className="inline-block text-[9px] md:text-[10px] font-body font-medium tracking-wide px-2 py-0.5 rounded-full"
                      style={{
                        color: 'hsl(30 100% 97% / 0.5)',
                        background: 'hsl(30 100% 97% / 0.06)',
                      }}
                    >
                      {cred}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* IV+ONE Phone Section */}
      <EbwAlwaysOnBanner />

      <Footer />
    </div>
  );
};

export default IVOnePage;
