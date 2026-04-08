import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Carousel, CarouselContent, CarouselItem, CarouselPrevious, CarouselNext } from "@/components/ui/carousel";
import Autoplay from "embla-carousel-autoplay";

interface Founder {
  id: string;
  name: string;
  title?: string;
  industry?: string;
  location?: string;
  image_url?: string;
  badge_level?: string;
  is_ambassador?: boolean;
  company?: string;
}

export const Founder50Grid = () => {
  const [founders, setFounders] = useState<Founder[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchFounders = async () => {
      try {
        const { data, error } = await supabase
          .from('experts')
          .select('id, name, title, industry, location, image_url, badge_level, is_ambassador, company')
          .eq('is_available', true)
          .order('name', { ascending: true });

        if (error) {
          console.error("Error fetching founders:", error);
          setFounders([]);
          return;
        }

        // Filter out placeholder/generic names
        const realFounders = (data || []).filter(founder => {
          const name = founder.name.toLowerCase();
          return !name.includes('expert') && 
                 !name.includes('placeholder') && 
                 !name.includes('sample') &&
                 !name.includes('test') &&
                 name.trim().length > 0;
        });

        // DEBUG: Log first 3 founders with image info
        console.log('[Founder50Grid DEBUG] First 3 founders:', realFounders.slice(0, 3).map(f => ({
          name: f.name,
          image_url: f.image_url,
          hasImage: !!f.image_url,
          isAbsoluteUrl: f.image_url?.startsWith('http')
        })));

        setFounders(realFounders);
      } catch (err) {
        console.error("Error:", err);
        setFounders([]);
      } finally {
        setLoading(false);
      }
    };

    fetchFounders();
  }, []);

  const getInitials = (name: string) => {
    const parts = name.split(" ");
    if (parts.length >= 2) {
      return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
    }
    return name.slice(0, 2).toUpperCase();
  };

  if (loading) {
    return (
      <div className="flex gap-4 overflow-hidden">
        {[...Array(6)].map((_, i) => (
          <Skeleton key={i} className="h-40 w-32 rounded-xl shrink-0" />
        ))}
      </div>
    );
  }

  if (founders.length === 0) {
    return (
      <div className="text-center py-12 bg-muted/30 rounded-xl">
        <h3 className="text-lg font-semibold text-foreground mb-2">
          Founder 50 Coming Soon
        </h3>
        <p className="text-muted-foreground">
          Our founding members will be featured here.
        </p>
      </div>
    );
  }

  return (
    <Carousel
      opts={{
        align: "start",
        loop: true,
      }}
      plugins={[
        Autoplay({
          delay: 3000,
          stopOnInteraction: false,
          stopOnMouseEnter: true,
        }),
      ]}
      className="w-full"
    >
      <CarouselContent className="-ml-2 md:-ml-4">
        {founders.map((founder) => (
          <CarouselItem key={founder.id} className="pl-2 md:pl-4 basis-1/3 md:basis-1/5 lg:basis-1/6 xl:basis-1/8">
            <div className="group text-center p-3 rounded-xl hover:bg-muted/50 transition-all duration-300">
              {/* Fixed sizing container to prevent layout shift */}
              <div className="w-16 h-16 mx-auto mb-2 rounded-full overflow-hidden flex-shrink-0 ring-2 ring-primary/20 group-hover:ring-primary/50 transition-all">
                <Avatar className="w-full h-full">
                  <AvatarImage 
                    src={founder.image_url || undefined} 
                    alt={founder.name} 
                    className="w-full h-full object-cover"
                  />
                  <AvatarFallback className="w-full h-full bg-primary/10 text-primary font-semibold text-sm flex items-center justify-center">
                    {getInitials(founder.name)}
                  </AvatarFallback>
                </Avatar>
              </div>
              
              <h4 className="font-semibold text-xs text-foreground truncate">
                {founder.name}
              </h4>
              
              {founder.industry && (
                <Badge variant="secondary" className="mt-1 text-[9px] px-1.5 py-0">
                  {founder.industry}
                </Badge>
              )}
            </div>
          </CarouselItem>
        ))}
      </CarouselContent>
      <CarouselPrevious className="-left-4 md:-left-6" />
      <CarouselNext className="-right-4 md:-right-6" />
    </Carousel>
  );
};
