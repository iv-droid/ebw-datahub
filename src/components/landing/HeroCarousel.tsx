import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, ChevronRight, Calendar, ChevronDown } from "lucide-react";
import { Badge } from "@/components/ui/badge";

// Hero images for the rotating carousel
const HERO_IMAGES = [
  {
    id: 1,
    url: '/lovable-uploads/summer-mastermind-2025.jpg',
    title: 'Summer ONE Network Mastermind',
    subtitle: 'July 2025',
    caption: 'Empowering leaders to crack the code on personalized access',
    position: 'center'
  },
  {
    id: 2,
    url: '/gallery/2025-savannah-mastermind/group-selfie.jpg',
    title: 'Savannah ONE Network Mastermind',
    subtitle: 'October 2025',
    caption: 'Building connections that create lasting impact',
    position: 'center'
  },
  {
    id: 3,
    url: '/gallery/2020-him-for-her-dinner/group-photo-1.jpg',
    title: 'Him for Her Dinner',
    subtitle: 'January 2020',
    caption: 'Where visionary leaders gathered to shape the future',
    position: 'top'
  },
  {
    id: 4,
    url: '/gallery/2020-billionaire-weekend-women/track-celebration.jpg',
    title: 'Billionaire Weekend for Women',
    subtitle: 'January 2020',
    caption: 'Celebrating success at Circuit of the Americas',
    position: 'center'
  }
];

interface HeroCarouselProps {
  showScrollIndicator?: boolean;
  height?: string;
}

const HeroCarousel = ({ showScrollIndicator = true, height = "h-[70vh] min-h-[500px]" }: HeroCarouselProps) => {
  const [currentHeroIndex, setCurrentHeroIndex] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);

  // Auto-rotate hero carousel
  useEffect(() => {
    if (!isAutoPlaying) return;
    const interval = setInterval(() => {
      setCurrentHeroIndex((prev) => (prev + 1) % HERO_IMAGES.length);
    }, 6000);
    return () => clearInterval(interval);
  }, [isAutoPlaying]);

  const nextHero = useCallback(() => {
    setIsAutoPlaying(false);
    setCurrentHeroIndex((prev) => (prev + 1) % HERO_IMAGES.length);
  }, []);

  const prevHero = useCallback(() => {
    setIsAutoPlaying(false);
    setCurrentHeroIndex((prev) => (prev - 1 + HERO_IMAGES.length) % HERO_IMAGES.length);
  }, []);

  return (
    <section className={`relative z-10 ${height} overflow-hidden`}>
      <AnimatePresence mode="wait">
        <motion.div
          key={currentHeroIndex}
          initial={{ opacity: 0, scale: 1.1 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          transition={{ duration: 0.8, ease: 'easeInOut' }}
          className="absolute inset-0"
        >
          {/* Image with artistic overlay */}
          <div 
            className={`absolute inset-0 bg-cover ${
              HERO_IMAGES[currentHeroIndex].position === 'top' 
                ? 'bg-top' 
                : HERO_IMAGES[currentHeroIndex].position === 'bottom' 
                  ? 'bg-bottom' 
                  : 'bg-center'
            }`}
            style={{ backgroundImage: `url(${HERO_IMAGES[currentHeroIndex].url})` }}
          />
          {/* Subtle gradient overlay for depth */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-black/10" />
        </motion.div>
      </AnimatePresence>

      {/* Navigation arrows */}
      <button
        onClick={prevHero}
        className="absolute left-4 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center text-white hover:bg-white/30 transition-colors z-20"
      >
        <ChevronLeft className="w-6 h-6" />
      </button>
      <button
        onClick={nextHero}
        className="absolute right-4 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center text-white hover:bg-white/30 transition-colors z-20"
      >
        <ChevronRight className="w-6 h-6" />
      </button>

      {/* Carousel indicators */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2 z-20">
        {HERO_IMAGES.map((_, index) => (
          <button
            key={index}
            onClick={() => {
              setIsAutoPlaying(false);
              setCurrentHeroIndex(index);
            }}
            className={`w-2 h-2 rounded-full transition-all ${
              index === currentHeroIndex 
                ? 'bg-white w-8' 
                : 'bg-white/50 hover:bg-white/70'
            }`}
          />
        ))}
      </div>

      {/* Scroll indicator */}
      {showScrollIndicator && (
        <motion.div 
          className="absolute bottom-8 left-1/2 -translate-x-1/2 z-20"
          animate={{ y: [0, 10, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
        >
          <ChevronDown className="w-8 h-8 text-white/70" />
        </motion.div>
      )}
    </section>
  );
};

export default HeroCarousel;
