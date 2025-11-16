/**
 * ResourceDropAnimator Component
 *
 * Implements Phase 11.3 - Animation Systems (Resource Drop Animator)
 *
 * Displays floating resource gain animations:
 * - Floating "+X" text
 * - Resource icon pop-out
 * - Fade and rise animation
 * - Auto-cleanup after animation
 *
 * Used for:
 * - Harvesting zombies ("+1 Shambler")
 * - Gathering resources ("+5 Bones")
 * - XP gains ("+50 XP")
 * - Dark Coins ("+100")
 */

import React, { useEffect, useState } from 'react';

// ============================================================================
// TYPES
// ============================================================================

/**
 * Resource drop animation data
 */
export interface ResourceDrop {
  /** Unique ID for tracking */
  id: string;

  /** Resource type or label */
  label: string;

  /** Amount gained */
  amount: number;

  /** Starting position (pixel coordinates) */
  x: number;
  y: number;

  /** Resource icon (optional) */
  icon?: string;

  /** Color theme */
  color?: string;

  /** Duration in milliseconds */
  duration?: number;
}

interface ResourceDropAnimatorProps {
  /** Array of active drops to animate */
  drops: ResourceDrop[];

  /** Callback when a drop animation completes */
  onDropComplete?: (dropId: string) => void;
}

interface AnimatedDropProps {
  drop: ResourceDrop;
  onComplete: (id: string) => void;
}

// ============================================================================
// DEFAULT VALUES
// ============================================================================

const DEFAULT_DURATION = 2000; // 2 seconds
const RISE_DISTANCE = 50; // pixels to float upward
const FADE_START = 0.5; // Start fading at 50% of animation

/**
 * Color themes for different resource types
 */
const RESOURCE_COLORS: Record<string, string> = {
  xp: '#ffcc00', // Gold
  coins: '#00ff00', // Green
  bones: '#dddddd', // Light gray
  blood: '#cc0000', // Red
  wood: '#8b4513', // Brown
  dust: '#9370db', // Purple
  default: '#ffffff', // White
};

// ============================================================================
// ANIMATED DROP COMPONENT
// ============================================================================

/**
 * AnimatedDrop
 *
 * Single floating resource drop animation.
 */
function AnimatedDrop({ drop, onComplete }: AnimatedDropProps): JSX.Element {
  const [progress, setProgress] = useState(0);
  const duration = drop.duration ?? DEFAULT_DURATION;

  useEffect(() => {
    const startTime = performance.now();

    const animate = (currentTime: number) => {
      const elapsed = currentTime - startTime;
      const currentProgress = Math.min(elapsed / duration, 1);

      setProgress(currentProgress);

      if (currentProgress < 1) {
        requestAnimationFrame(animate);
      } else {
        // Animation complete
        onComplete(drop.id);
      }
    };

    const animationId = requestAnimationFrame(animate);

    return () => cancelAnimationFrame(animationId);
  }, [drop.id, duration, onComplete]);

  // Calculate animation values
  const yOffset = -(progress * RISE_DISTANCE); // Float upward
  const opacity = progress < FADE_START ? 1 : 1 - (progress - FADE_START) / (1 - FADE_START);
  const scale = 1 + progress * 0.2; // Slight grow

  // Determine color
  const color =
    drop.color ??
    RESOURCE_COLORS[drop.label.toLowerCase()] ??
    RESOURCE_COLORS.default;

  return (
    <div
      className="absolute pointer-events-none"
      style={{
        left: drop.x,
        top: drop.y,
        transform: `translate(-50%, -50%) translateY(${yOffset}px) scale(${scale})`,
        opacity,
        transition: 'none',
      }}
    >
      {/* Icon (if provided) */}
      {drop.icon && (
        <div className="text-2xl mb-1" style={{ textAlign: 'center' }}>
          {drop.icon}
        </div>
      )}

      {/* Amount text */}
      <div
        className="font-bold text-lg whitespace-nowrap"
        style={{
          color,
          textShadow: '2px 2px 4px rgba(0,0,0,0.8)',
          fontFamily: 'monospace',
        }}
      >
        +{drop.amount} {drop.label}
      </div>
    </div>
  );
}

// ============================================================================
// RESOURCE DROP ANIMATOR COMPONENT
// ============================================================================

/**
 * ResourceDropAnimator
 *
 * Manages multiple concurrent resource drop animations.
 */
