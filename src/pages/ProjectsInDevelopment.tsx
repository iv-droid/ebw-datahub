import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, Calendar } from 'lucide-react';
import { UniversalNavbar } from '@/components/layout/UniversalNavbar';
import Footer from '@/components/Footer';
import sparkHeroBg from '@/assets/spark-hero-bg.jpg';
import dragonsOfBosnia from '@/assets/dragons-of-bosnia.jpg';
import oneDocumentary from '@/assets/one-documentary.jpg';

// Project folders - you can add photos here
const PROJECT_FOLDERS = [
  {
    id: 'project-1',
    title: 'The ONE Documentary',
    date: 'Coming Soon',
    photoCount: 0,
    coverImage: oneDocumentary,
    coverPosition: 'center',
    color: 'hsl(24,95%,53%)'
  },
  {
    id: 'project-2',
    title: 'Dragons of Bosnia (SharkTank for Europe)',
    date: 'Coming Soon',
    photoCount: 0,
    coverImage: dragonsOfBosnia,
    coverPosition: 'center',
    color: 'hsl(173,80%,45%)'
  },
  {
    id: 'project-3',
    title: 'SHEconomy.World 2027',
    date: 'Coming Soon',
    photoCount: 0,
    coverImage: sparkHeroBg,
    coverPosition: 'center',
    color: 'hsl(220,70%,50%)'
  }
];

export default function ProjectsInDevelopment() {
  const navigate = useNavigate();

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
              Projects in Development
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Explore the exciting projects we're building for the community.
            </p>
          </div>

          {/* Video Section */}
          <div className="max-w-4xl mx-auto mb-16">
            <div className="aspect-video rounded-2xl overflow-hidden border border-border">
              <iframe
                src="https://fast.wistia.net/embed/iframe/k6n9ttpzlk?seo=true&videoFoam=true"
                title="Projects in Development"
                allow="autoplay; fullscreen"
                allowFullScreen
                className="w-full h-full"
                style={{ border: 'none' }}
              />
            </div>
          </div>

          {/* Project Gallery Grid */}
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {PROJECT_FOLDERS.map((project) => (
              <div
                key={project.id}
                className="group relative aspect-square rounded-xl overflow-hidden cursor-pointer"
                style={{ backgroundColor: project.color }}
              >
                {project.coverImage !== '/placeholder.svg' ? (
                  <img
                    src={project.coverImage}
                    alt={project.title}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    style={{ objectPosition: project.coverPosition }}
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <span className="text-white/60 text-sm">Coming Soon</span>
                  </div>
                )}
                
                {/* Overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-100 group-hover:opacity-90 transition-opacity" />
                
                {/* Content */}
                <div className="absolute bottom-0 left-0 right-0 p-4">
                  <h3 className="text-white font-semibold text-sm md:text-base leading-tight mb-1">
                    {project.title}
                  </h3>
                  <div className="flex items-center gap-1 text-white/70 text-xs">
                    <Calendar className="w-3 h-3" />
                    <span>{project.date}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
