import { Link } from 'react-router-dom';
import { UniversalNavbar } from '@/components/layout/UniversalNavbar';
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Calendar, Users, Mic, Building, Tv, Star, Award, ArrowRight } from "lucide-react";
import { EventCalendar } from "@/components/events/EventCalendar";
import { Founder50Grid } from "@/components/events/Founder50Grid";

const eventTypes = [
  {
    title: "Workshops",
    description: "Hands-on learning sessions to build practical skills and grow your business.",
    icon: Users,
    color: "bg-amber-500",
    image: "/events/workshops.png",
  },
  {
    title: "Masterclasses",
    description: "Deep-dive sessions with industry experts and thought leaders.",
    icon: Star,
    color: "bg-rose-500",
    image: "/events/masterclass.jpg",
  },
  {
    title: "Meetups",
    description: "Casual networking and connection opportunities with fellow entrepreneurs.",
    icon: Users,
    color: "bg-emerald-500",
    image: "/events/meetups.jpg",
    imagePosition: "object-[center_60%]",
  },
  {
    title: "Chapter Meetings",
    description: "Local and regional gatherings to strengthen your community ties.",
    icon: Building,
    color: "bg-blue-500",
    image: "/events/chapter-meetings.jpg",
  },
  {
    title: "LIVE Events",
    description: "High-energy virtual and in-person experiences that inspire and connect.",
    icon: Mic,
    color: "bg-purple-500",
    image: "/events/live-events.jpg",
    imagePosition: "object-[center_30%]",
  },
  {
    title: "ONE TV Schedule",
    description: "24/7 programming featuring shows, interviews, and educational content.",
    icon: Tv,
    color: "bg-orange-500",
    image: "/events/onetv-schedule.jpg",
    imagePosition: "object-center",
  },
  {
    title: "Mastering Your Mindset",
    description: "Transform your thinking, build resilience, and unlock your full potential as an entrepreneur.",
    icon: Star,
    color: "bg-pink-500",
    image: "/events/mindset.jpg",
  },
  {
    title: "Leadership Gatherings",
    description: "Exclusive gatherings connecting visionary leaders for collaboration, inspiration, and lasting impact.",
    icon: Users,
    color: "bg-indigo-500",
    image: "/events/leadership.jpg",
  },
  {
    title: "The IV Club Investors Gathering",
    description: "Connect with investors, founders, and dealmakers at exclusive networking events.",
    icon: Building,
    color: "bg-sky-500",
    image: "/events/iv-club.jpg",
  },
  {
    title: "Meet the Corporate Champions",
    description: "EBW Global Summit — connecting women entrepreneurs with corporate leaders driving change.",
    icon: Award,
    color: "bg-violet-500",
    image: "/events/corporate-champions.jpg",
  },
  {
    title: "On The Road with IV",
    description: "See where IV is headed next and join her on the road! Follow along as she connects with entrepreneurs around the world.",
    icon: Mic,
    color: "bg-teal-500",
    image: "/events/on-the-road.jpg",
    imagePosition: "object-[center_25%]",
  },
];


const scrollToCalendar = () => {
  document.getElementById('calendar-section')?.scrollIntoView({ behavior: 'smooth' });
};

