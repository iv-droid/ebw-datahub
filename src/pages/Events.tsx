import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { UniversalNavbar } from '@/components/layout/UniversalNavbar';
import { Footer } from "@/components/community/Footer";
import { ScrollToTopButton } from "@/components/ui/scroll-to-top-button";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Calendar, Users, Mic, Building, Tv, Star, Clock, Award, ArrowRight, Heart } from "lucide-react";
import { EventCalendar } from "@/components/events/EventCalendar";
import { Founder50Grid } from "@/components/events/Founder50Grid";
import cassiePhoto from "@/assets/cassie-omohundro.jpg";
import beTheOneBook from "@/assets/be-the-one-book-cover.jpeg";
import sheconomyWorld from "@/assets/sheconomy-world.png";

const eventTypes = [
  { title: "Workshops", description: "Hands-on learning sessions to build practical skills and grow your business.", icon: Users, color: "bg-amber-500", imagePlaceholder: true },
  { title: "Masterclasses", description: "Deep-dive sessions with industry experts and thought leaders.", icon: Star, color: "bg-rose-500", imagePlaceholder: true },
  { title: "Meetups", description: "Casual networking and connection opportunities with fellow entrepreneurs.", icon: Users, color: "bg-emerald-500", imagePlaceholder: true },
  { title: "Chapter Meetings", description: "Local and regional gatherings to strengthen your community ties.", icon: Building, color: "bg-blue-500", imagePlaceholder: true },
  { title: "LIVE Events", description: "High-energy virtual and in-person experiences that inspire and connect.", icon: Mic, color: "bg-purple-500", imagePlaceholder: true },
  { title: "ONE TV Schedule", description: "24/7 programming featuring shows, interviews, and educational content.", icon: Tv, color: "bg-orange-500", imagePlaceholder: true, link: "/onetv-schedule" },
];

const weeklySchedule = [
  { day: "Monday", time: "8-9AM CST", title: "Interfaith Weekly Kick-off", host: "Father Greg, Emra Smith & guests" },
  { day: "Monday", time: "12-12:30PM CST", title: "Weekly KPI Review", host: "" },
  { day: "Tuesday", time: "10-11AM CST", title: "Mindset Motivation", host: "" },
  { day: "Tuesday", time: "6PM CST", title: "Stop Self Sabotage", host: "BestSelling Author Pat Pearson" },
  { day: "Wednesday", time: "3-4PM CST", title: "Tech Help Hour", host: "Anna McCoy" },
  { day: "Thursday", time: "11AM-12PM CST", title: "Sales Wins", host: "" },
  { day: "Thursday", time: "3-4PM CST", title: "Marketing & Branding", host: "" },
  { day: "Friday", time: "9AM CST", title: "Give, Get, Grow - Wins for the Week", host: "" },
  { day: "Friday", time: "12PM CST", title: "Welcome Call for New Members!", host: "" },
];

const monthlyEvents = [
  { timing: "2nd Thursday of Month", title: "Chapter Gatherings" },
  { timing: "3rd Thursday of Month", title: "Ask IV" },
];

const upcomingEvents = [
  { date: "January 12-18", title: "Founders 50 and Invited Guests Only", subtitle: "" },
  { date: "January 19 - February 4", title: "Early Invitation for Insider Access Onboarding", subtitle: "" },
  { date: "January 20-26", title: "IV to Kazakhstan", subtitle: "with the US Embassy and US Department of State" },
  { date: "February", title: "LOVE ONE Month!", subtitle: "A month of connection and celebration" },
  { date: "February 12", title: "Progress Updates", subtitle: "" },
  { date: "March 8", title: "International Women's Day", subtitle: "Global celebration" },
];

const scrollToCalendar = () => {
  document.getElementById('calendar-section')?.scrollIntoView({ behavior: 'smooth' });
};

