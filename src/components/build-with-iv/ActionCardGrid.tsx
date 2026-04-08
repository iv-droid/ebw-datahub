import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  Megaphone, FileText, DollarSign, CreditCard,
  Target, Compass, Sparkles, Lock
} from 'lucide-react';

interface ActionCard {
  id: string;
  icon: React.ElementType;
  title: string;
  description: string;
  available: boolean;
  route?: string;
  phase: 1 | 2;
}

const ACTION_CARDS: ActionCard[] = [
  {
    id: 'refine-headline',
    icon: Megaphone,
    title: 'Refine My Headline & Bio',
    description: 'IV will help you craft a compelling headline and bio that attracts your ideal clients.',
    available: true,
    route: '/build/refine-profile',
    phase: 1,
  },
  {
    id: 'build-offer',
    icon: FileText,
    title: 'Build My Offer',
    description: 'Define what you sell, who it\'s for, and why it matters — in clear, powerful language.',
    available: true,
    route: '/build/offer',
    phase: 1,
  },
  {
    id: 'set-pricing',
    icon: DollarSign,
    title: 'Set Up Pricing',
    description: 'Add your rates and packages so your profile is ready for business.',
    available: true,
    route: '/build/pricing',
    phase: 1,
  },
  {
    id: 'improve-page',
    icon: Target,
    title: 'Improve My Public Page',
    description: 'Make your ONEprint shareable and professional — IV will guide you through each section.',
    available: true,
    route: '/build/page-quality',
    phase: 1,
  },
  {
    id: 'connect-payments',
    icon: CreditCard,
    title: 'Set Up Payments',
    description: 'Connect Stripe so you can accept payments directly from your profile.',
    available: false,
    phase: 2,
  },
  {
    id: 'growth-plan',
    icon: Compass,
    title: 'Map My Growth Plan',
    description: 'IV will analyze your profile and create a personalized growth roadmap.',
    available: false,
    phase: 2,
  },
];

interface ActionCardGridProps {
  userId: string;
}

export function ActionCardGrid({ userId }: ActionCardGridProps) {
  const navigate = useNavigate();

  const phase1 = ACTION_CARDS.filter(c => c.phase === 1);
  const phase2 = ACTION_CARDS.filter(c => c.phase === 2);

  return (
    <div className="space-y-8">
      {/* Phase 1 — Available now */}
      <div className="space-y-4">
        <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">
          Ready Now
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {phase1.map((card, i) => (
            <motion.button
              key={card.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 + i * 0.08 }}
              onClick={() => card.route && navigate(card.route)}
              className="group text-left p-5 rounded-2xl border border-border bg-card/80 backdrop-blur-sm hover:border-primary/40 hover:shadow-lg hover:shadow-primary/5 transition-all duration-200"
            >
              <div className="flex items-start gap-4">
                <div className="p-2.5 rounded-xl bg-primary/10 text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                  <card.icon className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-foreground text-sm mb-1">
                    {card.title}
                  </h3>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    {card.description}
                  </p>
                </div>
              </div>
              <div className="mt-3 flex items-center gap-1 text-xs font-medium text-primary opacity-0 group-hover:opacity-100 transition-opacity">
                <Sparkles className="w-3 h-3" />
                Start with IV →
              </div>
            </motion.button>
          ))}
        </div>
      </div>

      {/* Phase 2 — Coming Soon */}
      <div className="space-y-4">
        <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">
          Coming Soon
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {phase2.map((card, i) => (
            <motion.div
              key={card.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 + i * 0.08 }}
              className="p-5 rounded-2xl border border-border/50 bg-muted/20 opacity-60"
            >
              <div className="flex items-start gap-4">
                <div className="p-2.5 rounded-xl bg-muted/40 text-muted-foreground">
                  <card.icon className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="font-semibold text-foreground/60 text-sm">
                      {card.title}
                    </h3>
                    <Lock className="w-3 h-3 text-muted-foreground" />
                  </div>
                  <p className="text-xs text-muted-foreground/70 leading-relaxed">
                    {card.description}
                  </p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
