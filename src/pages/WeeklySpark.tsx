import { useState, useEffect } from "react";
import { ArrowLeft, Sparkles, Mail, Calendar, ChevronRight, Search, ChevronDown } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useSafeBackNavigation } from '@/hooks/useSafeBackNavigation';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { UniversalNavbar } from '@/components/layout/UniversalNavbar';
import Footer from "@/components/Footer";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { supabase } from "@/integrations/supabase/client";
import { motion, AnimatePresence } from "framer-motion";
import { TypewriterText } from "@/components/ui/TypewriterText";
import sparkHeroBg from "@/assets/spark-hero-bg.jpg";

// Placeholder weekly emails - will be replaced with real content
const weeklyEmails = [
  {
    id: 1,
    date: "January 5, 2026",
    headline: "Why 2026 Is YOUR Year to Finally Launch",
    teaser: "The one mindset shift that separates dreamers from doers...",
  },
  {
    id: 2,
    date: "December 29, 2025",
    headline: "The $10K Mistake Every First-Time Founder Makes",
    teaser: "And how to avoid it before it costs you everything...",
  },
  {
    id: 3,
    date: "December 22, 2025",
    headline: "She Raised $2M in 90 Days. Here's Her Secret.",
    teaser: "Hint: It wasn't her pitch deck...",
  },
  {
    id: 4,
    date: "December 15, 2025",
    headline: "Stop Building. Start Selling. Here's Why.",
    teaser: "The counterintuitive advice that saved her startup...",
  },
  {
    id: 5,
    date: "December 8, 2025",
    headline: "The 7-Figure Network You're Not Using",
    teaser: "Your next investor is already in your contacts...",
  },
  {
    id: 6,
    date: "December 1, 2025",
    headline: "From Side Hustle to CEO: The 3-Step Transition",
    teaser: "When to quit your job and go all-in...",
  },
];