export function ResourceDropAnimator({
  drops,
  onDropComplete,
}: ResourceDropAnimatorProps): JSX.Element {
  const [activeDrops, setActiveDrops] = useState<ResourceDrop[]>(drops);

  /**
   * Sync drops from props
   */
  useEffect(() => {
    setActiveDrops(drops);
  }, [drops]);

  /**
   * Handle drop animation complete
   */
  const handleDropComplete = (dropId: string) => {
    setActiveDrops((prev) => prev.filter((drop) => drop.id !== dropId));
    onDropComplete?.(dropId);
  };

  return (
    <div className="fixed inset-0 pointer-events-none z-50">
      {activeDrops.map((drop) => (
        <AnimatedDrop key={drop.id} drop={drop} onComplete={handleDropComplete} />
      ))}
    </div>
  );
}

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

/**
 * Create resource drop data
 *
 * Helper to create a resource drop for common scenarios.
 */
export function createResourceDrop(
  label: string,
  amount: number,
  x: number,
  y: number,
  options?: {
    icon?: string;
    color?: string;
    duration?: number;
  }
): ResourceDrop {
  return {
    id: `${label}-${Date.now()}-${Math.random()}`,
    label,
    amount,
    x,
    y,
    icon: options?.icon,
    color: options?.color,
    duration: options?.duration,
  };
}

/**
 * Create XP gain drop
 */
export function createXPDrop(amount: number, x: number, y: number): ResourceDrop {
  return createResourceDrop('XP', amount, x, y, {
    icon: '⭐',
    color: RESOURCE_COLORS.xp,
  });
}

/**
 * Create Dark Coins drop
 */
export function createCoinDrop(amount: number, x: number, y: number): ResourceDrop {
  return createResourceDrop('Dark Coins', amount, x, y, {
    icon: '💰',
    color: RESOURCE_COLORS.coins,
  });
}

/**
 * Create Bones drop
 */
export function createBonesDrop(amount: number, x: number, y: number): ResourceDrop {
  return createResourceDrop('Bones', amount, x, y, {
    icon: '🦴',
    color: RESOURCE_COLORS.bones,
  });
}

/**
 * Create Blood Water drop
 */
export function createBloodDrop(amount: number, x: number, y: number): ResourceDrop {
  return createResourceDrop('Blood Water', amount, x, y, {
    icon: '💉',
    color: RESOURCE_COLORS.blood,
  });
}

/**
 * Create zombie harvest drop
 */
export function createZombieDrop(
  zombieType: string,
  x: number,
  y: number
): ResourceDrop {
  return createResourceDrop(zombieType, 1, x, y, {
    icon: '🧟',
    color: '#00ff00',
    duration: 3000, // Longer for zombie harvest
  });
}

// ============================================================================
// REACT HOOK FOR MANAGING DROPS
// ============================================================================

/**
 * useResourceDrops Hook
 *
 * Manages resource drop state and provides methods to trigger drops.
 */
export function useResourceDrops() {
  const [drops, setDrops] = useState<ResourceDrop[]>([]);

  /**
   * Add a new drop
   */
  const addDrop = (drop: ResourceDrop) => {
    setDrops((prev) => [...prev, drop]);
  };

  /**
   * Add multiple drops
   */
  const addDrops = (newDrops: ResourceDrop[]) => {
    setDrops((prev) => [...prev, ...newDrops]);
  };

  /**
   * Clear all drops
   */
  const clearDrops = () => {
    setDrops([]);
  };

  /**
   * Handle drop complete (auto-cleanup)
   */
  const handleDropComplete = (dropId: string) => {
    setDrops((prev) => prev.filter((drop) => drop.id !== dropId));
  };

  return {
    drops,
    addDrop,
    addDrops,
    clearDrops,
    handleDropComplete,
  };
}

// ============================================================================
// EXAMPLE USAGE
// ============================================================================

/**
 * Example component showing how to use ResourceDropAnimator
 */
export function ResourceDropExample(): JSX.Element {
  const { drops, addDrop, handleDropComplete } = useResourceDrops();

  const handleHarvest = (event: React.MouseEvent) => {
    // Create drop at click position
    const drop = createResourceDrop('Bones', 5, event.clientX, event.clientY, {
      icon: '🦴',
    });
    addDrop(drop);
  };

  return (
    <div className="w-full h-screen bg-gray-900" onClick={handleHarvest}>
      <div className="text-white p-4">Click anywhere to test resource drops</div>
      <ResourceDropAnimator drops={drops} onDropComplete={handleDropComplete} />
    </div>
  );
}
