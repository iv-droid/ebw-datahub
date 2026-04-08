import { useState } from "react";
import bridgeHeroImage from "@/assets/bridge-journey-hero.jpg";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Sparkles, 
  Heart, 
  Gift, 
  User, 
  Target, 
  Crown, 
  Infinity,
  Bot,
  Users,
  ArrowRight,
  ChevronDown,
  Check,
  Zap,
  Info
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { useNavigate, Link } from "react-router-dom";
import { UniversalNavbar } from '@/components/layout/UniversalNavbar';
import Footer from "@/components/Footer";
import { useEmbedMode } from '@/hooks/useEmbedMode';

interface JourneyStep {
  letter: string;
  name: string;
  tagline: string;
  color: string;
  bgGradient: string;
  textColor: string;
  icon: React.ElementType;
  badgeColor: string;
  description: string;
  features: string[];
  ivSupport: string;
  agentHelpers: string[];
}

// Canonical badge assets from Hub
const BADGE_BASE_URL = 'https://hub.ebw.one/badges';

const journeySteps: JourneyStep[] = [
  {
    letter: "A",
    name: "ASK",
    tagline: "Ready to unlock your fullest potential?!",
    color: "from-white to-gray-100",
    bgGradient: "bg-gradient-to-b from-white to-gray-50",
    textColor: "text-gray-800",
    icon: Sparkles,
    badgeColor: "white",
    description: "Welcome! Ready to unlock your fullest potential?! Start by getting registered, active & listed. Create your ONE Signal—your personalized beacon in our ecosystem.",
    features: [
      "Complete your Lite Assessment to establish your baseline",
      "Create your ONE Signal that broadcasts your unique value",
      "Define your 12-month and 5-year goals",
      "Identify what support you need most"
    ],
    ivSupport: "IV helps you articulate your vision clearly and ensures your Signal reaches the right people.",
    agentHelpers: ["Alexandra for onboarding guidance", "Claire for goal clarity"]
  },
  {
    letter: "B",
    name: "BELIEVE",
    tagline: "CORE Foundational Lessons to bring CLARITY, CONFIDENCE & KNOW-HOW",
    color: "from-orange-400 to-orange-500",
    bgGradient: "bg-gradient-to-b from-orange-50 to-orange-100",
    textColor: "text-orange-900",
    icon: Heart,
    badgeColor: "orange",
    description: "You got this! CORE Foundational Lessons to bring CLARITY, CONFIDENCE & KNOW-HOW to grow. Strengthen your foundation with mentors, accountability groups, and community.",
    features: [
      "Join accountability groups with like-minded entrepreneurs",
      "Access structured learning paths tailored to your stage",
      "Connect with mentors who've walked your path",
      "Build your support network within the community"
    ],
    ivSupport: "IV connects you with the right groups and resources based on your unique profile and goals.",
    agentHelpers: ["Alexandra to Build & Maximize Your Profile", "Pam for accountability", "Mentor IV for guidance"]
  },
  {
    letter: "R",
    name: "RECEIVE",
    tagline: "5-Figures a Month — This 12 week Accelerator shows you how",
    color: "from-yellow-400 to-yellow-500",
    bgGradient: "bg-gradient-to-b from-yellow-50 to-amber-100",
    textColor: "text-yellow-900",
    icon: Gift,
    badgeColor: "yellow",
    description: "Less than 12% of women get over $100K USD in annual revenue. This 12 week Accelerator shows you how. Unlock the full power of the ecosystem—tools, connections, and opportunities.",
    features: [
      "Unlock premium features and advanced assessments",
      "Gain access to exclusive events and masterclasses",
      "Start earning BANXX credits for your contributions",
      "Get priority matching with investors and partners"
    ],
    ivSupport: "IV ensures you're maximizing every benefit of your membership and guides you to hidden opportunities.",
    agentHelpers: ["Sheryl for Operations", "Amber for financial planning", "Alexandra for opportunity discovery"]
  },
  {
    letter: "I",
    name: "I AM",
    tagline: "$1M Mindset & Story — Say YES to your million-dollar idea",
    color: "from-green-400 to-green-500",
    bgGradient: "bg-gradient-to-b from-green-50 to-emerald-100",
    textColor: "text-green-900",
    icon: User,
    badgeColor: "green",
    description: "Are you ready to say YES to your million-dollar idea?! Get your mindset, story & your plan ready. Crystallize your personal brand and unique market position.",
    features: [
      "Complete your full ONE Blueprint assessment",
      "Build your comprehensive professional profile",
      "Define your leadership philosophy and values",
      "Establish your expertise and thought leadership"
    ],
    ivSupport: "IV helps you craft a compelling narrative that resonates with investors, partners, and customers.",
    agentHelpers: ["Oprah for Communicating Your Brand", "Claire for self-discovery", "Pam for brand consistency"]
  },
  {
    letter: "D",
    name: "DO",
    tagline: "Deal Maker U. — Deep dive into The Deal Maker Mindset",
    color: "from-blue-400 to-blue-500",
    bgGradient: "bg-gradient-to-b from-blue-50 to-sky-100",
    textColor: "text-blue-900",
    icon: Target,
    badgeColor: "teal",
    description: "Deep dive into The Deal Maker Mindset as you prep to and/or already are over that $1M annual mark. Execute with AI-powered tools and a community that holds you accountable.",
    features: [
      "Access AI-powered financial modeling and projections",
      "Track KPIs and milestones on your personalized dashboard",
      "Get weekly check-ins and progress accountability",
      "Execute fundraising strategies with expert guidance"
    ],
    ivSupport: "IV monitors your progress, celebrates wins, and course-corrects when needed to keep you on track.",
    agentHelpers: ["Amber for CFO-level insights", "Claire for task management"]
  },
  {
    letter: "G",
    name: "GIVE",
    tagline: "BDFC & Agency — Investor pitch sessions happen here",
    color: "from-purple-400 to-purple-500",
    bgGradient: "bg-gradient-to-b from-purple-50 to-violet-100",
    textColor: "text-purple-900",
    icon: Crown,
    badgeColor: "purple",
    description: "The Billion Dollar Funders Circle Accelerator and investor pitch sessions happen here. Become a mentor, leader, and force multiplier in the ecosystem.",
    features: [
      "Mentor emerging entrepreneurs in your expertise area",
      "Lead mastermind groups and community circles",
      "Contribute to the knowledge base and earn rewards",
      "Become an Ambassador and expand your influence"
    ],
    ivSupport: "IV matches you with mentees and leadership opportunities aligned with your strengths.",
    agentHelpers: ["Warren for Investments", "Alexandra for community engagement", "Pam for leadership development"]
  },
  {
    letter: "E",
    name: "EVERMORE",
    tagline: "Legacy & Impact — For leaders over $10M or with a successful exit",
    color: "from-gray-800 to-black",
    bgGradient: "bg-gradient-to-b from-gray-100 to-gray-200",
    textColor: "text-gray-900",
    icon: Infinity,
    badgeColor: "black",
    description: "Reserved for leaders/investors who are over $10M AND/OR had a successful exit & now giving back. Shape industries, create generational wealth, and leave an indelible mark.",
    features: [
      "Access to exclusive investor networks and deal flow",
      "White-glove concierge support for complex needs",
      "Board and advisory opportunities",
      "Legacy planning and wealth preservation strategies"
    ],
    ivSupport: "IV orchestrates your entire ecosystem of support, ensuring you have everything you need at your fingertips.",
    agentHelpers: ["Melinda for Impact & Legacy", "Full Dream Team at your service", "Priority access to all specialists"]
  }
];