// Countdown component
const CountdownTimer = () => {
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  
  useEffect(() => {
    const targetDate = new Date('2026-02-14T00:00:00');
    
    const updateCountdown = () => {
      const now = new Date();
      const difference = targetDate.getTime() - now.getTime();
      
      if (difference > 0) {
        setTimeLeft({
          days: Math.floor(difference / (1000 * 60 * 60 * 24)),
          hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
          minutes: Math.floor((difference / 1000 / 60) % 60),
          seconds: Math.floor((difference / 1000) % 60),
        });
      }
    };
    
    updateCountdown();
    const interval = setInterval(updateCountdown, 1000);
    return () => clearInterval(interval);
  }, []);
  
  return (
    <div className="mt-4">
      <p className="text-center text-sm uppercase tracking-wider opacity-90 mb-2">First Opening In:</p>
      <div className="flex justify-center gap-4">
        <div className="text-center">
          <div className="text-3xl md:text-4xl font-bold">{timeLeft.days}</div>
          <div className="text-xs uppercase opacity-80">Days</div>
        </div>
        <div className="text-2xl font-bold">:</div>
        <div className="text-center">
          <div className="text-3xl md:text-4xl font-bold">{timeLeft.hours.toString().padStart(2, '0')}</div>
          <div className="text-xs uppercase opacity-80">Hours</div>
        </div>
        <div className="text-2xl font-bold">:</div>
        <div className="text-center">
          <div className="text-3xl md:text-4xl font-bold">{timeLeft.minutes.toString().padStart(2, '0')}</div>
          <div className="text-xs uppercase opacity-80">Min</div>
        </div>
        <div className="text-2xl font-bold">:</div>
        <div className="text-center">
          <div className="text-3xl md:text-4xl font-bold">{timeLeft.seconds.toString().padStart(2, '0')}</div>
          <div className="text-xs uppercase opacity-80">Sec</div>
        </div>
      </div>
    </div>
  );
};

