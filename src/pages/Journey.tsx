import React from 'react';
import { UniversalNavbar } from '@/components/layout/UniversalNavbar';
import { ABRIDGEJourney } from '@/components/journey/ABRIDGEJourney';
import { motion } from 'framer-motion';
import { ArrowLeft, BookOpen, Target } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useSafeBackNavigation } from '@/hooks/useSafeBackNavigation';

const Journey = () => {
  const navigate = useNavigate();
  const handleBack = useSafeBackNavigation();

  return (
    <div className="min-h-screen bg-background">
      <UniversalNavbar />
      
      <main className="container mx-auto px-4 py-8 pt-32 max-w-6xl">
        {/* Back Navigation */}
        <motion.button
          onClick={handleBack}
          className="flex items-center gap-2 text-muted-foreground hover:text-foreground mb-6 transition-colors"
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back</span>
        </motion.button>

        {/* Hero Section - Minimal */}
        <motion.div 
          className="text-center mb-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium mb-4">
            <BookOpen className="w-4 h-4" />
            From "Be The One"
          </div>
          <h1 className="text-3xl md:text-4xl font-display font-bold text-foreground mb-3">
            The A-BRIDGE™ System
          </h1>
          <p className="text-base text-muted-foreground max-w-xl mx-auto">
            Your bridge from vision to legacy. Understand the system in 90 seconds — 
            then always know where you are, why it matters, and what to do next.
          </p>
        </motion.div>

        {/* Quick Stats - Horizontal */}
        <motion.div 
          className="flex flex-wrap justify-center gap-3 mb-8"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <div className="px-4 py-2 rounded-full bg-orange-50 border border-orange-200 text-sm">
            <span className="font-bold text-orange-600">&lt;12%</span>
            <span className="text-muted-foreground ml-1">reach $100K+</span>
          </div>
          <div className="px-4 py-2 rounded-full bg-blue-50 border border-blue-200 text-sm">
            <span className="font-bold text-blue-600">&lt;3%</span>
            <span className="text-muted-foreground ml-1">reach $1M+</span>
          </div>
          <div className="px-4 py-2 rounded-full bg-purple-50 border border-purple-200 text-sm">
            <span className="font-bold text-purple-600">&lt;2%</span>
            <span className="text-muted-foreground ml-1">get funded</span>
          </div>
        </motion.div>

        {/* The Journey Component - Main Focus */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
        >
          <ABRIDGEJourney currentLevel={0} />
        </motion.div>

        {/* Four Circles - Compact */}
        <motion.div 
          className="mt-12 p-6 rounded-2xl bg-gradient-to-r from-primary/5 to-orange-50 border border-primary/20"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <div className="flex flex-col md:flex-row items-center gap-6">
            {/* Visual */}
            <div className="relative w-32 h-32 flex-shrink-0">
              <div className="absolute inset-0 rounded-full border-2 border-primary/20"></div>
              <div className="absolute inset-3 rounded-full border-2 border-primary/30"></div>
              <div className="absolute inset-6 rounded-full border-2 border-primary/50"></div>
              <div className="absolute inset-9 rounded-full border-2 border-primary/70"></div>
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center">
                  <Target className="w-5 h-5 text-white" />
                </div>
              </div>
            </div>
            
            {/* Text */}
            <div className="text-center md:text-left">
              <h3 className="text-lg font-semibold text-foreground mb-2">The Four Circles</h3>
              <p className="text-sm text-muted-foreground">
                Our logo represents four concentric circles — <strong>Entrepreneurs</strong>, <strong>Fortune 2000 Leaders</strong>, <strong>Government & Policy</strong>, and <strong>Capital Partners</strong>. 
                EBW.ONE sits at the center, bridging all worlds.
              </p>
            </div>
          </div>
        </motion.div>
      </main>
    </div>
  );
};

export default Journey;
