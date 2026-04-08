import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { RefreshCw } from "lucide-react";
import { industries, Industry } from "@/data/industries";
import { useCategoryImages } from "@/hooks/useCategoryImages";

interface CategoryGridProps {
  onSelectIndustry: (industry: Industry) => void;
  selectedIndustry: string | null;
}

const PLACEHOLDER_IMAGE = "/placeholder.svg";

// Temporary MVP fallback (hardcoded) to ensure category cards always have a strong visual.
// This bypasses any data/seed gaps while we finish backend-driven syncing.
const MVP_CATEGORY_IMAGE_OVERRIDES: Record<string, string> = {
  speakers: "/experts/precious-williams-orange-blend.jpg",
  "aerospace-defense": "/experts/jan-ansell.png",
  accounting: "/experts/amber-teague.jpg",
  agriculture: "/experts/agriculture-featured.jpg",
  ai: "/experts/anna-mccoy.png",
  blockchain: "/experts/carmen-calhoun-v3.png",
  bookkeeping: "/experts/pam-pike-blended.jpg",
  "cloud-services": "/experts/cloud-services-featured.jpg",
  coaching: "/experts/pat-pearson-v2.png",
  communications: "/experts/phaedra-rogers.png",
  "community-builders": "/experts/sandy-parker-martinez-blended.jpg",
  cpg: "/experts/amy-shippy-v2.png",
  "cyber-security": "/experts/francisco-artes-v2.png",
  "data-centers": "/experts/data-centers-featured.jpg",
  education: "/experts/wendy-steele.png",
  energy: "/experts/energy-featured.jpg",
  entertainment: "/experts/eliza-wren.png",
  "fashion-apparel": "/experts/jana-lee-gondran-v2.jpg",
  finance: "/experts/donna-walker.png",
  "financial-services": "/experts/nan-kirkpatrick.png",
  fundraising: "/experts/alyssa-scholette-blended.jpg",
  healthcare: "/experts/shannan-crawford.jpg",
  "home-design": "/experts/laura-burton.png",
  hr: "/experts/hr-featured.jpg",
  "information-systems": "/experts/jim-fitzpatrick-blended.jpg",
  innovation: "/experts/cindy-gallop-v2.png",
  interfaith: "/experts/emra-smith.png",
  investments: "/experts/bobby-henebry.jpg",
  it: "/experts/peggy-kohn.jpg",
  legal: "/experts/carolyn-smith-driscoll.jpg",
  logistics: "/experts/donna-lemm.jpg",
  "luxury-goods": "/experts/jewelry-featured.jpg",
  manufacturing: "/experts/emily-kahn.jpg",
  marketing: "/experts/joan-beeson.jpg",
  media: "/experts/heather-baumli.jpg",
  mediation: "/experts/azure-brown.jpg",
  mining: "/experts/mining-featured.jpg",
  "national-security": "/experts/national-security-featured.jpg",
  ngo: "/experts/patrina-lingard.jpg",
  "oil-gas": "/experts/oil-gas-featured.jpg",
  "owners-group": "/experts/steve-felice.jpg",
  "philanthropic-services": "/experts/julie-johnson-v2.jpg",
  policy: "/experts/heather-keller.jpg",
  publishing: "/experts/rebekah-mcleod-v2.jpg",
  "rare-earth-minerals": "/experts/rare-earth-featured.jpg",
  "real-estate": "/experts/cassie-omohundro.jpg",
  "safe-conversations": "/experts/helen-harville-hunt-v2.jpg",
  "private-security": "/experts/glenn-hodgson-v2.jpg",
  hospitality: "/experts/hospitality-featured.jpg",
  technology: "/experts/nancy-nguyen-blended.jpg",
  "venture-capital": "/experts/haroon-mokhtarzada-v2.jpg",
  "financial-planning": "/experts/julianne-autry.jpg",
  "software-development": "/experts/lisa-jetton.jpg",
  spirits: "/experts/kathleen-blackwell.jpg",
  storytelling: "/experts/lyn-graft-v2.jpg",
  travel: "/experts/shannon-jones.jpg",
  "social-impact": "/experts/feryal-abdullah-nass-v2.jpg",
};

// Per-category image positioning to ensure faces are never cropped
const MVP_CATEGORY_IMAGE_POSITION: Record<string, string> = {
  communications: "object-[center_20%]", // Move Phaedra up
  "financial-services": "object-[center_5%]", // Move Nan up more
  fundraising: "object-[center_15%]", // Move Alyssa up
  "information-systems": "object-[center_10%]", // Move Jim up
  "owners-group": "object-[center_15%]", // Move Steve up
  publishing: "object-[center_15%]", // Move Rebekah up
  "safe-conversations": "object-[center_10%]", // Move Helen & Harville up
  travel: "object-[center_20%]", // Move Shannon up
  "private-security": "object-[center_15%]", // Move Glenn up
  it: "object-[center_20%]", // Move Peggy up
  technology: "object-[center_25%]", // Move Nancy up
};

