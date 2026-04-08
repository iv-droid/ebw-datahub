import { useState, useMemo, useEffect } from "react";
import { Link, useNavigate } from 'react-router-dom';
import { InnerPageHeader } from "@/components/layout/InnerPageHeader";
import { UniversalNavbar } from '@/components/layout/UniversalNavbar';
import { ScrollToTopButton } from "@/components/ui/scroll-to-top-button";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tv, Search, Clock, Calendar, User, X, Filter, ArrowLeft, Users, Ticket, Flame, LogIn, Radio } from "lucide-react";
import { toast } from "sonner";
import OneTVOverlay from "@/components/OneTVOverlay";
import { AnimatedCounter } from "@/components/network/AnimatedCounter";
import { useShowRsvp, getRandomSeatLimit } from "@/hooks/useShowRsvp";
import { useAuth } from "@/hooks/useAuth";
import ivPhoto from "@/assets/gallery/big-red-mentor-2019.jpg";
import { TestShowRsvpDialog } from "@/components/onetv/TestShowRsvpDialog";
const topics = [
  "Personal Development", "Money", "Mindset", "Marketing", "Branding", "Storytelling",
  "Sales", "Investors", "Fundraising", "Communications", "SAFE Conversations",
  "Overcoming Challenges", "IVTV", "The Mentors", "Leadership", "Networking",
  "Business Strategy", "Innovation", "Wellness", "Faith & Purpose", "Tech & Tools", "Community Building",
];

interface ScheduleItem {
  id: string;
  day: string;
  time: string;
  title: string;
  host: string;
  description: string;
  topics: string[];
  isLive?: boolean;
  isRecurring: boolean;
  frequency?: string;
  hostImage?: string;
}