const ABridgeJourneyPage = () => {
  const [selectedStep, setSelectedStep] = useState<number | null>(null);
  const [hoveredStep, setHoveredStep] = useState<number | null>(null);
  const navigate = useNavigate();
  const isEmbed = useEmbedMode();

  return (
    <div className="min-h-screen bg-background">
      {!isEmbed && <UniversalNavbar />}
      
      {/* Hero Section with Background Image */}
      <section className="relative pt-24 pb-20 min-h-[60vh] flex items-center">
        {/* Background Image */}
        <div 
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{ backgroundImage: `url(${bridgeHeroImage})` }}
        >
          <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/30 to-background" />
        </div>
        
        {/* Content */}
        <div className="container mx-auto px-4 max-w-5xl relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center"
          >
            <h1 className="font-montserrat text-5xl md:text-6xl lg:text-7xl font-bold text-white drop-shadow-lg leading-tight mb-4">
              Welcome to ONE U.
            </h1>
            <p className="text-lg md:text-xl text-white/90 max-w-3xl mx-auto drop-shadow-md mb-6">
              7 Steps— 7 Colleges— that make up A BRIDGE inside ONE University. A BRIDGE is meant to Meet You Where You Are & Help You Go and Grow as Far as You Choose. Your personalized concierge experience—guided every step of the way by IV, your AI orchestrator, and our Dream Team of specialist agents.
            </p>
            
            {/* Founder's Personal Note - Collapsible */}
            <Collapsible className="max-w-3xl mx-auto">
              <CollapsibleTrigger className="inline-flex items-center gap-2 px-5 py-2.5 bg-white/20 backdrop-blur-sm border border-white/30 rounded-full text-white text-sm md:text-base font-medium hover:bg-white/30 transition-all cursor-pointer group">
                <Heart className="w-4 h-4 text-red-300" />
                <span>A personal note from our Founder & CEO for you about A BRIDGE</span>
                <ChevronDown className="w-4 h-4 transition-transform group-data-[state=open]:rotate-180" />
              </CollapsibleTrigger>
              <CollapsibleContent className="mt-4">
                <div className="bg-white/95 backdrop-blur-sm rounded-2xl p-6 text-left shadow-xl border border-white/20">
                  <p className="text-foreground text-sm md:text-base leading-relaxed mb-4">
                    I've used this exact system to build seven $1M+ businesses, including two over $10M and one over $100M—across industries where I initially had little to no experience. It's the system that took me from broke to millions; from raising capital for the first time, to landing my show on CNBC; from becoming the first-ever Entrepreneur in Residence at Dell, to shaping policy initiatives that help entrepreneurs and innovators thrive across tech, finance, media, healthcare, data, and AI—ultimately leading to the EBW Worldwide you see today.
                  </p>
                  <p className="text-foreground text-sm md:text-base leading-relaxed mb-4">
                    The BRIDGE (and your ONE Badge) is a patent-pending, 7-step methodology delivered through virtual and live experiences, with built-in guidance at every stage—acting as your co-pilot as you build the world you're creating.
                  </p>
                  <p className="text-foreground text-sm md:text-base leading-relaxed mb-4">
                    This is your personalized concierge experience, guided every step of the way by IV, your AI orchestrator (me, in virtual form), and our Dream Team of specialist agents. Finally, a place where you can say YES (!) to yourself and your goals (when it is so easy for the world to say no). A safe and proven pathway to say YES to YOU as you choose to "Be The ONE" and go Make Your Impossible, Possible. The world needs your brilliance. Together we will create the impact, legacy and wealth you envision! Thank you for allowing me and us to be on this journey with you.
                  </p>
                  <p className="text-right text-sm font-medium text-primary">
                    Made with ❤️ for all of you from me — IV
                  </p>
                </div>
              </CollapsibleContent>
            </Collapsible>

             <p className="mt-4 text-xs md:text-sm text-primary-foreground/90 max-w-3xl mx-auto drop-shadow-md">
               ONE University is the learning home of the EBW ecosystem. The EBW Foundation stewards its curriculum.
             </p>
          </motion.div>
        </div>
      </section>

      {/* Black Badge Banner */}
      <div className="bg-black py-6 px-4">
        <div className="max-w-5xl mx-auto flex items-center justify-between gap-6 flex-wrap">
          <div className="flex items-center gap-6">
            <div className="w-20 h-20 flex-shrink-0">
              <img 
                src="https://hub.ebw.one/badges/black.png" 
                alt="Black Badge"
                className="w-full h-full object-contain"
              />
            </div>
            <div>
              <p className="text-white text-2xl font-bold">
                Earn The Ultimate Access Badge.
              </p>
              <Link to="/signals" className="text-sm text-white/70 hover:text-white underline underline-offset-2 transition-colors">
                Learn more about the ONE Badge & Signal →
              </Link>
            </div>
          </div>
          <Button 
            className="bg-white text-black hover:bg-white/90 font-semibold px-6 py-3 text-base"
            onClick={() => navigate('/pricing')}
          >
            Start the Journey of a Lifetime for FREE today.
          </Button>
        </div>
      </div>

      {/* Interactive Planks Section */}
      <section className="py-16 bg-secondary/20">
        <div className="container mx-auto px-4 max-w-7xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="max-w-4xl mx-auto mb-6 px-4"
          >
            <div className="bg-white/80 border border-primary/20 rounded-2xl p-4 md:p-6 shadow-sm">
              <Collapsible>
                <div className="text-center">
                  <h2 className="text-xl md:text-2xl font-display font-bold text-foreground mb-1">
                    Click Any Step to Explore Your Journey
                  </h2>
                  <p className="text-muted-foreground text-sm md:text-base mb-2">
                    Each step represents a distinct level of development and expertise.
                  </p>
                  <CollapsibleTrigger className="inline-flex items-center gap-1 text-primary text-sm hover:underline cursor-pointer">
                    <span>Learn more</span>
                    <ChevronDown className="w-4 h-4" />
                  </CollapsibleTrigger>
                </div>
                <CollapsibleContent className="mt-4 pt-4 border-t border-primary/10">
                  <div className="space-y-4 text-muted-foreground text-sm md:text-base leading-relaxed">
                    <p>
                      There is no right or wrong place to be—only alignment with opportunities that fit the business you are building today, while supporting where you ultimately want to go.
                    </p>
                    <p>
                      When you onboard using your <span className="font-semibold text-primary">ONE Signal</span>, we gain an initial understanding of your current position and your aspirations, allowing us to personalize relevant opportunities and resources for you.
                    </p>
                    <p>
                      When you complete the <span className="font-semibold text-primary">Full Assessment</span> and receive your <span className="font-semibold text-primary">ONE Blueprint</span>, we go deeper. This is a comprehensive, strategic dive designed to deliver a customized plan, clear pathway, and ongoing support—helping you accelerate progress and more fully achieve your growth and/or scale goals.
                    </p>
                  </div>
                </CollapsibleContent>
              </Collapsible>
            </div>
          </motion.div>

          {/* The Bridge Visualization */}
          <div className="flex justify-center items-end gap-3 md:gap-6 mb-8 px-4">
            {journeySteps.map((step, index) => {
              const Icon = step.icon;
              const isSelected = selectedStep === index;
              const isHovered = hoveredStep === index;
              const isActive = isSelected || isHovered;
              const height = 180 + (index * 35); // Progressive height
              
              return (
                <motion.button
                  key={step.letter}
                  initial={{ opacity: 0, y: 50 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  onMouseEnter={() => setHoveredStep(index)}
                  onMouseLeave={() => setHoveredStep(null)}
                  onClick={() => setSelectedStep(isSelected ? null : index)}
                  className={`relative flex flex-col items-center justify-center rounded-lg transition-all duration-300 cursor-pointer
                    border-2 ${isActive ? 'border-primary shadow-lg shadow-primary/20' : 'border-primary/40'}
                    ${isActive ? 'transform -translate-y-2 scale-105' : 'hover:border-primary/70'}
                  `}
                  style={{ 
                    height: `${height}px`,
                    width: 'clamp(60px, 14vw, 120px)',
                    background: isActive 
                      ? 'linear-gradient(to bottom, rgba(249, 115, 22, 0.15), rgba(249, 115, 22, 0.25))'
                      : 'linear-gradient(to bottom, rgba(249, 115, 22, 0.05), rgba(249, 115, 22, 0.12))'
                  }}
                >
                  {/* Letter Badge */}
                  <div className={`absolute -top-4 w-8 h-8 md:w-10 md:h-10 rounded-full flex items-center justify-center font-bold text-sm md:text-lg shadow-md transition-all duration-300
                    ${isActive 
                      ? 'bg-primary text-white scale-110' 
                      : 'bg-white text-gray-700 border-2 border-primary/30'
                    }
                  `}>
                    {step.letter}
                  </div>
                  
                  {/* Icon */}
                  <div className={`mb-3 transition-all duration-300 ${isActive ? 'scale-110' : ''}`}>
                    <Icon className={`w-6 h-6 md:w-10 md:h-10 transition-colors duration-300 ${isActive ? 'text-primary' : 'text-gray-500'}`} />
                  </div>
                  
                  {/* Name */}
                  <span className={`text-xs md:text-sm font-semibold text-center px-1 transition-colors duration-300 ${isActive ? 'text-primary' : 'text-gray-600'}`}>
                    {step.name}
                  </span>

                  {/* Selection Indicator */}
                  <AnimatePresence>
                    {isSelected && (
                      <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        exit={{ scale: 0 }}
                        className="absolute -bottom-4 w-8 h-8 bg-primary rounded-full flex items-center justify-center shadow-lg"
                      >
                        <ChevronDown className="w-5 h-5 text-white" />
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.button>
              );
            })}
          </div>

          {/* Stage & ARR Milestone Arrows */}
          <div className="max-w-7xl mx-auto mb-6 px-4 space-y-2">
            {/* Row -1: Company Distribution Arrows */}
            <div className="relative flex h-8">
              {/* ~85% - Level 1 through mid-3 (2.5/7 width) */}
              <div className="flex items-center" style={{ width: 'calc(2.5 * 100% / 7)' }}>
                <div className="w-full flex items-center">
                  <div className="w-0 h-0 border-t-[5px] border-t-transparent border-b-[5px] border-b-transparent border-r-[6px] border-r-muted-foreground/50"></div>
                  <div className="flex-1 h-[2px] bg-muted-foreground/50"></div>
                  <span className="px-2 text-[9px] md:text-[10px] text-muted-foreground whitespace-nowrap">~85% of companies here</span>
                  <div className="flex-1 h-[2px] bg-muted-foreground/50"></div>
                  <div className="w-0 h-0 border-t-[5px] border-t-transparent border-b-[5px] border-b-transparent border-l-[6px] border-l-muted-foreground/50"></div>
                </div>
              </div>
              
              {/* ~12% - mid-3 through end of 4 (1.5/7 width) */}
              <div className="flex items-center" style={{ width: 'calc(1.5 * 100% / 7)' }}>
                <div className="w-full flex items-center">
                  <div className="w-0 h-0 border-t-[5px] border-t-transparent border-b-[5px] border-b-transparent border-r-[6px] border-r-muted-foreground/50"></div>
                  <div className="flex-1 h-[2px] bg-muted-foreground/50"></div>
                  <span className="px-1 text-[9px] md:text-[10px] text-muted-foreground whitespace-nowrap">~12%</span>
                  <div className="flex-1 h-[2px] bg-muted-foreground/50"></div>
                  <div className="w-0 h-0 border-t-[5px] border-t-transparent border-b-[5px] border-b-transparent border-l-[6px] border-l-muted-foreground/50"></div>
                </div>
              </div>
              
              {/* ~3% - Level 5 through end of 6 (2/7 width) */}
              <div className="flex items-center" style={{ width: 'calc(2 * 100% / 7)' }}>
                <div className="w-full flex items-center">
                  <div className="w-0 h-0 border-t-[5px] border-t-transparent border-b-[5px] border-b-transparent border-r-[6px] border-r-muted-foreground/50"></div>
                  <div className="flex-1 h-[2px] bg-muted-foreground/50"></div>
                  <span className="px-1 text-[9px] md:text-[10px] text-muted-foreground whitespace-nowrap">~3%</span>
                  <div className="flex-1 h-[2px] bg-muted-foreground/50"></div>
                  <div className="w-0 h-0 border-t-[5px] border-t-transparent border-b-[5px] border-b-transparent border-l-[6px] border-l-muted-foreground/50"></div>
                </div>
              </div>
              
              {/* ~.003% - Level 7 (1/7 width) */}
              <div className="flex items-center" style={{ width: 'calc(1 * 100% / 7)' }}>
                <div className="w-full flex items-center">
                  <div className="w-0 h-0 border-t-[4px] border-t-transparent border-b-[4px] border-b-transparent border-r-[5px] border-r-muted-foreground/50"></div>
                  <div className="flex-1 h-[2px] bg-muted-foreground/50"></div>
                  <span className="px-1 text-[8px] md:text-[9px] text-muted-foreground whitespace-nowrap">~.003%</span>
                  <div className="flex-1 h-[2px] bg-muted-foreground/50"></div>
                  <div className="w-0 h-0 border-t-[4px] border-t-transparent border-b-[4px] border-b-transparent border-l-[5px] border-l-muted-foreground/50"></div>
                </div>
              </div>
            </div>

            {/* Row 0: START, GROW, SCALE pills */}
            <div className="relative flex h-7 gap-1">
              {/* START - Levels 1-2 (2/7 of width) */}
              <div className="flex items-center" style={{ width: 'calc(2 * 100% / 7)' }}>
                <span className="w-full text-center py-1 text-[10px] md:text-xs font-bold bg-white border border-orange-300 rounded-full text-primary uppercase tracking-wide shadow-sm">
                  Start
                </span>
              </div>
              
              {/* GROW - Levels 3 to mid-4 (1.5/7 of width) */}
              <div className="flex items-center" style={{ width: 'calc(1.5 * 100% / 7)' }}>
                <span className="w-full text-center py-1 text-[10px] md:text-xs font-bold bg-white border border-orange-300 rounded-full text-primary uppercase tracking-wide shadow-sm">
                  Grow
                </span>
              </div>
              
              {/* SCALE - mid-4 through end of 7 (3.5/7 of width) */}
              <div className="flex items-center" style={{ width: 'calc(3.5 * 100% / 7)' }}>
                <span className="w-full text-center py-1 text-[10px] md:text-xs font-bold bg-white border border-orange-300 rounded-full text-primary uppercase tracking-wide shadow-sm">
                  Scale
                </span>
              </div>
            </div>

            {/* Row 1: Typically Under $1M ARR and Typically Over $1M ARR */}
            <div className="relative flex h-8">
              {/* Typically Under $1M ARR - Levels 1 to mid-4 (spans ~3.5 planks out of 7) */}
              <div className="flex items-center" style={{ width: '50%' }}>
                <div className="relative w-full flex items-center justify-center">
                  {/* Arrow line */}
                  <div className="absolute inset-y-0 left-4 right-4 flex items-center">
                    <div className="w-full h-0.5 bg-gradient-to-r from-primary via-primary/70 to-primary" />
                  </div>
                  {/* Left arrow head */}
                  <div className="absolute left-1 w-0 h-0 border-t-[5px] border-t-transparent border-b-[5px] border-b-transparent border-r-[8px] border-r-primary" />
                  {/* Right arrow head */}
                  <div className="absolute right-1 w-0 h-0 border-t-[5px] border-t-transparent border-b-[5px] border-b-transparent border-l-[8px] border-l-primary" />
                  {/* Label */}
                  <span className="relative z-10 px-3 py-1 text-[10px] md:text-xs font-medium bg-orange-50 border border-primary/30 rounded-full text-primary whitespace-nowrap shadow-sm">
                    Typically under $1M ARR
                  </span>
                </div>
              </div>
              
              {/* Typically Over $1M ARR - mid-4 to end of 7 (spans ~3.5 planks) */}
              <div className="flex items-center" style={{ width: '50%' }}>
                <div className="relative w-full flex items-center justify-center">
                  {/* Arrow line */}
                  <div className="absolute inset-y-0 left-4 right-4 flex items-center">
                    <div className="w-full h-0.5 bg-gradient-to-r from-blue-500 via-blue-400 to-blue-500" />
                  </div>
                  {/* Left arrow head */}
                  <div className="absolute left-1 w-0 h-0 border-t-[5px] border-t-transparent border-b-[5px] border-b-transparent border-r-[8px] border-r-blue-500" />
                  {/* Right arrow head */}
                  <div className="absolute right-1 w-0 h-0 border-t-[5px] border-t-transparent border-b-[5px] border-b-transparent border-l-[8px] border-l-blue-500" />
                  {/* Label */}
                  <span className="relative z-10 px-3 py-1 text-[10px] md:text-xs font-medium bg-blue-50 border border-blue-300 rounded-full text-blue-700 whitespace-nowrap shadow-sm">
                    Typically over $1M ARR
                  </span>
                </div>
              </div>
            </div>

            {/* Row 2: Built co. over $10M - Positioned ONLY under Level 7 (EVERMORE) */}
            <div className="relative flex h-8">
              {/* Spacer for levels 1-6 */}
              <div style={{ width: 'calc(6 * 100% / 7)' }} />
              {/* Arrow only under level 7 */}
              <div className="flex items-center" style={{ width: 'calc(100% / 7)' }}>
                <div className="relative w-full flex items-center justify-center">
                  {/* Arrow line */}
                  <div className="absolute inset-y-0 left-2 right-2 flex items-center">
                    <div className="w-full h-0.5 bg-gradient-to-r from-gray-600 via-gray-500 to-gray-600" />
                  </div>
                  {/* Left arrow head */}
                  <div className="absolute left-0 w-0 h-0 border-t-[5px] border-t-transparent border-b-[5px] border-b-transparent border-r-[8px] border-r-gray-600" />
                  {/* Right arrow head */}
                  <div className="absolute right-0 w-0 h-0 border-t-[5px] border-t-transparent border-b-[5px] border-b-transparent border-l-[8px] border-l-gray-600" />
                  {/* Label */}
                  <span className="relative z-10 px-3 py-0.5 text-[9px] md:text-[10px] font-medium bg-gray-100 border border-gray-400 rounded-full text-gray-700 whitespace-nowrap shadow-sm">
                    Built co. over $10M AND had a successful exit
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Badges Row */}
          <div className="flex justify-center items-center gap-3 md:gap-6 mb-6 px-4">
            {journeySteps.map((step, index) => (
              <motion.div
                key={`badge-${step.letter}`}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.4, delay: 0.5 + index * 0.1 }}
                className="flex flex-col items-center"
                style={{ width: 'clamp(60px, 14vw, 120px)' }}
              >
                <img 
                  src={`${BADGE_BASE_URL}/${step.badgeColor}.png`}
                  alt={`${step.name} badge`}
                  className="w-10 h-10 md:w-14 md:h-14 object-contain"
                />
              </motion.div>
            ))}
          </div>

          {/* Learn More About Badges Dropdown */}
          <div className="max-w-3xl mx-auto mb-4 px-4">
            <Accordion type="single" collapsible>
              <AccordionItem value="badge-codes" className="border rounded-xl overflow-hidden bg-white/80 shadow-sm">
                <AccordionTrigger className="px-6 py-4 hover:no-underline hover:bg-primary/5">
                  <div className="flex items-center gap-3">
                    <Info className="w-5 h-5 text-primary" />
                    <span className="font-semibold text-foreground">Learn more about the Badges</span>
                  </div>
                </AccordionTrigger>
                <AccordionContent className="px-6 pb-6">
                  <div className="space-y-6 text-sm">
                    {/* Badge Codes Section */}
                    <div>
                      <h4 className="font-bold text-foreground mb-3 text-base">BADGE CODES:</h4>
                      <div className="space-y-2 ml-4">
                        <div className="flex gap-4">
                          <span className="font-semibold text-foreground min-w-[80px]">Official:</span>
                          <span className="text-muted-foreground">They did LITE assessment but not yet full assessment</span>
                        </div>
                        <div className="flex gap-4">
                          <span className="font-semibold text-foreground min-w-[80px]">Certified:</span>
                          <span className="text-muted-foreground">Completed full assessment</span>
                        </div>
                        <div className="flex gap-4">
                          <span className="font-semibold text-foreground min-w-[80px]">Verified:</span>
                          <span className="text-muted-foreground">Submitted financials</span>
                        </div>
                      </div>
                    </div>

                    {/* Experience Colors Section */}
                    <div className="pt-4 border-t border-border/50">
                      <h4 className="font-bold text-foreground mb-3 text-base">Understanding Badge Colors:</h4>
                      <div className="space-y-4 ml-4">
                        <div>
                          <p className="font-semibold text-foreground mb-1">Solid Color Badge:</p>
                          <p className="text-muted-foreground">
                            This means they are a 1st time entrepreneur. It is possible they have started companies before but they are not highlighting them for various reasons.
                          </p>
                        </div>
                        <div>
                          <p className="font-semibold text-foreground mb-1">Two Colors (Background + Colored "Belt"):</p>
                          <p className="text-muted-foreground">
                            This means their prior experience is higher than where they are now. The main background color shows their current status (belt color). The stripe shows their highest level of prior achievement. People will NOT have a lower experience than where they are now—they will be showcasing their highest level of achievement.
                          </p>
                        </div>
                        <div>
                          <p className="font-semibold text-foreground mb-1">Colored Background with Black Belt:</p>
                          <p className="text-muted-foreground">
                            This means they are a first time entrepreneur who has come from corporate. In corporate, they were personally responsible for managing budgets over $10M.
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </AccordionContent>
              </AccordionItem>
            </Accordion>

            {/* Your Journey Through A BRIDGE - Important Notes */}
            <Accordion type="single" collapsible className="mt-4">
              <AccordionItem value="journey-notes" className="border rounded-xl overflow-hidden bg-white/80 shadow-sm">
                <AccordionTrigger className="px-6 py-4 hover:no-underline hover:bg-primary/5">
                  <div className="flex items-center gap-3">
                    <Info className="w-5 h-5 text-primary" />
                    <span className="font-semibold text-foreground">Your Journey Through A BRIDGE - Important Notes</span>
                  </div>
                </AccordionTrigger>
                <AccordionContent className="px-6 pb-6">
                  <div className="space-y-5 text-sm">
                    <p className="text-muted-foreground">
                      The EBW.ONE journey is organized into progressive Steps, thoughtfully designed as individual "Colleges" within ONE University.
                    </p>
                    <p className="text-muted-foreground">
                      Each Step provides the clarity, know-how, guidance, and understanding you need to be successful at that level—while also preparing you for what's next, if and when you choose to continue growing. There is no pressure to "race" ahead. Progression is intentional, earned, and deeply personal.
                    </p>

                    {/* Reality Check Section */}
                    <div className="pt-3 border-t border-border/30">
                      <h5 className="font-bold text-foreground mb-2">A Reality Check (and an Important One)</h5>
                      <p className="text-muted-foreground mb-3">
                        Achievement looks different for everyone—and that's by design.
                      </p>
                      <ul className="space-y-1 ml-4 text-muted-foreground">
                        <li>• Approximately 84% of people will achieve Levels 1–2</li>
                        <li>• About 12% will achieve Level 3</li>
                        <li>• Roughly 3% will reach Levels 4–6 combined</li>
                        <li>• Fewer than 0.003% will achieve Level 7</li>
                      </ul>
                      <p className="text-muted-foreground mt-3">
                        These numbers are not judgments—they're context.
                      </p>
                      <p className="text-muted-foreground mt-2">
                        What success means to a single mother with three children working to create stability will look very different than success for a solo innovator building a venture designed for outside capital. Both paths matter. Both are valued.
                      </p>
                    </div>

                    {/* Shared Responsibility Section */}
                    <div className="pt-3 border-t border-border/30">
                      <h5 className="font-bold text-foreground mb-2">Our Shared Responsibility</h5>
                      <p className="text-muted-foreground">
                        At every level, participants are expected to do their part to support others at their level and those coming up behind them. This ecosystem works because we lift as we climb.
                      </p>
                      <p className="text-muted-foreground mt-2">
                        For those who choose to list services or expertise on The ONEBOARD, we strongly encourage making some time available using BANXX credits, not cash-only, to ensure access and inclusion across geographies and economic realities.
                      </p>
                    </div>

                    {/* Global Platform Section */}
                    <div className="pt-3 border-t border-border/30">
                      <h5 className="font-bold text-foreground mb-2">A Global Platform, Local Realities</h5>
                      <p className="text-muted-foreground">
                        Earnings potential, growth pace, and opportunity will vary depending on where you live in the world. Local purchasing power parity (PPP) and regional conditions matter—and we account for that.
                      </p>
                      <p className="text-muted-foreground mt-2">
                        👉 To learn more about PPP and how it applies to your part of the world, <a href="/pricing#global-accessibility" className="text-primary hover:underline font-medium">please click here</a>.
                      </p>
                    </div>
                  </div>
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </div>

          {/* Ready to Start Your Journey CTA */}
          <div className="max-w-3xl mx-auto mb-6 px-4">
            <div className="relative overflow-hidden rounded-2xl p-10 md:p-12 bg-gradient-to-br from-primary via-orange-500 to-amber-500 shadow-lg">
              {/* Noise texture overlay */}
              <div 
                className="absolute inset-0 opacity-20 mix-blend-overlay"
                style={{
                  backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E")`,
                }}
              />
              {/* Glow effect */}
              <div 
                className="absolute inset-0"
                style={{
                  background: 'radial-gradient(ellipse at 30% 20%, rgba(255,255,255,0.1) 0%, transparent 50%)',
                }}
              />
              <div className="relative z-10 text-center">
                <h2 className="text-2xl md:text-3xl font-bold text-white mb-3">
                  Ready to Start Your Journey?
                </h2>
                <p className="text-base md:text-lg text-white/90 mb-6 max-w-xl mx-auto">
                  Create your ONE Signal today and let IV guide you across the bridge to your future.
                </p>
                <div className="flex flex-col sm:flex-row gap-3 justify-center">
                  <Link 
                    to="/assessment/lite"
                    className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-white/95 text-foreground font-semibold rounded-xl hover:bg-white transition-colors duration-300 shadow-md"
                  >
                    Create My ONE Signal
                    <span className="text-lg">→</span>
                  </Link>
                  <button 
                    onClick={() => navigate('/about-us')}
                    className="inline-flex items-center justify-center px-6 py-3 border-2 border-white text-white font-semibold rounded-xl hover:bg-white/10 transition-colors duration-300"
                  >
                    Learn More
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Full Assessment Action Block */}
          <div className="max-w-3xl mx-auto mb-6 px-4">
            <div className="bg-gradient-to-r from-primary/10 via-primary/5 to-primary/10 border border-primary/30 rounded-xl p-6 shadow-sm">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div className="space-y-2">
                  <h3 className="text-lg font-bold text-foreground">
                    Full Assessment & ONE Blueprint
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    <span className="inline-flex items-center gap-1.5 text-sm text-foreground/80">
                      <Check className="w-4 h-4 text-primary" />
                      Customized 12 Month Playbook
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-sm text-foreground/80">
                      <Check className="w-4 h-4 text-primary" />
                      Earn Certified Status
                    </span>
                  </div>
                </div>
                <Button 
                  onClick={() => navigate('/assessment/prep')}
                  className="bg-primary hover:bg-primary/90 text-white shrink-0"
                >
                  Learn More
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </div>
            </div>
          </div>

          <AnimatePresence mode="wait">
            {selectedStep !== null && (
              <motion.div
                key={selectedStep}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.3 }}
                className={`max-w-4xl mx-auto rounded-2xl p-8 shadow-xl ${journeySteps[selectedStep].bgGradient}`}
              >
                <div className="flex items-start gap-6">
                  <div className={`w-16 h-16 rounded-full bg-gradient-to-br ${journeySteps[selectedStep].color} flex items-center justify-center shrink-0`}>
                    {(() => {
                      const Icon = journeySteps[selectedStep].icon;
                      return <Icon className={`w-8 h-8 ${selectedStep === 0 ? 'text-gray-700' : 'text-white'}`} />;
                    })()}
                  </div>
                  <div className="flex-1">
                    <h3 className={`text-2xl font-display font-bold ${journeySteps[selectedStep].textColor} mb-2`}>
                      {journeySteps[selectedStep].letter} — {journeySteps[selectedStep].name}
                    </h3>
                    <p className={`text-lg italic ${journeySteps[selectedStep].textColor} opacity-80 mb-4`}>
                      "{journeySteps[selectedStep].tagline}"
                    </p>
                    <p className={`${journeySteps[selectedStep].textColor} opacity-90`}>
                      {journeySteps[selectedStep].description}
                    </p>
                  </div>
                </div>

                {/* IV Support Callout */}
                <div className="mt-6 p-4 bg-white/60 rounded-xl border border-primary/20">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                      <Bot className="w-5 h-5 text-primary" />
                    </div>
                    <span className="font-semibold text-foreground">IV is Always With You</span>
                  </div>
                  <p className="text-sm text-muted-foreground ml-11">
                    {journeySteps[selectedStep].ivSupport}
                  </p>
                </div>

                {/* Agent Helpers */}
                <div className="mt-4 flex flex-wrap gap-2">
                  <span className="text-sm text-muted-foreground">Dream Team support:</span>
                  {journeySteps[selectedStep].agentHelpers.map((helper, i) => (
                    <span key={i} className="text-xs bg-white/80 px-3 py-1 rounded-full text-foreground border border-border">
                      {helper}
                    </span>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>

      {/* Detailed Accordion Section */}
      <section className="py-8 bg-background">
        <div className="container mx-auto px-4 max-w-4xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl font-display font-bold text-foreground mb-4">
              What You'll Experience at Each Step
            </h2>
            <p className="text-muted-foreground">
              Expand any step to see the full details of what's included
            </p>
            <a 
              href="/university" 
              className="inline-block mt-4 text-lg font-semibold text-primary hover:text-primary/80 underline underline-offset-4 transition-colors"
            >
              Click here to Enter &amp; Enroll in ONE U. →
            </a>
          </motion.div>

          <Accordion type="single" collapsible className="space-y-4">
            {journeySteps.map((step, index) => {
              const Icon = step.icon;
              return (
                <AccordionItem 
                  key={step.letter} 
                  value={step.letter}
                  className="border rounded-xl overflow-hidden shadow-sm"
                >
                  <AccordionTrigger className={`px-6 py-4 hover:no-underline ${step.bgGradient}`}>
                    <div className="flex items-center gap-4">
                      <div className={`w-10 h-10 rounded-full bg-gradient-to-br ${step.color} flex items-center justify-center`}>
                        <Icon className={`w-5 h-5 ${index === 0 ? 'text-gray-700' : 'text-white'}`} />
                      </div>
                      <div className="text-left">
                        <span className={`font-display font-bold ${step.textColor}`}>
                          Step {index + 1}: {step.letter} — {step.name}
                        </span>
                        <p className={`text-sm ${step.textColor} opacity-70`}>
                          {step.tagline}
                        </p>
                      </div>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent className="px-6 py-4 bg-white">
                    <p className="text-muted-foreground mb-4">
                      {step.description}
                    </p>
                    <h4 className="font-semibold text-foreground mb-3">What's Included:</h4>
                    <ul className="space-y-2 mb-6">
                      {step.features.map((feature, i) => (
                        <li key={i} className="flex items-start gap-3">
                          <Check className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                          <span className="text-foreground/80">{feature}</span>
                        </li>
                      ))}
                    </ul>

                    {/* Action Cards for Step 2 (BELIEVE) */}
                    {index === 1 && (
                      <div className="mb-6">
                        <h4 className="font-semibold text-foreground mb-3">Action Items:</h4>
                        <div className="grid sm:grid-cols-2 gap-3">
                          {[
                            "Create your Profile so others can connect with you",
                            "Choose if you want to request to list on The ONEBOARD",
                            "Create your pricing (Cash and/or BANXX)",
                            "Connect to Payment gateways",
                            "Explore Earnings",
                            "Learn The Deal Maker Mindset (LITE version)",
                            "Learn how to Gain Clarity on your Real Why",
                            "Learn How to Determine Your ONE",
                            "Download 90 Days to Cashflow"
                          ].map((action, actionIndex) => (
                            <div 
                              key={actionIndex}
                              className="flex items-center gap-3 p-3 bg-orange-50 border border-orange-200 rounded-lg hover:bg-orange-100 transition-colors cursor-pointer"
                            >
                              <div className="w-6 h-6 rounded-full bg-orange-500 flex items-center justify-center shrink-0">
                                <ArrowRight className="w-3.5 h-3.5 text-white" />
                              </div>
                              <span className="text-sm text-orange-900 font-medium">{action}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Action Cards for Step 3 (RECEIVE) */}
                    {index === 2 && (
                      <div className="mb-6">
                        <h4 className="font-semibold text-foreground mb-3">Action Items:</h4>
                        <div className="grid sm:grid-cols-2 gap-3">
                          <div 
                            className="flex items-center gap-3 p-3 bg-yellow-50 border border-yellow-300 rounded-lg hover:bg-yellow-100 transition-colors cursor-pointer"
                          >
                            <div className="w-6 h-6 rounded-full bg-yellow-500 flex items-center justify-center shrink-0">
                              <ArrowRight className="w-3.5 h-3.5 text-white" />
                            </div>
                            <span className="text-sm text-yellow-900 font-medium">12 week Accelerator: Getting over 5 Figures a Month</span>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Action Cards for Step 4 (I AM) */}
                    {index === 3 && (
                      <div className="mb-6">
                        <h4 className="font-semibold text-foreground mb-3">Action Items:</h4>
                        <div className="grid sm:grid-cols-2 gap-3">
                          <div 
                            className="flex items-center gap-3 p-3 bg-green-50 border border-green-300 rounded-lg hover:bg-green-100 transition-colors cursor-pointer"
                          >
                            <div className="w-6 h-6 rounded-full bg-green-500 flex items-center justify-center shrink-0">
                              <ArrowRight className="w-3.5 h-3.5 text-white" />
                            </div>
                            <span className="text-sm text-green-900 font-medium">Investment Raise Consideration Review</span>
                          </div>
                          <div 
                            className="flex items-center gap-3 p-3 bg-green-50 border border-green-300 rounded-lg hover:bg-green-100 transition-colors cursor-pointer"
                          >
                            <div className="w-6 h-6 rounded-full bg-green-500 flex items-center justify-center shrink-0">
                              <ArrowRight className="w-3.5 h-3.5 text-white" />
                            </div>
                            <span className="text-sm text-green-900 font-medium">Investor Prep Tool Suite</span>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Action Cards for Step 5 (DO) */}
                    {index === 4 && (
                      <div className="mb-6">
                        <h4 className="font-semibold text-foreground mb-3">Action Items:</h4>
                        <div className="grid sm:grid-cols-2 gap-3">
                          <div 
                            className="flex items-center gap-3 p-3 bg-blue-50 border border-blue-300 rounded-lg hover:bg-blue-100 transition-colors cursor-pointer"
                          >
                            <div className="w-6 h-6 rounded-full bg-blue-500 flex items-center justify-center shrink-0">
                              <ArrowRight className="w-3.5 h-3.5 text-white" />
                            </div>
                            <span className="text-sm text-blue-900 font-medium">Deep Dive to Learn the Deal Maker Mindset</span>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Action Cards for Step 6 (GIVE) */}
                    {index === 5 && (
                      <div className="mb-6">
                        <h4 className="font-semibold text-foreground mb-3">Action Items:</h4>
                        <div className="grid sm:grid-cols-2 gap-3">
                          <div 
                            className="flex items-center gap-3 p-3 bg-purple-50 border border-purple-300 rounded-lg hover:bg-purple-100 transition-colors cursor-pointer"
                          >
                            <div className="w-6 h-6 rounded-full bg-purple-500 flex items-center justify-center shrink-0">
                              <ArrowRight className="w-3.5 h-3.5 text-white" />
                            </div>
                            <span className="text-sm text-purple-900 font-medium">The Billion Dollar Funders Circle 12 week Accelerator</span>
                          </div>
                          <div 
                            className="flex items-center gap-3 p-3 bg-purple-50 border border-purple-300 rounded-lg hover:bg-purple-100 transition-colors cursor-pointer"
                          >
                            <div className="w-6 h-6 rounded-full bg-purple-500 flex items-center justify-center shrink-0">
                              <ArrowRight className="w-3.5 h-3.5 text-white" />
                            </div>
                            <span className="text-sm text-purple-900 font-medium">Vanderveldt Capital syndicates</span>
                          </div>
                        </div>
                      </div>
                    )}
                    
                    <div className="p-4 bg-secondary/30 rounded-lg">
                      <div className="flex items-center gap-2 mb-2">
                        <Bot className="w-5 h-5 text-primary" />
                        <span className="font-medium text-foreground">Your AI Support</span>
                      </div>
                      <p className="text-sm text-muted-foreground mb-2">
                        {step.ivSupport}
                      </p>
                      <div className="flex flex-wrap gap-2 mt-3">
                        {step.agentHelpers.map((helper, i) => (
                          <span key={i} className="text-xs bg-white px-2 py-1 rounded-full text-muted-foreground border">
                            {helper}
                          </span>
                        ))}
                      </div>
                    </div>
                  </AccordionContent>
                </AccordionItem>
              );
            })}
          </Accordion>
        </div>
      </section>

      {/* Daily Dashboard Preview */}
      <section className="py-20 bg-gradient-to-b from-secondary/30 to-background">
        <div className="container mx-auto px-4 max-w-5xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-4 py-2 rounded-full text-sm font-medium mb-6">
              <Zap className="w-4 h-4" />
              Once You Turn Your Signal ON
            </div>
            <h2 className="text-3xl md:text-4xl font-display font-bold text-foreground mb-4">
              Your Daily Dashboard Awaits
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Every time you log in, you'll land on your personalized command center—where IV greets you, 
              shows you what's next, and helps you make progress every single day.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            viewport={{ once: true }}
            className="bg-white rounded-2xl shadow-xl p-8 border border-border"
          >
            <div className="grid md:grid-cols-3 gap-6">
              <div className="text-center p-6 bg-secondary/30 rounded-xl">
                <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Target className="w-6 h-6 text-primary" />
                </div>
                <h3 className="font-semibold text-foreground mb-2">Check In</h3>
                <p className="text-sm text-muted-foreground">
                  Daily accountability prompts and progress tracking
                </p>
              </div>
              <div className="text-center p-6 bg-secondary/30 rounded-xl">
                <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Users className="w-6 h-6 text-primary" />
                </div>
                <h3 className="font-semibold text-foreground mb-2">Connect</h3>
                <p className="text-sm text-muted-foreground">
                  Curated matches with investors, mentors, and peers
                </p>
              </div>
              <div className="text-center p-6 bg-secondary/30 rounded-xl">
                <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Sparkles className="w-6 h-6 text-primary" />
                </div>
                <h3 className="font-semibold text-foreground mb-2">Create & Earn</h3>
                <p className="text-sm text-muted-foreground">
                  Build your business while earning BANXX credits
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-primary/90 to-primary">
        <div className="container mx-auto px-4 max-w-4xl text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
          >
            <h2 className="text-3xl md:text-4xl font-display font-bold text-white mb-6">
              Ready to Start Your Journey?
            </h2>
            <p className="text-xl text-white/90 mb-8 max-w-2xl mx-auto">
              Create your ONE Signal today and let IV guide you across the bridge to your future.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/assessment/lite">
                <Button 
                  size="lg" 
                  variant="secondary"
                  className="text-lg px-8"
                >
                  Create My ONE Signal
                  <ArrowRight className="ml-2 w-5 h-5" />
                </Button>
              </Link>
              <Button 
                size="lg" 
                variant="outline"
                className="text-lg px-8 bg-transparent border-white text-white hover:bg-white/10"
                onClick={() => navigate('/about-us')}
              >
                Learn More
              </Button>
            </div>
          </motion.div>
        </div>
      </section>

      {!isEmbed && <Footer />}
    </div>
  );
};

export default ABridgeJourneyPage;
