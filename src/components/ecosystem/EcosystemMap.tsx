import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { centerNode, wedgeCategories, journeySteps, EcosystemNode, WedgeCategory } from '@/data/ecosystemData';
import { EcosystemDetailPanel } from './EcosystemDetailPanel';
import mentorIvAvatar from '@/assets/mentor-iv-avatar.jpg';
import OneSignal from '@/components/layout/OneSignal';

const BADGE_ASSET_BASE = 'https://hub.ebw.one/badges';
const orangeBadgeSrc = `${BADGE_ASSET_BASE}/orange.png`;

// ── colour helpers ──────────────────────────────────────────────
const colorMap: Record<string, string> = {
  'ebw-pink': '#E91E8C',
  'ebw-teal': '#00BFB3',
  'ebw-orange': '#FF6B35',
  secondary: '#00BFB3',
  foreground: '#FFF8F0',
};
const getColor = (c: string) => colorMap[c] || '#FFF8F0';

// ── live / "Now Open" nodes ─────────────────────────────────────
const LIVE_NODE_IDS = new Set([
  'you', 'banxx', 'blueprint', 'dashboard', 'events', 'oneprint',
  'compliance', 'safe-spaces', 'data-security', 'ip-protection', 'verified-members', 'data-privacy',
  'builder-tools', 'investors', 'enterprises', 'governments', 'innovators',
  'mentor-iv', 'online-community',
]);
const LIVE_GOLD = '#F5A623';
const LIVE_STEPS = new Set([0, 1, 4, 6]); // Steps 1, 2, 5 & 7
const STEP_TIMELINE: Record<number, string> = { 2: 'Q2 2026', 3: 'Q2 2026', 5: 'Q3 2026' };

// ── layout constants ────────────────────────────────────────────
const cx = 500;
const cy = 500;
const centerR = 68;
const ringRadii = { inner: 175, middle: 290, outer: 400 };
const mapR = 520;

// ── geometry helpers ────────────────────────────────────────────
const deg2rad = (d: number) => (d * Math.PI) / 180;
const polarToXY = (angle: number, radius: number) => ({
  x: cx + radius * Math.cos(deg2rad(angle)),
  y: cy + radius * Math.sin(deg2rad(angle)),
});

const describeArc = (sA: number, eA: number, rIn: number, rOut: number) => {
  const s1 = polarToXY(sA, rIn);
  const e1 = polarToXY(eA, rIn);
  const s2 = polarToXY(sA, rOut);
  const e2 = polarToXY(eA, rOut);
  const lg = eA - sA > 180 ? 1 : 0;
  return [
    `M ${s2.x} ${s2.y}`,
    `A ${rOut} ${rOut} 0 ${lg} 1 ${e2.x} ${e2.y}`,
    `L ${e1.x} ${e1.y}`,
    `A ${rIn} ${rIn} 0 ${lg} 0 ${s1.x} ${s1.y}`,
    'Z',
  ].join(' ');
};

