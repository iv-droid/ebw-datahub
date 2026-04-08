import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { supabase } from '@/integrations/supabase/client';
import { Brain, Heart, ArrowRight, ExternalLink } from 'lucide-react';
import { TypewriterText } from '@/components/ui/TypewriterText';
import { useNavigate } from 'react-router-dom';

export type LensType = 'anna' | 'emra';

interface LensToggleProps {
  activeLens: LensType;
  onLensChange: (lens: LensType) => void;
}

interface ExpertProfile {
  id: string;
  name: string;
  title: string | null;
  image_url: string | null;
  bio: string | null;
  expertise: string[] | null;
  credentials: string[] | null;
  location: string | null;
}

const ANNA_ID = '220b4c1d-1891-4d82-8ebb-ce41a3f04b70';
const EMRA_ID = 'f1b2a72b-3bf4-4ade-ab6d-dfd01acb80ee';

export function LensToggle({ activeLens, onLensChange }: LensToggleProps) {
  const [annaProfile, setAnnaProfile] = useState<ExpertProfile | null>(null);
  const [emraProfile, setEmraProfile] = useState<ExpertProfile | null>(null);
  const [showProfile, setShowProfile] = useState<ExpertProfile | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchProfiles = async () => {
      const [annaData, emraData] = await Promise.all([
        supabase.from('experts').select('*').eq('id', ANNA_ID).single(),
        supabase.from('experts').select('*').eq('id', EMRA_ID).single(),
      ]);
      if (annaData.data) setAnnaProfile(annaData.data);
      if (emraData.data) setEmraProfile(emraData.data);
    };
    fetchProfiles();
  }, []);

  const annaMessage = "I see systems, scale, and strategy — where your network is your net worth. Let me show you how this ecosystem becomes your operating infrastructure for growth.";
  const emraMessage = "I see community, confidence and support — where your network is your net worth. Let me show you how this ecosystem becomes your relationships-first infrastructure for growth.";

  return (
    <>
      <section className="py-4 border-b border-border/50 bg-gradient-to-b from-muted/30 to-transparent">
        <div className="container max-w-5xl">
          {/* Header */}
          <div className="text-center mb-6">
            <h3 className="font-montserrat text-lg font-bold mb-1">Choose Your Lens</h3>
            <p className="font-montserrat text-sm text-muted-foreground">
              You get everything either way — this just changes how it's explained.
            </p>
          </div>

          {/* Lens Selector */}
          <div className="grid md:grid-cols-2 gap-6 max-w-4xl mx-auto">
            {/* Anna's Lens */}
            <motion.div
              className={`relative cursor-pointer rounded-2xl p-5 transition-all duration-300 ${
                activeLens === 'anna'
                  ? 'bg-gradient-to-br from-blue-50 to-indigo-50 ring-2 ring-blue-500 shadow-lg'
                  : 'bg-muted/30 hover:bg-muted/50 border border-border'
              }`}
              onClick={() => onLensChange('anna')}
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.99 }}
            >
              {activeLens === 'anna' && (
                <Badge className="absolute top-3 right-3 bg-blue-500 text-white border-0 text-xs">
                  Active
                </Badge>
              )}
              
              <div className="flex items-start gap-4">
                {/* Anna Avatar */}
                <motion.button
                  onClick={(e) => {
                    e.stopPropagation();
                    if (annaProfile) setShowProfile(annaProfile);
                  }}
                  className="relative focus:outline-none flex-shrink-0"
                  animate={{ y: [0, -4, 0] }}
                  transition={{
                    duration: 2.5,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                >
                  <motion.div
                    className="absolute inset-0 rounded-full bg-blue-500/30"
                    animate={{ scale: [1, 1.2, 1], opacity: [0.5, 0, 0.5] }}
                    transition={{
                      duration: 2,
                      repeat: Infinity,
                      ease: "easeOut",
                    }}
                  />
                  <Avatar className="w-14 h-14 border-2 border-blue-500 shadow-lg cursor-pointer hover:scale-105 transition-transform">
                    <AvatarImage 
                      src={annaProfile?.image_url || "/experts/anna-mccoy.png"} 
                      alt="Anna McCoy" 
                    />
                    <AvatarFallback className="bg-blue-500 text-white font-semibold">AM</AvatarFallback>
                  </Avatar>
                  <span className="absolute bottom-0 right-0 w-4 h-4 bg-blue-500 border-2 border-white rounded-full flex items-center justify-center">
                    <Brain className="w-2.5 h-2.5 text-white" />
                  </span>
                </motion.button>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <Brain className="h-4 w-4 text-blue-600" />
                    <h4 className="font-montserrat font-bold text-foreground">Anna's Lens</h4>
                  </div>
                  <p className="font-montserrat text-xs font-medium text-blue-600 mb-2">Technology First</p>
                  <p className="font-montserrat text-xs text-muted-foreground leading-relaxed">
                    {activeLens === 'anna' ? (
                      <TypewriterText 
                        text={annaMessage}
                        delay={300}
                        speed={25}
                        className="text-muted-foreground"
                      />
                    ) : (
                      "Systems, scale, AI, and infrastructure"
                    )}
                  </p>
                </div>
              </div>
            </motion.div>

            {/* Emra's Lens */}
            <motion.div
              className={`relative cursor-pointer rounded-2xl p-5 transition-all duration-300 ${
                activeLens === 'emra'
                  ? 'bg-gradient-to-br from-rose-50 to-pink-50 ring-2 ring-rose-500 shadow-lg'
                  : 'bg-muted/30 hover:bg-muted/50 border border-border'
              }`}
              onClick={() => onLensChange('emra')}
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.99 }}
            >
              {activeLens === 'emra' && (
                <Badge className="absolute top-3 right-3 bg-rose-500 text-white border-0 text-xs">
                  Active
                </Badge>
              )}
              
              <div className="flex items-start gap-4">
                {/* Emra Avatar */}
                <motion.button
                  onClick={(e) => {
                    e.stopPropagation();
                    if (emraProfile) setShowProfile(emraProfile);
                  }}
                  className="relative focus:outline-none flex-shrink-0"
                  animate={{ y: [0, -4, 0] }}
                  transition={{
                    duration: 2.5,
                    repeat: Infinity,
                    ease: "easeInOut",
                    delay: 0.5,
                  }}
                >
                  <motion.div
                    className="absolute inset-0 rounded-full bg-rose-500/30"
                    animate={{ scale: [1, 1.2, 1], opacity: [0.5, 0, 0.5] }}
                    transition={{
                      duration: 2,
                      repeat: Infinity,
                      ease: "easeOut",
                    }}
                  />
                  <Avatar className="w-14 h-14 border-2 border-rose-500 shadow-lg cursor-pointer hover:scale-105 transition-transform">
                    <AvatarImage 
                      src={emraProfile?.image_url || "/experts/emra-smith.png"} 
                      alt="Emra Smith" 
                    />
                    <AvatarFallback className="bg-rose-500 text-white font-semibold">ES</AvatarFallback>
                  </Avatar>
                  <span className="absolute bottom-0 right-0 w-4 h-4 bg-rose-500 border-2 border-white rounded-full flex items-center justify-center">
                    <Heart className="w-2.5 h-2.5 text-white" />
                  </span>
                </motion.button>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <Heart className="h-4 w-4 text-rose-600" />
                    <h4 className="font-montserrat font-bold text-foreground">Emra's Lens</h4>
                  </div>
                  <p className="font-montserrat text-xs font-medium text-rose-600 mb-2">Community First</p>
                  <p className="font-montserrat text-xs text-muted-foreground leading-relaxed">
                    {activeLens === 'emra' ? (
                      <TypewriterText 
                        text={emraMessage}
                        delay={300}
                        speed={25}
                        className="text-muted-foreground"
                      />
                    ) : (
                      "Community, confidence, and support"
                    )}
                  </p>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Profile Dialog */}
      <Dialog open={!!showProfile} onOpenChange={() => setShowProfile(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="sr-only">Expert Profile</DialogTitle>
          </DialogHeader>
          {showProfile && (
            <div className="flex flex-col items-center text-center">
              <Avatar className="w-24 h-24 mb-4 border-3 border-primary shadow-xl">
                <AvatarImage src={showProfile.image_url || ''} alt={showProfile.name} />
                <AvatarFallback className="bg-primary text-primary-foreground text-2xl font-bold">
                  {showProfile.name.split(' ').map(n => n[0]).join('')}
                </AvatarFallback>
              </Avatar>
              <h3 className="font-montserrat text-xl font-bold mb-1">{showProfile.name}</h3>
              {showProfile.title && (
                <p className="font-montserrat text-sm text-muted-foreground mb-3">{showProfile.title}</p>
              )}
              {showProfile.bio && (
                <p className="font-montserrat font-light text-sm text-muted-foreground mb-4 leading-relaxed">
                  {showProfile.bio}
                </p>
              )}
              <Button 
                className="font-montserrat gap-2"
                onClick={() => {
                  setShowProfile(null);
                  navigate(`/one-board/${showProfile.id}`);
                }}
              >
                View Full Profile
                <ExternalLink className="h-4 w-4" />
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
