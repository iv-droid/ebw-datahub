import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import heroNetworkBg from "@/assets/hero-network-bg.jpg";

// Generate random positions for the scattered light nodes
const generateNodes = (count: number) => {
  return Array.from({ length: count }, (_, i) => ({
    id: i,
    x: Math.random() * 100,
    y: Math.random() * 100,
    size: Math.random() * 6 + 2,
    delay: Math.random() * 2,
  }));
};

interface HeroFindTheOneProps {
  onOpenCodeModal?: () => void;
  onOpenGiftCardModal?: () => void;
}

const HeroFindTheOne = ({ onOpenCodeModal, onOpenGiftCardModal }: HeroFindTheOneProps) => {
  const [phase, setPhase] = useState<"scatter" | "magnetize" | "launch" | "reset">("scatter");
  const nodes = useMemo(() => generateNodes(40), []);
  
  // The ONE - positioned over Austin, Texas on the world map
  const theOnePosition = { x: 22, y: 42 };

  useEffect(() => {
    const sequence = async () => {
      // Phase 1: Scatter (nodes visible, THE ONE pulses brightly)
      setPhase("scatter");
      await new Promise((r) => setTimeout(r, 4000));
      
      // Phase 2: Magnetize (nodes pull toward THE ONE)
      setPhase("magnetize");
      await new Promise((r) => setTimeout(r, 2500));
      
      // Phase 3: Launch (THE ONE shoots off)
      setPhase("launch");
      await new Promise((r) => setTimeout(r, 2000));
      
      // Phase 4: Reset and loop
      setPhase("reset");
      await new Promise((r) => setTimeout(r, 500));
    };
    
    sequence();
    const interval = setInterval(sequence, 9000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="relative w-full h-[calc(100vh-56px)] overflow-hidden bg-black">
      {/* Background Image */}
      <div 
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: `url(${heroNetworkBg})` }}
      />
      
      {/* Dark Overlay - fades during launch */}
      <motion.div 
        className="absolute inset-0 bg-black/60"
        animate={{
          opacity: phase === "launch" ? 0.2 : 1
        }}
        transition={{ duration: 1.5, ease: "easeOut" }}
      />
      
      {/* Dawn/Light Overlay - appears during launch */}
      <motion.div 
        className="absolute inset-0 pointer-events-none"
        style={{
          background: "radial-gradient(ellipse 120% 80% at 22% 30%, hsl(40 100% 70% / 0.6), hsl(24 95% 53% / 0.3) 40%, transparent 70%)"
        }}
        initial={{ opacity: 0 }}
        animate={{
          opacity: phase === "launch" ? 1 : 0
        }}
        transition={{ duration: 1.2, ease: "easeOut" }}
      />
      
      {/* Warm light wash during launch */}
      <motion.div 
        className="absolute inset-0 pointer-events-none"
        style={{
          background: "linear-gradient(to top, transparent 30%, hsl(45 100% 90% / 0.15) 60%, hsl(45 100% 95% / 0.25) 100%)"
        }}
        initial={{ opacity: 0 }}
        animate={{
          opacity: phase === "launch" ? 1 : 0
        }}
        transition={{ duration: 1.5, ease: "easeOut" }}
      />
      
      {/* Gradient Overlays */}
      <motion.div 
        className="absolute inset-0 bg-gradient-to-b from-black via-transparent to-black"
        animate={{
          opacity: phase === "launch" ? 0.3 : 0.8
        }}
        transition={{ duration: 1.5 }}
      />
      <div 
        className="absolute inset-0 opacity-40"
        style={{
          background: "radial-gradient(ellipse 80% 50% at 50% -20%, hsl(24 95% 53% / 0.3), transparent)"
        }}
      />

      {/* Text Overlay */}
      <div className="absolute inset-0 z-20 flex flex-col items-start justify-center px-8 md:px-16 lg:px-24">
        
        {/* Valentine's Day BANXX Pill - Upper Left */}
        <motion.a
          href="https://banxx.ai"
          target="_blank"
          rel="noopener noreferrer"
          className="absolute top-4 left-8 md:left-16 lg:left-24 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full cursor-pointer hover:scale-105 transition-transform"
          style={{
            background: "linear-gradient(135deg, hsl(24 95% 53%) 0%, hsl(350 80% 55%) 100%)"
          }}
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8, delay: 0.3 }}
        >
          <span className="text-white text-[10px]">🧡</span>
          <span className="text-[9px] md:text-[10px] text-white font-medium">
            Buy BANXX Gift Cards for Valentines Day!
          </span>
          <span className="text-white text-[10px]">🧡</span>
        </motion.a>
        <motion.div
          className="inline-flex items-center gap-1.5 px-3 py-1.5 mb-6 rounded-full bg-black/40 border border-white/10 backdrop-blur-sm"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.2 }}
        >
          <span className="text-primary text-xs">✦</span>
          <span className="text-[10px] md:text-xs text-white/70 font-light tracking-wide">
            We are the trusted network powering the innovators building the final frontier of the $28 Trillion Global Economy.
          </span>
        </motion.div>
        <motion.h1 
          className="text-3xl md:text-5xl lg:text-6xl font-bold tracking-tight text-white text-left max-w-4xl"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.5 }}
        >
          A BRIDGE: Builders to the Future of The Global Economy.
        </motion.h1>
        <motion.p 
          className="mt-6 text-lg md:text-xl lg:text-2xl text-white/80 max-w-3xl text-left"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.8 }}
        >
          Inspired by Empowering a Billion Women and open to all, we are the visionaries, community, platform & ecosystem that connects, builds & rewards value creation as a natural magnet for creating impact, legacy & wealth.
        </motion.p>
        
        {/* BANXX Pricing Tagline */}
        <motion.p
          className="mt-2 text-[10px] md:text-[11px] text-white/50 font-light tracking-wide"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 1.1 }}
        >
          <span className="text-primary/70">BANXX Accepted here.</span> Free to start. Usage-based scaling. No hidden fees.
        </motion.p>
        
        {/* CTA Buttons - Above the fold */}
        <motion.div
          className="mt-6 flex flex-wrap gap-3"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 1.3 }}
        >
          <a 
            href="#how-it-works"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-primary text-white text-sm font-medium hover:bg-primary/90 transition-colors"
          >
            How It Works
          </a>
          <a 
            href="/community"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white/10 border border-white/20 text-white text-sm font-medium hover:bg-white/20 transition-colors backdrop-blur-sm"
          >
            Explore the Community
          </a>
        </motion.div>
        
        {/* Secondary Links - Below CTAs */}
        <motion.div
          className="mt-4 flex flex-wrap items-center gap-2 text-[11px] md:text-xs"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 1.5 }}
        >
          <Link 
            to="/auth" 
            className="text-white/70 hover:text-white transition-colors"
          >
            Already a Member? Login here
          </Link>
          <span className="text-white/40">|</span>
          <button 
            onClick={onOpenCodeModal}
            className="text-white/70 hover:text-white transition-colors"
          >
            Have an Invitation Code? Click Here
          </button>
          <span className="text-white/40">|</span>
          <button 
            onClick={onOpenGiftCardModal}
            className="text-primary hover:text-primary/80 transition-colors font-medium"
          >
            Redeem a BANXX Gift Card
          </button>
        </motion.div>
        
        {/* Join Movement Link */}
        <motion.div
          className="mt-1.5 text-[8px] md:text-[9px]"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 1.7 }}
        >
          <span className="text-white/50">
            Want to join the movement to invite others to build the final frontier of the global economy?{' '}
          </span>
          <a 
            href="/assessment/lite/join-movement"
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary/80 hover:text-primary transition-colors underline underline-offset-2"
          >
            Click here to learn more
          </a>
        </motion.div>
      </div>
      
      {/* Animated Floating Orbs */}
      <motion.div
        className="absolute w-96 h-96 rounded-full blur-3xl pointer-events-none"
        style={{
          top: "10%",
          left: "10%",
          background: "radial-gradient(circle, hsl(24 95% 53% / 0.15) 0%, transparent 70%)"
        }}
        animate={{
          scale: [1, 1.2, 1],
          opacity: [0.3, 0.5, 0.3]
        }}
        transition={{
          duration: 8,
          repeat: Infinity,
          ease: "easeInOut"
        }}
      />
      <motion.div
        className="absolute w-80 h-80 rounded-full blur-3xl pointer-events-none"
        style={{
          bottom: "10%",
          right: "10%",
          background: "radial-gradient(circle, hsl(174 72% 46% / 0.15) 0%, transparent 70%)"
        }}
        animate={{
          scale: [1.2, 1, 1.2],
          opacity: [0.2, 0.4, 0.2]
        }}
        transition={{
          duration: 10,
          repeat: Infinity,
          ease: "easeInOut"
        }}
      />

      {/* Scattered Light Nodes */}
      <AnimatePresence>
        {phase !== "reset" && nodes.map((node) => (
          <motion.div
            key={node.id}
            className="absolute rounded-full"
            style={{
              width: node.size,
              height: node.size,
              background: "radial-gradient(circle, hsl(24 95% 53% / 0.9), hsl(24 95% 53% / 0.3))",
              boxShadow: "0 0 10px hsl(24 95% 53% / 0.5)",
            }}
            initial={{
              left: `${node.x}%`,
              top: `${node.y}%`,
              opacity: 0,
              scale: 0
            }}
            animate={
              phase === "scatter"
                ? {
                    left: `${node.x}%`,
                    top: `${node.y}%`,
                    opacity: [0, 0.8, 0.6, 0.8],
                    scale: [0, 1, 0.8, 1]
                  }
                : phase === "magnetize"
                ? {
                    left: `${theOnePosition.x}%`,
                    top: `${theOnePosition.y}%`,
                    opacity: 0,
                    scale: 0.5
                  }
                : {
                    opacity: 0,
                    scale: 0
                  }
            }
            transition={{
              duration: phase === "scatter" ? 3 : 2,
              delay: phase === "scatter" ? node.delay * 0.5 : node.delay * 0.1,
              ease: phase === "magnetize" ? [0.4, 0, 0.2, 1] : "easeInOut"
            }}
          />
        ))}
      </AnimatePresence>

      {/* THE ONE - The Bright Light */}
      <AnimatePresence>
        {phase !== "reset" && (
          <motion.div
            className="absolute z-10"
            style={{
              left: "22%",
              top: "42%",
              transform: "translate(-50%, -50%)"
            }}
            initial={{ opacity: 0, scale: 0 }}
            animate={
              phase === "scatter"
                ? {
                    opacity: 1,
                    scale: [0, 1.2, 1, 1.2],
                    y: 0
                  }
                : phase === "magnetize"
                ? {
                    opacity: 1,
                    scale: [1.2, 2, 2.5],
                    y: 0
                  }
                : phase === "launch"
                ? {
                    opacity: [1, 1, 0],
                    scale: [2.5, 1, 0.5],
                    y: [0, -200, -800]
                  }
                : {
                    opacity: 0,
                    scale: 0
                  }
            }
            transition={{
              duration: phase === "scatter" ? 3 : phase === "magnetize" ? 2 : 1.5,
              ease: phase === "launch" ? [0.2, 0.8, 0.4, 1] : "easeInOut"
            }}
          >
            {/* Core glow */}
            <div 
              className="w-8 h-8 rounded-full relative"
              style={{
                background: "radial-gradient(circle, #fff 0%, hsl(24 95% 53%) 40%, transparent 70%)",
                boxShadow: `
                  0 0 20px hsl(24 95% 53% / 0.8),
                  0 0 40px hsl(24 95% 53% / 0.6),
                  0 0 60px hsl(24 95% 53% / 0.4),
                  0 0 80px hsl(24 95% 53% / 0.2)
                `
              }}
            />
            
            {/* Outer pulse rings */}
            <motion.div
              className="absolute inset-0 rounded-full"
              style={{
                border: "2px solid hsl(24 95% 53% / 0.5)"
              }}
              animate={{
                scale: [1, 3, 4],
                opacity: [0.8, 0.3, 0]
              }}
              transition={{
                duration: 2,
                repeat: Infinity,
                ease: "easeOut"
              }}
            />
            <motion.div
              className="absolute inset-0 rounded-full"
              style={{
                border: "1px solid hsl(174 72% 46% / 0.4)"
              }}
              animate={{
                scale: [1, 2.5, 3.5],
                opacity: [0.6, 0.2, 0]
              }}
              transition={{
                duration: 2,
                delay: 0.5,
                repeat: Infinity,
                ease: "easeOut"
              }}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Shooting star trail during launch */}
      <AnimatePresence>
        {phase === "launch" && (
          <motion.div
            className="absolute"
            style={{
              left: "22%",
              transform: "translateX(-50%)",
              width: 4,
              background: "linear-gradient(to bottom, hsl(24 95% 53%), transparent)",
              borderRadius: "2px"
            }}
            initial={{
              top: "42%",
              height: 0,
              opacity: 0
            }}
            animate={{
              top: ["42%", "25%", "0%"],
              height: [0, 150, 300],
              opacity: [0, 1, 0]
            }}
            transition={{
              duration: 1.5,
              ease: [0.2, 0.8, 0.4, 1]
            }}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

export default HeroFindTheOne;
