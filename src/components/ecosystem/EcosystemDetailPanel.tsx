import { forwardRef } from 'react';
import { motion } from 'framer-motion';
import { X } from 'lucide-react';
import { EcosystemNode } from '@/data/ecosystemData';

interface Props {
  node: EcosystemNode;
  onClose: () => void;
}

const ringLabels: Record<string, string> = {
  center: 'Nucleus',
  inner: 'Core Tools',
  middle: 'Growth Engine',
  outer: 'Ecosystem Forces',
};

export const EcosystemDetailPanel = forwardRef<HTMLDivElement, Props>(({ node, onClose }, ref) => {
  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 40 }}
      transition={{ duration: 0.3 }}
      className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 w-[90%] max-w-lg bg-card border border-border rounded-2xl p-6 shadow-2xl"
    >
      <button
        onClick={onClose}
        className="absolute top-4 right-4 text-muted-foreground hover:text-foreground transition-colors"
      >
        <X size={18} />
      </button>
      <p className="font-body text-xs tracking-[0.15em] uppercase text-muted-foreground mb-1">
        {ringLabels[node.ring]}
      </p>
      <h2 className="font-montserrat text-xl font-bold italic text-foreground mb-3">
        {node.label}
      </h2>
      <p className="font-body text-sm text-muted-foreground leading-relaxed">
        {node.description}
      </p>
    </motion.div>
  );
});

EcosystemDetailPanel.displayName = 'EcosystemDetailPanel';
