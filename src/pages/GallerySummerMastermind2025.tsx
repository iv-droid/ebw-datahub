import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { UniversalNavbar } from '@/components/layout/UniversalNavbar';
import Footer from '@/components/Footer';
import { motion } from 'framer-motion';
import { ArrowLeft, Calendar, MapPin } from 'lucide-react';
import { Button } from '@/components/ui/button';
import PhotoLightbox from '@/components/PhotoLightbox';

const PHOTOS = [
  { src: '/lovable-uploads/summer-mastermind-2025.jpg', alt: 'Summer ONE Network Mastermind group photo with EBW.ONE banner' },
  { src: '/lovable-uploads/summer-mastermind-group-shot.jpg', alt: 'Full group shot at the mastermind event' },
  { src: '/lovable-uploads/summer-mastermind-mystic.jpg', alt: 'Group photo at Just Add Power conference room' },
  { src: '/lovable-uploads/summer-mastermind-house.jpg', alt: 'Group gathering at private residence' },
  { src: '/lovable-uploads/summer-mastermind-selfie.jpg', alt: 'Team selfie in conference room' },
  { src: '/lovable-uploads/summer-mastermind-cowboy-hats.jpg', alt: 'Fun moment with cowboy hats' },
  { src: '/lovable-uploads/summer-mastermind-wendy-donna.jpg', alt: 'Three women smiling together' },
  { src: '/lovable-uploads/summer-mastermind-outside.jpg', alt: 'Outdoor networking on golf course patio' },
  { src: '/lovable-uploads/summer-mastermind-shannan.jpg', alt: 'Portrait in pink jacket' },
  { src: '/lovable-uploads/summer-mastermind-amber.jpg', alt: 'Amber at the mastermind' },
  { src: '/lovable-uploads/summer-mastermind-emra-candy.jpg', alt: 'Emra and Candy together' },
  { src: '/lovable-uploads/summer-mastermind-lyn-speaking.jpg', alt: 'Speaker presenting to group' },
  { src: '/lovable-uploads/summer-mastermind-hot-seats.jpg', alt: 'Hot seats session' },
  { src: '/lovable-uploads/summer-mastermind-breathwork.jpg', alt: 'Breathwork session' },
  { src: '/lovable-uploads/summer-mastermind-breathwork-2.jpg', alt: 'Breathwork session continued' },
  { src: '/lovable-uploads/summer-mastermind-charcuterie.jpg', alt: 'Beautiful charcuterie spread' },
  { src: '/lovable-uploads/summer-mastermind-stickynotes.jpg', alt: 'Strategic planning with sticky notes' },
  { src: '/lovable-uploads/summer-mastermind-jan-anna.jpg', alt: 'Two women collaborating on laptop' },
  { src: '/lovable-uploads/summer-mastermind-meeting.jpg', alt: 'Boardroom strategy session' },
];

export default function GallerySummerMastermind2025() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [selectedPhotoIndex, setSelectedPhotoIndex] = useState<number | null>(null);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  // Gallery is publicly viewable

  const handlePhotoClick = (index: number) => {
    setSelectedPhotoIndex(index);
  };

  const handleCloseLightbox = () => {
    setSelectedPhotoIndex(null);
  };

  const handlePrevPhoto = () => {
    setSelectedPhotoIndex((prev) => 
      prev !== null ? (prev - 1 + PHOTOS.length) % PHOTOS.length : null
    );
  };

  const handleNextPhoto = () => {
    setSelectedPhotoIndex((prev) => 
      prev !== null ? (prev + 1) % PHOTOS.length : null
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[hsl(30,20%,98%)]">
        <div className="animate-pulse text-muted-foreground">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[hsl(30,20%,98%)]">
      <UniversalNavbar />
      
      {/* Hero Section */}
      <section className="relative h-[50vh] min-h-[400px] overflow-hidden">
        <div 
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url('/lovable-uploads/summer-mastermind-2025.jpg')` }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/50 to-black/30" />
        
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-8">
          <motion.div
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.6 }}
            className="max-w-4xl"
          >
            <Button
              variant="ghost"
              onClick={() => navigate('/gallery')}
              className="text-white/80 hover:text-white hover:bg-white/10 mb-6"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Gallery
            </Button>
            
            <h1 className="text-4xl md:text-6xl font-bold text-white mb-4 font-montserrat">
              Summer ONE Network Mastermind
            </h1>
            
            <div className="flex items-center justify-center gap-6 text-white/80">
              <span className="flex items-center gap-2">
                <Calendar className="w-5 h-5" />
                July 2025
              </span>
              <span className="flex items-center gap-2">
                <MapPin className="w-5 h-5" />
                Texas
              </span>
            </div>
            
            <p className="mt-6 text-lg text-white/70 max-w-2xl mx-auto">
              Cracking the code on personalized access to contracts, capital and opportunity.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Photo Grid */}
      <section className="py-16 px-6">
        <div className="container mx-auto max-w-6xl">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {PHOTOS.map((photo, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="relative aspect-[4/3] rounded-xl overflow-hidden shadow-lg cursor-pointer group"
                onClick={() => handlePhotoClick(index)}
              >
                <img
                  src={photo.src}
                  alt={photo.alt}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors" />
              </motion.div>
            ))}
          </div>
          
          <div className="text-center mt-12 text-muted-foreground">
            <p>More photos coming soon...</p>
          </div>
        </div>
      </section>

      {/* Lightbox */}
      <PhotoLightbox
        isOpen={selectedPhotoIndex !== null}
        photo={selectedPhotoIndex !== null ? PHOTOS[selectedPhotoIndex] : null}
        onClose={handleCloseLightbox}
        onPrev={handlePrevPhoto}
        onNext={handleNextPhoto}
        hasPrev={PHOTOS.length > 1}
        hasNext={PHOTOS.length > 1}
      />

      <Footer />
    </div>
  );
}
