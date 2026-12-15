/**
 * DarkOcean Background Component
 *
 * Animated dark ocean background for world map scenes.
 * Creates a spooky atmosphere with animated waves, fog, and occasional lightning.
 *
 * Adapted from Sunflowerland's Ocean.tsx with zombie theme.
 *
 * Features:
 * - Dark blue ocean with animated waves
 * - Layered fog effects with parallax
 * - Occasional lightning flashes
 * - Performance-optimized using CSS animations
 *
 * @module features/game/components
 */

import { useEffect, useState } from 'react';

export interface DarkOceanProps {
  /** Children to render on top of ocean */
  children?: React.ReactNode;
  /** Enable lightning flashes */
  enableLightning?: boolean;
  /** Lightning flash interval (ms) */
  lightningInterval?: number;
}

/**
 * DarkOcean Component
 *
 * Animated ocean background with dark/spooky atmosphere.
 */
export const DarkOcean = ({
  children,
  enableLightning = true,
  lightningInterval = 45000, // Every 45 seconds
}: DarkOceanProps) => {
  const [showLightning, setShowLightning] = useState(false);

  // Lightning flash effect
  useEffect(() => {
    if (!enableLightning) return;

    const flashLightning = () => {
      setShowLightning(true);
      setTimeout(() => {
        setShowLightning(false);
      }, 200); // Flash duration
    };

    // Random interval between min and max
    const scheduleNextFlash = () => {
      const delay = lightningInterval + Math.random() * 15000; // +0-15s variance
      return setTimeout(flashLightning, delay);
    };

    const timer = scheduleNextFlash();

    return () => {
      clearTimeout(timer);
    };
  }, [enableLightning, lightningInterval]);

  return (
    <div className="relative w-full h-full overflow-hidden bg-dark-ocean">
      {/* Ocean base layer */}
      <div className="absolute inset-0 bg-gradient-to-b from-dark-ocean-deep to-dark-ocean" />

      {/* Animated waves - Layer 1 (slow) */}
      <div className="absolute inset-0 opacity-20">
        <div className="ocean-wave ocean-wave-1" />
      </div>

      {/* Animated waves - Layer 2 (medium) */}
      <div className="absolute inset-0 opacity-15">
        <div className="ocean-wave ocean-wave-2" />
      </div>

      {/* Animated waves - Layer 3 (fast) */}
      <div className="absolute inset-0 opacity-10">
        <div className="ocean-wave ocean-wave-3" />
      </div>

      {/* Fog layers (parallax) */}
      <div className="absolute inset-0 pointer-events-none">
        {/* Fog layer 1 (slow drift) */}
        <div className="fog-layer fog-layer-1 opacity-30" />

        {/* Fog layer 2 (medium drift) */}
        <div className="fog-layer fog-layer-2 opacity-20" />

        {/* Fog layer 3 (fast drift) */}
        <div className="fog-layer fog-layer-3 opacity-10" />
      </div>

      {/* Lightning flash overlay */}
      {showLightning && (
        <div className="absolute inset-0 bg-white/20 animate-lightning pointer-events-none z-50" />
      )}

      {/* Content */}
      <div className="relative z-10 w-full h-full">{children}</div>

      {/* CSS animations */}
      <style>{`
        .ocean-wave {
          width: 200%;
          height: 200%;
          background-image: radial-gradient(
            circle at 20% 50%,
            rgba(27, 38, 59, 0.3) 0%,
            transparent 50%
          ),
          radial-gradient(
            circle at 60% 70%,
            rgba(27, 38, 59, 0.3) 0%,
            transparent 50%
          ),
          radial-gradient(
            circle at 80% 30%,
            rgba(27, 38, 59, 0.3) 0%,
            transparent 50%
          );
        }

        .ocean-wave-1 {
          animation: ocean-drift-1 40s linear infinite;
        }

        .ocean-wave-2 {
          animation: ocean-drift-2 30s linear infinite;
        }

        .ocean-wave-3 {
          animation: ocean-drift-3 20s linear infinite;
        }

        @keyframes ocean-drift-1 {
          0% {
            transform: translate(0, 0);
          }
          100% {
            transform: translate(-50%, 0);
          }
        }

        @keyframes ocean-drift-2 {
          0% {
            transform: translate(0, 0) scale(1.1);
          }
          100% {
            transform: translate(-50%, 0) scale(1.1);
          }
        }

        @keyframes ocean-drift-3 {
          0% {
            transform: translate(0, 0) scale(1.2);
          }
          100% {
            transform: translate(-50%, 0) scale(1.2);
          }
        }

        .fog-layer {
          width: 300%;
          height: 100%;
          background-image: radial-gradient(
            ellipse at 30% 40%,
            rgba(65, 90, 119, 0.4) 0%,
            transparent 50%
          ),
          radial-gradient(
            ellipse at 70% 60%,
            rgba(65, 90, 119, 0.4) 0%,
            transparent 50%
          ),
          radial-gradient(
            ellipse at 50% 80%,
            rgba(65, 90, 119, 0.4) 0%,
            transparent 50%
          );
        }

        .fog-layer-1 {
          animation: fog-drift 60s linear infinite;
        }

        .fog-layer-2 {
          animation: fog-drift 45s linear infinite reverse;
        }

        .fog-layer-3 {
          animation: fog-drift 30s linear infinite;
        }

        @keyframes fog-drift {
          0% {
            transform: translateX(0);
          }
          100% {
            transform: translateX(-33.33%);
          }
        }

        .animate-lightning {
          animation: lightning-flash 0.2s ease-out;
        }

        @keyframes lightning-flash {
          0% {
            opacity: 0;
          }
          50% {
            opacity: 0.3;
          }
          100% {
            opacity: 0;
          }
        }
      `}</style>
    </div>
  );
};

DarkOcean.displayName = 'DarkOcean';
