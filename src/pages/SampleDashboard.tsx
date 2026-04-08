import { Link } from "react-router-dom";
import { useState } from "react";
import { UniversalNavbar } from '@/components/layout/UniversalNavbar';
import Footer from "@/components/Footer";
import { DailyInspirationCards } from "@/components/dashboard/DailyInspirationCards";
import { TodaysMessage } from "@/components/dashboard/TodaysMessage";
import { Button } from "@/components/ui/button";
import { 
  Rocket, 
  Wallet, 
  Users, 
  Calendar, 
  GraduationCap, 
  Sparkles,
  Quote,
  MessageCircle,
  Lock,
  ArrowRight,
  Star,
  ChevronDown,
  ChevronUp,
  Check,
  Map,
  ShoppingBag,
  TrendingUp,
  Tv,
  User,
  Heart,
  Clock,
  Eye
} from "lucide-react";

type FeatureStatus = 'available' | 'preview' | 'coming-soon' | 'early-access' | 'in-development';

interface DashboardFeature {
  icon: React.ElementType;
  title: string;
  description: string;
  bgColor: string;
  iconBg: string;
  textColor: string;
  iconColor?: string;
  status: FeatureStatus;
  statusLabel?: string;
}

// Primary dashboard features (always visible) - reordered by importance/availability
const primaryDashboardFeatures: DashboardFeature[] = [
  {
    icon: Wallet,
    title: "Set Up My BANXX Wallet",
    description: "Your stored value account inside the ecosystem. View balance, transactions, and insights.",
    bgColor: "bg-[#1e3a5f]",
    iconBg: "bg-white/20",
    textColor: "text-white",
    status: 'available',
    statusLabel: "Available Now"
  },
  {
    icon: Calendar,
    title: "See What's Happening",
    description: "Browse the calendar, community events, and upcoming conversations.",
    bgColor: "bg-pink-500",
    iconBg: "bg-white/20",
    textColor: "text-white",
    status: 'available',
    statusLabel: "Available Now"
  },
  {
    icon: User,
    title: "Complete My Quick Check-In",
    description: "Tell us a little about you so we can personalize your experience.",
    bgColor: "bg-gradient-to-br from-teal-500 to-cyan-600",
    iconBg: "bg-white/20",
    textColor: "text-white",
    status: 'available',
    statusLabel: "Available Now"
  },
  {
    icon: Sparkles,
    title: "World Class Investor Network",
    description: "Access our curated network of VCs, angels, corporate venture, family offices, and impact investors.",
    bgColor: "bg-gradient-to-br from-blue-500 to-purple-600",
    iconBg: "bg-white/20",
    textColor: "text-white",
    status: 'early-access',
    statusLabel: "Early Access"
  },
  {
    icon: TrendingUp,
    title: "Ways to Earn",
    description: "Explore all the ways to grow your income — referrals, marketplace sales, hosting, and more.",
    bgColor: "bg-gradient-to-br from-amber-400 to-orange-500",
    iconBg: "bg-white/20",
    textColor: "text-white",
    status: 'early-access',
    statusLabel: "Early Access"
  },
  {
    icon: GraduationCap,
    title: "Explore ONE University",
    description: "Jump into ABRIDGE: 7 Colleges to Making the Impossible, Possible.",
    bgColor: "bg-gradient-to-br from-[hsl(30,90%,65%)] to-[hsl(25,85%,55%)]",
    iconBg: "bg-white/20",
    textColor: "text-white",
    status: 'preview',
    statusLabel: "Preview"
  },
  {
    icon: Map,
    title: "My ONE Blueprint",
    description: "Your personalized 12-month business strategy and learning tools.",
    bgColor: "bg-orange-500",
    iconBg: "bg-white/20",
    textColor: "text-white",
    status: 'preview',
    statusLabel: "Preview"
  },
  {
    icon: Tv,
    title: "Watch ONETV",
    description: "Live programming, expert interviews, and community-led shows.",
    bgColor: "bg-gradient-to-br from-amber-500 to-red-500",
    iconBg: "bg-white/20",
    textColor: "text-white",
    status: 'coming-soon',
    statusLabel: "Launching Spring 2026"
  },
  {
    icon: ShoppingBag,
    title: "List on ONEBOARD",
    description: "List your services, grow visibility, and sell inside the ecosystem.",
    bgColor: "bg-teal-500",
    iconBg: "bg-white/20",
    textColor: "text-white",
    status: 'coming-soon',
    statusLabel: "Launching Spring 2026"
  },
  {
    icon: Heart,
    title: "My Personal EA & Mentor",
    description: "Customize reminders, nudges and check-ins personalized to you.",
    bgColor: "bg-gradient-to-br from-rose-500 to-orange-500",
    iconBg: "bg-white/20",
    textColor: "text-white",
    status: 'preview',
    statusLabel: "Preview"
  },
  {
    icon: Rocket,
    title: "Let's Create Today!",
    description: "Jump into your current projects and start creating something amazing.",
    bgColor: "bg-orange-500",
    iconBg: "bg-white/20",
    textColor: "text-white",
    status: 'preview',
    statusLabel: "Preview"
  }
];