const WeeklySpark = () => {
  const navigate = useNavigate();
  const handleBack = useSafeBackNavigation();
  const { toast } = useToast();
  const [email, setEmail] = useState("");
  const [firstName, setFirstName] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPhaedraProfile, setShowPhaedraProfile] = useState(false);
  const [phaedraProfile, setPhaedraProfile] = useState<any>(null);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    const fetchPhaedra = async () => {
      const { data } = await supabase
        .from('experts')
        .select('*')
        .eq('id', '20f0dc9c-cd82-4793-8714-8a014c32936e')
        .single();
      if (data) setPhaedraProfile(data);
    };
    fetchPhaedra();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!email || !firstName) {
      toast({
        title: "Please fill in all fields",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);
    
    // TODO: Integrate with email service
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    toast({
      title: "You're in! 🎉",
      description: "Check your inbox for your first Weekly Spark.",
    });
    
    setEmail("");
    setFirstName("");
    setIsSubmitting(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-amber-50/30">
      <UniversalNavbar />
      
      <main className="pt-16 pb-16">
        {/* Hero Section with Background Image */}
        <section className="relative min-h-[60vh] flex items-center mb-16 overflow-hidden">
          {/* Background Image */}
          <div 
            className="absolute inset-0 bg-cover bg-center bg-no-repeat"
            style={{ backgroundImage: `url(${sparkHeroBg})` }}
          >
            {/* Dark overlay for text readability */}
            <div className="absolute inset-0 bg-gradient-to-b from-black/20 via-black/15 to-white" />
          </div>
          
          {/* Hero Content */}
          <div className="relative z-10 container mx-auto px-4 lg:px-8 max-w-6xl text-left">
            {/* Back Button */}
            <button
              onClick={handleBack}
              className="absolute left-4 top-4 flex items-center gap-2 text-white/80 hover:text-white transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span className="text-sm">Back</span>
            </button>

            <div className="inline-flex items-center gap-2 bg-gold/20 text-gold px-4 py-2 rounded-full mb-6 backdrop-blur-sm">
              <Sparkles className="w-4 h-4" />
              <span className="text-sm font-medium">Free Weekly Newsletter</span>
            </div>
            
            <h1 className="text-4xl md:text-5xl font-bold font-montserrat mb-4 text-white drop-shadow-lg">
              Get Your <span className="text-gold">Weekly ONE Spark!</span>
            </h1>

            {/* Phaedra Rogers Credit with Animated Avatar */}
            <div className="flex flex-col items-start gap-4 mb-6">
              {/* Avatar with Speech Bubble */}
              <div className="relative flex items-center gap-4">
                {/* Animated Avatar */}
                <motion.button
                  onClick={() => setShowPhaedraProfile(true)}
                  className="relative focus:outline-none"
                  animate={{ y: [0, -8, 0] }}
                  transition={{
                    duration: 2,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                >
                  {/* Pulse ring effect */}
                  <motion.div
                    className="absolute inset-0 rounded-full bg-gold/30"
                    animate={{ scale: [1, 1.3, 1], opacity: [0.5, 0, 0.5] }}
                    transition={{
                      duration: 2,
                      repeat: Infinity,
                      ease: "easeOut",
                    }}
                  />
                  <Avatar className="w-16 h-16 border-3 border-gold shadow-lg cursor-pointer hover:scale-105 transition-transform">
                    <AvatarImage 
                      src={phaedraProfile?.image_url || "/experts/phaedra-rogers.png"} 
                      alt="Phaedra Rogers" 
                    />
                    <AvatarFallback className="bg-gold text-white font-semibold">PR</AvatarFallback>
                  </Avatar>
                  {/* Online indicator */}
                  <span className="absolute bottom-0 right-0 w-4 h-4 bg-green-500 border-2 border-white rounded-full"></span>
                </motion.button>

                {/* Speech Bubble */}
                <AnimatePresence>
                  <motion.div
                    initial={{ opacity: 0, scale: 0.8, x: -10 }}
                    animate={{ opacity: 1, scale: 1, x: 0 }}
                    transition={{ delay: 0.5, duration: 0.4, ease: "easeOut" }}
                    className="relative bg-white border border-border rounded-2xl p-4 shadow-lg max-w-xs"
                  >
                    {/* Bubble pointer */}
                    <div className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-2">
                      <div className="w-0 h-0 border-t-8 border-t-transparent border-b-8 border-b-transparent border-r-8 border-r-white"></div>
                      <div className="absolute top-0 left-0 w-0 h-0 border-t-8 border-t-transparent border-b-8 border-b-transparent border-r-8 border-r-border -translate-x-[1px]"></div>
                    </div>
                    <div className="text-sm text-foreground min-h-[60px]">
                      <TypewriterText 
                        text={`Welcome! Excited you are here! 🎉 On this week's edition of SPARK, get the inside scoop on "${weeklyEmails[0]?.headline || "building your empire"}" ~Phaedra`}
                        delay={1000}
                        speed={35}
                        className="text-muted-foreground"
                      />
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Credit text */}
              <p className="text-sm text-white/80">
                Delivered with love from{" "}
                <button
                  onClick={() => setShowPhaedraProfile(true)}
                  className="text-gold hover:underline font-medium transition-colors"
                >
                  Phaedra Rogers
                </button>
                , ONE's in-house Editor of SPARK!
              </p>
            </div>
            
            <p className="text-lg text-white/80 max-w-2xl mb-8 drop-shadow">
              Every week, we deliver one powerful insight, one actionable strategy, 
              and one dose of inspiration by our ONEBoard Experts to your inbox, to help you build the impact, legacy and wealth of your dreams.
            </p>

            {/* Signup Form */}
            <form onSubmit={handleSubmit} className="max-w-md">
              <div className="flex flex-col sm:flex-row gap-3 mb-4">
                <Input
                  type="text"
                  placeholder="First Name"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  className="flex-1 bg-white/90 border-white/20"
                />
                <Input
                  type="email"
                  placeholder="Email Address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="flex-1 bg-white/90 border-white/20"
                />
              </div>
              <Button
                type="submit"
                disabled={isSubmitting}
                className="w-full sm:w-auto bg-gold hover:bg-gold-glow text-white px-8"
              >
                {isSubmitting ? (
                  "Subscribing..."
                ) : (
                  <>
                    <Mail className="w-4 h-4 mr-2" />
                    Subscribe to Weekly Spark
                  </>
                )}
              </Button>
              <p className="text-xs text-gold mt-3">
                Join 10,000+ entrepreneurs. Unsubscribe anytime.
              </p>
            </form>

            {/* Scroll Down Button */}
            <div className="mt-8">
              <button 
                onClick={() => document.getElementById('past-sparks')?.scrollIntoView({ behavior: 'smooth' })}
                className="inline-flex flex-col items-center gap-1 text-gold hover:text-gold-glow transition-colors animate-bounce"
              >
                <span className="text-sm">See Past Sparks</span>
                <ChevronDown className="w-5 h-5" />
              </button>
            </div>
          </div>
        </section>

        {/* Content Below the Hero */}
        <div className="container mx-auto px-4 max-w-4xl">
          {/* Search Section */}
          <div className="mb-12 pt-8">
            <h3 className="text-lg font-semibold text-center mb-4">
              Looking for something specific?
            </h3>
            <div className="max-w-lg mx-auto">
              <div className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <Input
                  type="text"
                  placeholder="Search by keywords, people, topics..."
                  className="pl-12 py-6 text-base"
                />
              </div>
              <p className="text-xs text-muted-foreground text-center mt-2">
                Try: "funding", "pitch deck", "networking", "mindset"
              </p>
            </div>
          </div>

          {/* Email Archive Section */}
          <section id="past-sparks">
            <div className="flex items-center gap-3 mb-6">
              <Calendar className="w-5 h-5 text-gold" />
              <h2 className="text-2xl font-bold font-montserrat">Past Sparks</h2>
            </div>
            
            <div className="space-y-4">
              {weeklyEmails.map((email) => (
                <div
                  key={email.id}
                  className="group bg-white border border-border rounded-xl p-5 hover:shadow-md hover:border-gold/30 transition-all cursor-pointer"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <p className="text-xs text-muted-foreground mb-1">
                        {email.date}
                      </p>
                      <h3 className="font-semibold text-lg mb-1 group-hover:text-gold transition-colors">
                        {email.headline}
                      </h3>
                      <p className="text-sm text-muted-foreground">
                        {email.teaser}
                      </p>
                    </div>
                    <ChevronRight className="w-5 h-5 text-muted-foreground group-hover:text-gold group-hover:translate-x-1 transition-all flex-shrink-0 mt-1" />
                  </div>
                </div>
              ))}
            </div>

            {/* Coming Soon Note */}
            <div className="mt-8 text-center">
              <p className="text-sm text-muted-foreground italic">
                Subscribe above to get these insights delivered straight to your inbox every week.
              </p>
            </div>
          </section>
        </div>
      </main>
      
      <Footer />

      {/* Phaedra Profile Dialog */}
      <Dialog open={showPhaedraProfile} onOpenChange={setShowPhaedraProfile}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Meet Phaedra Rogers</DialogTitle>
          </DialogHeader>
          {phaedraProfile && (
            <div className="flex flex-col items-center text-center gap-4 py-4">
              <Avatar className="w-24 h-24">
                <AvatarImage src={phaedraProfile.image_url || "/experts/phaedra-rogers.png"} alt={phaedraProfile.name} />
                <AvatarFallback>PR</AvatarFallback>
              </Avatar>
              <div>
                <h3 className="font-semibold text-lg">{phaedraProfile.name}</h3>
                <p className="text-sm text-gold font-medium">Director of SPARK</p>
                {phaedraProfile.company && (
                  <p className="text-sm text-muted-foreground">{phaedraProfile.company}</p>
                )}
              </div>
              {phaedraProfile.bio && (
                <p className="text-sm text-muted-foreground">{phaedraProfile.bio}</p>
              )}
              <div className="flex gap-3 mt-2">
                {phaedraProfile.linkedin_url && (
                  <a 
                    href={phaedraProfile.linkedin_url} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="text-sm text-gold hover:underline"
                  >
                    LinkedIn
                  </a>
                )}
                {phaedraProfile.website_url && (
                  <a 
                    href={phaedraProfile.website_url} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="text-sm text-gold hover:underline"
                  >
                    Website
                  </a>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default WeeklySpark;
