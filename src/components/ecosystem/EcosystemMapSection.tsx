import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { centerNode, wedgeCategories, EcosystemNode, WedgeCategory } from '@/data/ecosystemData';
import { EcosystemDetailPanel } from './EcosystemDetailPanel';

const colorMap: Record<string, string> = {
  'ebw-pink': '#E91E8C',
  'ebw-teal': '#00BFB3',
  'ebw-orange': '#FF6B35',
  secondary: '#00BFB3',
  foreground: '#FFF8F0',
};
const getColor = (c: string) => colorMap[c] || '#FFF8F0';

const LIVE_NODE_IDS = new Set([
  'you', 'banxx', 'blueprint', 'dashboard', 'events', 'oneprint',
  'compliance', 'safe-spaces', 'data-security', 'ip-protection', 'verified-members', 'data-privacy',
  'builder-tools', 'investors', 'enterprises', 'governments', 'innovators',
  'mentor-iv', 'online-community',
]);
const LIVE_GOLD = '#F5A623';

const cx = 500, cy = 500, centerR = 68;
const ringRadii = { inner: 175, middle: 290, outer: 400 };
const mapR = 520;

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

const EcosystemMapSection = () => {
  const [selectedNode, setSelectedNode] = useState<EcosystemNode | null>(null);
  const [hoveredNode, setHoveredNode] = useState<string | null>(null);
  const [hoveredWedge, setHoveredWedge] = useState<string | null>(null);
  const sectionRef = useRef<HTMLElement>(null);

  const handleClick = (node: EcosystemNode) =>
    setSelectedNode(selectedNode?.id === node.id ? null : node);

  const wedgeAngle = 360 / wedgeCategories.length;
  const startOffset = -90 - wedgeAngle / 2;

  const bands = [
    { rIn: centerR + 8, rOut: (ringRadii.inner + ringRadii.middle) / 2 },
    { rIn: (ringRadii.inner + ringRadii.middle) / 2, rOut: (ringRadii.middle + ringRadii.outer) / 2 },
    { rIn: (ringRadii.middle + ringRadii.outer) / 2, rOut: mapR },
  ];

  const renderLabel = (text: string, x: number, y: number, fontSize: number, color: string, fontWeight: number, maxChars: number) => {
    const words = text.split(' ');
    const lines: string[] = [];
    let cur = '';
    for (const w of words) {
      if ((cur + ' ' + w).trim().length > maxChars && cur) { lines.push(cur.trim()); cur = w; }
      else cur = (cur + ' ' + w).trim();
    }
    if (cur) lines.push(cur.trim());
    return lines.map((line, i) => (
      <text key={i} x={x} y={y + (i - (lines.length - 1) / 2) * (fontSize + 3)}
        textAnchor="middle" dominantBaseline="central" fill={color}
        fontSize={fontSize} fontFamily="'DM Sans', sans-serif" fontWeight={fontWeight}
        style={{ pointerEvents: 'none' }}>{line}</text>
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
        initial={{ opacity: 0, scale: 0 }} animate={{ opacity: 1, scale: 1 }}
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
          stroke={color} strokeWidth={isCenter ? 3 : isLive ? 2 : 1.5} style={{ transition: 'all 0.3s' }} />
        {renderLabel(node.label, x, y, fontSize, isActive || isLive ? '#FFF8F0' : baseColor, isCenter ? 700 : 500, isCenter ? 16 : 11)}
        {isLive && !isCenter && (
          <>
            <circle cx={x + r - 4} cy={y - r + 4} r={5} fill={LIVE_GOLD} />
            <text x={x + r - 4} y={y - r + 4.5} textAnchor="middle" dominantBaseline="central"
              fill="#1A1A2E" fontSize="4" fontWeight="800" style={{ pointerEvents: 'none' }}>✓</text>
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
          const angle = colCount === 1 ? sA + wedgeAngle / 2 : sA + rowPad + (rowAvail / (colCount - 1)) * colIndex;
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
    <section ref={sectionRef} id="world-of-one" className="relative py-16 md:py-24 bg-background overflow-hidden">
      <div className="container mx-auto px-4">
        {/* Headline */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <h2 className="font-playfair italic text-3xl md:text-5xl font-bold text-foreground mb-3">
            The ONE Ecosystem
          </h2>
          <p className="font-body text-base md:text-lg text-muted-foreground max-w-2xl mx-auto">
            Everything you need to start, grow, and scale — in one ecosystem. Click to explore.
          </p>
        </motion.div>

        {/* SVG Map */}
        <div className="flex justify-center">
          <div className="w-full max-w-4xl">
            <svg viewBox={`0 0 ${mapR * 2} ${mapR * 2}`} className="w-full h-auto">
              <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>

              {/* Wedge backgrounds */}
              {wedgeCategories.map((wc, i) => {
                const sA = startOffset + i * wedgeAngle;
                const eA = sA + wedgeAngle;
                return bands.map((band, bi) => (
                  <path key={`${wc.id}-${bi}`}
                    d={describeArc(sA, eA, band.rIn, band.rOut)}
                    fill={getColor(wc.color)}
                    fillOpacity={hoveredWedge === wc.id ? 0.08 : 0.03}
                    stroke={getColor(wc.color)} strokeWidth="0.5" strokeOpacity={0.1}
                    onMouseEnter={() => setHoveredWedge(wc.id)}
                    onMouseLeave={() => setHoveredWedge(null)}
                    style={{ transition: 'fill-opacity 0.3s', cursor: 'pointer' }}
                  />
                ));
              })}

              {/* Wedge labels */}
              {wedgeCategories.map((wc, i) => {
                const midAngle = startOffset + i * wedgeAngle + wedgeAngle / 2;
                const lp = polarToXY(midAngle, mapR - 30);
                return (
                  <text key={`label-${wc.id}`} x={lp.x} y={lp.y}
                    textAnchor="middle" dominantBaseline="central"
                    fill={getColor(wc.color)} fontSize="8" fontWeight="700"
                    fontFamily="'Montserrat', sans-serif" letterSpacing="0.15em"
                    style={{ pointerEvents: 'none' }}>
                    {wc.shortLabel}
                  </text>
                );
              })}

              {/* Nodes */}
              {wedgeCategories.map((wc, i) =>
                getNodePositions(wc, i).map(({ node, x, y, r, delay }) =>
                  renderCircleNode(node, x, y, r, delay)
                )
              )}

              {/* Center node */}
              {renderCircleNode(centerNode, cx, cy, centerR, 0.1)}
            </svg>
          </div>
        </div>
      </div>

      {/* Detail panel */}
      <AnimatePresence>
        {selectedNode && (
          <EcosystemDetailPanel
            node={selectedNode}
            onClose={() => setSelectedNode(null)}
          />
        )}
      </AnimatePresence>
    </section>
  );
};

export default EcosystemMapSection;