// ── component ───────────────────────────────────────────────────
const EcosystemMap = ({ hideBridge = false, hideMentorIV = false }: { hideBridge?: boolean; hideMentorIV?: boolean } = {}) => {
  const navigate = useNavigate();
  const [selectedNode, setSelectedNode] = useState<EcosystemNode | null>(null);
  const [hoveredNode, setHoveredNode] = useState<string | null>(null);
  const [hoveredWedge, setHoveredWedge] = useState<string | null>(null);
  const [activeStep, setActiveStep] = useState<number | null>(null);

  const handleClick = (node: EcosystemNode) => {
    const isLive = LIVE_NODE_IDS.has(node.id);
    if (isLive && node.link) {
      navigate(node.link);
    } else {
      setSelectedNode(selectedNode?.id === node.id ? null : node);
    }
  };

  const wedgeAngle = 360 / wedgeCategories.length;
  const startOffset = -90 - wedgeAngle / 2;

  const bands = [
    { rIn: centerR + 8, rOut: (ringRadii.inner + ringRadii.middle) / 2 },
    { rIn: (ringRadii.inner + ringRadii.middle) / 2, rOut: (ringRadii.middle + ringRadii.outer) / 2 },
    { rIn: (ringRadii.middle + ringRadii.outer) / 2, rOut: mapR },
  ];

  const renderLabel = (
    text: string, x: number, y: number,
    fontSize: number, color: string, fontWeight: number, maxChars: number,
  ) => {
    const words = text.split(' ');
    const lines: string[] = [];
    let cur = '';
    for (const w of words) {
      if ((cur + ' ' + w).trim().length > maxChars && cur) {
        lines.push(cur.trim());
        cur = w;
      } else cur = (cur + ' ' + w).trim();
    }
    if (cur) lines.push(cur.trim());
    return lines.map((line, i) => (
      <text key={i} x={x} y={y + (i - (lines.length - 1) / 2) * (fontSize + 3)}
        textAnchor="middle" dominantBaseline="central" fill={color}
        fontSize={fontSize} fontFamily="'Space Grotesk', sans-serif"
        fontWeight={fontWeight} style={{ pointerEvents: 'none' }}>
        {line}
      </text>
    ));
  };

  const renderCircleNode = (node: EcosystemNode, x: number, y: number, r: number, delay: number) => {
    const baseColor = getColor(node.color);
    const isLive = LIVE_NODE_IDS.has(node.id);
    const color = isLive ? LIVE_GOLD : baseColor;
    const isActive = selectedNode?.id === node.id;
    const isHovered = hoveredNode === node.id;
    const isCenter = node.ring === 'center';
    const fontSize = isCenter ? 13 : r <= 24 ? 7 : r >= 36 ? 10 : 9;
    return (
      <motion.g key={node.id}
        initial={{ opacity: 0, scale: 0 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay, duration: 0.5, type: 'spring', stiffness: 160 }}
        style={{ cursor: 'pointer' }}
        onClick={() => handleClick(node)}
        onMouseEnter={() => setHoveredNode(node.id)}
        onMouseLeave={() => setHoveredNode(null)}>
        {isLive && (
          <circle cx={x} cy={y} r={r + 10} fill="none" stroke={LIVE_GOLD} strokeWidth="2"
            opacity={0.35} strokeDasharray="4 3" style={{ animation: 'spin 12s linear infinite', transformOrigin: `${x}px ${y}px` }} />
        )}
        <circle cx={x} cy={y} r={r + 6} fill="none" stroke={color} strokeWidth="1.5"
          opacity={isActive || isHovered ? 0.8 : isLive ? 0.4 : 0.08} style={{ transition: 'opacity 0.3s' }} />
        <circle cx={x} cy={y} r={r} fill={color}
          fillOpacity={isActive ? 0.35 : isHovered ? 0.25 : isLive ? 0.18 : 0.07}
          stroke={color} strokeWidth={isCenter ? 3 : isLive ? 2 : 1.5}
          style={{ transition: 'all 0.3s' }} />
        {isCenter && (
          <>
            {/* Pulsing rings */}
            <circle cx={x} cy={y} r={r + 12} fill="none" stroke="#FF6B35" strokeWidth="1.5"
              opacity={0.4}>
              <animate attributeName="r" values={`${r + 8};${r + 22};${r + 8}`} dur="2.5s" repeatCount="indefinite" />
              <animate attributeName="opacity" values="0.4;0;0.4" dur="2.5s" repeatCount="indefinite" />
            </circle>
            <circle cx={x} cy={y} r={r + 8} fill="none" stroke="#FF6B35" strokeWidth="1"
              opacity={0.25}>
              <animate attributeName="r" values={`${r + 6};${r + 18};${r + 6}`} dur="3s" begin="0.5s" repeatCount="indefinite" />
              <animate attributeName="opacity" values="0.25;0;0.25" dur="3s" begin="0.5s" repeatCount="indefinite" />
            </circle>
            {/* Badge image */}
            <image
              href={orangeBadgeSrc}
              x={x - 18} y={y - 26}
              width="36" height="36"
              style={{ pointerEvents: 'none' }}
            />
          </>
        )}
        {renderLabel(node.label, x, isCenter ? y + 20 : y, fontSize, isActive || isLive ? '#FFF8F0' : baseColor, isCenter ? 700 : 500, isCenter ? 16 : 11)}
        {isLive && !isCenter && (
          <>
            <circle cx={x + r - 4} cy={y - r + 4} r={5} fill={LIVE_GOLD} />
            <text x={x + r - 4} y={y - r + 4.5} textAnchor="middle" dominantBaseline="central"
              fill="#1A1A2E" fontSize="4" fontWeight="800" fontFamily="'Space Grotesk', sans-serif"
              style={{ pointerEvents: 'none' }}>✓</text>
          </>
        )}
      </motion.g>
    );
  };

  const getNodePositions = (wc: WedgeCategory, wedgeIndex: number) => {
    const sA = startOffset + wedgeIndex * wedgeAngle;
    const positions: { node: EcosystemNode; x: number; y: number; r: number; delay: number }[] = [];
    const ringGroups: Record<string, EcosystemNode[]> = { inner: [], middle: [], outer: [] };
    for (const n of wc.nodes) ringGroups[n.ring]?.push(n);

    for (const ring of ['inner', 'middle', 'outer'] as const) {
      const nodesInRing = ringGroups[ring];
      const count = nodesInRing.length;
      if (count === 0) continue;

      const isLargeOuter = ring === 'outer' && count > 4;
      const pad = isLargeOuter ? 3 : 8;
      const availAngle = wedgeAngle - pad * 2;

      if (isLargeOuter) {
        for (let j = 0; j < count; j++) {
          const row = Math.floor(j / 6);
          const colCount = Math.min(6, count - row * 6);
          const colIndex = j % 6;
          const radius = ringRadii.outer - 15 + row * 45;
          const rowAvail = availAngle * (0.9 - row * 0.05);
          const rowPad = (wedgeAngle - rowAvail) / 2;
          const angle = colCount === 1
            ? sA + wedgeAngle / 2
            : sA + rowPad + (rowAvail / (colCount - 1)) * colIndex;
          const p = polarToXY(angle, radius);
          positions.push({ node: nodesInRing[j], x: p.x, y: p.y, r: 22, delay: 0.7 + wedgeIndex * 0.08 + j * 0.03 });
        }
      } else {
        const radius = ringRadii[ring];
        for (let j = 0; j < count; j++) {
          const angle = count === 1 ? sA + wedgeAngle / 2 : sA + pad + (availAngle / (count - 1)) * j;
          const p = polarToXY(angle, radius);
          const nodeR = ring === 'inner' ? 36 : ring === 'middle' ? 33 : 38;
          const delayBase = ring === 'inner' ? 0.3 : ring === 'middle' ? 0.5 : 0.7;
          positions.push({ node: nodesInRing[j], x: p.x, y: p.y, r: nodeR, delay: delayBase + wedgeIndex * 0.08 + j * 0.05 });
        }
      }
    }
    return positions;
  };

  return (
    <div className="relative w-full bg-[hsl(234,33%,14%)] overflow-hidden flex flex-col items-center px-4 py-12">
      {/* ── Hero Statement ──────────────── */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className="w-full max-w-3xl mb-6 text-center z-10"
      >
        <p className="font-playfair text-xl md:text-2xl font-bold italic text-[hsl(30,100%,97%)] leading-snug mb-3">
          Inside EBW, we don't chase.{' '}
          <span className="text-[hsl(325,82%,52%)]">We Signal.</span>
        </p>
        <p className="font-body text-xs md:text-sm text-[hsl(30,20%,70%)] leading-relaxed max-w-2xl mx-auto mb-4">
          Mark Cuban famously said, <span className="italic text-[hsl(30,100%,97%)]/70">"Entrepreneurship is the ultimate sport. It's the greatest game in the world."</span>{' '}
          That said — half the world hasn't known the rules, how to play, or even how to get in.
          As a result, finding new innovations, investments, and opportunities takes time and is expensive.{' '}
          <span className="text-[hsl(30,100%,97%)]/90 font-medium">For women, this has meant that less than 12% ever get over $100K in annual revenue, less than 3% over $1M in annual revenue, and less than 2% funded.</span>{' '}
          We intend to change that not just for women — but for ALL who aspire and simply haven't had the ecosystem and/or access to make it happen.
        </p>
        <p className="font-body text-sm md:text-base text-[hsl(30,100%,97%)]/80 leading-relaxed max-w-2xl mx-auto mb-4">
          <span className="font-semibold text-[hsl(174,100%,37%)]">EBW.ONE</span> changes that.
        </p>

        {/* Pulsating ONE Badge showcase */}
        <div className="flex flex-col items-center gap-3 my-8 relative z-20">
          <div className="relative">
            {/* Pulse rings */}
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-24 h-24 md:w-28 md:h-28 rounded-full border-2 border-[hsl(30,100%,50%)]/30 animate-ping" style={{ animationDuration: '2.5s' }} />
            </div>
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-20 h-20 md:w-24 md:h-24 rounded-full border border-[hsl(30,100%,50%)]/20 animate-ping" style={{ animationDuration: '3s', animationDelay: '0.5s' }} />
            </div>
            {/* Badge */}
            <div className="relative z-10">
              <OneSignal size="lg" />
            </div>
          </div>
          <p className="font-montserrat font-bold text-base md:text-lg text-white tracking-wide mt-2">
            The ONE Badge &amp; Signal
          </p>
          <Link
            to="/signals"
            className="font-montserrat text-xs uppercase tracking-[0.2em] text-[hsl(var(--ebw-teal))] hover:text-white transition-colors underline underline-offset-4"
          >
            Learn More →
          </Link>
        </div>

        <ul className="font-body text-xs md:text-sm text-[hsl(30,100%,97%)]/80 leading-relaxed max-w-2xl mx-auto mb-4 space-y-2 text-left list-disc pl-5">
           <li><span className="font-semibold text-[hsl(174,100%,37%)]">EBW.ONE</span> is the ecosystem that houses The World of ONE. (Think about it as your operations, growth & community engine behind your business).</li>
           <li><span className="font-semibold text-[hsl(174,100%,37%)]">EBW</span> is the global brand behind ONE — and that's got your back.</li>
          <li><span className="font-semibold text-[hsl(174,100%,37%)]">ONE</span> is YOU. No one is you and THAT is your power. Your <span className="font-semibold">ONEPrint</span> is your initial assessment (like your blueprint but in the digital world). This is where you get your <span className="font-semibold">ONE BADGE</span> (marketing & sales amplifier) and <span className="font-semibold">ONE Signal</span> (magnetizes opportunities to you).</li>
          <li><span className="font-semibold text-[hsl(174,100%,37%)]">IV</span> is your always-on trusted and proven guide and mentor that meets you where you are at and helps you get as far as you want to go.</li>
          <li><span className="font-semibold text-[hsl(174,100%,37%)]">IVONE</span> is your mobile and/or web app to get into the World of ONE.</li>
        </ul>
        <p className="font-body text-sm md:text-base text-[hsl(30,100%,97%)]/80 leading-relaxed max-w-2xl mx-auto">
          Think about IVONE like going to the world's best doctor, sharing where you are at
          and where you are seeking to go — and coming out with a "diagnosis" and personalized plan with the recommended treatment plan
          and then the game plan with follow-up to succeed. You still have to do the work — but we bring the personalized access to opportunities to make achieving your goals possible — and with the power of Empowering a Billion Women and the brand behind you.
        </p>
      </motion.div>

      {/* ── Phase Releases ──────────────── */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.3 }}
        className="w-full max-w-3xl mb-5 z-10"
      >
        <p className="text-center font-body text-xs text-[hsl(30,20%,70%)] mb-3 italic">
          Scroll below to get a view of what is open now and what's coming! Make sure to explore the whole page so you can see what is in The World of ONE!
        </p>
        <div className="space-y-2 w-full">
          {[
            {
              phase: 'Phase 1',
              status: 'LIVE NOW',
              statusColor: LIVE_GOLD,
              items: [
                { label: 'Take the EBW Assessment (Step 1 — Assess)', done: true },
                { label: 'Build your ONEprint profile (Step 2 — Build)', done: true },
                { label: 'Access your Dashboard', done: true },
                { label: 'Set up BANXX Wallet', done: true },
                { label: 'Create your Blueprint', done: true },
                { label: 'Browse & RSVP to Events', done: true },
                { label: 'Builder Tools', done: true },
                { label: 'Trust & Safety — full suite live', done: true },
                { label: 'Community — Investors, Enterprises, Government, Innovators', done: true },
                { label: 'Expand — grow your network (Step 7)', done: true },
              ],
            },
            {
              phase: 'Phase 2',
              status: 'COMING SOON',
              statusColor: '#888',
              items: [
                { label: 'AI Mentor IV — always-on guidance', done: false },
                { label: 'ONE University curriculum', done: false },
                { label: 'Investor Readiness Suite (Step 3 — Ready)', done: false },
                { label: 'Capital & Contract Matching (Step 4 — Invest)', done: false },
                { label: 'Community features & ONE Board', done: false },
                { label: 'Partner Benefits marketplace', done: false },
              ],
            },
            {
              phase: 'Phase 3',
              status: 'ON THE HORIZON',
              statusColor: '#555',
              items: [
                { label: 'AI Agents & Daily Finds', done: false },
                { label: 'Builder Tools & Deploy (Step 5 — Deploy)', done: false },
                { label: 'Introductions & Deal Making (Step 6 — Grow)', done: false },
                { label: 'ONE TV / OSN & Media', done: false },
                { label: 'EBW Channel Partner program', done: false },
                { label: 'Full ecosystem network effects', done: false },
              ],
            },
          ].map((phase) => (
            <details key={phase.phase} className="group rounded-lg border px-4 py-2" style={{ borderColor: `${phase.statusColor}30`, background: `${phase.statusColor}08` }}>
              <summary className="flex items-center justify-between cursor-pointer list-none">
                <div className="flex items-center gap-2">
                  <span className="font-playfair text-sm font-bold text-[hsl(30,100%,97%)]">{phase.phase}</span>
                  <span className="text-[8px] font-bold tracking-widest uppercase px-2 py-0.5 rounded-full"
                    style={{ color: phase.status === 'LIVE NOW' ? '#1A1A2E' : phase.statusColor, backgroundColor: phase.status === 'LIVE NOW' ? phase.statusColor : `${phase.statusColor}20` }}>
                    {phase.status}
                  </span>
                </div>
                <span className="text-[hsl(30,20%,70%)] text-xs group-open:rotate-180 transition-transform">▼</span>
              </summary>
              <div className="mt-2 pb-1 grid grid-cols-1 md:grid-cols-2 gap-1">
                {phase.items.map((item) => (
                  <div key={item.label} className="flex items-center gap-2 text-xs font-body py-1">
                    <span style={{ color: item.done ? LIVE_GOLD : '#555' }}>{item.done ? '✓' : '○'}</span>
                    <span style={{ color: item.done ? '#FFF8F0' : '#888' }}>{item.label}</span>
                  </div>
                ))}
              </div>
            </details>
          ))}
        </div>
      </motion.div>

      {!hideBridge && <>
      {/* ── A BRIDGE Banner ──────────────── */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="w-full max-w-3xl mb-6 rounded-2xl border px-6 py-5 z-10"
        style={{
          borderColor: '#F5A62340',
          background: 'linear-gradient(135deg, rgba(245,166,35,0.08) 0%, rgba(212,148,31,0.04) 100%)',
        }}
      >
        <p className="text-center font-body text-xs tracking-[0.2em] uppercase mb-1" style={{ color: '#F5A623' }}>
          Don't worry — We've Got The Proven Plan
        </p>
        <p className="text-center font-playfair text-lg md:text-xl font-bold italic text-[hsl(30,100%,97%)] mb-1">
          Your Journey — A&nbsp;BRIDGE 7-Step Personalized System for Growth
        </p>
        <p className="text-center font-body text-xs text-[hsl(30,20%,70%)] mb-2">
          IV's Proven Methodology to Start, Grow &amp; Scale Companies — and Connect with the Right Person, at the Right Time, for the Right Opportunity to Get Your Yes and Grow
        </p>
        <div className="text-center mb-4">
          <Link
            to="/a-bridge"
            className="font-montserrat text-xs uppercase tracking-[0.2em] text-[hsl(var(--ebw-teal))] hover:text-white transition-colors underline underline-offset-4"
          >
            Learn More →
          </Link>
        </div>
        <div className="relative flex items-center justify-between">
          <div className="absolute top-5 left-[5%] right-[5%] h-[2px] bg-gradient-to-r from-[#F5A623] via-[#D4941F] to-[#F5A623] opacity-40 rounded-full" />
          {journeySteps.map((step, i) => {
            const isActive = activeStep === i;
            const isLiveStep = LIVE_STEPS.has(i);
            const stepColor = '#F5A623';
            return (
              <motion.button
                key={step.letter}
                onClick={() => setActiveStep(isActive ? null : i)}
                className="relative z-10 flex flex-col items-center gap-1 group"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 + i * 0.06 }}
              >
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold transition-all duration-300 border-2 ${isLiveStep ? 'ring-2 ring-offset-1' : ''}`}
                  style={{
                    borderColor: isLiveStep ? '#FFF8F0' : stepColor,
                    backgroundColor: isActive ? `${stepColor}40` : isLiveStep ? `${stepColor}35` : `${stepColor}10`,
                    color: isActive || isLiveStep ? '#FFF8F0' : stepColor,
                    boxShadow: isLiveStep ? `0 0 18px ${stepColor}60, 0 0 6px ${stepColor}40` : isActive ? `0 0 20px ${stepColor}40` : 'none',
                    
                  }}
                >
                  {i + 1}
                </div>
                <span
                  className="text-[10px] font-medium tracking-wide transition-colors"
                  style={{ color: isActive || isLiveStep ? '#FFF8F0' : `${stepColor}99` }}
                >
                  {step.label}
                </span>
                {isLiveStep && (
                  <span className="text-[8px] font-bold tracking-widest uppercase px-1.5 py-0.5 rounded-full" style={{ color: '#1A1A2E', backgroundColor: LIVE_GOLD }}>LIVE</span>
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
              transition={{ duration: 0.2 }}
              className="text-center mt-4 text-sm text-[hsl(30,20%,70%)] font-body"
            >
              <span className="font-semibold text-[hsl(30,100%,97%)]">{journeySteps[activeStep].label}</span>
              {journeySteps[activeStep].name && (
                <span className="text-[hsl(30,100%,97%)]/70 italic"> — "{journeySteps[activeStep].name}"</span>
              )}
              <span className="text-[hsl(30,20%,70%)]">: {journeySteps[activeStep].description}</span>
            </motion.p>
          )}
        </AnimatePresence>
      </motion.div>
      </>}

      {!hideMentorIV && <>
      {/* ── Mentor IV Banner ──────────────── */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.2 }}
        className="w-full max-w-3xl mb-6 rounded-xl border px-5 py-4 z-10"
        style={{
          borderColor: 'hsl(30 100% 97% / 0.15)',
          background: 'hsl(30 100% 97% / 0.06)',
        }}
      >
        <p className="text-center font-body text-[10px] tracking-[0.2em] uppercase mb-2" style={{ color: 'hsl(30 100% 97% / 0.5)' }}>
          About Your Guide &amp; Trusted Mentor
        </p>

        <div className="flex items-center gap-4">
          <div
            className="w-16 h-16 md:w-20 md:h-20 rounded-full flex-shrink-0 overflow-hidden"
            style={{ border: '2px solid hsl(30 100% 97% / 0.2)' }}
          >
            <img src={mentorIvAvatar} alt="Ingrid Vanderveldt — IV" className="w-full h-full object-cover" />
          </div>

          <div className="flex-1">
            <p className="font-playfair text-sm md:text-base font-bold italic text-[hsl(30,100%,97%)] mb-1">
              Ingrid Vanderveldt — "IV"
            </p>
            <p className="font-body text-xs md:text-sm text-[hsl(30,100%,97%)]/60 leading-relaxed mb-2">
              Honored to be your personal guide as you grow. I architected, designed &amp; built the exact playbook I've used to build
              6, 7, 8 &amp; 9-figure businesses. Now it's yours — always on, powered by AI, and personally guided by me.
            </p>
            <div className="flex flex-wrap gap-1.5">
              {[
                '7x $1M+ Builder',
                'Former EIR of Dell',
                'Former CNBC Host',
                '#1 Super Connector — Fast Company',
                'Oprah Top 100',
                'EBW — #28 Fastest Growing Co.',
                'Patent-Pending',
              ].map((cred) => (
                <span
                  key={cred}
                  className="inline-block text-[9px] md:text-[10px] font-body font-medium tracking-wide px-2 py-0.5 rounded-full"
                  style={{
                    color: 'hsl(30 100% 97% / 0.5)',
                    background: 'hsl(30 100% 97% / 0.06)',
                  }}
                >
                  {cred}
                </span>
              ))}
            </div>
          </div>
        </div>
      </motion.div>
      </>}

      {/* ── Map Title ──────────────── */}
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3, duration: 0.8 }} className="text-center mb-4 z-10">
        <h2 className="font-playfair text-3xl md:text-5xl font-bold italic text-[hsl(30,100%,97%)] leading-tight">
          Lighting Up the $28 Trillion Economy
        </h2>
        <p className="font-body text-[hsl(30,100%,97%)]/80 text-sm md:text-base mt-3 max-w-2xl mx-auto leading-relaxed">
          Magnetizing the right opportunities at the right time to you — to achieve the results you seek — all with the power of EBW behind you.
        </p>
        <p className="font-body text-[hsl(30,100%,97%)]/70 text-xs md:text-sm mt-3 max-w-2xl mx-auto leading-relaxed italic">
          "Back in 2022, Antonio Guterres, Secretary General of The United Nations, said 'at the current rate of progress it will take us 300 years to reach gender parity.' Thanks to the advancement in AI (EBW AI) — and the passion and commitment of our team — with EBW.ONE, we expect to see it in our generation."
        </p>
        <p className="font-body text-[hsl(30,20%,70%)] text-lg md:text-xl mt-2 tracking-wide">
          The EBW Ecosystem
        </p>
      </motion.div>

      {/* ── SVG Map ──────────────── */}
      <div className="relative w-full max-w-[900px] aspect-square">
        <svg viewBox="-50 -50 1100 1100" className="w-full h-full">
          <defs>
            <radialGradient id="bgGrad" cx="50%" cy="50%">
              <stop offset="0%" stopColor="#E91E8C" stopOpacity="0.06" />
              <stop offset="50%" stopColor="#00BFB3" stopOpacity="0.03" />
              <stop offset="100%" stopColor="#1A1A2E" stopOpacity="0" />
            </radialGradient>
          </defs>
          <circle cx={cx} cy={cy} r={mapR} fill="url(#bgGrad)" />

          {/* Wedges */}
          {wedgeCategories.map((wc, i) => {
            const color = getColor(wc.color);
            const sA = startOffset + i * wedgeAngle;
            const eA = sA + wedgeAngle;
            const isWH = hoveredWedge === wc.id;
            return (
              <g key={wc.id} onMouseEnter={() => setHoveredWedge(wc.id)} onMouseLeave={() => setHoveredWedge(null)}>
                {bands.map((b, bi) => (
                  <motion.path key={bi} d={describeArc(sA, eA, b.rIn, b.rOut)}
                    fill={color} fillOpacity={isWH ? [0.24, 0.16, 0.1][bi] : [0.16, 0.1, 0.06][bi]}
                    stroke={color} strokeWidth="1" strokeOpacity={0.4}
                    initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                    transition={{ delay: 0.15 + i * 0.12 + bi * 0.04 }}
                    style={{ transition: 'fill-opacity 0.3s' }} />
                ))}
                {(() => {
                  const p = polarToXY(sA, mapR);
                  return <motion.line x1={cx} y1={cy} x2={p.x} y2={p.y}
                    stroke={color} strokeWidth="1.5" opacity={0.35}
                    initial={{ pathLength: 0 }} animate={{ pathLength: 1 }}
                    transition={{ delay: 0.2 + i * 0.1, duration: 0.6 }} />;
                })()}
                {(() => {
                  const midAngle = sA + wedgeAngle / 2;
                  const lp = polarToXY(midAngle, mapR + 4);
                  const isBottom = midAngle > 0 && midAngle < 180;
                  return (
                    <motion.text x={lp.x} y={lp.y + (isBottom ? 16 : -10)}
                      textAnchor="middle" dominantBaseline="central"
                      fill={color} fontSize="9" fontFamily="'Space Grotesk', sans-serif"
                      letterSpacing="1.5" fontWeight="700"
                      opacity={isWH ? 1 : 0.6}
                      initial={{ opacity: 0 }} animate={{ opacity: isWH ? 1 : 0.6 }}
                      transition={{ delay: 0.9 + i * 0.1 }}
                      style={{ transition: 'opacity 0.3s' }}>
                      {wc.icon} {wc.shortLabel}
                    </motion.text>
                  );
                })()}
              </g>
            );
          })}

          {/* Orbit rings */}
          {Object.values(ringRadii).map((r) => (
            <circle key={r} cx={cx} cy={cy} r={r} fill="none"
              stroke="hsl(234, 20%, 45%)" strokeWidth="1.5" strokeDasharray="6 4" opacity={0.55} />
          ))}

          {/* Ring labels */}
          <text x={cx} y={cy - ringRadii.inner - 12} textAnchor="middle" fontSize="8.5"
            fill="#FFF8F0" opacity="0.3" fontFamily="'Space Grotesk', sans-serif"
            letterSpacing="3" fontWeight="300">CORE TOOLS</text>
          <text x={cx} y={cy - ringRadii.middle - 12} textAnchor="middle" fontSize="8.5"
            fill="#FFF8F0" opacity="0.25" fontFamily="'Space Grotesk', sans-serif"
            letterSpacing="3" fontWeight="300">GROWTH ENGINE</text>
          <text x={cx} y={cy - ringRadii.outer - 12} textAnchor="middle" fontSize="8.5"
            fill="#FFF8F0" opacity="0.2" fontFamily="'Space Grotesk', sans-serif"
            letterSpacing="3" fontWeight="300">ECOSYSTEM FORCES</text>

          {/* Nodes */}
          {wedgeCategories.map((wc, i) => {
            const positions = getNodePositions(wc, i);
            const color = getColor(wc.color);
            return (
              <g key={`nodes-${wc.id}`}>
                {positions.filter(p => p.node.ring === 'inner').map(p => (
                  <motion.line key={`line-${p.node.id}`} x1={cx} y1={cy} x2={p.x} y2={p.y}
                    stroke={color} strokeWidth="0.8" opacity={0.15}
                    initial={{ pathLength: 0 }} animate={{ pathLength: 1 }}
                    transition={{ delay: p.delay, duration: 0.4 }} />
                ))}
                {positions.map(p => renderCircleNode(p.node, p.x, p.y, p.r, p.delay))}
              </g>
            );
          })}

          {/* Center node */}
          {renderCircleNode(centerNode, cx, cy, 62, 0)}
        </svg>
      </div>

      {/* Category legend buttons */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.0 }} className="mt-3 flex flex-wrap justify-center gap-3 max-w-2xl">
        {wedgeCategories.map((wc) => {
          const color = getColor(wc.color);
          return (
            <button key={wc.id}
              onClick={() => setHoveredWedge(hoveredWedge === wc.id ? null : wc.id)}
              className="flex items-center gap-2 px-4 py-2 rounded-full border transition-all text-xs tracking-wide"
              style={{
                borderColor: `${color}40`,
                color: hoveredWedge === wc.id ? '#FFF8F0' : color,
                backgroundColor: hoveredWedge === wc.id ? `${color}25` : 'transparent',
              }}>
              <span>{wc.icon}</span>
              <span className="font-medium">{wc.shortLabel}</span>
            </button>
          );
        })}
      </motion.div>

      {/* ── Stem + Database + Protected By ──────────── */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.2, duration: 0.8 }}
        className="flex flex-col items-center mt-0 mb-6 z-10"
      >
        {/* Vertical line */}
        <div className="w-[2px] h-12 bg-gradient-to-b from-[hsl(30,100%,97%)]/30 to-[hsl(30,100%,97%)]/10" />

        {/* Cloud + Database infrastructure diagram */}
        <svg width="120" height="80" viewBox="0 0 120 80" className="my-3">
          {/* Cloud shape */}
          <path d="M30 32 c-2-12 12-20 24-16 c4-10 18-12 24-4 c8-4 18 0 18 10 c6 2 8 8 4 14 c2 6-2 12-8 12 H26 c-8 0-12-6-10-12 z"
            fill="none" stroke="hsl(30,100%,97%)" strokeWidth="1.2" opacity="0.35" />
          {/* Shield inside cloud */}
          <path d="M52 24 l8-4 l8 4 v8 c0 6-4 10-8 12 c-4-2-8-6-8-12 z"
            fill="hsl(30,100%,97%)" fillOpacity="0.08" stroke="hsl(30,100%,97%)" strokeWidth="1" opacity="0.4" />
          {/* Check mark in shield */}
          <path d="M56 32 l3 3 l5-6" fill="none" stroke="hsl(30,100%,97%)" strokeWidth="1.2" opacity="0.5" strokeLinecap="round" strokeLinejoin="round" />

          {/* Connection lines from cloud to databases */}
          <line x1="40" y1="48" x2="30" y2="56" stroke="hsl(30,100%,97%)" strokeWidth="0.8" opacity="0.2" />
          <line x1="60" y1="48" x2="60" y2="56" stroke="hsl(30,100%,97%)" strokeWidth="0.8" opacity="0.2" />
          <line x1="80" y1="48" x2="90" y2="56" stroke="hsl(30,100%,97%)" strokeWidth="0.8" opacity="0.2" />

          {/* Database 1 (left) */}
          <ellipse cx="30" cy="58" rx="10" ry="3" fill="none" stroke="hsl(30,100%,97%)" strokeWidth="1" opacity="0.3" />
          <path d="M20 58 v10 c0 1.7 4.5 3 10 3 s10-1.3 10-3 V58" fill="none" stroke="hsl(30,100%,97%)" strokeWidth="1" opacity="0.3" />
          <ellipse cx="30" cy="63" rx="10" ry="3" fill="none" stroke="hsl(30,100%,97%)" strokeWidth="0.5" opacity="0.15" />

          {/* Database 2 (center) */}
          <ellipse cx="60" cy="58" rx="10" ry="3" fill="none" stroke="hsl(30,100%,97%)" strokeWidth="1" opacity="0.35" />
          <path d="M50 58 v10 c0 1.7 4.5 3 10 3 s10-1.3 10-3 V58" fill="none" stroke="hsl(30,100%,97%)" strokeWidth="1" opacity="0.35" />
          <ellipse cx="60" cy="63" rx="10" ry="3" fill="none" stroke="hsl(30,100%,97%)" strokeWidth="0.5" opacity="0.18" />

          {/* Database 3 (right) */}
          <ellipse cx="90" cy="58" rx="10" ry="3" fill="none" stroke="hsl(30,100%,97%)" strokeWidth="1" opacity="0.3" />
          <path d="M80 58 v10 c0 1.7 4.5 3 10 3 s10-1.3 10-3 V58" fill="none" stroke="hsl(30,100%,97%)" strokeWidth="1" opacity="0.3" />
          <ellipse cx="90" cy="63" rx="10" ry="3" fill="none" stroke="hsl(30,100%,97%)" strokeWidth="0.5" opacity="0.15" />
        </svg>

        {/* Protected By text */}
        <p className="font-montserrat text-[10px] md:text-xs tracking-[0.25em] uppercase text-[hsl(30,100%,97%)]/40 mt-1">
          Protected By
        </p>
        <a
          href="https://www.EBWNetworks.com"
          target="_blank"
          rel="noopener noreferrer"
          className="font-montserrat text-sm md:text-base tracking-[0.15em] uppercase text-[hsl(30,100%,97%)]/60 mt-1 hover:text-[hsl(30,100%,97%)]/90 transition-colors cursor-pointer"
        >
          <span className="font-bold">EBW</span><span className="font-light">NETWORKS</span>
        </a>
      </motion.div>

      {/* Detail panel */}
      <AnimatePresence>
        {selectedNode && (
          <EcosystemDetailPanel node={selectedNode} onClose={() => setSelectedNode(null)} />
        )}
      </AnimatePresence>
    </div>
  );
};

export default EcosystemMap;