export const scheduleData: ScheduleItem[] = [
  // === NEW CLASSES (Starting March 16) ===
  { id: "new-1", day: "Monday", time: "9:00 AM - 10:00 AM CST", title: "Interfaith Prayer Call", host: "Emra Smith", description: "Start your week with spiritual grounding and purpose-driven motivation from diverse faith perspectives.", topics: ["Faith & Purpose", "Personal Development", "Mindset", "Community Building"], isRecurring: true, frequency: "Weekly", hostImage: "/experts/emra-smith.png" },
  { id: "new-2", day: "Wednesday", time: "3:00 PM - 4:00 PM CST", title: "Tech with Anna", host: "Anna McCoy", description: "Get hands-on help with technology, tools, and digital strategies for your business.", topics: ["Tech & Tools", "Business Strategy", "Innovation"], isRecurring: true, frequency: "Weekly", hostImage: "/experts/anna-mccoy.png" },
  { id: "new-3", day: "Thursday", time: "11:00 AM - 12:00 PM CST", title: "The 5-Figure Accelerator", host: "Shirley Hogsett", description: "Proven strategies and accountability to accelerate your business to consistent 5-figure months.", topics: ["Sales", "Money", "Business Strategy"], isRecurring: true, frequency: "Weekly", hostImage: "/experts/shirley-hogsett.png" },
  { id: "new-4", day: "Tuesday", time: "10:00 AM - 10:45 AM CST", title: "Building a Fundable Company", host: "Cassie Omohundro", description: "Insights into what investors look for and how to build a company that attracts funding.", topics: ["Investors", "Fundraising", "Business Strategy"], isRecurring: true, frequency: "Every Other Week (2nd & 4th Tuesdays)", hostImage: "/experts/cassie-omohundro.jpg" },
  { id: "new-5", day: "Tuesday", time: "1:00 PM - 2:00 PM CST", title: "Storytelling That Drives Results", host: "Lyn Graft", description: "Craft compelling narratives that connect with your audience, drive action, and close deals.", topics: ["Storytelling", "Communications", "Branding", "Marketing"], isRecurring: true, frequency: "1st Tuesday of Month", hostImage: "/experts/lyn-graft.jpg" },
  { id: "new-6", day: "Tuesday", time: "12:00 PM - 1:00 PM CST", title: "Corporate Contracts & Expectations", host: "Jim Fitzpatrick", description: "Former CIO of Experian shares insight into prepping for and the expectations of corporations and corporate contracts. Q&A included.", topics: ["Business Strategy", "Sales", "Leadership"], isRecurring: true, frequency: "1st Tuesday of Month", hostImage: "/experts/jim-fitzpatrick.jpg" },
  { id: "new-7", day: "Thursday", time: "10:00 AM - 11:00 AM PST", title: "Stop Self Sabotage", host: "Pat Pearson MSSW", description: "Bestselling author Pat Pearson helps you identify and overcome self-limiting behaviors to achieve your dreams and goals with joy.", topics: ["Mindset", "Personal Development", "Overcoming Challenges", "The Mentors"], isRecurring: true, frequency: "1st Thursday of Month", hostImage: "/experts/pat-pearson.jpg" },
  // === EXISTING SHOWS ===
  { id: "2", day: "Thursday", time: "12:00 PM - 12:30 PM CST", title: "Weekly KPI Review", host: "IV", description: "Review your key performance indicators and stay accountable to your business goals.", topics: ["Business Strategy", "Money", "Leadership", "IVTV"], isRecurring: true, frequency: "Weekly" },
  { id: "3", day: "Tuesday", time: "10:00 AM - 11:00 AM CST", title: "Mindset Motivation", host: "Guest Speakers", description: "Transform your thinking with powerful mindset strategies from top performers.", topics: ["Mindset", "Personal Development", "Overcoming Challenges", "The Mentors"], isRecurring: true, frequency: "Weekly" },
  { id: "4", day: "Tuesday", time: "6:00 PM - 7:00 PM CST", title: "Stop Self Sabotage", host: "Pat Pearson", description: "Bestselling author Pat Pearson helps you identify and overcome self-limiting behaviors.", topics: ["Mindset", "Personal Development", "Overcoming Challenges", "The Mentors"], isRecurring: true, frequency: "Weekly", hostImage: "/experts/pat-pearson.jpg" },
  { id: "5", day: "Wednesday", time: "3:00 PM - 4:00 PM CST", title: "Tech Help Hour", host: "Anna McCoy", description: "Get hands-on help with technology, tools, and digital strategies for your business.", topics: ["Tech & Tools", "Business Strategy", "Innovation"], isRecurring: true, frequency: "Weekly", hostImage: "/experts/anna-mccoy.png" },
  { id: "6", day: "Thursday", time: "11:00 AM - 12:00 PM CST", title: "Sales Wins", host: "Community Leaders", description: "Celebrate wins and learn proven sales strategies that close deals.", topics: ["Sales", "Money", "Business Strategy", "Storytelling"], isRecurring: true, frequency: "Weekly" },
  { id: "7", day: "Thursday", time: "3:00 PM - 4:00 PM CST", title: "Marketing & Branding", host: "Industry Experts", description: "Master the art of positioning your brand and reaching your ideal customers.", topics: ["Marketing", "Branding", "Storytelling", "Communications"], isRecurring: true, frequency: "Weekly" },
  { id: "8", day: "Thursday", time: "7:00 PM - 8:00 PM CST", title: "Ask IV", host: "IV", description: "Monthly Q&A session with our founder. Get direct answers to your burning questions.", topics: ["IVTV", "Leadership", "Business Strategy", "The Mentors"], isRecurring: true, frequency: "3rd Thursday of Month" },
  { id: "9", day: "Friday", time: "9:00 AM - 10:00 AM CST", title: "Give, Get, Grow - Wins for the Week", host: "Community", description: "Share your wins, celebrate others, and set intentions for continued growth.", topics: ["Community Building", "Networking", "Personal Development"], isRecurring: true, frequency: "Weekly" },
  { id: "10", day: "Friday", time: "12:00 PM - 1:00 PM CST", title: "Welcome Call for New Members", host: "Ambassador Team", description: "Orientation and welcome session for new members joining our community.", topics: ["Community Building", "Networking"], isRecurring: true, frequency: "Weekly" },
  { id: "11", day: "Thursday", time: "6:00 PM - 7:00 PM CST", title: "Chapter Gatherings", host: "Chapter Leaders", description: "Connect with your local chapter for networking and community building.", topics: ["Community Building", "Networking", "Leadership"], isRecurring: true, frequency: "2nd Thursday of Month" },
  { id: "12", day: "Wednesday", time: "2:00 PM - 3:00 PM CST", title: "Investor Ready", host: "Investment Experts", description: "Learn how to prepare your pitch and attract the right investors for your business.", topics: ["Investors", "Fundraising", "Money", "Business Strategy"], isRecurring: true, frequency: "Bi-Weekly" },
  { id: "13", day: "Tuesday", time: "1:00 PM - 2:00 PM CST", title: "SAFE Conversations Workshop", host: "Certified Facilitators", description: "Learn communication techniques that transform relationships and resolve conflicts.", topics: ["SAFE Conversations", "Communications", "Personal Development"], isRecurring: true, frequency: "Weekly" },
  { id: "15", day: "Friday", time: "3:00 PM - 4:00 PM CST", title: "Wellness & Balance", host: "Wellness Coaches", description: "Strategies for maintaining health, energy, and work-life balance as an entrepreneur.", topics: ["Wellness", "Personal Development", "Mindset"], isRecurring: true, frequency: "Weekly" },
];

