import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { motion } from 'framer-motion';
import { UniversalNavbar } from '@/components/layout/UniversalNavbar';
import Footer from '@/components/Footer';
import PhotoLightbox from '@/components/PhotoLightbox';
import { ArrowLeft, Calendar, MapPin } from 'lucide-react';

const PHOTOS = [
  { src: '/gallery/2025-savannah-mastermind/group-selfie.jpg', alt: 'Group Selfie' },
  { src: '/gallery/2025-savannah-mastermind/group-photo.jpg', alt: 'Group Photo' },
  { src: '/gallery/2025-savannah-mastermind/group-photo-chandelier.jpg', alt: 'Group Photo Chandelier Room' },
  { src: '/gallery/2025-savannah-mastermind/group-selfie-2.jpg', alt: 'Group Selfie' },
  { src: '/gallery/2025-savannah-mastermind/table-session.jpg', alt: 'Mastermind Session' },
  { src: '/gallery/2025-savannah-mastermind/shannan-cassie.jpg', alt: 'Shannan & Cassie' },
  { src: '/gallery/2025-savannah-mastermind/iv-franyel.jpg', alt: 'IV & Franyel' },
  { src: '/gallery/2025-savannah-mastermind/sage.jpg', alt: 'Networking with Sage' },
  { src: '/gallery/2025-savannah-mastermind/the-book.jpg', alt: 'Midnight in the Garden of Good and Evil' },
  { src: '/gallery/2025-savannah-mastermind/evening-event.jpg', alt: 'Evening Social' },
  { src: '/gallery/2025-savannah-mastermind/candy-moment.jpg', alt: 'Candy Moment' },
  { src: '/gallery/2025-savannah-mastermind/candy-hug.jpg', alt: 'Candy & Friend' },
  { src: '/gallery/2025-savannah-mastermind/amy.jpg', alt: 'Amy with Treats' },
  { src: '/gallery/2025-savannah-mastermind/food-spread.jpg', alt: 'Charcuterie Spread' },
  { src: '/gallery/2025-savannah-mastermind/emra-alyssa.jpg', alt: 'Emra & Alyssa' },
  { src: '/gallery/2025-savannah-mastermind/famous-house.jpg', alt: 'Historic Savannah' },
  { src: '/gallery/2025-savannah-mastermind/savannah-home.jpg', alt: 'Savannah Home' },
  { src: '/gallery/2025-savannah-mastermind/bookstore.jpg', alt: 'Savannah Bookstore' },
  { src: '/gallery/2025-savannah-mastermind/doggie.jpg', alt: 'Furry Friend' },
];

export default function GallerySavannahMastermind2025() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [selectedPhotoIndex, setSelectedPhotoIndex] = useState<number | null>(null);
  const [photoSrcOverrides, setPhotoSrcOverrides] = useState<Record<number, string>>({});

  const getPhotoSrc = (index: number) => photoSrcOverrides[index] ?? PHOTOS[index].src;

  const withCacheBust = (url: string) => {
    const sep = url.includes('?') ? '&' : '?';
    return `${url}${sep}v=${Date.now()}`;
  };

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
    if (selectedPhotoIndex !== null && selectedPhotoIndex > 0) {
      setSelectedPhotoIndex(selectedPhotoIndex - 1);
    }
  };

  const handleNextPhoto = () => {
    if (selectedPhotoIndex !== null && selectedPhotoIndex < PHOTOS.length - 1) {
      setSelectedPhotoIndex(selectedPhotoIndex + 1);
    }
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
      
      {/* Hero */}
      <section className="relative h-[50vh] min-h-[400px] overflow-hidden">
        <div 
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url('/gallery/2025-savannah-mastermind/group-selfie.jpg')` }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/50 to-black/30" />
        
        <div className="absolute inset-0 flex flex-col justify-end p-8 md:p-16">
          <Button 
            variant="ghost" 
            className="absolute top-24 left-6 text-white hover:bg-white/20"
            onClick={() => navigate('/gallery')}
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Gallery
          </Button>
          
          <motion.div
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.6 }}
          >
            <div className="flex items-center gap-4 mb-4 text-white/80">
              <span className="flex items-center gap-1">
                <Calendar className="w-4 h-4" />
                October 2025
              </span>
              <span className="flex items-center gap-1">
                <MapPin className="w-4 h-4" />
                Savannah, GA
              </span>
            </div>
            <h1 className="text-4xl md:text-6xl font-bold text-white font-montserrat mb-4">
              Savannah ONE Network Mastermind
            </h1>
            <p className="text-xl text-white/80 max-w-2xl">
              Building connections that create lasting impact in the charming historic setting of Savannah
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
                transition={{ duration: 0.5, delay: index * 0.03 }}
                className="group relative aspect-[4/3] overflow-hidden rounded-xl shadow-lg cursor-pointer"
                onClick={() => handlePhotoClick(index)}
              >
                <img
                  src={getPhotoSrc(index)}
                  alt={photo.alt}
                  loading="lazy"
                  onError={() => {
                    setPhotoSrcOverrides((prev) => ({
                      ...prev,
                      [index]: withCacheBust(PHOTOS[index].src),
                    }));
                  }}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors" />
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Lightbox */}
      <PhotoLightbox
        isOpen={selectedPhotoIndex !== null}
        photo={
          selectedPhotoIndex !== null
            ? { ...PHOTOS[selectedPhotoIndex], src: getPhotoSrc(selectedPhotoIndex) }
            : null
        }
        onClose={handleCloseLightbox}
        onPrev={handlePrevPhoto}
        onNext={handleNextPhoto}
        hasPrev={selectedPhotoIndex !== null && selectedPhotoIndex > 0}
        hasNext={selectedPhotoIndex !== null && selectedPhotoIndex < PHOTOS.length - 1}
      />

      <Footer />
    </div>
  );
}
