import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { UniversalNavbar } from '@/components/layout/UniversalNavbar';
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAgentContext, AgentType } from "@/contexts/AgentContext";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";
import claireAvatar from "@/assets/claire-avatar.jpg";
import alexandraAvatar from "@/assets/alexandra-avatar.jpg";
import mentorIvAvatar from "@/assets/mentor-iv-avatar.jpg";
import ivTranslatorAvatar from "@/assets/iv-translator-avatar.jpg";
import AvatarPositionEditor from "@/components/AvatarPositionEditor";

import { AgentShell } from "@/components/orchestrator";
import { Settings2, LayoutDashboard, Users } from "lucide-react";

// Expert agent images shipped with the app (public/experts)
const annaMcCoyImage = "/experts/anna-mccoy.png";
const emraSmithImage = "/experts/emra-smith.png";
const phaedraRogersImage = "/experts/phaedra-rogers.png";
import reanneAvatar from "@/assets/agents/reanne-avatar.png";
import sherylAvatar from "@/assets/agents/sheryl-avatar.png";
import melindaAvatar from "@/assets/agents/melinda-avatar.png";
import oprahAvatar from "@/assets/agents/oprah-avatar.png";
import warrenAvatar from "@/assets/agents/warren-avatar.png";
import saraAvatar from "@/assets/agents/sara-avatar.png";

// Mentor IV avatar position settings (editable via the tool)
const MENTOR_IV_SETTINGS = {
  scale: 110,
  positionX: 49,
  positionY: 99,
};

interface AgentCardProps {
  name: string;
  title: string;
  subtitle: string;
  description: string;
  imageUrl: string;
  accentColor: string;
  ctaText?: string;
  ctaHover?: string;
  agentKey?: AgentType;
  customStyle?: { scale: number; positionX: number; positionY: number };
  onEditPosition?: () => void;
  onActivate?: (agentKey: AgentType) => void;
}

const AgentCard = ({ 
  name, 
  title, 
  subtitle, 
  description, 
  imageUrl, 
  accentColor,
  ctaText,
  ctaHover,
  agentKey,
  customStyle,
  onEditPosition,
  onActivate,
}: AgentCardProps) => {
  const imageStyle = customStyle
    ? {
        transform: `scale(${customStyle.scale / 100})`,
        objectPosition: `${customStyle.positionX}% ${customStyle.positionY}%`,
      }
    : {};

  return (
    <div className="bg-card border border-border rounded-2xl p-8 hover:shadow-lg transition-shadow relative">
      {/* CTA Button - Upper Right */}
      {ctaText && (
        <div className="absolute top-4 right-4">
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button 
                  size="sm" 
                  className="text-sm font-medium text-white"
                  style={{ backgroundColor: accentColor }}
                  onClick={() => agentKey && onActivate?.(agentKey)}
                >
                  {ctaText}
                </Button>
              </TooltipTrigger>
              <TooltipContent side="bottom" className="max-w-xs">
                <p>{ctaHover}</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
      )}
      <div className="flex flex-col md:flex-row gap-6 items-center md:items-start">
        {/* Avatar */}
        <div className="relative group">
          <div 
            className="w-28 h-28 md:w-32 md:h-32 rounded-full overflow-hidden border-4 flex-shrink-0"
            style={{ borderColor: accentColor }}
          >
            <img
              src={imageUrl}
              alt={name}
              className="w-full h-full object-cover"
              style={customStyle ? imageStyle : { objectPosition: 'center 30%', transform: 'scale(1.1)' }}
            />
          </div>
          {onEditPosition && (
            <button
              onClick={onEditPosition}
              className="absolute -bottom-1 -right-1 bg-primary text-primary-foreground p-1.5 rounded-full opacity-0 group-hover:opacity-100 transition-opacity shadow-lg"
              title="Edit avatar position"
            >
              <Settings2 className="h-4 w-4" />
            </button>
          )}
        </div>
        
        {/* Content */}
        <div className="text-center md:text-left flex-1">
          <h3 className="font-montserrat font-bold text-2xl text-foreground mb-1">
            {name}
          </h3>
          <p 
            className="font-semibold text-lg mb-1"
            style={{ color: accentColor }}
          >
            {title}
          </p>
          <p className="text-muted-foreground text-sm mb-3">
            {subtitle}
          </p>
          <p className="text-foreground/80 leading-relaxed">
            {description}
          </p>
        </div>
      </div>
    </div>
  );
};