// Per-category image scaling to prevent face cropping on larger portraits
const MVP_CATEGORY_IMAGE_SCALE: Record<string, string> = {
  travel: "scale-[0.85]", // Make Shannon smaller
  "private-security": "scale-[0.85]", // Make Glenn smaller
};

const CategoryGrid = ({ onSelectIndustry, selectedIndustry }: CategoryGridProps) => {
  const { getImageForIndustry, isLoading, lastRefreshed } = useCategoryImages();
  const [secondsAgo, setSecondsAgo] = useState<number | null>(null);

  // Update "seconds ago" every second
  useEffect(() => {
    if (!lastRefreshed) {
      setSecondsAgo(null);
      return;
    }

    const update = () => {
      setSecondsAgo(Math.floor((Date.now() - lastRefreshed.getTime()) / 1000));
    };

    update();
    const interval = window.setInterval(update, 1000);
    return () => window.clearInterval(interval);
  }, [lastRefreshed]);

  const featuredIndustry = industries.find((i) => i.featured);
  const regularIndustries = industries.filter((i) => !i.featured);

  const getImage = (industry: Industry): string => {
    return (
      MVP_CATEGORY_IMAGE_OVERRIDES[industry.id] ||
      getImageForIndustry(industry.id) ||
      PLACEHOLDER_IMAGE
    );
  };

  return (
    <div className="space-y-6">
      {/* Last Refreshed Indicator */}
      <div className="flex items-center justify-end gap-2 text-xs text-muted-foreground">
        <RefreshCw className={`h-3 w-3 ${isLoading ? "animate-spin" : ""}`} />
        <span>
          {isLoading 
            ? "Refreshing..." 
            : secondsAgo !== null 
              ? `Last refreshed ${secondsAgo}s ago` 
              : "Loading..."}
        </span>
      </div>

      {/* Featured Category - Large Hero Card */}
      {featuredIndustry && (
        <motion.div
          whileHover={{ scale: 1.005 }}
          onClick={() => onSelectIndustry(featuredIndustry)}
          className={`relative overflow-hidden rounded-3xl aspect-[21/9] md:aspect-[3/1] cursor-pointer group transition-all duration-300 hover:shadow-elevated ${
            selectedIndustry === featuredIndustry.id ? "ring-4 ring-primary ring-offset-2 ring-offset-background" : ""
          }`}
        >
          {/* Background Image */}
          <img
            src={getImage(featuredIndustry)}
            alt={featuredIndustry.name}
            className="absolute inset-0 w-full h-full object-cover object-left-top group-hover:scale-105 transition-transform duration-500"
          />
          
          {/* Gradient Overlay - Right side for text */}
          <div className="absolute inset-0 bg-gradient-to-l from-black/40 via-transparent to-transparent" />
          
          {/* Content - Right aligned */}
          <div className="absolute inset-0 flex flex-col items-end justify-center pr-8 md:pr-16 text-white">
            <h3 className="text-4xl md:text-6xl font-display font-bold text-white drop-shadow-lg">
              {featuredIndustry.name}
            </h3>
            <p className="text-base md:text-lg text-white opacity-90 mt-2 drop-shadow-md">
              {featuredIndustry.expertCount} experts available
            </p>
          </div>
        </motion.div>
      )}

      {/* Category Grid - 3 columns */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {regularIndustries.map((industry, index) => (
          <motion.div
            key={industry.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.03 }}
            whileHover={{ scale: 1.02 }}
            onClick={() => onSelectIndustry(industry)}
            className={`relative overflow-hidden rounded-2xl aspect-[4/3] cursor-pointer group transition-all duration-300 hover:shadow-elevated ${
              selectedIndustry === industry.id ? "ring-4 ring-primary ring-offset-2 ring-offset-background" : ""
            }`}
          >
            {/* Background Image - uses per-category positioning when specified */}
            <img
              src={getImage(industry)}
              alt={industry.name}
              className={`absolute inset-0 w-full h-full object-cover transition-transform duration-500 ${
                MVP_CATEGORY_IMAGE_POSITION[industry.id] || "object-top"
              } ${MVP_CATEGORY_IMAGE_SCALE[industry.id] || ""} ${
                MVP_CATEGORY_IMAGE_SCALE[industry.id] ? "" : "group-hover:scale-105"
              }`}
            />
            
            {/* Color Overlay */}
            <div className={`absolute inset-0 ${industry.color} group-hover:opacity-80 transition-opacity duration-300`} />
            
            {/* Content - Bottom left */}
            <div className="absolute inset-0 flex flex-col justify-end p-5 text-white">
              <h3 className="text-xl font-bold leading-tight drop-shadow-md">
                {industry.name}
              </h3>
              <p className="text-sm opacity-90 mt-1 drop-shadow-sm">
                {industry.expertCount} experts
              </p>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default CategoryGrid;
