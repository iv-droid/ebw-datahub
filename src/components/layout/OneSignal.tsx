import { useState, useEffect } from 'react';
import orangeBadgeFallback from '@/assets/badges/orange.png';

// Canonical badge assets live in the Hub and are served publicly from ebw.one
const BADGE_ASSET_BASE = 'https://hub.ebw.one/badges';
const orangeBadge = `${BADGE_ASSET_BASE}/orange.png`;

interface OneSignalProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

const OneSignal = ({ className = '', size = 'md' }: OneSignalProps) => {
  const [isActivated, setIsActivated] = useState(false);
  const [showRipples, setShowRipples] = useState(false);

  const sizeClasses = {
    sm: 'w-4 h-4',
    md: 'w-6 h-6',
    lg: 'w-16 h-16',
  };

  const rippleBaseSizes = {
    sm: 8,
    md: 12,
    lg: 32,
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsActivated(true);
      setShowRipples(true);
    }, 1000);
    return () => clearTimeout(timer);
  }, []);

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
      className={`relative flex items-center justify-center cursor-pointer ${className}`}
      onClick={() => {
        if (isActivated) {
          setShowRipples(false);
          setTimeout(() => setShowRipples(true), 50);
        }
      }}
    >
      {showRipples && (
        <>
          <span
            className="absolute rounded-full bg-primary/30 animate-ripple-wave"
            style={{
              width: baseSize * 2,
              height: baseSize * 2,
              animationDelay: '0s',
            }}
          />
          <span
            className="absolute rounded-full bg-primary/20 animate-ripple-wave"
            style={{
              width: baseSize * 2,
              height: baseSize * 2,
              animationDelay: '0.3s',
            }}
          />
          <span
            className="absolute rounded-full bg-primary/10 animate-ripple-wave"
            style={{
              width: baseSize * 2,
              height: baseSize * 2,
              animationDelay: '0.6s',
            }}
          />
        </>
      )}
      <img
        src={orangeBadge}
        alt="ONE Signal Badge"
        onError={(e) => {
          // Safety fallback if the Hub asset is temporarily unavailable
          e.currentTarget.src = orangeBadgeFallback;
        }}
        className={`${sizeClasses[size]} rounded-full object-contain relative z-10 ${
          isActivated ? 'animate-signal-pulse' : ''
        }`}
      />
    </div>
  );
};

export default OneSignal;
