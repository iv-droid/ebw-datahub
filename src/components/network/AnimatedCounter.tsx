import { useEffect, useState, useRef } from "react";
import { motion, useSpring, useTransform } from "framer-motion";

interface AnimatedCounterProps {
  value: number;
  duration?: number;
  format?: "number" | "currency" | "compact";
  className?: string;
  prefix?: string;
  suffix?: string;
}

export function AnimatedCounter({
  value,
  duration = 2,
  format = "number",
  className = "",
  prefix = "",
  suffix = "",
}: AnimatedCounterProps) {
  const [displayValue, setDisplayValue] = useState(0);
  const prevValue = useRef(value);
  
  const spring = useSpring(0, {
    duration: duration * 1000,
    bounce: 0,
  });

  const display = useTransform(spring, (current) => {
    return formatValue(Math.round(current), format);
  });

  useEffect(() => {
    spring.set(value);
    prevValue.current = value;
  }, [spring, value]);

  useEffect(() => {
    const unsubscribe = spring.on("change", (latest) => {
      setDisplayValue(Math.round(latest));
    });
    return unsubscribe;
  }, [spring]);

  return (
    <motion.span
      className={className}
      key={value}
      initial={prevValue.current !== value ? { scale: 1.1, color: "hsl(var(--primary))" } : false}
      animate={{ scale: 1, color: "inherit" }}
      transition={{ duration: 0.3 }}
    >
      {prefix}
      <motion.span>{display}</motion.span>
      {suffix}
    </motion.span>
  );
}

function formatValue(value: number, format: "number" | "currency" | "compact"): string {
  if (format === "currency") {
    if (value >= 1000000000) {
      return `$${(value / 1000000000).toFixed(1)}B`;
    }
    if (value >= 1000000) {
      return `$${(value / 1000000).toFixed(1)}M`;
    }
    if (value >= 1000) {
      return `$${(value / 1000).toFixed(0)}K`;
    }
    return `$${value.toLocaleString()}`;
  }
  
  if (format === "compact") {
    if (value >= 1000000) {
      return `${(value / 1000000).toFixed(1)}M`;
    }
    if (value >= 1000) {
      return `${(value / 1000).toFixed(1)}K`;
    }
    return value.toLocaleString();
  }
  
  return value.toLocaleString();
}

// Pulse effect for when value increases
interface AnimatedStatCardProps {
  value: number;
  label: string;
  icon: React.ReactNode;
  format?: "number" | "currency" | "compact";
  className?: string;
  iconColor?: string;
}

export function AnimatedStatCard({
  value,
  label,
  icon,
  format = "number",
  className = "",
  iconColor = "text-primary",
}: AnimatedStatCardProps) {
  const [flash, setFlash] = useState(false);
  const prevValue = useRef(value);

  useEffect(() => {
    if (value > prevValue.current) {
      setFlash(true);
      const timer = setTimeout(() => setFlash(false), 600);
      prevValue.current = value;
      return () => clearTimeout(timer);
    }
    prevValue.current = value;
  }, [value]);

  return (
    <motion.div
      className={`relative ${className}`}
      animate={flash ? { scale: [1, 1.02, 1] } : {}}
      transition={{ duration: 0.3 }}
    >
      {/* Flash overlay */}
      <motion.div
        className="absolute inset-0 bg-primary/20 rounded-lg pointer-events-none"
        initial={{ opacity: 0 }}
        animate={{ opacity: flash ? [0, 0.5, 0] : 0 }}
        transition={{ duration: 0.6 }}
      />
      
      <div className="pt-6 text-center relative z-10">
        <div className={`h-8 w-8 mx-auto mb-2 ${iconColor}`}>
          {icon}
        </div>
        <p className="text-3xl font-bold">
          <AnimatedCounter value={value} format={format} />
        </p>
        <p className="text-sm text-muted-foreground">{label}</p>
      </div>
    </motion.div>
  );
}