// De-emphasized features (Phase 2+) - shown smaller in "More" section
const futureFeatures: DashboardFeature[] = [
  {
    icon: Users,
    title: "Daily Matches",
    description: "Connect with matched mentors, collaborators, and opportunities.",
    bgColor: "bg-teal-500/70",
    iconBg: "bg-white/20",
    textColor: "text-white",
    status: 'in-development',
    statusLabel: "In Development"
  },
  {
    icon: Quote,
    title: "Motivation for Today",
    description: "Daily inspiration from community leaders and timeless wisdom.",
    bgColor: "bg-white",
    iconBg: "bg-orange-100",
    textColor: "text-gray-900",
    iconColor: "text-orange-500",
    status: 'preview',
    statusLabel: "Preview"
  },
  {
    icon: Users,
    title: "Meet Your AI Support Team",
    description: "Your personal AI agents are standing by to help you grow and strategize.",
    bgColor: "bg-gradient-to-br from-purple-500/70 to-fuchsia-600/70",
    iconBg: "bg-white/20",
    textColor: "text-white",
    status: 'early-access',
    statusLabel: "Early Access"
  },
  {
    icon: Rocket,
    title: "Projects in Development",
    description: "Explore the exciting projects we're building for the community.",
    bgColor: "bg-gradient-to-br from-teal-500/70 to-cyan-600/70",
    iconBg: "bg-white/20",
    textColor: "text-white",
    status: 'in-development',
    statusLabel: "In Development"
  },
  {
    icon: MessageCircle,
    title: "Something Else?",
    description: "Looking for something specific? We'll help you find exactly what you need.",
    bgColor: "bg-white",
    iconBg: "bg-orange-100",
    textColor: "text-gray-900",
    iconColor: "text-orange-500",
    status: 'available',
    statusLabel: "Available Now"
  }
];

// Status badge component
const StatusBadge = ({ status, label }: { status: FeatureStatus; label?: string }) => {
  const config = {
    'available': { bg: 'bg-green-500/90', icon: Check, text: label || 'Available Now' },
    'preview': { bg: 'bg-blue-500/90', icon: Eye, text: label || 'Preview' },
    'coming-soon': { bg: 'bg-amber-500/90', icon: Clock, text: label || 'Coming Soon' },
    'early-access': { bg: 'bg-purple-500/90', icon: Star, text: label || 'Early Access' },
    'in-development': { bg: 'bg-gray-500/90', icon: Rocket, text: label || 'In Development' }
  };
  
  const { bg, icon: Icon, text } = config[status];
  
  return (
    <div className={`flex items-center gap-1.5 ${bg} text-white px-3 py-1.5 rounded-full text-xs font-semibold`}>
      <Icon className="w-3 h-3" />
      {text}
    </div>
  );
};