const agents: Array<{
  name: string;
  title: string;
  subtitle: string;
  description: string;
  imageUrl: string;
  accentColor: string;
  ctaText?: string;
  ctaHover?: string;
  agentKey?: AgentType;
}> = [
  // Mentor IV first
  {
    name: "Orchestrator & Mentor IV",
    title: "Big Red",
    subtitle: "EBW.ONE Expert Agent",
    description: "The visionary and builder behind EBW & EBW.ONE in top .003% of women worldwide.",
    imageUrl: mentorIvAvatar,
    accentColor: "hsl(24, 95%, 53%)", // Orange/Red
    ctaText: "Talk with Mentor IV",
    ctaHover: "Get perspective, clarity, and guidance",
    agentKey: "mentor_iv",
  },
  // All other agents in alphabetical order
  {
    name: "Alexandra",
    title: "Profile Builder",
    subtitle: "EBW.ONE Expert Agent",
    description: "Clarifies and showcases your super powers to max exposure, access and results.",
    imageUrl: alexandraAvatar,
    accentColor: "hsl(168, 50%, 48%)", // Teal
    ctaText: "Work with Alexandra",
    ctaHover: "Build and refine your ONE Board profile.",
    agentKey: "alexandra",
  },
  {
    name: "Anna",
    title: "AI Solutionist",
    subtitle: "EBW.ONE Expert Agent",
    description: "Answers your tech questions because Your [Tech] Network is Your Networth.",
    imageUrl: annaMcCoyImage,
    accentColor: "hsl(210, 75%, 50%)", // Blue
    ctaText: "Geek-out with Anna!",
    ctaHover: "Get answers to your tech questions and AI solutions.",
    agentKey: "anna",
  },
  {
    name: "Claire",
    title: "Accountability Partner",
    subtitle: "EBW.ONE Expert Agent",
    description: "Helps you follow through on commitments, build momentum, and execute consistently.",
    imageUrl: claireAvatar,
    accentColor: "hsl(270, 60%, 55%)", // Purple
    ctaText: "Check-in with Claire",
    ctaHover: "Set intentions & commitments and get support to stay on track.",
    agentKey: "claire",
  },
  {
    name: "Emra",
    title: "Community Galvanizer",
    subtitle: "EBW.ONE Expert Agent",
    description: "Answers your Community Questions because Your [Relationship] Network is Your Networth.",
    imageUrl: emraSmithImage,
    accentColor: "hsl(340, 75%, 55%)", // Pink/Magenta
    ctaText: "Build community with Emra",
    ctaHover: "Build and galvanize your community network.",
    agentKey: "emra",
  },
  {
    name: "IV",
    title: "Translation Lens",
    subtitle: "Alignment & Readiness • EBW.ONE Expert Agent",
    description: "Creating a communication bridge that drives results between innovators and institutions seeking aligned growth.",
    imageUrl: ivTranslatorAvatar,
    accentColor: "hsl(280, 60%, 55%)", // Purple
    ctaText: "Understand alignment",
    ctaHover: "See how each side is interpreting this",
    agentKey: "iv_translator",
  },
  {
    name: "Melinda",
    title: "Impact Amplifier",
    subtitle: "EBW.ONE Expert Agent",
    description: "Inspired by Melinda Gates. Guides you to maximize social impact, align purpose with profit, and build initiatives that create meaningful change at scale.",
    imageUrl: melindaAvatar,
    accentColor: "hsl(160, 60%, 45%)", // Green-teal
    ctaText: "Work with Melinda",
    ctaHover: "Amplify your impact and align purpose with profit.",
    agentKey: "melinda",
  },
  {
    name: "Oprah",
    title: "Self Worth Amplifier & Storyteller",
    subtitle: "EBW.ONE Expert Agent",
    description: "Inspired by Oprah Winfrey. Helps you discover your authentic voice, craft compelling narratives, and step into your power with confidence and purpose.",
    imageUrl: oprahAvatar,
    accentColor: "hsl(280, 50%, 50%)", // Purple
    ctaText: "Work with Oprah",
    ctaHover: "Find your voice and tell your story with power.",
    agentKey: "oprah",
  },
  {
    name: "Phaedra",
    title: "SPARK Editor",
    subtitle: "EBW.ONE Expert Agent",
    description: "Lets chat! Love to expand your message and story to our global audience in SPARK!",
    imageUrl: phaedraRogersImage,
    accentColor: "hsl(45, 90%, 50%)", // Gold/Yellow
    ctaText: "Connect with Phaedra!",
    ctaHover: "Share your message and story with our global audience.",
    agentKey: "phaedra",
  },
  {
    name: "Reanne",
    title: "Supply Chain Expert",
    subtitle: "EBW.ONE Expert Agent",
    description: "Your time is money. Getting insight and results with solutions that meet and surpass your enterprise expectations is my job.",
    imageUrl: reanneAvatar,
    accentColor: "hsl(210, 70%, 50%)", // Blue
    ctaText: "Talk to Reanne",
    ctaHover: "Get supply chain solutions and connect with certified suppliers.",
    agentKey: "reanne",
  },
  {
    name: "Sara",
    title: "Marketing Guru on a Budget",
    subtitle: "EBW.ONE Expert Agent",
    description: "Inspired by Sara Blakely, founder of SPANX. Shows you how to build a billion-dollar brand with scrappy, creative marketing—no massive budget required. Master guerrilla tactics, authentic storytelling, and the art of turning constraints into your competitive advantage.",
    imageUrl: saraAvatar,
    accentColor: "hsl(350, 70%, 55%)", // Coral/Pink
    ctaText: "Work with Sara",
    ctaHover: "Learn scrappy marketing that builds empires.",
    agentKey: "sara",
  },
  {
    name: "Sheryl",
    title: "Operations Guru",
    subtitle: "EBW.ONE Expert Agent",
    description: "Inspired by Sheryl Sandberg. Helps you build scalable operations, optimize team performance, and create systems that let you lean in while your business runs smoothly.",
    imageUrl: sherylAvatar,
    accentColor: "hsl(190, 70%, 45%)", // Teal-blue
    ctaText: "Work with Sheryl",
    ctaHover: "Get operational strategies and leadership guidance.",
    agentKey: "sheryl",
  },
  {
    name: "Warren",
    title: "Investor Preparation",
    subtitle: "EBW.ONE Expert Agent",
    description: "Inspired by Warren Buffett. Guides you through investor readiness, valuation fundamentals, and the art of building a business that attracts long-term capital.",
    imageUrl: warrenAvatar,
    accentColor: "hsl(220, 60%, 45%)", // Navy blue
    ctaText: "Work with Warren",
    ctaHover: "Prepare for investors and build lasting value.",
    agentKey: "warren",
  },
];

