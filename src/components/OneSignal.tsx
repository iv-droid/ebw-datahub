import { forwardRef, useState, useEffect } from 'react';

// Canonical badge assets live in the Hub and are served publicly from ebw.one
// (this avoids relying on this project's storage bucket being pre-seeded)
const BADGE_ASSET_BASE = 'https://hub.ebw.one/badges';
const oneBadge = `${BADGE_ASSET_BASE}/orange.png`;

interface OneSignalProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

const OneSignal = forwardRef<HTMLDivElement, OneSignalProps>(function OneSignal(
  { className = '', size = 'md' },
  ref
) {
  const [isActivated, setIsActivated] = useState(false);
  const [showRipples, setShowRipples] = useState(false);

  const sizeClasses = {
    sm: 'w-6 h-6',
    md: 'w-12 h-12',
    lg: 'w-20 h-20',
  };

  const rippleBaseSizes = {
    sm: 12,
    md: 24,
    lg: 40,
  };

  useEffect(() => {
    // Trigger activation after mount
    const timer = setTimeout(() => {
      setIsActivated(true);
      setShowRipples(true);
    }, 1000);

    return () => clearTimeout(timer);
  }, []);

  // Continuous ripple effect every 3 seconds
  useEffect(() => {
    if (isActivated) {
      const interval = setInterval(() => {
        setShowRipples(false);
        setTimeout(() => setShowRipples(true), 100);
      }, 3000);
      return () => clearInterval(interval);
    }
  }, [isActivated]);

  const baseSize = rippleBaseSizes[size];

  return (
    <div
      ref={ref}
      className={`relative flex items-center justify-center ${className}`}
      onMouseEnter={() => {
        if (isActivated) {
          setShowRipples(false);
          setTimeout(() => setShowRipples(true), 50);
        }
      }}
    >
      {/* Multiple ripple waves - water ripple effect */}
      {showRipples && (
        <>
          {/* First ripple */}
          <div
            className="absolute rounded-full border-2 border-gold animate-ripple-wave"
            style={{
              width: baseSize,
              height: baseSize,
              animationDelay: '0s',
            }}
          />
          {/* Second ripple */}
          <div
            className="absolute rounded-full border-2 border-gold animate-ripple-wave"
            style={{
              width: baseSize,
              height: baseSize,
              animationDelay: '0.3s',
            }}
          />
          {/* Third ripple */}
          <div
            className="absolute rounded-full border-2 border-gold animate-ripple-wave"
            style={{
              width: baseSize,
              height: baseSize,
              animationDelay: '0.6s',
            }}
          />
        </>
      )}

      {/* Glow effect */}
      <div
        className={`absolute ${sizeClasses[size]} rounded-full bg-gold/30 blur-md animate-signal-pulse`}
      />

      {/* Badge image */}
      <img
        src={oneBadge}
        alt="ONE Signal Badge"
        className={`relative ${sizeClasses[size]} rounded-full object-cover z-10 ${
          isActivated ? 'animate-signal-pulse' : ''
        }`}
      />
    </div>
  );
});

export default OneSignal;
