import { useEffect, useRef, useState } from "react";
import ivPeeking from "@/assets/iv-peeking.png";
import OneSignal from "@/components/layout/OneSignal";
import { Link } from "react-router-dom";

const EbwAlwaysOnBanner = () => {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setVisible(true); },
      { threshold: 0.15 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={ref}
      className="relative bg-gradient-to-br from-[hsl(var(--ebw-charcoal))] via-[hsl(220,20%,14%)] to-[hsl(var(--ebw-charcoal))] overflow-hidden py-16 md:py-24"
    >
      {/* Subtle accent blobs */}
      <div className="absolute top-0 right-0 w-72 h-72 bg-[hsl(var(--ebw-teal))]/10 rounded-full blur-3xl" />
      <div className="absolute bottom-0 left-0 w-64 h-64 bg-[hsl(var(--ebw-hotpink))]/10 rounded-full blur-3xl" />

      <div className="container max-w-6xl mx-auto relative z-10">
        {/* IV + ONE header */}
        <div className={`text-center mb-10 transition-all duration-700 ${visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"}`}>
          <p className="font-montserrat font-black text-sm uppercase tracking-[0.35em] text-[hsl(var(--ebw-hotpink))] mb-2">
            IV + ONE
          </p>
          <h2
            className="font-playfair italic text-3xl md:text-5xl lg:text-6xl font-bold text-white"
            style={{ lineHeight: 1.05 }}
          >
            Your Always-On<br />Business Partner
          </h2>
        </div>

        <div className={`grid md:grid-cols-2 gap-8 md:gap-12 items-center transition-all duration-700 ${visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"}`}>
          {/* Left: Phone + IV peeking */}
          <div className="flex items-center justify-center relative">
            <div className="relative">
              <div className="relative w-48 md:w-56 lg:w-64 z-10">
                <div className="bg-[hsl(220,15%,10%)] rounded-[2rem] border-2 border-white/15 p-2 shadow-2xl shadow-[hsl(var(--ebw-teal))]/20">
                  <div className="bg-gradient-to-b from-[hsl(var(--ebw-teal))]/20 to-[hsl(var(--ebw-charcoal))] rounded-[1.5rem] aspect-[9/18] flex flex-col items-center justify-center relative overflow-hidden">
                    <div className="absolute top-6 w-16 h-1.5 bg-white/20 rounded-full" />
                    <div className="flex flex-col items-center gap-2">
                      <OneSignal size="sm" />
                      <p className="font-montserrat font-black text-xl md:text-2xl text-white tracking-wider">
                        IVONE
                      </p>
                      <p className="text-[9px] text-white/50 font-montserrat uppercase tracking-[0.2em]">
                        Always On
                      </p>
                      <div className="mt-4 space-y-1.5 w-3/4">
                        <div className="h-1.5 bg-[hsl(var(--ebw-teal))]/30 rounded-full" />
                        <div className="h-1.5 bg-[hsl(var(--ebw-hotpink))]/25 rounded-full w-4/5" />
                        <div className="h-1.5 bg-white/10 rounded-full w-3/5" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* IV peeking */}
              <div className="absolute left-[-4rem] md:left-[-5rem] lg:left-[-6rem] bottom-6 md:bottom-10 z-20">
                <img
                  src={ivPeeking}
                  alt="IV — your always-on mentor"
                  className="w-36 md:w-44 lg:w-52 drop-shadow-2xl"
                />
                <OneSignal size="md" className="absolute -top-2 -left-2 md:-top-3 md:-left-3 z-30" />
              </div>
            </div>
          </div>

          {/* Right: Copy */}
          <div className="text-center md:text-left">
            <p className="text-white/90 text-lg md:text-xl lg:text-2xl font-body leading-relaxed mb-6">
              In less than the time it takes to have a coffee, turn on &amp; tap into your customized IV for growth.
            </p>
            <p className="text-white/65 text-base md:text-lg font-body leading-relaxed mb-8">
              IVONE is always-on delivering personalized mentorship, guidance, clarity, pathway &amp; access that meets you where you are and helps you get where you want to go.
            </p>
            <Link
              to="/assessment/lite"
              className="inline-flex items-center gap-2 bg-[hsl(var(--ebw-hotpink))] text-white font-montserrat font-bold text-sm uppercase tracking-[0.15em] px-8 py-3.5 rounded-full hover:brightness-110 active:scale-[0.97] transition-all duration-200 shadow-xl shadow-[hsl(var(--ebw-hotpink))]/30"
            >
              Activate My ONE Profile — FREE →
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};

export default EbwAlwaysOnBanner;
