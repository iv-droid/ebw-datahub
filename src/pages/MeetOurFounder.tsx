import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft } from 'lucide-react';
import { UniversalNavbar } from '@/components/layout/UniversalNavbar';
import Footer from '@/components/Footer';
import TeamMemberCard from '@/components/TeamMemberCard';
import { useTeamMembers } from '@/hooks/useTeamMembers';

export default function MeetOurFounder() {
  const navigate = useNavigate();
  const { data: teamMembers, isLoading } = useTeamMembers();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <UniversalNavbar />
      
      <main className="pt-24 pb-16">
        <div className="container mx-auto px-4">
          {/* Back Button */}
          <button
            onClick={() => navigate('/discover')}
            className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors mb-8"
          >
            <ChevronLeft className="w-5 h-5" />
            <span>Back to Discover</span>
          </button>

          {/* Hero Section */}
          <div className="text-center mb-12">
            <h1 className="text-4xl md:text-5xl font-montserrat font-bold text-foreground mb-4">
              Meet Our Team
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Get to know the visionaries behind the ONE Network.
            </p>
          </div>

          {/* Video Section */}
          <div className="max-w-4xl mx-auto mb-16">
            <div className="aspect-video rounded-2xl overflow-hidden border border-border">
              <iframe
                src="https://fast.wistia.net/embed/iframe/opjeg1e8al?seo=true&videoFoam=true"
                title="Meet Our Team"
                allow="autoplay; fullscreen"
                allowFullScreen
                className="w-full h-full"
                style={{ border: 'none' }}
              />
            </div>
          </div>

          {/* Team Section */}
          <div className="max-w-5xl mx-auto">
            <h2 className="text-2xl md:text-3xl font-montserrat font-bold text-foreground text-center mb-2">
              Our Leadership Team
            </h2>
            <p className="text-center text-muted-foreground text-sm mb-10">
              (In Alphabetical Order)
            </p>
            
            {isLoading ? (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
                {[...Array(4)].map((_, i) => (
                  <div key={i} className="flex flex-col items-center animate-pulse">
                    <div className="w-32 h-32 md:w-40 md:h-40 bg-muted rounded-full mb-4" />
                    <div className="h-5 w-24 bg-muted rounded mb-2" />
                    <div className="h-4 w-20 bg-muted rounded" />
                  </div>
                ))}
              </div>
            ) : teamMembers && teamMembers.length > 0 ? (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
                {teamMembers.map((member) => (
                  <TeamMemberCard
                    key={member.id}
                    name={member.name}
                    role={member.role}
                    subtitle={member.subtitle}
                    imageUrl={member.imageUrl}
                  />
                ))}
              </div>
            ) : (
              <p className="text-center text-muted-foreground">
                Team members coming soon. Add team member emails to the TEAM_ROLES configuration.
              </p>
            )}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
