import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { motion } from 'framer-motion';
import { UniversalNavbar } from '@/components/layout/UniversalNavbar';
import Footer from '@/components/Footer';
import { ArrowLeft, Calendar, MapPin } from 'lucide-react';

const PHOTOS = [
  { src: '/gallery/2020-him-for-her-dinner/group-photo-1.jpg', alt: 'Group Photo' },
  { src: '/gallery/2020-him-for-her-dinner/group-photo-2.jpg', alt: 'Group Photo 2' },
  { src: '/gallery/2020-him-for-her-dinner/balcony-skyline.jpg', alt: 'Balcony Skyline' },
  { src: '/gallery/2020-him-for-her-dinner/champagne-toast.jpg', alt: 'Champagne Toast' },
  { src: '/gallery/2020-him-for-her-dinner/dinner-table-conversation.jpg', alt: 'Dinner Conversation' },
  { src: '/gallery/2020-him-for-her-dinner/group-four-women.jpg', alt: 'Group of Four Women' },
  { src: '/gallery/2020-him-for-her-dinner/phone-photo-moment.jpg', alt: 'Photo Moment' },
  { src: '/gallery/2020-him-for-her-dinner/chef-kitchen.jpg', alt: 'Chef in Kitchen' },
  { src: '/gallery/2020-him-for-her-dinner/table-setting.jpg', alt: 'Table Setting' },
];

export default function GalleryHimForHer2020() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  // Gallery is publicly viewable

  return (
    <div className="min-h-screen bg-[hsl(30,20%,98%)]">
      <UniversalNavbar />
      
      {/* Hero */}
      <section className="relative h-[50vh] min-h-[400px] overflow-hidden">
        <div 
          className="absolute inset-0 bg-cover bg-top"
          style={{ backgroundImage: `url('/gallery/2020-him-for-her-dinner/group-photo-1.jpg')` }}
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
                January 2020
              </span>
              <span className="flex items-center gap-1">
                <MapPin className="w-4 h-4" />
                Austin, TX
              </span>
            </div>
            <h1 className="text-4xl md:text-6xl font-bold text-white font-montserrat mb-4">
              Him for Her Dinner
            </h1>
            <p className="text-xl text-white/80 max-w-2xl">
              Where visionary leaders gathered to shape the future of women in business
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
                transition={{ duration: 0.5, delay: index * 0.05 }}
                className="group relative aspect-[4/3] overflow-hidden rounded-xl shadow-lg"
              >
                <img
                  src={photo.src}
                  alt={photo.alt}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors" />
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