const Events = () => {
  
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);
  
  return (
    <div className="min-h-screen bg-background">
      <UniversalNavbar />
      
      {/* Spacer for fixed header */}
      <div className="h-20" />
      
      {/* Hero Section with Video */}
      <section className="relative min-h-[80vh] flex items-center justify-center overflow-hidden">
        <video
          autoPlay
          loop
          muted
          playsInline
          className="absolute inset-0 w-full h-full object-cover"
        >
          <source src="/videos/cassie-video.mov" type="video/mp4" />
          Your browser does not support the video tag.
        </video>
        
        <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/40 to-black/70" />
        
        {/* Live Programming Lower Thirds - Full Width */}
        <div className="absolute bottom-0 left-0 right-0 z-20">
          <div className="bg-gradient-to-r from-black/95 via-black/85 to-black/70 backdrop-blur-sm py-6 px-4 md:px-8">
            <div className="container mx-auto">
              <div className="flex items-center gap-4 md:gap-6">
                {/* ONETV Badge */}
                <div className="bg-primary text-white px-4 py-3 rounded-lg font-bold text-sm shrink-0">
                  ONETV
                </div>
                
                {/* Photo */}
                <img
                  src={cassiePhoto}
                  alt="Cassie Omohundro"
                  className="w-16 h-16 md:w-20 md:h-20 rounded-full object-cover ring-4 ring-white/20 shrink-0"
                />
                
                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="flex items-center gap-1.5 bg-red-600 text-white px-3 py-1 rounded-full text-xs font-bold uppercase">
                      <span className="w-2 h-2 bg-white rounded-full animate-pulse" />
                      Breaking LIVE Now!
                    </span>
                  </div>
                  <h3 className="text-white font-bold text-lg md:text-xl">Cassie Omohundro</h3>
                  <p className="text-primary text-sm md:text-base font-medium">Founder of High Tide Collective</p>
                  <p className="text-white/70 text-sm mt-1 hidden md:block">
                    Teaches us how she is building a $40M luxury entrepreneur getaway and did it starting with no money down.
                  </p>
                </div>
                
                {/* CTA Button */}
                <a
                  href="https://thehightidecollective.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-white text-black px-6 py-3 rounded-full font-semibold text-sm hover:bg-white/90 transition-colors shrink-0 hidden md:block"
                >
                  Learn More & Shop Now
                </a>
              </div>
            </div>
          </div>
        </div>
        
        {/* Hero Content */}
        <div className="relative z-10 text-center px-4 max-w-4xl mx-auto">
          <h1 className="text-5xl md:text-7xl font-bold text-white mb-6 font-montserrat">
            Engage in The ONE Community, <br />
            Events & <span className="text-primary">LIVE Programming</span>
          </h1>
          <p className="text-xl text-white/80 max-w-2xl mx-auto mb-8">
            Connect, learn, and grow through workshops, masterclasses, meetups, and 24/7 programming on ONE TV.
          </p>
          <button 
            onClick={scrollToCalendar}
            className="animate-bounce text-white/70 hover:text-white transition-colors"
            aria-label="Scroll down"
          >
            <svg className="w-8 h-8 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
            </svg>
          </button>
        </div>
      </section>

      {/* CTA Band */}
      <section className="bg-primary/10 py-4">
        <div className="container mx-auto px-4">
          <button
            onClick={scrollToCalendar}
            className="w-full text-center text-primary font-bold text-lg hover:underline cursor-pointer"
          >
            Click Here for Calendar of Events
          </button>
          <p className="text-center text-foreground/70 text-sm mt-1">
            Your network is your net worth. Connect, learn, engage and grow through online and in-person events.
          </p>
        </div>
      </section>

      {/* Countdown to Opening CTA */}
      <section className="py-8">
        <div className="container mx-auto px-4">
          <Link to="/assessment/lite" className="block">
            <div className="bg-orange-500 rounded-2xl p-8 md:p-12 text-center hover:scale-[1.02] transition-transform cursor-pointer shadow-lg">
              <div className="inline-flex items-center gap-2 bg-white/20 text-white px-4 py-1 rounded-full text-sm font-bold mb-4">
                <Heart className="w-4 h-4" />
                COUNTDOWN TO OPENING
              </div>
              <div className="space-y-3 text-white mb-4">
                <p className="text-lg md:text-xl font-semibold">
                  <span className="font-bold">First Opening:</span> Saturday, February 14, 2026 — with The ONE you love this Valentine's Day
                </p>
                <p className="text-lg md:text-xl font-semibold">
                  <span className="font-bold">ONE Global Opening:</span> Celebrating International Women's Day at South by Southwest March 12
                </p>
              </div>
              <div className="text-white mb-6">
                <CountdownTimer />
              </div>
              <Button className="bg-white text-orange-600 hover:bg-white/90 gap-2 font-bold">
                Start by Getting Your ONE Signal Free
                <ArrowRight className="w-4 h-4" />
              </Button>
            </div>
          </Link>
        </div>
      </section>

      {/* Be The ONE Movement Banner */}
      <section className="py-8">
        <div className="container mx-auto px-4">
          <div className="bg-black rounded-2xl overflow-hidden">
            <div className="flex flex-col md:flex-row items-center">
              {/* Book Image */}
              <div className="w-full md:w-auto shrink-0">
                <img 
                  src={beTheOneBook} 
                  alt="Be The ONE - A Bridge to Making the Impossible, Possible by Ingrid Vanderveldt" 
                  className="w-full md:w-48 lg:w-56 h-auto object-cover"
                />
              </div>
              {/* Text Content */}
              <div className="flex-1 p-6 md:p-8 lg:p-12 text-center md:text-left">
                <h3 className="text-2xl md:text-3xl lg:text-4xl font-bold text-white font-montserrat leading-tight mb-6">
                  Bring the <span className="text-primary">Be The ONE</span> (To Make the Impossible, Possible!) Tour to Your City Summer 2026
                </h3>
                <button className="bg-white text-black font-semibold px-6 py-3 rounded-full hover:bg-white/90 transition-colors">
                  Click here to Learn More
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Meet the Founder 50 Section */}
      <section className="py-20 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <span className="text-primary font-semibold text-sm uppercase tracking-wider">
              Meet the Founder 50
            </span>
            <h2 className="text-4xl md:text-5xl font-bold mt-2 mb-4">Founder 50 Access</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Meet the 50 founders, innovators, leaders, corporate execs, investors, philanthropic leaders and policy makers who have helped shape the future of EBW.ONE together.
            </p>
          </div>
          
          <Founder50Grid />
          
          <div className="text-center mt-8">
            <a
              href="https://community.ebw2020.com/members"
              target="_blank"
              rel="noopener noreferrer"
            >
              <Button size="lg" className="gap-2">
                Founder 50 Private Access
                <ArrowRight className="w-4 h-4" />
              </Button>
            </a>
          </div>
        </div>
      </section>

      {/* Meet our Ambassadors Section */}
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <span className="text-primary font-semibold text-sm uppercase tracking-wider">
              Meet Our Ambassadors
            </span>
            <h2 className="text-4xl md:text-5xl font-bold mt-2 mb-4">Our Global Ambassador Network</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Discover the passionate leaders bringing EBW.ONE to communities around the world.
            </p>
          </div>
          
          <div className="text-center">
            <Link to="/ambassadors">
              <Button size="lg" variant="outline" className="gap-2">
                View Ambassadors
                <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Master Calendar Section */}
      <section id="calendar-section" className="py-20 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-4xl md:text-5xl font-bold mb-4">2026 Master Calendar</h2>
            <p className="text-muted-foreground">See all our events at a glance. Color-coded for easy navigation.</p>
          </div>
          <EventCalendar />
        </div>
      </section>

      {/* Countdown to Opening CTA - After Calendar */}
      <section className="py-8">
        <div className="container mx-auto px-4">
          <Link to="/assessment/lite" className="block">
            <div className="bg-orange-500 rounded-2xl p-8 md:p-12 text-center hover:scale-[1.02] transition-transform cursor-pointer shadow-lg">
              <div className="inline-flex items-center gap-2 bg-white/20 text-white px-4 py-1 rounded-full text-sm font-bold mb-4">
                <Heart className="w-4 h-4" />
                COUNTDOWN TO OPENING
              </div>
              <div className="space-y-3 text-white mb-4">
                <p className="text-lg md:text-xl font-semibold">
                  <span className="font-bold">First Opening:</span> Saturday, February 14, 2026 — with The ONE you love this Valentine's Day
                </p>
                <p className="text-lg md:text-xl font-semibold">
                  <span className="font-bold">ONE Global Opening:</span> Celebrating International Women's Day at South by Southwest March 12
                </p>
              </div>
              <div className="text-white mb-6">
                <CountdownTimer />
              </div>
              <Button className="bg-white text-orange-600 hover:bg-white/90 gap-2 font-bold">
                Start by Getting Your ONE Signal Free
                <ArrowRight className="w-4 h-4" />
              </Button>
            </div>
          </Link>
        </div>
      </section>

      {/* Event Types Grid */}
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-4xl md:text-5xl font-bold mb-4">Explore Our Events</h2>
            <p className="text-muted-foreground">From intimate workshops to global celebrations, find the perfect way to connect and grow.</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
            {eventTypes.map((event, index) => {
              const IconComponent = event.icon;
              const cardContent = (
                <Card key={index} className="group hover:shadow-xl transition-all duration-300 cursor-pointer overflow-hidden">
                  <CardContent className="p-6">
                    <div className={`w-12 h-12 ${event.color} rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                      <IconComponent className="w-6 h-6 text-white" />
                    </div>
                    <h3 className="text-xl font-bold mb-2">{event.title}</h3>
                    <p className="text-muted-foreground text-sm">{event.description}</p>
                  </CardContent>
                </Card>
              );
              return event.link ? (
                <Link to={event.link} key={index}>{cardContent}</Link>
              ) : (
                <div key={index}>{cardContent}</div>
              );
            })}
          </div>

          {/* SHEconomy.World LIVE 2026 Feature */}
          <Card className="overflow-hidden bg-gradient-to-r from-primary/10 via-accent/10 to-primary/10">
            <CardContent className="p-0">
              <div className="grid md:grid-cols-2 gap-0">
                <div className="min-h-[300px]">
                  <img 
                    src={sheconomyWorld} 
                    alt="SHEconomy.World Live 2023 - Be The One: Unlocking the $28 Trillion SHEconomy with AI" 
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-8 flex flex-col justify-center">
                  <span className="text-primary font-semibold text-sm uppercase tracking-wider mb-2">Save the Date</span>
                  <h3 className="text-3xl font-bold mb-4">SHEconomy.World LIVE 2026</h3>
                  <p className="text-muted-foreground mb-6">
                    Our flagship annual event bringing together entrepreneurs, investors, and changemakers from around the globe.
                  </p>
                  <Button className="w-fit gap-2">
                    Learn More
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* ONE TV Weekly Schedule */}
      <section className="py-20 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <span className="inline-flex items-center gap-2 bg-orange-500 text-white px-4 py-2 rounded-full text-sm font-bold mb-4">
              <Tv className="w-4 h-4" />
              ONE TV
            </span>
            <h2 className="text-4xl md:text-5xl font-bold mb-4">Weekly Programming Schedule</h2>
            <p className="text-muted-foreground">24/7 global programming designed to inspire, educate, and connect our community.</p>
          </div>
          
          <div className="grid gap-4 max-w-4xl mx-auto mb-12">
            {weeklySchedule.map((item, index) => (
              <Card key={index} className="hover:shadow-md transition-shadow">
                <CardContent className="p-4 flex items-center gap-4">
                  <div className="w-24 shrink-0">
                    <span className="font-bold text-primary">{item.day}</span>
                  </div>
                  <div className="flex items-center gap-2 w-40 shrink-0">
                    <Clock className="w-4 h-4 text-muted-foreground" />
                    <span className="text-sm text-muted-foreground">{item.time}</span>
                  </div>
                  <div className="flex-1">
                    <h4 className="font-semibold">{item.title}</h4>
                    {item.host && <p className="text-sm text-muted-foreground">with {item.host}</p>}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="text-center">
            <h3 className="text-2xl font-bold mb-6">Monthly Events</h3>
            <div className="flex flex-wrap justify-center gap-4">
              {monthlyEvents.map((item, index) => (
                <Card key={index} className="bg-primary/5 border-primary/20">
                  <CardContent className="p-4 text-center">
                    <p className="text-sm text-muted-foreground">{item.timing}</p>
                    <p className="font-bold text-primary">{item.title}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ONE TV Action Card */}
      <section className="py-12 bg-background">
        <div className="container mx-auto px-4">
          <Link to="/onetv-schedule" className="block">
            <Card className="overflow-hidden hover:shadow-xl transition-all duration-300 hover:scale-[1.01] border-2 border-primary/20 bg-gradient-to-r from-orange-50 to-amber-50">
              <CardContent className="p-0">
                <div className="flex flex-col md:flex-row items-center">
                  {/* Left side - Icon/Visual */}
                  <div className="w-full md:w-1/3 bg-gradient-to-br from-primary to-orange-600 p-8 md:p-12 flex items-center justify-center">
                    <div className="text-center text-white">
                      <Tv className="w-16 h-16 md:w-20 md:h-20 mx-auto mb-4" />
                      <span className="text-2xl md:text-3xl font-bold">ONE TV</span>
                    </div>
                  </div>
                  
                  {/* Right side - Content */}
                  <div className="flex-1 p-6 md:p-8 lg:p-12">
                    <div className="flex items-center gap-2 mb-3">
                      <span className="inline-flex items-center gap-1.5 bg-red-600 text-white px-3 py-1 rounded-full text-xs font-bold uppercase">
                        <span className="w-2 h-2 bg-white rounded-full animate-pulse" />
                        Live 24/7
                      </span>
                    </div>
                    <h3 className="text-2xl md:text-3xl font-bold text-foreground mb-3">
                      Explore Full ONE TV Schedule
                    </h3>
                    <p className="text-muted-foreground mb-4 max-w-xl">
                      Browse all shows, RSVP for live sessions, and discover programming designed to inspire, educate, and connect our global community.
                    </p>
                    <div className="flex items-center gap-2 text-primary font-semibold">
                      View Full Schedule
                      <ArrowRight className="w-5 h-5" />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </Link>
        </div>
      </section>

      {/* Upcoming Events */}
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-4xl md:text-5xl font-bold mb-4">Coming Up</h2>
            <p className="text-muted-foreground">Mark your calendar for these exciting upcoming events and experiences.</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {upcomingEvents.map((event, index) => (
              <Card key={index} className="hover:shadow-lg transition-shadow">
                <CardContent className="p-6">
                  <span className="text-primary font-bold text-lg">{event.date}</span>
                  <h4 className="text-xl font-bold mt-2">{event.title}</h4>
                  {event.subtitle && <p className="text-muted-foreground mt-1">{event.subtitle}</p>}
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Countdown to Opening CTA - After Coming Up */}
      <section className="py-8">
        <div className="container mx-auto px-4">
          <Link to="/assessment/lite" className="block">
            <div className="bg-orange-500 rounded-2xl p-8 md:p-12 text-center hover:scale-[1.02] transition-transform cursor-pointer shadow-lg">
              <div className="inline-flex items-center gap-2 bg-white/20 text-white px-4 py-1 rounded-full text-sm font-bold mb-4">
                <Heart className="w-4 h-4" />
                COUNTDOWN TO OPENING
              </div>
              <div className="space-y-3 text-white mb-4">
                <p className="text-lg md:text-xl font-semibold">
                  <span className="font-bold">First Opening:</span> Saturday, February 14, 2026 — with The ONE you love this Valentine's Day
                </p>
                <p className="text-lg md:text-xl font-semibold">
                  <span className="font-bold">ONE Global Opening:</span> Celebrating International Women's Day at South by Southwest March 12
                </p>
              </div>
              <div className="text-white mb-6">
                <CountdownTimer />
              </div>
              <Button className="bg-white text-orange-600 hover:bg-white/90 gap-2 font-bold">
                Start by Getting Your ONE Signal Free
                <ArrowRight className="w-4 h-4" />
              </Button>
            </div>
          </Link>
        </div>
      </section>

      <Footer />
      <ScrollToTopButton />
    </div>
  );
};

export default Events;
