import { motion } from "framer-motion";
import { 
  Lightbulb, 
  Target, 
  Users, 
  Wallet, 
  Calendar, 
  Trophy,
  ArrowRight,
  Sparkles
} from "lucide-react";

interface EcosystemDiagramProps {
  className?: string;
  onNodeClick?: (node: string) => void;
}

const nodes = [
  {
    id: "signal",
    label: "Your Signal",
    icon: Lightbulb,
    description: "Take the assessment",
    color: "hsl(var(--primary))",
    position: { x: 50, y: 10 }
  },
  {
    id: "banxx",
    label: "BANXX",
    icon: Wallet,
    description: "Earn & spend credits",
    color: "hsl(173, 80%, 45%)",
    position: { x: 15, y: 45 }
  },
  {
    id: "connections",
    label: "Connections",
    icon: Users,
    description: "Meet your matches",
    color: "hsl(217, 91%, 60%)",
    position: { x: 85, y: 45 }
  },
  {
    id: "events",
    label: "Events",
    icon: Calendar,
    description: "Learn & network",
    color: "hsl(262, 83%, 58%)",
    position: { x: 25, y: 80 }
  },
  {
    id: "grow",
    label: "Grow",
    icon: Target,
    description: "Build your business",
    color: "hsl(142, 71%, 45%)",
    position: { x: 75, y: 80 }
  }
];

const connections = [
  { from: "signal", to: "banxx" },
  { from: "signal", to: "connections" },
  { from: "banxx", to: "events" },
  { from: "connections", to: "grow" },
  { from: "events", to: "grow" },
];

export function EcosystemDiagram({ className = "", onNodeClick }: EcosystemDiagramProps) {
  return (
    <div className={`relative w-full max-w-lg mx-auto aspect-square ${className}`}>
      {/* Center glow */}
      <div className="absolute inset-0 flex items-center justify-center">
        <motion.div
          className="w-24 h-24 rounded-full bg-gradient-to-br from-primary/20 to-accent/20 blur-2xl"
          animate={{ scale: [1, 1.2, 1], opacity: [0.5, 0.8, 0.5] }}
          transition={{ duration: 4, repeat: Infinity }}
        />
      </div>

      {/* Connection lines */}
      <svg className="absolute inset-0 w-full h-full" viewBox="0 0 100 100">
        {connections.map((conn, i) => {
          const from = nodes.find(n => n.id === conn.from)!;
          const to = nodes.find(n => n.id === conn.to)!;
          return (
            <motion.line
              key={i}
              x1={from.position.x}
              y1={from.position.y + 5}
              x2={to.position.x}
              y2={to.position.y - 5}
              stroke="hsl(var(--border))"
              strokeWidth="0.5"
              strokeDasharray="2,2"
              initial={{ pathLength: 0, opacity: 0 }}
              animate={{ pathLength: 1, opacity: 0.6 }}
              transition={{ duration: 1, delay: i * 0.2 }}
            />
          );
        })}
      </svg>

      {/* Nodes */}
      {nodes.map((node, index) => {
        const Icon = node.icon;
        return (
          <motion.button
            key={node.id}
            className="absolute transform -translate-x-1/2 -translate-y-1/2 group"
            style={{
              left: `${node.position.x}%`,
              top: `${node.position.y}%`,
            }}
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: index * 0.15, type: "spring", stiffness: 200 }}
            onClick={() => onNodeClick?.(node.id)}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.95 }}
          >
            <div 
              className="flex flex-col items-center gap-1"
            >
              <div 
                className="w-12 h-12 md:w-14 md:h-14 rounded-2xl flex items-center justify-center shadow-lg transition-all group-hover:shadow-xl"
                style={{ 
                  backgroundColor: node.color,
                  boxShadow: `0 4px 20px ${node.color}40`
                }}
              >
                <Icon className="w-6 h-6 md:w-7 md:h-7 text-white" />
              </div>
              <span className="text-xs md:text-sm font-semibold text-foreground whitespace-nowrap">
                {node.label}
              </span>
              <span className="text-[10px] md:text-xs text-muted-foreground whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity">
                {node.description}
              </span>
            </div>
          </motion.button>
        );
      })}

      {/* Center icon */}
      <motion.div
        className="absolute left-1/2 top-1/2 transform -translate-x-1/2 -translate-y-1/2"
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ delay: 0.8, type: "spring" }}
      >
        <div className="w-16 h-16 md:w-20 md:h-20 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-lg">
          <Sparkles className="w-8 h-8 md:w-10 md:h-10 text-white" />
        </div>
        <p className="text-xs md:text-sm font-bold text-center mt-2 text-foreground">ONE</p>
      </motion.div>
    </div>
  );
}

// Compact horizontal version for inline use
export function EcosystemFlow({ className = "" }: { className?: string }) {
  const flowNodes = [
    { icon: Lightbulb, label: "Signal", color: "hsl(var(--primary))" },
    { icon: Wallet, label: "Earn", color: "hsl(173, 80%, 45%)" },
    { icon: Users, label: "Connect", color: "hsl(217, 91%, 60%)" },
    { icon: Trophy, label: "Grow", color: "hsl(142, 71%, 45%)" },
  ];

  return (
    <div className={`flex items-center justify-center gap-2 md:gap-4 ${className}`}>
      {flowNodes.map((node, i) => {
        const Icon = node.icon;
        return (
          <motion.div
            key={node.label}
            className="flex items-center gap-2 md:gap-4"
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.15 }}
          >
            <div className="flex flex-col items-center gap-1">
              <div 
                className="w-10 h-10 md:w-12 md:h-12 rounded-xl flex items-center justify-center"
                style={{ backgroundColor: node.color }}
              >
                <Icon className="w-5 h-5 md:w-6 md:h-6 text-white" />
              </div>
              <span className="text-[10px] md:text-xs font-medium text-muted-foreground">
                {node.label}
              </span>
            </div>
            {i < flowNodes.length - 1 && (
              <ArrowRight className="w-4 h-4 text-muted-foreground/50" />
            )}
          </motion.div>
        );
      })}
    </div>
  );
}