const EventsHidden = () => {
  return (
    <div className="min-h-screen bg-white">
      <UniversalNavbar />
      <div className="h-16" />
      
      {/* Hero Section with Video */}
      <section className="relative min-h-[80vh] flex flex-col overflow-hidden">
        {/* Video Background */}
        <div className="absolute inset-0">
          <video
            autoPlay
            muted
            loop
            playsInline
            className="absolute inset-0 w-full h-full object-cover"
          >
            <source src="/videos/cassie-video.mov" type="video/quicktime" />
            <source src="/videos/cassie-video.mov" type="video/mp4" />
          </video>
          {/* Dark overlay for text legibility */}
          <div className="absolute inset-0 bg-black/40" />
        </div>
        
        {/* Hero Content - Centered */}
        <div className="relative z-10 flex-1 flex items-center justify-center">
          <div className="max-w-7xl mx-auto px-6 py-20 text-center">
            <h1 className="text-5xl md:text-7xl font-bold text-white mb-6">
              Events & <br />
              <span className="bg-gradient-to-r from-orange-500 via-primary to-purple-500 bg-clip-text text-transparent">
                Live Programming
              </span>
            </h1>
            <p className="text-xl text-white/90 max-w-2xl mx-auto mb-8">
              Connect, learn, and grow through workshops, masterclasses, meetups, and 24/7 programming on ONE TV.
            </p>
            <Button 
              size="lg" 
              onClick={scrollToCalendar}
              className="bg-gradient-to-r from-primary to-secondary hover:opacity-90"
            >
              <Calendar className="mr-2 h-5 w-5" />
              Click Here for Calendar of Events
            </Button>
          </div>
        </div>
        
        {/* Lower Third Overlay */}
        <div className="relative z-10 bg-gradient-to-t from-black/90 via-black/80 to-transparent p-8">
          <div className="max-w-7xl mx-auto">
            {/* Top Border Line */}
            <div className="h-1 bg-gradient-to-r from-orange-500 via-primary to-purple-500 mb-4" />
            
            <div className="flex flex-col md:flex-row items-start md:items-center gap-4 md:gap-6">
              {/* ONE TV Logo */}
              <div className="bg-[#E07A3C] px-6 py-4 rounded-lg flex items-center justify-center min-w-[120px]">
                <span className="text-white font-bold text-2xl tracking-wide">
                  ONE<span className="font-light">TV</span>
                </span>
              </div>
              
              {/* Photo */}
              <img 
                src="/experts/cassie-omohundro.jpg" 
                alt="Cassie Omohundro"
                className="w-16 h-16 md:w-20 md:h-20 rounded-full border-2 border-white/20 object-cover shadow-lg"
              />
              
              {/* Text - Left Aligned */}
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <span className="inline-flex items-center gap-2 bg-red-600 text-white text-xs font-bold px-3 py-1 rounded animate-pulse">
                    <span className="w-2 h-2 bg-white rounded-full" />
                    BREAKING LIVE NOW!
                  </span>
                </div>
                <h3 className="text-white text-xl font-bold">Cassie Omohundro</h3>
                <p className="text-orange-400 text-sm">Founder of High Tide Collective</p>
                <p className="text-white/70 text-sm mt-1 max-w-xl hidden md:block">
                  Teaches us how she is building a $40M luxury entrepreneur getaway and did it starting with no money down.
                </p>
              </div>
            </div>
            
            {/* CTA Button - Full Width Below */}
            <div className="mt-6">
              <Button className="w-full bg-transparent border border-white/30 hover:bg-white/10 text-white py-3">
                Learn More & Shop Now
              </Button>
            </div>
          </div>
        </div>
      </section>
      
      {/* Colorful CTA Band */}
      <section className="bg-gradient-to-r from-primary via-orange-500 to-secondary py-6">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Calendar className="h-8 w-8 text-white" />
            <span className="text-white font-bold text-xl">Click Here for Calendar of Events</span>
          </div>
          <p className="text-white/90 text-center md:text-right max-w-xl">
            Your network is your net worth. Connect, learn, engage and grow through online and in-person events.
          </p>
        </div>
      </section>


      {/* Meet the Founder 50 Section */}
      <section className="py-20 bg-muted/30">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-12">
            <span className="text-primary font-semibold uppercase tracking-wider">Meet the Founder 50</span>
            <h2 className="text-4xl font-bold text-foreground mt-2 mb-4">
              Founder 50 Access
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Meet the 50 founders, innovators, leaders, corporate execs, investors, philanthropic leaders and policy makers who have helped shape the future of EBW.ONE together.
            </p>
          </div>
          
          <Founder50Grid />
          
          <div className="text-center mt-8">
            <a href="https://community.ebw2020.com/members" target="_blank" rel="noopener noreferrer">
              <Button variant="outline" size="lg">
                Founder 50 Private Access
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </a>
          </div>
        </div>
      </section>

      {/* Meet our Ambassadors Section */}
      <section className="py-20 bg-background">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-12">
            <span className="text-primary font-semibold uppercase tracking-wider">Meet Our Ambassadors</span>
            <h2 className="text-4xl font-bold text-foreground mt-2 mb-4">
              Our Global Ambassador Network
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Discover the passionate leaders bringing EBW.ONE to communities around the world.
            </p>
          </div>
          <div className="text-center">
            <Button size="lg" className="bg-gradient-to-r from-primary to-secondary">
              View Ambassadors
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </div>
        </div>
      </section>

      {/* Master Calendar Section */}
      <section id="calendar-section" className="py-20 bg-muted/30">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-foreground mb-4">
              2026 Master Calendar
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              See all our events at a glance. Color-coded for easy navigation.
            </p>
          </div>
          <EventCalendar />
        </div>
      </section>

      {/* Event Types Grid */}
      <section className="py-20 bg-background">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-foreground mb-4">
              Explore Our Events
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              From intimate workshops to global celebrations, find the perfect way to connect and grow.
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {eventTypes.map((event, index) => (
              <Card key={index} className="group hover:shadow-xl transition-all duration-300 overflow-hidden">
                {/* Event Image */}
                {event.image ? (
                  <div className="h-40 overflow-hidden">
                    <img src={event.image} alt={event.title} className={`w-full h-full object-cover ${event.imagePosition || 'object-top'} group-hover:scale-105 transition-transform duration-300`} />
                  </div>
                ) : (
                  <div className="h-40 bg-gradient-to-br from-muted to-muted/50 flex items-center justify-center">
                    <event.icon className="h-16 w-16 text-muted-foreground/30" />
                  </div>
                )}
                {/* Color Band */}
                <div className={`h-2 ${event.color}`} />
                <CardContent className="p-6">
                  <h3 className="text-xl font-bold text-foreground mb-2">{event.title}</h3>
                  <p className="text-muted-foreground">{event.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* SHEconomy.World LIVE 2026 Feature */}
          <Card className="mt-12 overflow-hidden bg-gradient-to-r from-primary/10 via-background to-secondary/10 border-2 border-primary/20">
            <div className="grid md:grid-cols-2 gap-0">
              <div className="h-64 md:h-auto overflow-hidden">
                <img src="/events/sheconomy.png" alt="SHEconomy.World LIVE 2026" className="w-full h-full object-cover" />
              </div>
              <CardContent className="p-8 flex flex-col justify-center">
                <span className="text-primary font-semibold uppercase tracking-wider">Save the Date</span>
                <h3 className="text-3xl font-bold text-foreground mt-2 mb-4">
                  SHEconomy.World LIVE 2026
                </h3>
                <p className="text-muted-foreground mb-6">
                  Our flagship annual event bringing together entrepreneurs, investors, and changemakers from around the globe.
                </p>
                <Button className="w-fit bg-gradient-to-r from-primary to-secondary">
                  Learn More
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </CardContent>
            </div>
          </Card>
        </div>
      </section>


      <Footer />
    </div>
  );
};

export default EventsHidden;
