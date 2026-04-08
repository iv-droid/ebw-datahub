/**
 * SlideCover - Auto-generated cover slide with premium visuals
 * 
 * Features:
 * - Subtle gradient background
 * - Abstract shapes
 * - Logo + tagline placement
 * - "Raising $X" badge if present
 */

import { motion } from 'framer-motion';
import { DeckTheme } from './DeckTheme';

interface SlideCoverProps {
  title: string;
  tagline?: string;
  companyName?: string;
  raiseAmount?: string;
  logoUrl?: string;
}

export function SlideCover({ 
  title, 
  tagline, 
  companyName,
  raiseAmount,
  logoUrl 
}: SlideCoverProps) {
  return (
    <div className="w-full h-full relative overflow-hidden bg-gradient-to-br from-background via-background to-primary/10">
      {/* Abstract decorative shapes */}
      <div className="absolute inset-0 overflow-hidden">
        {/* Top right corner glow */}
        <div className="absolute -top-20 -right-20 w-96 h-96 bg-gradient-radial from-primary/20 via-primary/5 to-transparent rounded-full blur-3xl" />
        
        {/* Bottom left corner glow */}
        <div className="absolute -bottom-32 -left-32 w-80 h-80 bg-gradient-radial from-primary/15 via-primary/5 to-transparent rounded-full blur-3xl" />
        
        {/* Subtle geometric lines */}
        <svg className="absolute inset-0 w-full h-full opacity-[0.03]" preserveAspectRatio="none">
          <defs>
            <pattern id="grid" width="60" height="60" patternUnits="userSpaceOnUse">
              <path d="M 60 0 L 0 0 0 60" fill="none" stroke="currentColor" strokeWidth="1"/>
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid)" />
        </svg>
        
        {/* Floating accent circles */}
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3, duration: 0.8 }}
          className="absolute top-[15%] right-[10%] w-32 h-32 border border-primary/10 rounded-full"
        />
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.5, duration: 0.8 }}
          className="absolute bottom-[20%] left-[8%] w-24 h-24 border border-primary/20 rounded-full"
        />
      </div>
      
      {/* Logo placement */}
      {logoUrl && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className={DeckTheme.logo.position}
        >
          <img src={logoUrl} alt={companyName} className={DeckTheme.logo.size} />
        </motion.div>
      )}
      
      {/* Raising badge */}
      {raiseAmount && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.4 }}
          className="absolute top-6 right-6"
        >
          <div className="px-4 py-2 bg-primary/10 border border-primary/20 rounded-full">
            <span className="text-sm font-semibold text-primary">
              Raising {raiseAmount}
            </span>
          </div>
        </motion.div>
      )}
      
      {/* Main content - centered */}
      <div className="absolute inset-0 flex flex-col items-center justify-center px-12 z-10">
        {/* Company name (if no logo) */}
        {!logoUrl && companyName && (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="text-sm font-semibold text-primary uppercase tracking-[0.3em] mb-6"
          >
            {companyName}
          </motion.p>
        )}
        
        {/* Main title */}
        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.6 }}
          className={`${DeckTheme.typography.slideTitle} text-foreground text-center max-w-4xl leading-tight`}
        >
          {title}
        </motion.h1>
        
        {/* Tagline */}
        {tagline && (
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 0.5 }}
            className={`${DeckTheme.typography.slideSubtitle} text-muted-foreground mt-6 text-center max-w-2xl`}
          >
            {tagline}
          </motion.p>
        )}
        
        {/* Decorative line under title */}
        <motion.div
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ delay: 0.7, duration: 0.5 }}
          className="mt-8 w-24 h-1 bg-gradient-to-r from-transparent via-primary to-transparent rounded-full"
        />
      </div>
      
      {/* Footer */}
      <div className={DeckTheme.footer.position}>
        <div className={DeckTheme.footer.layout}>
          <span className={DeckTheme.footer.text}>
            {companyName || ''}
          </span>
          <span className={DeckTheme.footer.text}>
            Confidential
          </span>
        </div>
      </div>
    </div>
  );
}
