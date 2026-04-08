import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import { X } from 'lucide-react';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import OneSignal from '@/components/layout/OneSignal';
import mentorIvAvatar from '@/assets/mentor-iv-avatar.jpg';
import { journeySteps } from '@/data/ecosystemData';
import EcosystemMap from '@/components/ecosystem/EcosystemMap';

const LIVE_GOLD = '#F5A623';
const LIVE_STEPS = new Set([0, 1, 4, 6]);
const STEP_TIMELINE: Record<number, string> = { 2: 'Q2 2026', 3: 'Q2 2026', 5: 'Q3 2026' };

type PanelId = 'world' | 'you' | 'bridge' | null;

const WorldOfOneVisual = () => {
  const [expanded, setExpanded] = useState<PanelId>(null);
  const [activeStep, setActiveStep] = useState<number | null>(null);

  const toggle = (id: PanelId) => {
    setExpanded(expanded === id ? null : id);
    setActiveStep(null);
  };

  return (
    <div className="w-full max-w-6xl mx-auto">
      {/* ── Main Flow: World of ONE → A BRIDGE (7 pillars) → YOU ── */}
      <div className="relative flex flex-col md:flex-row items-center justify-center gap-6 md:gap-0 py-8">
        
        {/* Panel 1: The World of ONE */}
        <motion.button
          onClick={() => window.open('/world-of-one', '_blank')}
          className="group relative flex flex-col items-center gap-3 p-6 rounded-2xl border transition-all duration-300 hover:scale-105 w-full md:w-[220px] flex-shrink-0"
          style={{
            borderColor: 'rgba(255,248,240,0.1)',
            background: 'rgba(255,248,240,0.03)',
          }}
          whileHover={{ y: -4 }}
        >
          <svg width="100" height="100" viewBox="0 0 120 120" className="mb-1">
            <circle cx="60" cy="60" r="22" fill="#FF6B35" fillOpacity="0.15" stroke="#FF6B35" strokeWidth="2" />
            <text x="60" y="62" textAnchor="middle" dominantBaseline="central" fill="#FFF8F0" fontSize="11" fontWeight="700" fontFamily="'Montserrat', sans-serif">ONE</text>
            {[0, 45, 90, 135, 180, 225, 270, 315].map((angle, i) => {
              const r = 42;
              const x = 60 + r * Math.cos((angle * Math.PI) / 180);
              const y = 60 + r * Math.sin((angle * Math.PI) / 180);
              const colors = ['#E91E8C', '#00BFB3', '#FF6B35', '#F5A623', '#E91E8C', '#00BFB3', '#FF6B35', '#F5A623'];
              return (
                <g key={i}>
                  <line x1="60" y1="60" x2={x} y2={y} stroke="#FFF8F0" strokeWidth="0.5" opacity="0.15" />
                  <circle cx={x} cy={y} r={6} fill={colors[i]} fillOpacity="0.25" stroke={colors[i]} strokeWidth="1" strokeOpacity="0.6">
                    <animate attributeName="r" values="5;7;5" dur={`${2 + i * 0.3}s`} repeatCount="indefinite" />
                  </circle>
                </g>
              );
            })}
          </svg>
          <span className="font-playfair text-sm md:text-base font-bold italic text-[hsl(30,100%,97%)]">The ONE Ecosystem</span>
          <span className="text-[10px] text-[hsl(30,20%,70%)] font-body text-center leading-snug">
            The $28 Trillion Economy<br />Click to Explore
          </span>
          <span className="text-[9px] text-[hsl(var(--ebw-teal))] font-body uppercase tracking-widest mt-1">
            ▼ Click to Explore
          </span>
        </motion.button>

        {/* Arrow: World → Bridge */}
        <div className="hidden md:flex items-center mx-1">
          <svg width="30" height="20" viewBox="0 0 30 20">
            <line x1="0" y1="10" x2="20" y2="10" stroke="#FFF8F0" strokeWidth="1" strokeDasharray="3 3" opacity="0.3" />
            <polygon points="20,6 28,10 20,14" fill="#FFF8F0" opacity="0.3" />
          </svg>
        </div>
        <div className="md:hidden flex items-center">
          <svg width="20" height="30" viewBox="0 0 20 30">
            <line x1="10" y1="0" x2="10" y2="20" stroke="#FFF8F0" strokeWidth="1" strokeDasharray="3 3" opacity="0.3" />
            <polygon points="6,20 10,28 14,20" fill="#FFF8F0" opacity="0.3" />
          </svg>
        </div>

        {/* Panel 2: A BRIDGE — 7 Pillars */}
        <motion.button
          onClick={() => toggle('bridge')}
          className="group relative flex flex-col items-center gap-3 p-5 rounded-2xl border transition-all duration-300 hover:scale-105 w-full md:w-auto flex-shrink-0"
          style={{
            borderColor: expanded === 'bridge' ? LIVE_GOLD : 'rgba(245,166,35,0.2)',
            background: expanded === 'bridge' ? 'rgba(245,166,35,0.08)' : 'rgba(245,166,35,0.03)',
          }}
          whileHover={{ y: -4 }}
        >
          {/* 7 Pillars visual */}
          <div className="flex items-end gap-1 h-16 mb-1">
            {journeySteps.map((step, i) => {
              const heights = [32, 38, 44, 50, 56, 60, 64];
              const colors = ['#FFFFFF', '#FF6B35', '#F5A623', '#00BFB3', '#4A90D9', '#9B59B6', '#1A1A2E'];
              const borderColors = ['#FFFFFF', '#FF6B35', '#F5A623', '#00BFB3', '#4A90D9', '#9B59B6', '#FFF8F0'];
              return (
                <div
                  key={step.letter}
                  className="w-5 md:w-6 rounded-t-sm border transition-all"
                  style={{
                    height: heights[i],
                    backgroundColor: `${colors[i]}15`,
                    borderColor: `${borderColors[i]}40`,
                    borderBottomWidth: 0,
                  }}
                />
              );
            })}
          </div>
          <span className="font-playfair text-sm md:text-base font-bold italic text-[hsl(30,100%,97%)]">A BRIDGE</span>
          <span className="text-[10px] text-[hsl(30,20%,70%)] font-body text-center leading-snug">
            Making the Impossible Possible
          </span>
          <span className="text-[9px] font-body uppercase tracking-widest mt-1" style={{ color: LIVE_GOLD }}>
            {expanded === 'bridge' ? '▲ Close' : '▼ Click to Learn More'}
          </span>
        </motion.button>

        {/* Arrow: Bridge → YOU */}
        <div className="hidden md:flex items-center mx-1">
          <svg width="30" height="20" viewBox="0 0 30 20">
            <line x1="0" y1="10" x2="20" y2="10" stroke="#FFF8F0" strokeWidth="1" strokeDasharray="3 3" opacity="0.3" />
            <polygon points="20,6 28,10 20,14" fill="#FFF8F0" opacity="0.3" />
          </svg>
        </div>
        <div className="md:hidden flex items-center">
          <svg width="20" height="30" viewBox="0 0 20 30">
            <line x1="10" y1="0" x2="10" y2="20" stroke="#FFF8F0" strokeWidth="1" strokeDasharray="3 3" opacity="0.3" />
            <polygon points="6,20 10,28 14,20" fill="#FFF8F0" opacity="0.3" />
          </svg>
        </div>

        {/* Panel 3: YOU */}
        <motion.button
          onClick={() => toggle('you')}
          className="group relative flex flex-col items-center gap-3 p-6 rounded-2xl border transition-all duration-300 hover:scale-105 w-full md:w-[220px] flex-shrink-0"
          style={{
            borderColor: expanded === 'you' ? '#FF6B35' : 'rgba(255,248,240,0.1)',
            background: expanded === 'you' ? 'rgba(255,107,53,0.08)' : 'rgba(255,248,240,0.03)',
          }}
          whileHover={{ y: -4 }}
        >
          <div className="relative">
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-20 h-20 rounded-full border border-[hsl(30,100%,50%)]/20 animate-ping" style={{ animationDuration: '3s' }} />
            </div>
            <div className="relative z-10 w-16 h-16 flex items-center justify-center">
              <OneSignal size="md" />
            </div>
          </div>
          <span className="font-playfair text-sm md:text-base font-bold italic text-[hsl(30,100%,97%)] mt-2">YOU</span>
          <span className="text-[10px] text-[hsl(30,20%,70%)] font-body text-center leading-snug">
            No one is you &<br />that is your power
          </span>
          <span className="text-[9px] text-primary font-body uppercase tracking-widest mt-1">
            {expanded === 'you' ? '▲ Close' : '▼ Click to Learn More'}
          </span>
        </motion.button>
      </div>

      {/* ── IV-ONE Supporting Brace ── */}
      <div
        className="flex flex-col items-center -mt-2 mb-4 cursor-pointer group"
        onClick={() => window.open('/ivone', '_blank')}
      >
        {/* Curly brace SVG */}
        <svg width="300" height="30" viewBox="0 0 300 30" className="hidden md:block opacity-40">
          <path d="M10,2 Q10,15 75,15 L135,15 Q150,15 150,28 Q150,15 165,15 L225,15 Q290,15 290,2" fill="none" stroke="#E91E8C" strokeWidth="1.5" />
        </svg>
        <div className="flex flex-col items-center gap-2 mt-2 group-hover:scale-105 transition-transform">
          <div className="w-14 h-14 rounded-full overflow-hidden border-2 border-[hsl(var(--ebw-hotpink))]/40">
            <img src={mentorIvAvatar} alt="IV" className="w-full h-full object-cover" />
          </div>
          <span className="font-playfair text-sm font-bold italic text-[hsl(30,100%,97%)]">IV-ONE</span>
          <span className="text-[10px] text-[hsl(30,20%,70%)] font-body text-center leading-snug max-w-[260px]">
            Your always-on trusted mentor & proven guide
          </span>
          <span className="text-[9px] text-[hsl(var(--ebw-hotpink))] font-body uppercase tracking-widest mt-1">
            ▼ Click to Learn More
          </span>
        </div>
      </div>

      {/* ── Modal Panels ── */}

      <Dialog open={expanded === 'bridge'} onOpenChange={(open) => { if (!open) { setExpanded(null); setActiveStep(null); } }}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto bg-[hsl(234,33%,12%)] border-[#F5A623]/30 p-6 md:p-8">
          <h3 className="font-playfair text-xl md:text-2xl font-bold italic text-[hsl(30,100%,97%)] mb-2 text-center">
            A BRIDGE — 7 Steps to Growth
          </h3>
          <p className="font-body text-xs text-[hsl(30,20%,70%)] text-center mb-6">
            Making the impossible possible — IV's proven methodology connecting the right person, at the right time, for the right opportunity
          </p>
          <div className="relative flex items-center justify-between mb-4">
            <div className="absolute top-5 left-[5%] right-[5%] h-[2px] bg-gradient-to-r from-[#F5A623] via-[#D4941F] to-[#F5A623] opacity-40 rounded-full" />
            {journeySteps.map((step, i) => {
              const isActive = activeStep === i;
              const isLiveStep = LIVE_STEPS.has(i);
              return (
                <motion.button
                  key={step.letter}
                  onClick={(e) => { e.stopPropagation(); setActiveStep(isActive ? null : i); }}
                  className="relative z-10 flex flex-col items-center gap-1"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 + i * 0.05 }}
                >
                  <div
                    className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold transition-all duration-300 border-2 ${isLiveStep ? 'ring-2 ring-offset-1' : ''}`}
                    style={{
                      borderColor: isLiveStep ? '#FFF8F0' : LIVE_GOLD,
                      backgroundColor: isActive ? `${LIVE_GOLD}40` : isLiveStep ? `${LIVE_GOLD}35` : `${LIVE_GOLD}10`,
                      color: isActive || isLiveStep ? '#FFF8F0' : LIVE_GOLD,
                      boxShadow: isLiveStep ? `0 0 14px ${LIVE_GOLD}60` : isActive ? `0 0 16px ${LIVE_GOLD}40` : 'none',
                    }}
                  >
                    {i + 1}
                  </div>
                  <span className="text-[9px] font-medium tracking-wide" style={{ color: isActive || isLiveStep ? '#FFF8F0' : `${LIVE_GOLD}99` }}>
                    {step.label}
                  </span>
                  {isLiveStep && (
                    <span className="text-[7px] font-bold tracking-widest uppercase px-1.5 py-0.5 rounded-full" style={{ color: '#1A1A2E', backgroundColor: LIVE_GOLD }}>LIVE</span>
                  )}
                  {!isLiveStep && STEP_TIMELINE[i] && (
                    <span className="text-[7px] font-bold tracking-widest uppercase px-1.5 py-0.5 rounded-full" style={{ color: '#888', backgroundColor: 'rgba(136,136,136,0.15)' }}>{STEP_TIMELINE[i]}</span>
                  )}
                </motion.button>
              );
            })}
          </div>
          <AnimatePresence mode="wait">
            {activeStep !== null && (
              <motion.p
                key={activeStep}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                className="text-center text-sm text-[hsl(30,20%,70%)] font-body"
              >
                <span className="font-semibold text-[hsl(30,100%,97%)]">{journeySteps[activeStep].label}</span>
                {journeySteps[activeStep].name && (
                  <span className="text-[hsl(30,100%,97%)]/70 italic"> — "{journeySteps[activeStep].name}"</span>
                )}
                <span className="text-[hsl(30,20%,70%)]">: {journeySteps[activeStep].description}</span>
              </motion.p>
            )}
          </AnimatePresence>
          <div className="text-center mt-4">
            <Link to="/a-bridge" className="text-xs font-montserrat uppercase tracking-widest text-[#F5A623] hover:text-white transition-colors">
              Deep Dive Into A BRIDGE →
            </Link>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={expanded === 'you'} onOpenChange={(open) => !open && setExpanded(null)}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto bg-[hsl(234,33%,12%)] border-[#FF6B35]/30 p-6 md:p-8">
          <div className="text-center mb-4">
            <OneSignal size="lg" />
          </div>
          <h3 className="font-playfair text-xl md:text-2xl font-bold italic text-[hsl(30,100%,97%)] mb-3 text-center">
            You Are The ONE
          </h3>
          <p className="font-body text-sm text-[hsl(30,100%,97%)]/80 leading-relaxed mb-4 text-center max-w-lg mx-auto">
            No one is you and that is your power. Your ONE Badge is your signal — it magnetizes personalized opportunities to you.
          </p>
          <div className="grid sm:grid-cols-2 gap-3 mb-4">
            {[
              { label: 'ONE Signal Badge', desc: 'Shows where you are and unlocks personalized support' },
              { label: 'Live Starter Website', desc: 'Your personal profile at ebw.one/u/you' },
              { label: '75 BANXX Credits', desc: 'Loaded into your wallet from day one' },
              { label: 'Personal Dashboard', desc: 'Tools, recommendations, and progress tracking' },
            ].map((item) => (
              <div key={item.label} className="flex items-start gap-2 text-xs font-body py-2 px-3 rounded-lg" style={{ background: 'rgba(255,107,53,0.06)' }}>
                <span className="text-primary mt-0.5">✓</span>
                <div>
                  <span className="text-[hsl(30,100%,97%)] font-semibold">{item.label}</span>
                  <span className="text-[hsl(30,20%,70%)] block">{item.desc}</span>
                </div>
              </div>
            ))}
          </div>
          <div className="text-center">
            <Link to="/signals" className="text-xs font-montserrat uppercase tracking-widest text-primary hover:text-white transition-colors">
              Learn More About Your Signal →
            </Link>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default WorldOfOneVisual;
