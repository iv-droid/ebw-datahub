import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useSafeBackNavigation } from '@/hooks/useSafeBackNavigation';
import { supabase } from "@/integrations/supabase/client";
import { UniversalNavbar } from '@/components/layout/UniversalNavbar';
import { Footer } from "@/components/community/Footer";
import { ScrollToTopButton } from "@/components/ui/scroll-to-top-button";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { RequestInvitationModal } from "@/components/ambassadors/RequestInvitationModal";
import { 
  Users, 
  Globe, 
  Award, 
  ArrowRight,
  ArrowLeft,
  MapPin, 
  Building, 
  Linkedin, 
  ExternalLink,
  Star,
  Mail
} from "lucide-react";

interface Ambassador {
  id: string;
  name: string;
  title?: string;
  company?: string;
  industry?: string;
  location?: string;
  image_url?: string;
  bio?: string;
  linkedin_url?: string;
  website_url?: string;
  badge_level?: string;
}

const Ambassadors = () => {
  const navigate = useNavigate();
  const handleBack = useSafeBackNavigation();
  const [ambassadors, setAmbassadors] = useState<Ambassador[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedAmbassador, setSelectedAmbassador] = useState<Ambassador | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    const fetchAmbassadors = async () => {
      try {
        const { data, error } = await supabase
          .from('experts')
          .select('id, name, title, company, industry, location, image_url, bio, linkedin_url, website_url, badge_level')
          .eq('is_available', true)
          .eq('is_ambassador', true)
          .order('name', { ascending: true });

        if (error) {
          console.error("Error fetching ambassadors:", error);
          setAmbassadors([]);
          return;
        }

        // Filter out placeholder names
        const realAmbassadors = (data || []).filter(amb => {
          const name = amb.name.toLowerCase();
          return !name.includes('expert') && 
                 !name.includes('placeholder') && 
                 !name.includes('sample') &&
                 !name.includes('test');
        });

        setAmbassadors(realAmbassadors);
      } catch (err) {
        console.error("Error:", err);
        setAmbassadors([]);
      } finally {
        setLoading(false);
      }
    };

    fetchAmbassadors();
  }, []);

  const getInitials = (name: string) => {
    const parts = name.split(" ");
    if (parts.length >= 2) {
      return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
    }
    return name.slice(0, 2).toUpperCase();
  };

  const handleAmbassadorClick = (ambassador: Ambassador) => {
    setSelectedAmbassador(ambassador);
    setIsModalOpen(true);
  };

  return (
    <div className="min-h-screen bg-background">
      <UniversalNavbar />

      {/* Back Button */}
      <div className="container mx-auto px-4 pt-4">
        <Button 
          variant="ghost" 
          onClick={handleBack}
          className="gap-2"
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </Button>
      </div>

      {/* Hero Section */}
      <section className="relative py-24 overflow-hidden" style={{ background: 'linear-gradient(180deg, #fdf2f0 0%, #fdddd0 100%)' }}>
        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-4xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 bg-orange-100 text-orange-600 px-4 py-2 rounded-full text-sm font-medium mb-6">
              <Award className="w-4 h-4" />
              Global Ambassador Network
            </div>
            
            <h1 className="text-5xl md:text-7xl font-bold mb-6 font-montserrat text-gray-900">
              Meet Our <br />
              <span className="text-orange-500">Ambassadors</span>
            </h1>
            
            <p className="text-xl text-gray-700 max-w-2xl mx-auto mb-4">
              Passionate leaders bringing EBW.ONE to communities around the world. 
              Our ambassadors are the heart of our global network.
            </p>

            <p className="text-lg text-orange-600 font-medium max-w-xl mx-auto mb-8">
              Click on any ambassador to request a personal invitation to join EBW.ONE!
            </p>

            <div className="flex flex-wrap justify-center gap-8 mt-12">
              <div className="text-center">
                <div className="text-4xl font-bold text-orange-500">{ambassadors.length}+</div>
                <div className="text-sm text-gray-600">Active Ambassadors</div>
              </div>
              <div className="text-center">
                <div className="text-4xl font-bold text-orange-500">20+</div>
                <div className="text-sm text-gray-600">Countries</div>
              </div>
              <div className="text-center">
                <div className="text-4xl font-bold text-orange-500">1000+</div>
                <div className="text-sm text-gray-600">Members Connected</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Ambassador Grid */}
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold mb-4">Our Ambassador Leaders</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              These extraordinary individuals are shaping the future of entrepreneurship in their communities. 
              <span className="text-orange-500 font-medium"> Click to request an invitation!</span>
            </p>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {[...Array(8)].map((_, i) => (
                <Skeleton key={i} className="h-80 rounded-xl" />
              ))}
            </div>
          ) : ambassadors.length === 0 ? (
            <div className="text-center py-16 bg-muted/30 rounded-xl">
              <Award className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
              <h3 className="text-xl font-semibold mb-2">Ambassador Program Coming Soon</h3>
              <p className="text-muted-foreground mb-6">
                We're building our global ambassador network. Be among the first to join!
              </p>
              <Link to="/join">
                <Button>Apply to Become an Ambassador</Button>
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {ambassadors.map((ambassador) => (
                <Card 
                  key={ambassador.id} 
                  className="group overflow-hidden hover:shadow-xl transition-all duration-300 border-2 border-transparent hover:border-orange-200 cursor-pointer"
                  onClick={() => handleAmbassadorClick(ambassador)}
                >
                  <CardContent className="p-6">
                    <div className="relative mb-4">
                      <Avatar className="w-24 h-24 mx-auto ring-4 ring-orange-100 group-hover:ring-orange-300 transition-all">
                        <AvatarImage src={ambassador.image_url || undefined} alt={ambassador.name} />
                        <AvatarFallback className="bg-orange-100 text-orange-700 text-xl font-bold">
                          {getInitials(ambassador.name)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="absolute -bottom-2 left-1/2 -translate-x-1/2">
                        <Badge className="bg-orange-500 text-white text-[10px] px-2">
                          <Award className="w-3 h-3 mr-1" />
                          Ambassador
                        </Badge>
                      </div>
                    </div>

                    <div className="text-center">
                      <h3 className="font-bold text-lg mb-1">{ambassador.name}</h3>
                      
                      {ambassador.title && (
                        <p className="text-sm text-muted-foreground mb-1">{ambassador.title}</p>
                      )}
                      
                      {ambassador.company && (
                        <p className="text-xs text-primary font-medium flex items-center justify-center gap-1 mb-2">
                          <Building className="w-3 h-3" />
                          {ambassador.company}
                        </p>
                      )}

                      {ambassador.industry && (
                        <Badge variant="secondary" className="text-xs mb-2">
                          {ambassador.industry}
                        </Badge>
                      )}

                      {ambassador.location && (
                        <p className="text-xs text-muted-foreground flex items-center justify-center gap-1 mb-3">
                          <MapPin className="w-3 h-3" />
                          {ambassador.location}
                        </p>
                      )}

                      {ambassador.bio && (
                        <p className="text-xs text-muted-foreground line-clamp-2 mb-3">
                          {ambassador.bio}
                        </p>
                      )}

                      {/* Request Invitation CTA */}
                      <Button 
                        size="sm" 
                        className="w-full bg-orange-500 hover:bg-orange-600 text-white gap-2 mb-3 opacity-0 group-hover:opacity-100 transition-opacity"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleAmbassadorClick(ambassador);
                        }}
                      >
                        <Mail className="w-3 h-3" />
                        Request Invitation
                      </Button>

                      <div className="flex justify-center gap-2 pt-2 border-t">
                        {ambassador.linkedin_url && (
                          <a
                            href={ambassador.linkedin_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-2 rounded-full bg-muted hover:bg-blue-100 hover:text-blue-600 transition-colors"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <Linkedin className="w-4 h-4" />
                          </a>
                        )}
                        {ambassador.website_url && (
                          <a
                            href={ambassador.website_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-2 rounded-full bg-muted hover:bg-primary/10 hover:text-primary transition-colors"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <ExternalLink className="w-4 h-4" />
                          </a>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-orange-500 to-orange-600 text-white">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Want to do even more as a leader in your community?
          </h2>
          <p className="text-xl text-white/90 max-w-2xl mx-auto mb-8">
            Request to join our ambassador program and help leaders and entrepreneurs in your community and across the globe reach their fullest potential.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link to="/join">
              <Button size="lg" variant="secondary" className="gap-2">
                Apply Now
                <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
            <Link to="/events">
              <Button size="lg" variant="outline" className="bg-transparent border-white text-white hover:bg-white/10 gap-2">
                Attend an Event
              </Button>
            </Link>
          </div>
        </div>
      </section>

      <Footer />
      <ScrollToTopButton />

      {/* Request Invitation Modal */}
      <RequestInvitationModal
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
        ambassador={selectedAmbassador}
      />
    </div>
  );
};

export default Ambassadors;
