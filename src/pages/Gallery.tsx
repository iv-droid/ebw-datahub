import { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { motion, AnimatePresence } from 'framer-motion';
import { UniversalNavbar } from '@/components/layout/UniversalNavbar';
import Footer from '@/components/Footer';
import { TypewriterText } from '@/components/ui/TypewriterText';
import { 
  ChevronLeft,
  ChevronRight,
  Calendar,
  ChevronDown,
  Camera,
  X,
  Linkedin,
  Globe,
  Mail
} from 'lucide-react';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';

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

// Placeholder for upcoming event galleries

// Event folders data
const EVENT_FOLDERS = [
  // Coming 2026 (future events first)
  {
    id: 'be-the-one-tour-2026',
    title: 'Be The ONE Tour',
    date: 'Summer 2026',
    photoCount: 0,
    coverImage: '/placeholder.svg',
    coverPosition: 'center',
    color: 'hsl(24,95%,53%)'
  },
  {
    id: 'founder-50-summit-2026',
    title: 'Founder 50 Summit',
    date: 'Coming 2026',
    photoCount: 0,
    coverImage: '/placeholder.svg',
    coverPosition: 'center',
    color: 'hsl(340,75%,55%)'
  },
  {
    id: 'sheconomy-world-live-2026',
    title: 'SHEconomy.World Live',
    date: 'Coming 2026',
    photoCount: 0,
    coverImage: '/placeholder.svg',
    coverPosition: 'center',
    color: 'hsl(173,80%,45%)'
  },
  {
    id: 'global-investor-summit-2026',
    title: 'Global Investor Summit',
    date: 'Coming 2026',
    photoCount: 0,
    coverImage: '/placeholder.svg',
    coverPosition: 'center',
    color: 'hsl(220,70%,50%)'
  },
  // 2025
  {
    id: 'savannah-mastermind-2025',
    title: 'Savannah ONE Network Mastermind',
    date: 'October 2025',
    photoCount: 7,
    coverImage: '/gallery/2025-savannah-mastermind/group-selfie.jpg',
    coverPosition: 'center',
    color: 'hsl(280,60%,55%)'
  },
  {
    id: 'summer-mastermind-2025',
    title: 'Summer ONE Network Mastermind',
    date: 'July 2025',
    photoCount: 1,
    coverImage: '/lovable-uploads/summer-mastermind-2025.jpg',
    coverPosition: 'center',
    color: 'hsl(45,90%,50%)'
  },
  {
    id: 'kickoff-mastermind-2025',
    title: 'ONE Network Kickoff Mastermind',
    date: 'June 2025',
    photoCount: 1,
    coverImage: '/src/assets/gallery/kickoff-mastermind-2025.jpg',
    coverPosition: 'center',
    color: 'hsl(15,80%,55%)'
  },
  {
    id: 'investors-dinner-2025',
    title: 'Investors Dinner hosted with Cherry Bekaert at SXSW',
    date: 'March 2025',
    photoCount: 1,
    coverImage: '/src/assets/gallery/investors-dinner-2025.jpg',
    coverPosition: 'center',
    color: 'hsl(160,70%,40%)'
  },
  {
    id: 'iwd-2025',
    title: 'International Women\'s Day Panel and Celebration SXSW',
    date: 'March 2025',
    photoCount: 1,
    coverImage: '/src/assets/gallery/iwd-2025.jpg',
    coverPosition: 'center',
    color: 'hsl(320,70%,50%)'
  },
  {
    id: 'sheconomy-planning-2025',
    title: 'SHEconomy.World Global Planning Meeting',
    date: 'March 2025',
    photoCount: 1,
    coverImage: '/src/assets/gallery/sheconomy-planning-2025.jpg',
    coverPosition: 'center',
    color: 'hsl(0,75%,50%)'
  },
  // 2024
  {
    id: 'malaysia-2024',
    title: 'Malaysia with the US Embassy and State Department',
    date: 'August 2024',
    photoCount: 1,
    coverImage: '/src/assets/gallery/malaysia-2024.jpg',
    coverPosition: 'center',
    color: 'hsl(340,70%,50%)'
  },
  {
    id: 'bosnia-embassy-2024',
    title: 'Bosnia and Herzegovina with US Embassy and State Department',
    date: 'June 2024',
    photoCount: 1,
    coverImage: '/src/assets/gallery/bosnia-embassy-2024.jpg',
    coverPosition: 'center',
    color: 'hsl(210,75%,45%)'
  },
  {
    id: 'mit-fellows-2024',
    title: 'Hosting the MIT Fellows from Africa',
    date: 'May 2024',
    photoCount: 1,
    coverImage: '/src/assets/gallery/mit-fellows-2024.jpg',
    coverPosition: 'center',
    color: 'hsl(200,65%,45%)'
  },
  {
    id: 'rise-to-billionaire-2024',
    title: '"The Rise to Billionaire" with Cindy Eckert, Founder Sprout Pharmaceuticals SXSW',
    date: 'March 2024',
    photoCount: 1,
    coverImage: '/src/assets/gallery/rise-to-billionaire-2024.jpg',
    coverPosition: 'center',
    color: 'hsl(340,85%,55%)'
  },
  // 2023
  {
    id: 'denver-broncos-2023',
    title: 'EBW Mastermind & Denver Broncos VIP Gathering',
    date: 'October 2023',
    photoCount: 1,
    coverImage: '/src/assets/gallery/denver-broncos-2023.jpg',
    coverPosition: 'center',
    color: 'hsl(25,85%,50%)'
  },
  {
    id: 'sxsw-iwd-2023',
    title: 'International Women\'s Day Panel SXSW',
    date: 'March 2023',
    photoCount: 1,
    coverImage: '/src/assets/gallery/sxsw-iwd-2023.jpg',
    coverPosition: 'center',
    color: 'hsl(45,85%,55%)'
  },
  {
    id: 'pitch-training-2023',
    title: 'Pitch Training & Mastermind with Precious Williams during SXSW',
    date: 'March 2023',
    photoCount: 1,
    coverImage: '/src/assets/gallery/pitch-training-2023.png',
    coverPosition: 'center',
    color: 'hsl(30,70%,50%)'
  },
  {
    id: 'austria-2023',
    title: 'EBW with Aussenwirtschaft Austria',
    date: 'Summer 2023',
    photoCount: 1,
    coverImage: '/src/assets/gallery/austria-2023.jpg',
    coverPosition: 'center',
    color: 'hsl(210,70%,45%)'
  },
  // 2020
  {
    id: 'him-for-her-2020',
    title: 'Him for Her Dinner',
    date: 'January 2020',
    photoCount: 9,
    coverImage: '/gallery/2020-him-for-her-dinner/group-photo-1.jpg',
    coverPosition: 'top',
    color: 'hsl(24,95%,53%)'
  },
  {
    id: 'billionaire-weekend-2020',
    title: 'Billionaire Weekend for Women',
    date: 'January 2020',
    photoCount: 24,
    coverImage: '/gallery/2020-billionaire-weekend-women/track-celebration.jpg',
    coverPosition: 'center',
    color: 'hsl(173,80%,45%)'
  },
  {
    id: 'ebw-distributors-2020',
    title: 'Building EBW Distributors Global Supply Chain',
    date: 'June 2020',
    photoCount: 1,
    coverImage: '/src/assets/gallery/ebw-distributors-2020.jpg',
    coverPosition: 'center',
    color: 'hsl(25,85%,50%)'
  },
  {
    id: 'global-supply-chain-covid-2020',
    title: 'Committed to Keeping Women Earning (During COVID years)',
    date: 'Summer 2020',
    photoCount: 1,
    coverImage: '/src/assets/gallery/global-supply-chain-covid-2020.jpg',
    coverPosition: 'center',
    color: 'hsl(165,70%,45%)'
  },
  {
    id: 'global-supply-chain-women-covid',
    title: 'Building Our Global Supply Chain - Women Pivoting Their Businesses During COVID',
    date: '2020-2023',
    photoCount: 1,
    coverImage: '/src/assets/gallery/global-supply-chain-women-covid.jpg',
    coverPosition: 'top',
    color: 'hsl(200,65%,45%)'
  },
  // 2021
  {
    id: 'inc-5000-2021',
    title: 'Winning Inc 5000',
    date: '2021',
    photoCount: 1,
    coverImage: '/src/assets/gallery/inc-5000-2021.png',
    coverPosition: 'center',
    color: 'hsl(15,85%,55%)'
  },
  {
    id: 'ebw-distributors-2021',
    title: 'Building EBW Distributors',
    date: '2021',
    photoCount: 1,
    coverImage: '/src/assets/gallery/ebw-distributors-2021.jpg',
    coverPosition: 'center',
    color: 'hsl(200,70%,50%)'
  },
  {
    id: 'teaching-classes-covid-2021',
    title: 'Teaching Classes, Keeping Women Connected and Supported During COVID',
    date: '2021',
    photoCount: 1,
    coverImage: '/src/assets/gallery/teaching-classes-covid-2021.jpg',
    coverPosition: 'center',
    color: 'hsl(35,75%,55%)'
  },
  {
    id: 'ebw-distributor-illinois-2021',
    title: 'Visiting EBW Distributor Customers in Illinois',
    date: '2021',
    photoCount: 1,
    coverImage: '/src/assets/gallery/ebw-distributor-illinois-2021.jpg',
    coverPosition: 'center',
    color: 'hsl(45,70%,50%)'
  },
  // 2019
  {
    id: 'big-red-mentor-2019',
    title: '"Little Red" with her mentor "Big Red" - iHEART Radio Media Day',
    date: '2019',
    photoCount: 1,
    coverImage: '/src/assets/gallery/big-red-mentor-2019.jpg',
    coverPosition: 'center',
    color: 'hsl(22,80%,50%)'
  },
  {
    id: 'bahrain-2019',
    title: 'Bahrain with US Embassy and State Department',
    date: '2019',
    photoCount: 1,
    coverImage: '/src/assets/gallery/bahrain-2019.jpg',
    coverPosition: 'center',
    color: 'hsl(35,85%,50%)'
  },
  {
    id: 'billionaire-weekend-2019',
    title: 'Billionaire Weekend for Women, Palm Desert',
    date: 'November 2019',
    photoCount: 1,
    coverImage: '/src/assets/gallery/billionaire-weekend-2019.jpg',
    coverPosition: 'center',
    color: 'hsl(30,75%,45%)'
  },
  {
    id: 'visa-paris-2019',
    title: 'VISA Finals, Paris France',
    date: '2019',
    photoCount: 1,
    coverImage: '/src/assets/gallery/visa-paris-2019.jpg',
    coverPosition: 'center',
    color: 'hsl(220,60%,45%)'
  },
  {
    id: 'nyc-leaders-2019',
    title: 'Leaders Gathering in NYC',
    date: 'Spring 2019',
    photoCount: 1,
    coverImage: '/src/assets/gallery/nyc-leaders-2019.jpg',
    coverPosition: 'center',
    color: 'hsl(0,65%,50%)'
  },
  {
    id: 'sxsw-champagne-2019',
    title: 'EBW Champagne Crawl, SXSW',
    date: 'March 2019',
    photoCount: 1,
    coverImage: '/src/assets/gallery/sxsw-champagne-2019.jpg',
    coverPosition: 'center',
    color: 'hsl(160,75%,40%)'
  },
  {
    id: 'spain-2019',
    title: 'Spain with the US Embassy and State Department',
    date: '2019',
    photoCount: 1,
    coverImage: '/src/assets/gallery/spain-2019.jpg',
    coverPosition: 'center',
    color: 'hsl(0,70%,45%)'
  },
  // 2018
  {
    id: 'ebw-leaders-summit-2018',
    title: 'EBW Leaders Summit',
    date: 'November 2018',
    photoCount: 1,
    coverImage: '/src/assets/gallery/ebw-leaders-summit-2018.jpg',
    coverPosition: 'center',
    color: 'hsl(155,65%,40%)'
  },
  {
    id: 'global-empowerment-award-2018',
    title: 'Winning The Global Empowerment Award - Global Business & Peace Awards in Partnership with the United Nations, South Korea',
    date: '2018',
    photoCount: 1,
    coverImage: '/src/assets/gallery/global-empowerment-award-2018.jpg',
    coverPosition: 'center',
    color: 'hsl(220,70%,50%)'
  },
  {
    id: 'ebw-chicago-live-2018',
    title: 'EBW Chicago Goes LIVE',
    date: 'Summer 2018',
    photoCount: 1,
    coverImage: '/src/assets/gallery/ebw-chicago-live-2018.jpg',
    coverPosition: 'center',
    color: 'hsl(160,60%,40%)'
  },
  {
    id: 'interfaith-economy-korea-2018',
    title: '"The Role of Interfaith in Growing the Global Economy" Leaders Roundtable, South Korea',
    date: '2018',
    photoCount: 1,
    coverImage: '/src/assets/gallery/interfaith-economy-korea-2018.jpg',
    coverPosition: 'center',
    color: 'hsl(40,60%,45%)'
  },
  {
    id: 'sxsw-unlocking-capital-2018',
    title: '"Unlocking Capital for Women" SXSW',
    date: '2018',
    photoCount: 1,
    coverImage: '/src/assets/gallery/sxsw-unlocking-capital-2018.jpg',
    coverPosition: 'center',
    color: 'hsl(180,70%,45%)'
  },
  {
    id: 'xprize-tour-2018',
    title: 'Touring XPrize with Global Innovators',
    date: 'May 2018',
    photoCount: 1,
    coverImage: '/src/assets/gallery/xprize-tour-2018.jpg',
    coverPosition: 'center',
    color: 'hsl(220,60%,35%)'
  },
  {
    id: 'ebw-road-tour-2018',
    title: 'EBW Road Tour Across America',
    date: 'Summer 2018',
    photoCount: 1,
    coverImage: '/src/assets/gallery/ebw-road-tour-2018.png',
    coverPosition: 'center',
    color: 'hsl(160,70%,45%)'
  },
  {
    id: 'un-2018',
    title: 'Galvanizing Leaders for Global Access at The United Nations',
    date: '2018',
    photoCount: 1,
    coverImage: '/src/assets/gallery/un-2018.jpg',
    coverPosition: 'center',
    color: 'hsl(210,70%,50%)'
  },
  {
    id: 'horasis-spain-2018',
    title: 'Speaking at Horasis Spain',
    date: '2018',
    photoCount: 1,
    coverImage: '/src/assets/gallery/horasis-spain-2018.jpg',
    coverPosition: 'center',
    color: 'hsl(30,65%,50%)'
  },
  // 2017
  {
    id: 'ebw-global-summit-2017',
    title: 'Inaugural EBW Global Summit',
    date: 'November 2017',
    photoCount: 1,
    coverImage: '/src/assets/gallery/ebw-summit-2017.png',
    coverPosition: 'center',
    color: 'hsl(173,80%,40%)'
  },
  // 2016
  {
    id: 'oprah-super-soul-2016',
    title: "Selected One of Oprah's Top 100 Super Soul Leaders",
    date: '2016',
    photoCount: 1,
    coverImage: '/src/assets/gallery/oprah-super-soul-2016.jpg',
    coverPosition: 'center',
    color: 'hsl(15,75%,55%)'
  }
];

// Peggy Kohn's expert ID for profile lookup
const PEGGY_KOHN_ID = 'a10d8990-eee0-4add-94fa-6d39cdb1387d';

interface ExpertProfile {
  id: string;
  name: string;
  title?: string;
  bio?: string;
  image_url?: string;
  linkedin_url?: string;
  website_url?: string;
  expertise?: string[];
  industry?: string;
}

export default function Gallery() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [currentHeroIndex, setCurrentHeroIndex] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);
  const [showPeggyProfile, setShowPeggyProfile] = useState(false);
  const [peggyProfile, setPeggyProfile] = useState<ExpertProfile | null>(null);

  // Fetch Peggy's profile on mount for the animated bubble
  useEffect(() => {
    const fetchPeggyProfile = async () => {
      const { data } = await supabase
        .from('experts')
        .select('id, name, title, bio, image_url, linkedin_url, website_url, expertise, industry')
        .eq('id', PEGGY_KOHN_ID)
        .single();
      if (data) {
        setPeggyProfile(data);
      }
    };
    fetchPeggyProfile();
  }, []);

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

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  // Gallery is publicly viewable — no auth gate needed

  return (
    <div className="min-h-screen bg-[hsl(30,20%,98%)] relative overflow-y-auto">
      <UniversalNavbar />
      
      {/* Artistic watercolor background */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <div className="absolute -right-60 -top-40 w-[1000px] h-[1000px] bg-[hsl(24,80%,90%)]/60 rounded-full blur-[150px]" />
        <div className="absolute -left-40 top-1/3 w-[600px] h-[800px] bg-[hsl(173,60%,88%)]/50 rounded-full blur-[120px]" />
        <div className="absolute right-1/4 bottom-0 w-[700px] h-[600px] bg-[hsl(340,60%,92%)]/40 rounded-full blur-[130px]" />
        <div className="absolute left-1/3 -bottom-20 w-[500px] h-[500px] bg-[hsl(45,70%,90%)]/50 rounded-full blur-[100px]" />
      </div>

      {/* Hero Section - Photo Carousel */}
      <section className="relative z-10 h-[70vh] min-h-[500px] overflow-hidden">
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
            {/* Gradient overlays for artistic effect */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-black/20" />
            <div className="absolute inset-0 bg-gradient-to-r from-[hsl(24,95%,53%)]/20 via-transparent to-[hsl(173,80%,45%)]/20" />
            
            {/* Content */}
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-8">
              <motion.div
                initial={{ y: 40, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.3, duration: 0.6 }}
                className="max-w-4xl"
              >
                <Badge className="bg-white/20 text-white border-white/30 backdrop-blur-sm mb-6">
                  <Calendar className="w-3 h-3 mr-1" />
                  Our Journey
                </Badge>
                <h1 className="text-5xl md:text-7xl font-bold text-white mb-4 font-montserrat tracking-tight">
                  {HERO_IMAGES[currentHeroIndex].title}
                </h1>
                <p className="text-2xl md:text-3xl text-[hsl(24,95%,65%)] font-semibold mb-4">
                  {HERO_IMAGES[currentHeroIndex].subtitle}
                </p>
                <p className="text-xl text-white/80 max-w-2xl mx-auto italic">
                  "{HERO_IMAGES[currentHeroIndex].caption}"
                </p>
              </motion.div>
            </div>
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
        <motion.div 
          className="absolute bottom-8 left-1/2 -translate-x-1/2 z-20"
          animate={{ y: [0, 10, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
        >
          <ChevronDown className="w-8 h-8 text-white/70" />
        </motion.div>
      </section>

      {/* Peggy Kohn Animated Bubble Section */}
      <div className="relative z-10 bg-white/90 py-8 border-b border-gray-100">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-center gap-6">
            {/* Animated Avatar */}
            <motion.button
              onClick={() => setShowPeggyProfile(true)}
              className="relative focus:outline-none flex-shrink-0"
              animate={{ y: [0, -6, 0] }}
              transition={{
                duration: 2.5,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            >
              {/* Pulse ring effect */}
              <motion.div
                className="absolute inset-0 rounded-full bg-[hsl(24,95%,53%)]/30"
                animate={{ scale: [1, 1.3, 1], opacity: [0.5, 0, 0.5] }}
                transition={{
                  duration: 2,
                  repeat: Infinity,
                  ease: "easeOut",
                }}
              />
              <Avatar className="w-16 h-16 border-3 border-[hsl(24,95%,53%)] shadow-lg cursor-pointer hover:scale-105 transition-transform">
                <AvatarImage 
                  src={peggyProfile?.image_url || "/placeholder.svg"} 
                  alt="Peggy Kohn" 
                />
                <AvatarFallback className="bg-[hsl(24,95%,53%)] text-white font-semibold">PK</AvatarFallback>
              </Avatar>
              {/* Live indicator */}
              <span className="absolute bottom-0 right-0 w-5 h-5 bg-[hsl(142,70%,45%)] border-2 border-white rounded-full flex items-center justify-center">
                <Camera className="w-3 h-3 text-white" />
              </span>
            </motion.button>

            {/* Speech Bubble */}
            <AnimatePresence>
              <motion.div
                initial={{ opacity: 0, scale: 0.8, x: -10 }}
                animate={{ opacity: 1, scale: 1, x: 0 }}
                transition={{ delay: 0.5, duration: 0.4, ease: "easeOut" }}
                className="relative bg-white border border-border rounded-2xl p-5 shadow-lg max-w-md"
              >
                {/* Bubble pointer */}
                <div className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-2">
                  <div className="w-0 h-0 border-t-8 border-t-transparent border-b-8 border-b-transparent border-r-8 border-r-white"></div>
                  <div className="absolute top-0 left-0 w-0 h-0 border-t-8 border-t-transparent border-b-8 border-b-transparent border-r-8 border-r-border -translate-x-[1px]"></div>
                </div>
                <p className="text-xs font-semibold text-foreground mb-1">Peggy Kohn, EBW's in-house Photographer</p>
                <p className="text-xs text-muted-foreground mb-2">All photo credits to her unless otherwise denoted ❤️</p>
                <div className="text-sm text-foreground min-h-[60px]">
                  <TypewriterText 
                    text="One of my most enjoyable experiences is capturing the behind-the-scenes of what it takes to build a company and a movement that changes the world. I hope you enjoy these as much as I do taking them! ~Peggy"
                    delay={800}
                    speed={30}
                    className="text-muted-foreground leading-relaxed"
                  />
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Peggy Kohn Profile Dialog */}
      <Dialog open={showPeggyProfile} onOpenChange={setShowPeggyProfile}>
        <DialogContent className="max-w-lg p-0 overflow-hidden">
          <div className="relative">
            {/* Header with gradient */}
            <div className="h-24 bg-gradient-to-r from-[hsl(24,95%,53%)] to-[hsl(340,75%,55%)]" />
            
            {/* Profile content */}
            <div className="px-6 pb-6">
              {/* Avatar */}
              <div className="relative -mt-12 mb-4">
                <div className="w-24 h-24 rounded-full border-4 border-white overflow-hidden bg-gray-200 shadow-lg">
                  {peggyProfile?.image_url ? (
                    <img 
                      src={peggyProfile.image_url} 
                      alt={peggyProfile.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[hsl(24,95%,53%)] to-[hsl(340,75%,55%)] text-white text-2xl font-bold">
                      PK
                    </div>
                  )}
                </div>
              </div>

              {/* Name and title */}
              <h3 className="text-2xl font-bold text-gray-900 font-montserrat">
                {peggyProfile?.name || 'Peggy Kohn'}
              </h3>
              <p className="text-[hsl(24,95%,45%)] font-medium mb-2">
                {peggyProfile?.title || 'In-house Photographer'}
              </p>
              
              {peggyProfile?.industry && (
                <Badge className="bg-[hsl(173,80%,45%)] text-white mb-4">
                  {peggyProfile.industry}
                </Badge>
              )}

              {/* Bio */}
              <p className="text-gray-600 mb-6 leading-relaxed">
                {peggyProfile?.bio || 
                  "Peggy has been capturing EBW's most important moments for years, documenting our journey and the incredible women who are part of our network. Her dedication to visual storytelling helps us share our mission with the world."}
              </p>

              {/* Expertise tags */}
              {peggyProfile?.expertise && peggyProfile.expertise.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-6">
                  {peggyProfile.expertise.map((skill, index) => (
                    <Badge key={index} variant="outline" className="text-gray-600">
                      {skill}
                    </Badge>
                  ))}
                </div>
              )}

              {/* Social links */}
              <div className="flex gap-3">
                {peggyProfile?.linkedin_url && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => window.open(peggyProfile.linkedin_url!, '_blank')}
                    className="gap-2"
                  >
                    <Linkedin className="w-4 h-4" />
                    LinkedIn
                  </Button>
                )}
                {peggyProfile?.website_url && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => window.open(peggyProfile.website_url!, '_blank')}
                    className="gap-2"
                  >
                    <Globe className="w-4 h-4" />
                    Website
                  </Button>
                )}
                <Button
                  size="sm"
                  onClick={() => {
                    setShowPeggyProfile(false);
                    navigate('/one-board');
                  }}
                  className="bg-[hsl(24,95%,53%)] hover:bg-[hsl(24,95%,45%)] gap-2 ml-auto"
                >
                  View on ONE Board
                </Button>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Community Banner */}
      <section className="relative z-10 py-12 px-6 bg-gradient-to-r from-[hsl(24,95%,53%)]/10 via-[hsl(340,75%,55%)]/10 to-[hsl(173,80%,45%)]/10 border-y border-[hsl(24,95%,53%)]/20">
        <div className="container mx-auto max-w-4xl text-center">
          <div className="mb-6">
            <p className="text-sm md:text-base text-orange-500 font-semibold tracking-widest uppercase mb-4" style={{ fontFamily: 'Montserrat, sans-serif' }}>
              From Ideation to Launch...
            </p>
            <p className="text-lg md:text-xl text-gray-800 leading-relaxed font-bold" style={{ fontFamily: 'Montserrat, sans-serif' }}>
              Life-saving drugs take, on average, 15 years.
            </p>
            <p className="text-lg md:text-xl text-gray-800 leading-relaxed font-bold" style={{ fontFamily: 'Montserrat, sans-serif' }}>
              Commercial aviation took decades to become safe, trusted, and global.
            </p>
            <p className="text-lg md:text-xl text-gray-800 leading-relaxed font-bold" style={{ fontFamily: 'Montserrat, sans-serif' }}>
              Financial systems that reshape access to capital take generations.
            </p>
          </div>
          <p className="text-base md:text-lg text-gray-700">
            Meet the leaders, entrepreneurs, and innovators behind years of research and development, relentless trial and error, and tens of thousands of late-night hours—who didn't just imagine change, but built The ONE global community and financial ecosystem you see today.
          </p>
        </div>
      </section>

      {/* Event Folders Section */}
      <section className="relative z-10 py-16 px-6">
        <div className="container mx-auto max-w-5xl">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 font-montserrat mb-2">
              EVENT GALLERIES
            </h2>
            <p className="text-gray-600">Click to explore photos from some of our signature events</p>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            {EVENT_FOLDERS.filter(folder => folder.photoCount > 0).map((folder, index) => (
              <motion.div
                key={folder.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
              >
                <Card 
                  className="overflow-hidden border-0 shadow-lg hover:shadow-2xl transition-all cursor-pointer group"
                  onClick={() => navigate(`/gallery/${folder.id}`)}
                >
                  <div className="relative h-64 overflow-hidden">
                    <div 
                      className={`absolute inset-0 bg-cover transition-transform duration-500 group-hover:scale-110 ${
                        folder.coverPosition === 'top' ? 'bg-top' : 'bg-center'
                      }`}
                      style={{ backgroundImage: `url('${folder.coverImage}')` }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent" />
                    <div className="absolute bottom-0 left-0 right-0 p-6">
                      <Badge 
                        className="text-white mb-2"
                        style={{ backgroundColor: folder.color }}
                      >
                        <Calendar className="w-3 h-3 mr-1" />
                        {folder.date}
                      </Badge>
                      <h3 className="text-2xl font-bold text-white mb-1">{folder.title}</h3>
                      <p className="text-white/80 text-sm">{folder.photoCount} Photos</p>
                    </div>
                  </div>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