const SampleDashboard = () => {
  const [showMore, setShowMore] = useState(false);
  
  return (
    <div className="min-h-screen bg-background">
      <UniversalNavbar />

      {/* Sticky Login Bar */}
      <div className="sticky top-[57px] z-40 bg-gradient-to-r from-orange-500 to-orange-600 text-white py-2.5 px-4 shadow-md">
        <div className="container mx-auto flex items-center justify-between gap-4">
          <p className="font-body text-sm md:text-base">
            <span className="hidden sm:inline">Already a member? </span>
            <span className="font-semibold">Sign in to access your dashboard</span>
          </p>
          <Link to="/auth">
            <Button size="sm" className="bg-white text-orange-600 hover:bg-orange-50 font-semibold gap-2 shrink-0">
              Login Now
              <ArrowRight className="w-4 h-4" />
            </Button>
          </Link>
        </div>
      </div>

      {/* Hero Section */}
      <section className="pt-20 pb-12 px-4 md:px-8">
        <div className="max-w-5xl mx-auto space-y-4">
          <h1 className="font-montserrat text-5xl md:text-6xl lg:text-7xl font-bold text-gradient-gold leading-tight mb-4">
            Your Personal <span className="text-primary">ONELOVE</span> Dashboard
          </h1>

          <p className="text-lg text-muted-foreground">
            A preview of your private space to explore tools, education, community, and opportunities—at your own pace.
          </p>
        </div>
      </section>

      {/* Soft Pink Ombre Background */}
      <div className="min-h-screen" style={{ background: 'linear-gradient(180deg, #fdf2f0 0%, #fdddd0 100%)' }}>

        {/* Welcome Orientation Box - NEW */}
        <section className="px-4 pb-8">
          <div className="container mx-auto max-w-4xl">
            <div className="bg-white border border-orange-200 rounded-2xl p-6 md:p-8 shadow-sm">
              <h2 className="font-heading text-xl md:text-2xl font-bold text-gray-900 mb-4">
                Welcome — here's how to explore EBW.ONE today
              </h2>
              
              <p className="font-body text-gray-700 mb-6">
                You're early — and that's a good thing.<br />
                Right now, EBW.ONE is in a <strong>Discover · Connect · Prepare</strong> phase.
              </p>
              
              <div className="space-y-4 mb-6">
                <p className="font-body text-gray-800 font-semibold">Here are 3 easy things you can do today:</p>
                
                <div className="flex items-start gap-3">
                  <span className="bg-orange-500 text-white text-sm font-bold w-6 h-6 rounded-full flex items-center justify-center shrink-0">1</span>
                  <div>
                    <p className="font-body text-gray-800 font-medium">Tell us a little about you</p>
                    <p className="font-body text-gray-600 text-sm">
                      Complete your quick check-in so we can personalize your experience.{" "}
                      <Link to="/assessment/lite" className="text-orange-500 hover:underline font-medium">
                        Click here →
                      </Link>
                    </p>
                  </div>
                </div>
                
                <div className="flex items-start gap-3">
                  <span className="bg-orange-500 text-white text-sm font-bold w-6 h-6 rounded-full flex items-center justify-center shrink-0">2</span>
                  <div>
                    <p className="font-body text-gray-800 font-medium">Set up your BANXX wallet</p>
                    <p className="font-body text-gray-600 text-sm">This gives you access to stored value you can use inside the ecosystem. Inside you will also have an invitation code to share with others to join. Every time you share, you have the opportunity to earn BANXX and cash! Setting up your wallet is an automatic invitation with directions at the end of finishing #1.{" "}
                      <Link to="/assessment/lite" className="text-orange-500 hover:underline font-medium">
                        Click here →
                      </Link>
                    </p>
                  </div>
                </div>
                
                <div className="flex items-start gap-3">
                  <span className="bg-orange-500 text-white text-sm font-bold w-6 h-6 rounded-full flex items-center justify-center shrink-0">3</span>
                  <div>
                    <p className="font-body text-gray-800 font-medium">Explore what's happening</p>
                    <p className="font-body text-gray-600 text-sm">Browse the calendar, community, and upcoming conversations.</p>
                  </div>
                </div>
              </div>
              
              <p className="font-body text-gray-500 text-sm italic">
                You don't need to do everything. Nothing here is required.
              </p>
            </div>
          </div>
        </section>

        {/* Updated Orange Box Callout */}
        <section className="px-4 pb-12">
          <div className="container mx-auto max-w-4xl">
            <div className="bg-orange-500/10 border border-orange-300 rounded-2xl p-6 md:p-8 text-center">
              <p className="font-body text-gray-800 text-lg mb-4">
                When you activate your ONE Signal, you gain access to your personal dashboard and early previews of what's coming inside the ONE Network.
              </p>
              <p className="font-body text-gray-700 font-semibold mb-2">
                Get started for FREE. Pay only as you go.
              </p>
              <p className="font-body text-gray-600 text-sm">
                You decide how deeply you engage, and when.
              </p>
            </div>
          </div>
        </section>

        {/* Daily Inspiration + Claire Check-In */}
        <section className="px-4 pb-8">
          <div className="container mx-auto max-w-4xl space-y-6">
            <DailyInspirationCards />
            <TodaysMessage userId="" />
          </div>
        </section>

        {/* Feature Preview Grid */}
        <section id="membership-benefits" className="px-4 pb-8">
          <div className="container mx-auto max-w-6xl">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {primaryDashboardFeatures.map((feature, index) => (
                <div 
                  key={index}
                  className={`relative ${feature.bgColor} rounded-2xl p-6 shadow-lg overflow-hidden group`}
                >
                  <div className={`${feature.iconBg} w-12 h-12 rounded-xl flex items-center justify-center mb-4`}>
                    <feature.icon className={`w-6 h-6 ${feature.iconColor || 'text-white'}`} />
                  </div>
                  <h3 className={`font-heading text-lg font-bold mb-2 ${feature.textColor}`}>
                    {feature.title}
                  </h3>
                  <p className={`font-body text-sm ${feature.textColor} opacity-80 mb-4`}>
                    {feature.description}
                  </p>
                  
                  {/* Status-based overlay */}
                  <div className="absolute inset-0 backdrop-blur-[2px] bg-black/20 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity rounded-2xl">
                    <StatusBadge status={feature.status} label={feature.statusLabel} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ONETV & ONEBOARD Highlight */}
        <section className="px-4 pb-8">
          <div className="container mx-auto max-w-4xl">
            <p className="text-center text-sm text-gray-600 mb-4">
              <strong>ONETV</strong> and <strong>ONEBOARD</strong> are launching Spring 2026.{" "}
              <Link to="/assessment/lite" className="text-orange-500 hover:underline">
                Join now to be notified when they open.
              </Link>
            </p>
          </div>
        </section>

        {/* More Resources Toggle */}
        <section className="px-4 pb-4">
          <div className="container mx-auto max-w-6xl">
            <button
              onClick={() => setShowMore(!showMore)}
              className="w-full flex items-center justify-center gap-2 py-3 px-6 rounded-xl bg-white/50 hover:bg-white/70 transition-colors text-gray-600 hover:text-gray-900"
            >
              <span className="font-medium">{showMore ? 'Show Less' : 'Coming Later (Phase 2+)'}</span>
              {showMore ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
            </button>
          </div>
        </section>

        {/* Future Features Grid (Collapsible) - De-emphasized */}
        {showMore && (
          <section className="px-4 pb-16 animate-fade-in">
            <div className="container mx-auto max-w-6xl">
              <p className="text-center text-sm text-gray-500 mb-6">
                These features are in development and will be available in future phases.
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {futureFeatures.map((feature, index) => (
                  <div 
                    key={index}
                    className={`relative ${feature.bgColor} rounded-2xl p-5 shadow-md overflow-hidden group opacity-80`}
                  >
                    <div className={`${feature.iconBg} w-10 h-10 rounded-lg flex items-center justify-center mb-3`}>
                      <feature.icon className={`w-5 h-5 ${feature.iconColor || 'text-white'}`} />
                    </div>
                    <h3 className={`font-heading text-base font-bold mb-1 ${feature.textColor}`}>
                      {feature.title}
                    </h3>
                    <p className={`font-body text-xs ${feature.textColor} opacity-80 mb-3`}>
                      {feature.description}
                    </p>
                    
                    {/* Status-based overlay */}
                    <div className="absolute inset-0 backdrop-blur-[2px] bg-black/20 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity rounded-2xl">
                      <StatusBadge status={feature.status} label={feature.statusLabel} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Social Proof Section */}
        <section className="px-4 pb-16">
          <div className="container mx-auto max-w-3xl">
            <div className="bg-white rounded-3xl shadow-xl p-8 md:p-12 text-center">
              <div className="flex justify-center gap-1 mb-4">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-6 h-6 fill-orange-400 text-orange-400" />
                ))}
              </div>
              
              <h2 className="font-heading text-2xl md:text-3xl font-bold text-gray-900 mb-4">
                Our vision: A Billion Leaders+ from Around the Globe.
              </h2>
              
              <p className="font-body text-gray-600 mb-8">
                Building projects, earning BANXX credits, connecting with mentors, and unlocking opportunities 
                that were previously invisible. Join us!
              </p>
              
              <Link to="/assessment/lite">
                <Button size="lg" className="bg-orange-500 hover:bg-orange-600 text-white gap-2 mb-4">
                  Create My ONE Signal
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
              
              <p className="text-sm text-gray-500">
                Already a member?{" "}
                <Link to="/auth" className="text-orange-500 hover:underline font-semibold">
                  Login here
                </Link>
              </p>
            </div>
          </div>
        </section>

        {/* What's Waiting Section - Simplified */}
        <section className="px-4 pb-16">
          <div className="container mx-auto max-w-4xl">
            <h2 className="font-heading text-3xl md:text-4xl font-bold text-center text-gray-900 mb-12">
              What's waiting for you inside
            </h2>
            
            <div className="space-y-6">
              <div className="bg-white rounded-2xl p-6 md:p-8 shadow-lg">
                <div className="flex items-start gap-4">
                  <div className="bg-[#1e3a5f] w-12 h-12 rounded-xl flex items-center justify-center shrink-0">
                    <Wallet className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h3 className="font-heading text-xl font-bold text-gray-900 mb-2">Your BANXX Account</h3>
                    <p className="font-body text-gray-600">
                      Watch your credits grow as you create value. Every connection, collaboration, and contribution 
                      adds to your wealth—without spending a dime.
                    </p>
                  </div>
                </div>
              </div>
              
              <div className="bg-white rounded-2xl p-6 md:p-8 shadow-lg">
                <div className="flex items-start gap-4">
                  <div className="bg-orange-500 w-12 h-12 rounded-xl flex items-center justify-center shrink-0">
                    <Sparkles className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h3 className="font-heading text-xl font-bold text-gray-900 mb-2">Mentor IV</h3>
                    <p className="font-body text-gray-600">
                      Your personal AI mentor, available 24/7. Get guidance on your projects, connections, 
                      and growth journey—tailored specifically to you.
                    </p>
                  </div>
                </div>
              </div>
              
              <div className="bg-white rounded-2xl p-6 md:p-8 shadow-lg">
                <div className="flex items-start gap-4">
                  <div className="bg-teal-500 w-12 h-12 rounded-xl flex items-center justify-center shrink-0">
                    <Calendar className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h3 className="font-heading text-xl font-bold text-gray-900 mb-2">Community & Events</h3>
                    <p className="font-body text-gray-600">
                      Browse upcoming conversations, workshops, and community gatherings. 
                      Engage at your own pace.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Simplified Activation Section */}
        <section className="px-4 pb-16">
          <div className="container mx-auto max-w-4xl">
            <div className="bg-gradient-to-br from-orange-50 to-orange-100 rounded-3xl p-8 md:p-12">
              <h2 className="font-heading text-2xl md:text-3xl font-bold text-gray-900 mb-8 text-center">
                Here's what begins when you activate:
              </h2>
              
              <div className="space-y-4 mb-8">
                <div className="flex items-start gap-3">
                  <Check className="w-6 h-6 text-orange-500 shrink-0 mt-0.5" />
                  <p className="font-body text-gray-700">
                    <strong>Your personal dashboard</strong> – your private space to connect, learn, and explore
                  </p>
                </div>
                <div className="flex items-start gap-3">
                  <Check className="w-6 h-6 text-orange-500 shrink-0 mt-0.5" />
                  <p className="font-body text-gray-700">
                    <strong>Your BANXX wallet</strong> – start earning credits right away as you engage
                  </p>
                </div>
                <div className="flex items-start gap-3">
                  <Check className="w-6 h-6 text-orange-500 shrink-0 mt-0.5" />
                  <p className="font-body text-gray-700">
                    <strong>Your unique invitation code</strong> – invite others and earn 20% commissions
                  </p>
                </div>
                <div className="flex items-start gap-3">
                  <Check className="w-6 h-6 text-orange-500 shrink-0 mt-0.5" />
                  <p className="font-body text-gray-700">
                    <strong>Early previews</strong> – see what's coming before it launches
                  </p>
                </div>
              </div>
              
              <div className="text-center">
                <p className="font-body text-gray-600 mb-6">
                  Nothing is required. Everything is optional.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Final CTA */}
        <section className="px-4 pb-12">
          <div className="container mx-auto max-w-2xl text-center">
            <h2 className="font-heading text-3xl md:text-4xl font-bold text-gray-900 mb-8">
              Ready to explore?
            </h2>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center mb-8">
              <Link to="/assessment/lite">
                <Button size="lg" className="bg-orange-500 hover:bg-orange-600 text-white gap-2 w-full sm:w-auto">
                  Create My ONE Signal
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
            </div>
            
            <p className="text-sm text-gray-500">
              Already a member?{" "}
              <Link to="/auth" className="text-orange-500 hover:underline font-semibold">
                Login here
              </Link>
            </p>
          </div>
        </section>

        {/* Early Stage Footer Note */}
        <section className="px-4 pb-8">
          <div className="container mx-auto max-w-2xl text-center">
            <p className="text-xs text-gray-400 italic">
              We're actively improving performance and rolling out new features in stages. Thank you for being early.
            </p>
          </div>
        </section>

        <Footer variant="dark" />
      </div>
    </div>
  );
};

export default SampleDashboard;