const dayOrder = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

// Simulate RSVPs for each show (random initial values for demo)
const getInitialRsvps = (id: string) => {
  const hash = id.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
  const seatLimit = getRandomSeatLimit(id);
  // Random RSVPs between 40-85% of seats taken
  return Math.floor(seatLimit * (0.4 + (hash % 45) / 100));
};

const OneTvSchedule = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTopics, setSelectedTopics] = useState<string[]>([]);
  const [selectedDay, setSelectedDay] = useState<string | null>(null);
  const [showTestRsvpDialog, setShowTestRsvpDialog] = useState(false);
  
  // Use database-backed RSVP system
  const {
    getRsvpCount,
    getGuaranteedCount,
    hasUserRsvpd,
    hasGuaranteedAccess,
    isUserOnWaitlist,
    getWaitlistPosition,
    canAffordRsvp,
    rsvpCreditCost,
    userMembershipTier,
    rsvp,
    isRsvping,
    joinWaitlist,
    isJoiningWaitlist,
  } = useShowRsvp();

  // Calculate total stats from schedule data
  const totalSpots = useMemo(() => {
    return scheduleData.reduce((acc, show) => acc + getRandomSeatLimit(show.id), 0);
  }, []);
  
  const totalRsvps = useMemo(() => {
    return scheduleData.reduce((acc, show) => acc + getRsvpCount(show.id), 0);
  }, [getRsvpCount]);

  const spotsRemaining = totalSpots - totalRsvps;

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const filteredSchedule = useMemo(() => {
    return scheduleData.filter((item) => {
      const matchesSearch = searchQuery === "" ||
        item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.host.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.topics.some((topic) => topic.toLowerCase().includes(searchQuery.toLowerCase()));
      const matchesTopics = selectedTopics.length === 0 || selectedTopics.some((topic) => item.topics.includes(topic));
      const matchesDay = selectedDay === null || item.day === selectedDay;
      return matchesSearch && matchesTopics && matchesDay;
    });
  }, [searchQuery, selectedTopics, selectedDay]);

  const groupedByDay = useMemo(() => {
    const grouped: Record<string, ScheduleItem[]> = {};
    filteredSchedule.forEach((item) => {
      if (!grouped[item.day]) grouped[item.day] = [];
      grouped[item.day].push(item);
    });
    const sortedGrouped: Record<string, ScheduleItem[]> = {};
    dayOrder.forEach((day) => {
      if (grouped[day]) {
        sortedGrouped[day] = grouped[day].sort((a, b) => a.time.split(" - ")[0].localeCompare(b.time.split(" - ")[0]));
      }
    });
    return sortedGrouped;
  }, [filteredSchedule]);

  const toggleTopic = (topic: string) => {
    setSelectedTopics((prev) => prev.includes(topic) ? prev.filter((t) => t !== topic) : [...prev, topic]);
  };

  const clearFilters = () => {
    setSearchQuery("");
    setSelectedTopics([]);
    setSelectedDay(null);
  };

  const handleRsvp = (show: ScheduleItem, useGuaranteed: boolean = false) => {
    if (!user) {
      toast.error("Please sign in to reserve a seat", {
        action: {
          label: "Sign In",
          onClick: () => navigate('/auth'),
        },
      });
      return;
    }
    
    const seatLimit = getRandomSeatLimit(show.id);
    const currentRsvps = getRsvpCount(show.id);
    
    if (currentRsvps >= seatLimit && !useGuaranteed) {
      // Join waitlist instead
      joinWaitlist({
        showId: show.id,
        showTitle: show.title,
        showDay: show.day,
        showTime: show.time,
      });
      return;
    }
    
    rsvp({
      showId: show.id,
      showTitle: show.title,
      showDay: show.day,
      showTime: show.time,
      useGuaranteed,
    });
  };

  const hasActiveFilters = searchQuery || selectedTopics.length > 0 || selectedDay;

  return (
    <div className="min-h-screen bg-background">
      <UniversalNavbar />
      <InnerPageHeader title="ONE TV" subtitle="Live shows & expert sessions" icon={<Tv className="w-4 h-4 text-primary" />} />

      {/* ONE TV Overlay Hero - without scroll down bar */}
      <OneTVOverlay showScrollDown={false} />

      {/* Hero Section */}
      <section className="py-16 bg-gradient-to-b from-secondary/30 to-background">
        <div className="container mx-auto px-4 text-center">
          <div className="flex items-center justify-center gap-3 mb-4">
            <Tv className="h-8 w-8 text-primary" />
            <h1 className="text-4xl md:text-5xl font-bold">ONE TV</h1>
          </div>
          <h2 className="text-2xl md:text-3xl font-semibold text-muted-foreground mb-4">
            New Programming Schedule Starts April 7
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-6">
            Full 24/7 live programming opens in the Fall 2026 featuring shows, interviews, masterclasses, and educational content.
          </p>
          <a 
            href="/osn" 
            className="inline-flex items-center gap-2 text-primary font-semibold hover:underline text-lg"
          >
            Request your ONETV slot to secure it on the schedule now! →
          </a>
        </div>
      </section>

      {/* Stop Self Sabotage Banner */}
      <section className="py-16 bg-gradient-to-br from-pink-950/20 via-background to-purple-950/20">
        <div className="container mx-auto px-4">
          <div className="max-w-6xl mx-auto">
            {/* Header */}
            <div className="flex flex-col md:flex-row items-center gap-8 mb-10">
              <img
                src="/experts/pat-pearson.jpg"
                alt="Pat Pearson"
                className="w-32 h-32 md:w-40 md:h-40 rounded-full object-cover border-4 border-primary/30 shadow-xl"
              />
              <div className="text-center md:text-left">
                <span className="text-sm font-semibold uppercase tracking-wider text-primary">ONE TV Featured Show</span>
                <h2 className="text-3xl md:text-5xl font-bold text-foreground mt-1">Stop Self Sabotage</h2>
                <p className="text-lg text-muted-foreground mt-2">
                  with <span className="font-semibold text-foreground">BestSelling Author Pat Pearson</span>
                </p>
                <p className="text-muted-foreground mt-1">Tuesdays at 6PM CST on ONE TV</p>
                <a href="/u/pat-pearson" className="inline-flex items-center gap-2 mt-3 text-sm font-semibold text-primary hover:underline">
                  View Pat's Profile on the ONE Board →
                </a>
              </div>
            </div>

            {/* Videos Grid */}
            <div className="grid md:grid-cols-2 gap-8">
              {/* Video 1 */}
              <div className="rounded-xl overflow-hidden shadow-lg border border-border bg-card">
                <div
                  dangerouslySetInnerHTML={{
                    __html: `
                      <script src="https://fast.wistia.com/player.js" async></script>
                      <script src="https://fast.wistia.com/embed/7cu1rtk404.js" async type="module"></script>
                      <style>wistia-player[media-id='7cu1rtk404']:not(:defined) { background: center / contain no-repeat url('https://fast.wistia.com/embed/medias/7cu1rtk404/swatch'); display: block; filter: blur(5px); padding-top:56.25%; }</style>
                      <wistia-player media-id="7cu1rtk404" aspect="1.7777777777777777"></wistia-player>
                    `,
                  }}
                />
                <div className="p-4">
                  <h3 className="font-semibold text-foreground">Stop Self Sabotage — Episode Preview</h3>
                </div>
              </div>

              {/* Video 2 - Audio Episode */}
              <div className="rounded-xl overflow-hidden shadow-lg border border-border bg-card">
                <div
                  dangerouslySetInnerHTML={{
                    __html: `
                      <script src="https://fast.wistia.com/player.js" async></script>
                      <script src="https://fast.wistia.com/embed/ovt0p3mnha.js" async type="module"></script>
                      <style>wistia-player[media-id='ovt0p3mnha']:not(:defined) { display: block; filter: blur(5px); padding-top:100%; }</style>
                      <wistia-player media-id="ovt0p3mnha" swatch="false" style="width:100%;height:100%;"></wistia-player>
                    `,
                  }}
                />
                <div className="p-4">
                  <h3 className="font-semibold text-foreground">Stop Self Sabotage — Audio Session</h3>
                  <p className="text-sm text-muted-foreground mt-1">Listen here to hear, learn and get Pat's offer.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Search & Filter Section */}
      <section className="py-8 bg-background border-b">
        <div className="container mx-auto px-4 space-y-6">
          {/* Search Input */}
          <div className="relative max-w-2xl mx-auto">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <Input
              type="text"
              placeholder="Search shows, hosts, or topics..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-12 pr-4 py-6 text-lg rounded-xl"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                <X className="h-5 w-5" />
              </button>
            )}
          </div>

          {/* Day Filter */}
          <div className="flex flex-wrap justify-center gap-2">
            <Button
              variant={selectedDay === null ? "default" : "outline"}
              size="sm"
              onClick={() => setSelectedDay(null)}
            >
              All Days
            </Button>
            {dayOrder.slice(0, 5).map((day) => (
              <Button
                key={day}
                variant={selectedDay === day ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedDay(day)}
              >
                {day}
              </Button>
            ))}
          </div>

          {/* Topic Filter */}
          <div className="space-y-3">
            <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
              <Filter className="h-4 w-4" />
              <span>Filter by Topic:</span>
              {hasActiveFilters && (
                <button onClick={clearFilters} className="text-primary hover:underline ml-2">
                  Clear All
                </button>
              )}
            </div>
            <div className="flex flex-wrap justify-center gap-2 max-w-4xl mx-auto">
              {topics.map((topic) => (
                <Badge
                  key={topic}
                  variant={selectedTopics.includes(topic) ? "default" : "outline"}
                  className="cursor-pointer hover:bg-primary/10 transition-colors"
                  onClick={() => toggleTopic(topic)}
                >
                  {topic}
                </Badge>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* LIVE Q&A RSVP CTA Section */}
      <section className="py-8 bg-gradient-to-r from-primary/10 via-primary/5 to-primary/10 border-y border-primary/20">
        <div className="container mx-auto px-4">
          {/* Stats Counter */}
          <div className="flex flex-wrap justify-center items-center gap-8 mb-6">
            <div className="flex items-center gap-3 bg-background/80 backdrop-blur-sm rounded-xl px-6 py-4 shadow-lg border">
              <div className="p-2 rounded-full bg-primary/10">
                <Ticket className="h-6 w-6 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold text-primary">
                  <AnimatedCounter value={totalSpots} duration={1.5} />
                </p>
                <p className="text-xs text-muted-foreground">Total Spots Available</p>
              </div>
            </div>
            
            <div className="flex items-center gap-3 bg-background/80 backdrop-blur-sm rounded-xl px-6 py-4 shadow-lg border border-orange-200">
              <div className="p-2 rounded-full bg-orange-100">
                <Flame className="h-6 w-6 text-orange-500" />
              </div>
              <div>
                <p className="text-2xl font-bold text-orange-600">
                  <AnimatedCounter value={spotsRemaining} duration={1.5} />
                </p>
                <p className="text-xs text-muted-foreground">Spots Remaining</p>
              </div>
            </div>
            
            <div className="flex items-center gap-3 bg-background/80 backdrop-blur-sm rounded-xl px-6 py-4 shadow-lg border border-green-200">
              <div className="p-2 rounded-full bg-green-100">
                <Users className="h-6 w-6 text-green-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-green-600">
                  <AnimatedCounter value={totalRsvps} duration={1.5} />
                </p>
                <p className="text-xs text-muted-foreground">Members RSVPd</p>
              </div>
            </div>
          </div>
          
          {/* CTA Message */}
          <div className="text-center max-w-3xl mx-auto">
            <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-4 py-2 rounded-full text-sm font-medium mb-4">
              <Flame className="h-4 w-4 animate-pulse" />
              Limited LIVE Audience Seats
            </div>
            <h3 className="text-xl md:text-2xl font-bold mb-2">
              Reserve Your Spot for LIVE Q&A Sessions
            </h3>
            <p className="text-muted-foreground mb-2 text-sm md:text-base">
              RSVP for FREE to any show. Want a <span className="font-semibold text-primary">guaranteed spot</span>? Use {rsvpCreditCost} BANXX credits for priority seating.
              Higher tier members (Black, Rose, Gold) get first access to guaranteed spots.
            </p>
            <p className="text-muted-foreground/80 mb-4 text-xs">
              Note: No-shows may be charged a 50 credit penalty to ensure fair access for all members.
            </p>
            <Button 
              variant="default" 
              size="lg"
              className="gap-2"
              onClick={() => {
                const scheduleSection = document.getElementById('schedule-section');
                if (scheduleSection) {
                  scheduleSection.scrollIntoView({ behavior: 'smooth' });
                }
              }}
            >
              <Ticket className="h-4 w-4" />
              Reserve Your Spot
            </Button>
          </div>
        </div>
      </section>

      {/* Featured Test Show Banner */}
      <section className="py-6 bg-gradient-to-r from-orange-500/10 via-red-500/10 to-orange-500/10">
        <div className="container mx-auto px-4">
          <div className="bg-background border-2 border-primary/30 rounded-2xl p-6 shadow-lg">
            <div className="flex flex-col md:flex-row items-center gap-6">
              {/* IV Photo */}
              <div className="relative shrink-0">
                <img 
                  src={ivPhoto} 
                  alt="IV - Ingrid Vanderveldt"
                  className="w-24 h-24 md:w-32 md:h-32 rounded-full object-cover border-4 border-primary shadow-lg"
                />
                <div className="absolute -top-1 -right-1 bg-red-500 rounded-full p-1.5 animate-pulse">
                  <Radio className="h-4 w-4 text-white" />
                </div>
              </div>
              
              {/* Show Info */}
              <div className="flex-1 text-center md:text-left">
                <div className="flex items-center justify-center md:justify-start gap-2 mb-2">
                  <Badge className="bg-red-500 text-white animate-pulse">
                    LIVE
                  </Badge>
                  <Badge variant="outline">TEST SESSION</Badge>
                </div>
                <h3 className="text-xl md:text-2xl font-bold mb-2">
                  LIVE Updates and Testing Feedback with IV
                </h3>
                <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 text-muted-foreground mb-3">
                  <span className="flex items-center gap-1">
                    <Calendar className="h-4 w-4" />
                    Thursday, February 5, 2026
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="h-4 w-4" />
                    11-12PM CST
                  </span>
                </div>
              </div>
              
              {/* RSVP Action */}
              <div className="flex flex-col items-center gap-2 shrink-0">
                <div className="flex items-center gap-2 text-sm font-medium text-orange-600">
                  <Users className="h-4 w-4" />
                  <span>15 spots</span>
                </div>
                <Button 
                  size="lg" 
                  className="gap-2 bg-primary hover:bg-primary/90"
                  onClick={() => {
                    if (!user) {
                      toast.error("Please sign in to reserve a seat", {
                        action: {
                          label: "Sign In",
                          onClick: () => navigate('/auth'),
                        },
                      });
                      return;
                    }
                    setShowTestRsvpDialog(true);
                  }}
                >
                  <Ticket className="h-4 w-4" />
                  RSVP Here
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ONETV Launch Announcement */}
      <section className="py-8 bg-gradient-to-r from-primary/5 via-background to-primary/5 border-y border-primary/10">
        <div className="container mx-auto px-4 text-center">
          <h3 className="text-2xl md:text-3xl font-bold text-primary mb-3">
            New Programming Schedule Starts April 7
          </h3>
          <p className="text-lg text-muted-foreground mb-4">
            Request and reserve your hosting slot{" "}
            <Button 
              variant="link" 
              className="text-lg p-0 h-auto font-semibold text-primary hover:text-primary/80"
              onClick={() => navigate('/osn')}
            >
              here
            </Button>
            .
          </p>
        </div>
      </section>

      {/* Schedule Grid */}
      <section id="schedule-section" className="py-12 bg-muted/30">
        <div className="container mx-auto px-4">
          {Object.keys(groupedByDay).length === 0 ? (
            <div className="text-center py-16">
              <Tv className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-xl font-semibold mb-2">No Shows Found</h3>
              <p className="text-muted-foreground mb-4">
                Try adjusting your search or filters to find what you're looking for.
              </p>
              <Button onClick={clearFilters} variant="outline">
                Clear All Filters
              </Button>
            </div>
          ) : (
            <div className="space-y-12">
              {Object.entries(groupedByDay).map(([day, shows]) => (
                <div key={day}>
                  <div className="flex items-center gap-4 mb-6">
                    <Calendar className="h-6 w-6 text-primary" />
                    <h3 className="text-2xl font-bold">{day}</h3>
                    <Badge variant="secondary">{shows.length} shows</Badge>
                  </div>

                  <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {shows.map((show) => (
                      <Card key={show.id} className="hover:shadow-lg transition-shadow">
                        <CardContent className="p-6 space-y-4">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                              <Clock className="h-4 w-4" />
                              <span>{show.time}</span>
                            </div>
                            {show.frequency !== "Weekly" && (
                              <Badge variant="outline" className="text-xs">
                                {show.frequency}
                              </Badge>
                            )}
                          </div>

                          <h4 className="text-lg font-semibold">{show.title}</h4>

                          <div className="flex items-center gap-3 text-sm text-muted-foreground">
                            {show.hostImage ? (
                              <img src={show.hostImage} alt={show.host} className="w-8 h-8 rounded-full object-cover border border-border" />
                            ) : (
                              <User className="h-4 w-4" />
                            )}
                            <span>{show.host}</span>
                          </div>

                          <p className="text-sm text-muted-foreground line-clamp-2">
                            {show.description}
                          </p>

                          <div className="flex flex-wrap gap-1">
                            {show.topics.slice(0, 3).map((topic) => (
                              <Badge
                                key={topic}
                                variant="secondary"
                                className="text-xs cursor-pointer hover:bg-primary/20"
                                onClick={() => {
                                  if (!selectedTopics.includes(topic)) toggleTopic(topic);
                                }}
                              >
                                {topic}
                              </Badge>
                            ))}
                            {show.topics.length > 3 && (
                              <Badge variant="secondary" className="text-xs">
                                +{show.topics.length - 3} more
                              </Badge>
                            )}
                          </div>

                          {/* RSVP Section */}
                          {(() => {
                            const seatLimit = getRandomSeatLimit(show.id);
                            const currentRsvps = getRsvpCount(show.id);
                            const guaranteedCount = getGuaranteedCount(show.id);
                            const guaranteedLimit = Math.floor(seatLimit * 0.5);
                            const spotsLeft = seatLimit - currentRsvps;
                            const percentFilled = (currentRsvps / seatLimit) * 100;
                            const isAlmostFull = spotsLeft <= 5;
                            const isFull = spotsLeft <= 0;
                            const userHasRsvp = hasUserRsvpd(show.id);
                            const userHasGuaranteed = hasGuaranteedAccess(show.id);
                            const userOnWaitlist = isUserOnWaitlist(show.id);
                            
                            return (
                              <div className="space-y-2 pt-2 border-t">
                                <div className="flex items-center justify-between text-xs">
                                  <span className="flex items-center gap-1 text-muted-foreground">
                                    <Users className="h-3 w-3" />
                                    {currentRsvps}/{seatLimit} seats
                                  </span>
                                  {userHasRsvp && userHasGuaranteed && (
                                    <span className="text-primary font-medium">⭐ Guaranteed!</span>
                                  )}
                                  {userHasRsvp && !userHasGuaranteed && (
                                    <span className="text-green-600 font-medium">✓ Reserved</span>
                                  )}
                                  {userOnWaitlist && (
                                    <span className="text-orange-600 font-medium">On waitlist</span>
                                  )}
                                  {!userHasRsvp && !userOnWaitlist && isAlmostFull && !isFull && (
                                    <span className="flex items-center gap-1 text-orange-600 font-medium animate-pulse">
                                      <Flame className="h-3 w-3" />
                                      Only {spotsLeft} left!
                                    </span>
                                  )}
                                  {!userHasRsvp && !userOnWaitlist && isFull && (
                                    <span className="text-red-600 font-medium">FULL</span>
                                  )}
                                </div>
                                
                                {/* Progress bar */}
                                <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                                  <div 
                                    className={`h-full transition-all duration-500 rounded-full ${
                                      isFull ? 'bg-destructive' : isAlmostFull ? 'bg-accent' : 'bg-primary'
                                    }`}
                                    style={{ width: `${Math.min(percentFilled, 100)}%` }}
                                  />
                                </div>
                                
                                {/* Action Buttons */}
                                <div className="pt-2 space-y-2">
                                  {!userHasRsvp && !userOnWaitlist && !isFull && (
                                    <>
                                      {/* Free RSVP button */}
                                      <Button
                                        size="sm"
                                        variant="outline"
                                        className="w-full gap-1"
                                        onClick={() => handleRsvp(show, false)}
                                        disabled={isRsvping || isJoiningWaitlist}
                                      >
                                        <Ticket className="h-3 w-3" />
                                        Reserve Free Spot
                                      </Button>
                                      
                                      {/* Guaranteed spot button */}
                                      {guaranteedCount < guaranteedLimit && (
                                        <Button
                                          size="sm"
                                          variant="default"
                                          className="w-full gap-1"
                                          onClick={() => handleRsvp(show, true)}
                                          disabled={isRsvping || !canAffordRsvp()}
                                        >
                                          <Flame className="h-3 w-3" />
                                          Guaranteed Spot ({rsvpCreditCost} BANXX)
                                        </Button>
                                      )}
                                      
                                      {!canAffordRsvp() && (
                                        <p className="text-xs text-muted-foreground text-center">
                                          Need BANXX for guaranteed spot
                                        </p>
                                      )}
                                    </>
                                  )}
                                  
                                  {!userHasRsvp && !userOnWaitlist && isFull && (
                                    <Button
                                      size="sm"
                                      variant="outline"
                                      className="w-full gap-1"
                                      onClick={() => handleRsvp(show, false)}
                                      disabled={isJoiningWaitlist}
                                    >
                                      <Ticket className="h-3 w-3" />
                                      Join Waitlist
                                    </Button>
                                  )}
                                  
                                  {userHasRsvp && !userHasGuaranteed && canAffordRsvp() && (
                                    <Button
                                      size="sm"
                                      variant="secondary"
                                      className="w-full gap-1 text-xs"
                                      onClick={() => handleRsvp(show, true)}
                                      disabled={isRsvping}
                                    >
                                      <Flame className="h-3 w-3" />
                                      Upgrade to Guaranteed
                                    </Button>
                                  )}
                                  
                                  {userHasRsvp && (
                                    <p className="text-xs text-center text-muted-foreground">
                                      {userHasGuaranteed ? "Priority seating confirmed" : "Standard reservation"}
                                    </p>
                                  )}
                                </div>
                              </div>
                            );
                          })()}
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-primary text-primary-foreground">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold mb-4">Never Miss a Show</h2>
          <p className="text-lg opacity-90 mb-8 max-w-xl mx-auto">
            Join our community to get reminders, access replays, and participate in live Q&A sessions.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Button size="lg" variant="secondary" asChild>
              <Link to="/assessment/lite">Join the Community</Link>
            </Button>
            <Button size="lg" variant="outline" className="bg-transparent border-white text-white hover:bg-white/10" asChild>
              <a href="/community">View Full Calendar</a>
            </Button>
          </div>
        </div>
      </section>

      
      <ScrollToTopButton />
      
      {/* Test Show RSVP Dialog */}
      <TestShowRsvpDialog 
        open={showTestRsvpDialog} 
        onOpenChange={setShowTestRsvpDialog} 
      />
    </div>
  );
};

export default OneTvSchedule;
