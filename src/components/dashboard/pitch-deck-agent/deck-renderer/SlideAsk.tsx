/**
 * SlideAsk - The Ask slide
 * Shows raise amount, use of funds, and outcomes
 */

import { motion } from 'framer-motion';
import { Target, DollarSign, TrendingUp, CheckCircle2 } from 'lucide-react';

interface SlideAskProps {
  title: string;
  bullets: string[];
  raiseAmount?: string;
  useOfFunds?: string[];
  outcome?: string;
}

export function SlideAsk({ title, bullets, raiseAmount, useOfFunds, outcome }: SlideAskProps) {
  return (
    <div className="w-full h-full flex flex-col p-12 bg-gradient-to-br from-background to-primary/5">
      <motion.h2
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-3xl md:text-4xl font-bold text-foreground mb-10"
      >
        {title}
      </motion.h2>
      
      <div className="flex-1 flex gap-10">
        {/* Left: The Ask */}
        <div className="flex-1 flex flex-col justify-center">
          {/* Raise amount highlight */}
          {raiseAmount && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-primary/10 rounded-2xl p-8 mb-8 border border-primary/20"
            >
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-full bg-primary flex items-center justify-center">
                  <DollarSign className="h-7 w-7 text-primary-foreground" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground font-medium">Raising</p>
                  <p className="text-3xl md:text-4xl font-bold text-foreground">{raiseAmount}</p>
                </div>
              </div>
            </motion.div>
          )}
          
          {/* Bullets / Key points */}
          <div className="space-y-4">
            {bullets.map((bullet, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1 * (index + 1) }}
                className="flex items-start gap-3"
              >
                <CheckCircle2 className="h-5 w-5 text-green-600 flex-shrink-0 mt-0.5" />
                <p className="text-lg text-foreground/90">{bullet}</p>
              </motion.div>
            ))}
          </div>
        </div>
        
        {/* Right: Use of Funds breakdown */}
        {useOfFunds && useOfFunds.length > 0 && (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
            className="w-2/5 bg-muted/30 rounded-2xl p-6 border border-border/50"
          >
            <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-4">
              Use of Funds
            </h3>
            <div className="space-y-3">
              {useOfFunds.map((item, index) => (
                <div
                  key={index}
                  className="flex items-center gap-3"
                >
                  <div className="w-3 h-3 rounded-full bg-primary" style={{
                    opacity: 1 - (index * 0.2)
                  }} />
                  <span className="text-sm text-foreground">{item}</span>
                </div>
              ))}
            </div>
            
            {/* Outcome */}
            {outcome && (
              <div className="mt-6 pt-4 border-t border-border/50">
                <div className="flex items-center gap-2 mb-2">
                  <Target className="h-4 w-4 text-primary" />
                  <span className="text-xs font-semibold text-muted-foreground uppercase">12-Month Outcome</span>
                </div>
                <p className="text-sm font-medium text-foreground">{outcome}</p>
              </div>
            )}
          </motion.div>
        )}
      </div>
    </div>
  );
}
