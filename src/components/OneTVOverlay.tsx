import { Button } from "@/components/ui/button";
import { ChevronDown } from "lucide-react";
import cassiePhoto from "@/assets/cassie-omohundro.jpg";

export interface OneTVConfig {
  guestName: string;
  guestTitle: string;
  guestPhoto: string;
  description: string;
  videoSrc: string;
  ctaText: string;
  ctaLink?: string;
  onCtaClick?: () => void;
  liveIndicatorText?: string;
}

// Default configuration - edit this to change the featured guest
export const defaultOneTVConfig: OneTVConfig = {
  guestName: "Cassie Omohundro",
  guestTitle: "Founder of High Tide Collective",
  guestPhoto: cassiePhoto,
  description: "Teaches us how she is building a $40M luxury entrepreneur getaway and did it starting with no money down.",
  videoSrc: "/videos/cassie-video.mov",
  ctaText: "Learn More & Shop Now",
  ctaLink: undefined,
  liveIndicatorText: "BREAKING LIVE NOW!",
};

interface OneTVOverlayProps {
  config?: Partial<OneTVConfig>;
  onScrollDown?: () => void;
  showScrollDown?: boolean;
}

const OneTVOverlay = ({ config, onScrollDown, showScrollDown = true }: OneTVOverlayProps) => {
  const {
    guestName,
    guestTitle,
    guestPhoto,
    description,
    videoSrc,
    ctaText,
    ctaLink,
    onCtaClick,
    liveIndicatorText,
  } = { ...defaultOneTVConfig, ...config };

  const handleCtaClick = () => {
    if (onCtaClick) {
      onCtaClick();
    } else if (ctaLink) {
      window.open(ctaLink, "_blank");
    }
  };

  const handleScrollDown = () => {
    if (onScrollDown) {
      onScrollDown();
    } else {
      // Default: scroll to the browse section
      const browseSection = document.getElementById("browse-section");
      if (browseSection) {
        browseSection.scrollIntoView({ behavior: "smooth" });
      }
    }
  };

  return (
    <div className="mb-8">
      {/* Video Container - Full height hero like Events page */}
      <div className="relative w-full min-h-[80vh] overflow-hidden rounded-xl">
        <video
          autoPlay
          muted
          loop
          playsInline
          className="absolute inset-0 w-full h-full object-cover"
        >
          <source src={videoSrc} type="video/mp4" />
          Your browser does not support the video tag.
        </video>

        {/* Gradient Overlay - matching Events page */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/40 to-black/70" />

        {/* Hero Content Overlay - Centered like Events page */}
        <div className="absolute inset-0 flex flex-col items-center justify-center z-10 pointer-events-none pb-40">
          <div className="text-center px-4 max-w-4xl mx-auto">
            <h1 
              className="text-4xl md:text-6xl lg:text-7xl font-bold text-white mb-2"
              style={{ fontFamily: 'Montserrat, sans-serif' }}
            >
              Grow when you:
            </h1>
            <p 
              className="text-3xl md:text-5xl lg:text-6xl font-bold text-[#F5A623] mb-8"
              style={{ fontFamily: 'Montserrat, sans-serif' }}
            >
              List. Amplify. Expand.
            </p>
            <div className="space-y-1 text-lg md:text-xl text-white/90 max-w-2xl mx-auto">
              <p>
                <span className="font-semibold text-white">List</span> on The <span className="font-bold text-[#F5A623]">ONEBOARD</span>.
                <span className="mx-2">•</span>
                <span className="font-semibold text-white">Amplify</span> on <span className="font-bold text-[#F5A623]">ONETV</span>.
              </p>
              <p className="text-white/80">
                Expand your impact and your business.
              </p>
            </div>
          </div>
        </div>

        {/* Lower Third Overlay */}
        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/90 via-black/70 to-transparent pt-16 pb-4 px-4">
          {/* Top Border Line */}
          <div className="border-t border-white/20 pt-4">
            <div className="flex items-center gap-3">
              {/* ONE TV Orange Box */}
              <div className="bg-[#E07A3C] px-4 py-3 flex items-center justify-center shrink-0">
                <span className="text-white font-bold text-lg tracking-tight">
                  <span className="font-black">ONE</span>
                  <span className="font-light">TV</span>
                </span>
              </div>

              {/* Photo */}
              <img
                src={guestPhoto}
                alt={guestName}
                className="w-14 h-14 rounded-full object-cover border-2 border-white shrink-0"
              />

              {/* Text - Left Aligned */}
              <div className="flex flex-col min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="inline-flex items-center gap-1.5 bg-[#8B0000] text-white text-xs font-bold px-2 py-0.5 rounded animate-pulse">
                    <span className="w-2 h-2 bg-white rounded-full" />
                    {liveIndicatorText}
                  </span>
                </div>
                <h3 className="text-white font-bold text-lg leading-tight">{guestName}</h3>
                <p className="text-[#E07A3C] text-sm font-medium">{guestTitle}</p>
                <p className="text-white/80 text-sm mt-1 hidden md:block">
                  {description}
                </p>
              </div>

              {/* CTA Button - Desktop */}
              <div className="hidden lg:block ml-auto shrink-0">
                <Button
                  variant="outline"
                  onClick={handleCtaClick}
                  className="bg-white text-black hover:bg-white/90 border-0 font-semibold px-6"
                >
                  {ctaText}
                </Button>
              </div>
            </div>

            {/* CTA Button - Mobile */}
            <div className="lg:hidden mt-4">
              <Button
                variant="outline"
                onClick={handleCtaClick}
                className="w-full bg-white text-black hover:bg-white/90 border-0 font-semibold"
              >
                {ctaText}
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* ONETV Schedule Link */}
      <a
        href="/onetv-schedule"
        className="block w-full mt-4 py-3 text-center text-white/90 hover:text-white text-sm underline underline-offset-2 transition-colors"
      >
        Click here to see the ONETV Schedule
      </a>

      {/* Scroll Down CTA */}
      {showScrollDown && (
        <button
          onClick={handleScrollDown}
          className="w-full mt-2 py-4 bg-[#FF6B1A] hover:bg-[#FF5500] text-white font-bold text-sm md:text-base rounded-xl flex items-center justify-center gap-2 transition-all hover:scale-[1.01] active:scale-[0.99] shadow-lg shadow-orange-500/30"
        >
          <ChevronDown className="h-5 w-5 animate-bounce" />
          Scroll down to shop EBWONE Certified Experts & Hosts Backed by the Powerful EBW Guarantee
          <ChevronDown className="h-5 w-5 animate-bounce" />
        </button>
      )}
    </div>
  );
};

export default OneTVOverlay;
