import { motion } from 'framer-motion';
import { Bot, Sparkles } from 'lucide-react';

interface BuildWithIVHeroProps {
  displayName: string | null;
}

export function BuildWithIVHero({ displayName }: BuildWithIVHeroProps) {
  const firstName = displayName?.replace(/-/g, ' ').split(' ')[0] || 'there';

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="text-center space-y-6 pt-8 pb-10"
    >
      {/* IV avatar */}
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ delay: 0.15, type: 'spring', stiffness: 140 }}
        className="mx-auto w-20 h-20 rounded-full bg-gradient-to-br from-primary/20 to-accent/10 flex items-center justify-center shadow-xl shadow-primary/10"
      >
        <Bot className="h-10 w-10 text-primary" />
      </motion.div>

      <div className="space-y-2">
        <h1 className="font-display text-2xl md:text-3xl font-bold text-foreground">
          Hey {firstName} — IV has reviewed your ONEprint
        </h1>
        <p className="text-muted-foreground text-base max-w-md mx-auto leading-relaxed">
          and is ready to help you take your next step. Pick what matters most right now.
        </p>
      </div>

      {/* Subtle status chip */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.4 }}
        className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-medium"
      >
        <Sparkles className="w-3 h-3" />
        Phase 1 · Profile & Offer Builder
      </motion.div>
    </motion.div>
  );
}
