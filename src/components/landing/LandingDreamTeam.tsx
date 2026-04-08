import { Bot, Sparkles, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import mentorIvAvatar from "@/assets/mentor-iv-avatar.jpg";
import sherylAvatar from "@/assets/agents/sheryl-avatar.png";
import melindaAvatar from "@/assets/agents/melinda-avatar.png";
import oprahAvatar from "@/assets/agents/oprah-avatar.png";
import warrenAvatar from "@/assets/agents/warren-avatar.png";
import saraAvatar from "@/assets/agents/sara-avatar.png";
import alexandraAvatar from "@/assets/alexandra-avatar.jpg";
import claireAvatar from "@/assets/claire-avatar.jpg";
import reanneAvatar from "@/assets/agents/reanne-avatar.png";
import juliaAvatar from "@/assets/julia-avatar-headset.png";

// Public folder images
const annaMcCoyImage = "/experts/anna-mccoy.png";
const emraSmithImage = "/experts/emra-smith.png";
const phaedraRogersImage = "/experts/phaedra-rogers.png";

interface Agent {
  name: string;
  inspiredBy?: string;
  role: string;
  imageUrl: string;
  accentColor: string;
}

// Julia for unauthenticated users
const juliaAgent = {
  name: "Julia",
  role: "Your Sales Assistant",
  description: "Meet Julia, your first point of contact. She's here to answer your questions, guide you through our offerings, and help you find the perfect path forward.",
  imageUrl: juliaAvatar,
};

// Mentor IV for authenticated users
const mentorIvAgent = {
  name: "Orchestrator & Mentor IV",
  fullName: "Ingrid Vanderveldt",
  role: "Your Ride-or-Die Orchestrator",
  description: "Your central AI guide managing your daily dashboard, keeping you on track, and ensuring all your agents work together seamlessly.",
  imageUrl: mentorIvAvatar,
};

// Celebrity-inspired agents
const celebrityAgents: Agent[] = [
  {
    name: "Melinda",
    inspiredBy: "Inspired by Melinda Gates",
    role: "Impact Amplifier",
    imageUrl: melindaAvatar,
    accentColor: "hsl(160, 60%, 45%)",
  },
  {
    name: "Oprah",
    inspiredBy: "Inspired by Oprah Winfrey",
    role: "Self Worth Amplifier & Storyteller",
    imageUrl: oprahAvatar,
    accentColor: "hsl(280, 50%, 50%)",
  },
  {
    name: "Sara",
    inspiredBy: "Inspired by Sara Blakely",
    role: "Marketing Guru on a Budget",
    imageUrl: saraAvatar,
    accentColor: "hsl(350, 70%, 55%)",
  },
  {
    name: "Sheryl",
    inspiredBy: "Inspired by Sheryl Sandberg",
    role: "Operations Guru",
    imageUrl: sherylAvatar,
    accentColor: "hsl(190, 70%, 45%)",
  },
  {
    name: "Warren",
    inspiredBy: "Inspired by Warren Buffett",
    role: "Investor Preparation",
    imageUrl: warrenAvatar,
    accentColor: "hsl(220, 60%, 45%)",
  },
];

// EBW.ONE Expert agents
const expertAgents: Agent[] = [
  {
    name: "Alexandra",
    role: "Profile Builder",
    imageUrl: alexandraAvatar,
    accentColor: "hsl(168, 50%, 48%)",
  },
  {
    name: "Anna",
    role: "AI Solutionist",
    imageUrl: annaMcCoyImage,
    accentColor: "hsl(210, 75%, 50%)",
  },
  {
    name: "Claire",
    role: "Accountability Partner",
    imageUrl: claireAvatar,
    accentColor: "hsl(270, 60%, 55%)",
  },
  {
    name: "Emra",
    role: "Community Galvanizer",
    imageUrl: emraSmithImage,
    accentColor: "hsl(340, 75%, 55%)",
  },
  {
    name: "Julia",
    role: "Sales Assistant",
    imageUrl: juliaAvatar,
    accentColor: "hsl(24, 95%, 53%)",
  },
  {
    name: "Phaedra",
    role: "SPARK Editor",
    imageUrl: phaedraRogersImage,
    accentColor: "hsl(45, 90%, 50%)",
  },
  {
    name: "Reanne",
    role: "Supply Chain Expert",
    imageUrl: reanneAvatar,
    accentColor: "hsl(210, 70%, 50%)",
  },
];

const AgentCard = ({ agent, showInspiredBy = true }: { agent: Agent; showInspiredBy?: boolean }) => (
  <div
    className="bg-card rounded-xl p-3 md:p-4 border border-border/50 hover:border-primary/30 transition-all duration-300 group text-center min-w-0"
  >
    <div 
      className="w-14 h-14 md:w-16 md:h-16 rounded-full overflow-hidden mx-auto mb-2 md:mb-3 group-hover:scale-110 transition-transform border-2 flex-shrink-0" 
      style={{ borderColor: agent.accentColor }}
    >
      <img 
        src={agent.imageUrl} 
        alt={agent.name}
        className="w-full h-full object-cover"
      />
    </div>
    
    <h4 className="text-sm md:text-base font-semibold text-foreground mb-0.5 truncate">
      {agent.name}
    </h4>
    {showInspiredBy && agent.inspiredBy && (
      <p className="text-[10px] md:text-xs text-muted-foreground mb-1 truncate">{agent.inspiredBy}</p>
    )}
    <p className="text-[10px] md:text-xs text-primary font-medium leading-tight">{agent.role}</p>
  </div>
);

const LandingDreamTeam = () => {
  const { user, loading } = useAuth();
  const isLoggedIn = !loading && !!user;
  
  // Show Julia for unauthenticated users, Mentor IV for authenticated
  const mainAgent = isLoggedIn ? mentorIvAgent : juliaAgent;
  const agentLabel = isLoggedIn ? "Lead Orchestrator" : "Your First Point of Contact";

  return (
    <section className="relative pt-24 pb-12 overflow-hidden">
      {/* Background gradient */}
      <div className="absolute inset-0 bg-gradient-to-b from-background via-muted/20 to-background" />
      
      <div className="container mx-auto px-4 relative z-10">
        {/* Section Header */}
        <div className="text-center mb-16 space-y-4">
          <div className="inline-flex items-center gap-2 text-primary font-semibold text-sm uppercase tracking-wider">
            <Bot className="w-4 h-4" />
            AI-Powered Support
          </div>
          <h2 className="text-3xl md:text-4xl font-bold text-foreground">
            Your Dream Team of Agents
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Meet the AI agents inspired by legendary leaders, working 24/7 to guide your journey, amplify your impact, and help you achieve your boldest goals.
          </p>
        </div>

        {/* Main Agent - Julia for unauthenticated, IV for authenticated */}
        <div className="mb-8">
          <div className="relative bg-card rounded-2xl p-8 border border-primary/20 max-w-3xl mx-auto overflow-hidden">
            <div className="absolute top-4 right-4 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-medium">
              {agentLabel}
            </div>
            <div className="absolute top-0 right-0 w-64 h-64 rounded-full bg-primary/5 blur-3xl" />
            
            <div className="flex flex-col md:flex-row items-center gap-6 relative z-10">
              <div className="w-24 h-24 rounded-2xl overflow-hidden flex-shrink-0 border-2 border-primary/30">
                <img 
                  src={mainAgent.imageUrl} 
                  alt={mainAgent.name}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="text-center md:text-left">
                <h3 className="text-2xl font-bold text-foreground mb-1">
                  {mainAgent.name}
                </h3>
                <p className="text-primary font-medium mb-2">{mainAgent.role}</p>
                <p className="text-muted-foreground">
                  {mainAgent.description}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Pill box - Learn more about Dream Team */}
        <div className="max-w-3xl mx-auto mb-8">
          <div className="bg-gradient-to-r from-primary/10 via-primary/5 to-primary/10 rounded-2xl p-6 border border-primary/20">
            <p className="text-foreground font-medium mb-1">
              Learn more about your Dream Team and our team of Agents.
            </p>
            <p className="text-sm text-muted-foreground">
              We are inspired by—and have learned from—the very best. Explore the full roster of Agents who power our platform and the leaders who inspire how we build, innovate, and lead.{" "}
              <Link 
                to="/agents"
                className="text-primary font-medium hover:underline inline-flex items-center gap-1"
              >
                Click here to learn more
                <ArrowRight className="w-4 h-4" />
              </Link>
            </p>
          </div>
        </div>

        {/* Celebrity-Inspired Agents - 5 columns */}
        <div className="mb-6">
          <p className="text-center text-sm text-muted-foreground mb-4 font-medium uppercase tracking-wide">
            Inspired by Legendary Leaders
          </p>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            {celebrityAgents.map((agent) => (
              <AgentCard key={agent.name} agent={agent} showInspiredBy={true} />
            ))}
          </div>
        </div>

        {/* EBW.ONE Expert Agents - 6 columns */}
        <div className="mb-8">
          <p className="text-center text-sm text-muted-foreground mb-4 font-medium uppercase tracking-wide">
            EBW.ONE Expert Agents
          </p>
          <div className="grid grid-cols-2 md:grid-cols-7 gap-4">
            {expertAgents.map((agent) => (
              <AgentCard key={agent.name} agent={agent} showInspiredBy={false} />
            ))}
          </div>
        </div>

        {/* Bottom CTA */}
        <div className="text-center mt-12 space-y-3">
          <p className="text-muted-foreground">
            All agents work together, orchestrated by IV, to deliver personalized guidance every day.
          </p>
          <div className="inline-flex items-center gap-2 text-primary text-sm font-medium">
            <Sparkles className="w-4 h-4" />
            Powered by EBW Intelligence
          </div>
        </div>
      </div>
    </section>
  );
};

export default LandingDreamTeam;
