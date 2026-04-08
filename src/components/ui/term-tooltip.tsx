import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { HelpCircle } from "lucide-react";

interface TermTooltipProps {
  term: "banxx" | "credits" | "signal" | "connections" | "referrals";
  children?: React.ReactNode;
  showIcon?: boolean;
}

const termDefinitions: Record<TermTooltipProps["term"], { title: string; description: string }> = {
  banxx: {
    title: "BANXX",
    description: "Your ecosystem wallet. Earn credits by completing actions, referring others, and engaging with the community. Spend them on expert consultations and premium features."
  },
  credits: {
    title: "Credits",
    description: "The currency of the ecosystem. Earn through referrals, assessments, and engagement. Use to book experts, unlock features, and grow your business."
  },
  signal: {
    title: "Your Signal",
    description: "Think of it like a bat signal — your unique profile that broadcasts what you need and what you offer to the network. Complete your assessment to activate it."
  },
  connections: {
    title: "Connections",
    description: "Members matched to you based on complementary skills, industries, and goals. Quality over quantity — we surface the right people at the right time."
  },
  referrals: {
    title: "Referrals",
    description: "People you've invited to the ecosystem. Earn 20% commission on their membership and assessment fees, plus bonus credits when they engage."
  }
};

export function TermTooltip({ term, children, showIcon = true }: TermTooltipProps) {
  const { title, description } = termDefinitions[term];

  return (
    <TooltipProvider>
      <Tooltip delayDuration={200}>
        <TooltipTrigger asChild>
          <span className="inline-flex items-center gap-1 cursor-help border-b border-dotted border-muted-foreground/50 hover:border-primary transition-colors">
            {children || title}
            {showIcon && <HelpCircle className="w-3.5 h-3.5 text-muted-foreground" />}
          </span>
        </TooltipTrigger>
        <TooltipContent 
          side="top" 
          className="max-w-[280px] p-3 bg-card border shadow-lg"
        >
          <p className="font-semibold text-foreground mb-1">{title}</p>
          <p className="text-sm text-muted-foreground leading-relaxed">{description}</p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