// Agents that are not yet built
const COMING_SOON_AGENTS: AgentType[] = ["anna", "emra", "phaedra", "reanne", "sheryl", "melinda", "oprah", "warren", "sara"];

const Agents = () => {
  const [showEditor, setShowEditor] = useState(false);
  const [mentorIvStyle, setMentorIvStyle] = useState(MENTOR_IV_SETTINGS);
  const [showComingSoonDialog, setShowComingSoonDialog] = useState(false);
  const [comingSoonAgentName, setComingSoonAgentName] = useState("");
  const { selectAgent } = useAgentContext();
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const handleActivateAgent = (agentKey: AgentType) => {
    // Check if this agent is coming soon
    if (COMING_SOON_AGENTS.includes(agentKey)) {
      const agentNames: Record<string, string> = {
        anna: "Anna",
        emra: "Emra", 
        phaedra: "Phaedra",
        reanne: "Reanne",
      };
      setComingSoonAgentName(agentNames[agentKey] || agentKey);
      setShowComingSoonDialog(true);
      return;
    }

    if (!user) {
      toast.info("Please sign in to talk with our agents", {
        action: {
          label: "Sign In",
          onClick: () => navigate("/auth"),
        },
      });
      return;
    }
    
    // Set the selected agent in context - FloatingMentorIV will pick it up
    selectAgent(agentKey);
    toast.success(`Connecting you with ${agentKey === 'mentor_iv' ? 'Mentor IV' : agentKey === 'alexandra' ? 'Alexandra' : agentKey === 'claire' ? 'Claire' : agentKey === 'iv_translator' ? 'IV' : agentKey}...`);
  };

  const handleSaveMentorIvPosition = (settings: { scale: number; positionX: number; positionY: number }) => {
    setMentorIvStyle(settings);
    setShowEditor(false);
    // Log the CSS values for permanent implementation
    console.log('Mentor IV Avatar Settings:', settings);
    console.log(`CSS: object-position: ${settings.positionX}% ${settings.positionY}%; transform: scale(${settings.scale / 100});`);
  };

  return (
    <div className="min-h-screen bg-background">
      <UniversalNavbar />
      
      {showEditor && (
        <AvatarPositionEditor
          imageUrl={mentorIvAvatar}
          initialScale={mentorIvStyle.scale}
          initialPositionX={mentorIvStyle.positionX}
          initialPositionY={mentorIvStyle.positionY}
          onSave={handleSaveMentorIvPosition}
          onClose={() => setShowEditor(false)}
        />
      )}
      
      <main className="pt-24 pb-16">
        <div className="container mx-auto px-4">
          {/* Hero Section */}
          <div className="text-center mb-12">
            <h1 className="text-4xl md:text-5xl font-montserrat font-bold text-foreground mb-4">
              Your Dedicated Dream Team
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              A full team of trusted expert agents—always on, ready to help you grow and execute- inspired by our own team and the global leaders who inspire how we approach building (and now you can too!).
            </p>
            <p className="text-sm text-muted-foreground/80 mt-2 italic">
              Not sure who to choose? Start anywhere—we'll guide you to the right expert.
            </p>
          </div>

          {/* Mentor IV Card - First */}
          <div className="max-w-3xl mx-auto">
            <AgentCard 
              {...agents[0]} 
              customStyle={mentorIvStyle}
              onEditPosition={() => setShowEditor(true)}
              onActivate={handleActivateAgent}
            />
          </div>

          {/* Separator */}
          <div className="max-w-3xl mx-auto my-8">
            <div className="flex items-center gap-4">
              <div className="flex-1 h-px bg-border" />
              <p className="text-muted-foreground text-sm font-medium whitespace-nowrap">
                Meet & Gain Access to IV's (& now Your!) Expert Team of Agent Operators
              </p>
              <div className="flex-1 h-px bg-border" />
            </div>
          </div>

          {/* Team Grid - Alphabetical (all agents after Mentor IV) */}
          <div className="max-w-3xl mx-auto space-y-6">
            {agents.slice(1).map((agent) => (
              <AgentCard 
                key={agent.name} 
                {...agent} 
                onActivate={handleActivateAgent}
              />
            ))}
          </div>

          {/* Coming Soon Section */}
          <div className="mt-16 text-center">
            <p className="text-muted-foreground text-lg">
              More expert agents coming soon...
            </p>
          </div>

        </div>
      </main>

      <Footer />

      {/* Coming Soon Dialog */}
      <Dialog open={showComingSoonDialog} onOpenChange={setShowComingSoonDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-center text-xl">
              Hang tight! 🚀
            </DialogTitle>
            <DialogDescription className="text-center pt-4 text-base leading-relaxed">
              You and I will be able to chat shortly! My Expert Agent is diligently building & working behind-the-scenes. I'll see you shortly!
            </DialogDescription>
          </DialogHeader>
          <div className="flex justify-center pt-4">
            <Button onClick={() => setShowComingSoonDialog(false)}>
              Got it!
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Agents;
