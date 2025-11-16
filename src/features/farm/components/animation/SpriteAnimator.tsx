/**
 * SpriteAnimator Component
 *
 * Implements Phase 11.3 - Animation Systems (Sprite Animator)
 *
 * Provides sprite animation control with:
 * - FPS control
 * - Loop/autoplay options
 * - Animation callbacks
 * - Pause/resume support
 *
 * Adapted from Sunflower Land animation patterns.
 *
 * Common animations:
 * - Zombie emergence (2s climb-out from grave)
 * - Plot growth stages (5 stages: planted → ready)
 * - Zombie roaming (idle, walk, social)
 */

import React, { useEffect, useRef, useState } from 'react';

// ============================================================================
// TYPES
// ============================================================================

/**
 * Animation configuration
 */
export interface AnimationConfig {
  /** Animation key/name */
  key: string;

  /** Frame numbers to play in sequence */
  frames: number[];

  /** Frames per second */
  frameRate?: number;

  /** Should animation loop? */
  loop?: boolean;

  /** Should animation auto-play on mount? */
  autoPlay?: boolean;

  /** Called when animation completes */
  onComplete?: () => void;

  /** Called on each frame change */
  onFrameChange?: (frameIndex: number) => void;
}

interface SpriteAnimatorProps {
  /** Animation configuration */
  config: AnimationConfig;

  /** Sprite sheet texture key (Phaser texture name) */
  texture: string;

  /** Width of sprite in pixels */
  width?: number;

  /** Height of sprite in pixels */
  height?: number;

  /** CSS class for container */
  className?: string;

  /** Should animation play? */
  isPlaying?: boolean;

  /** Callback when animation instance is ready */
  onReady?: (animator: SpriteAnimatorRef) => void;
}

/**
 * Animator control interface
 */
export interface SpriteAnimatorRef {
  play: () => void;
  pause: () => void;
  stop: () => void;
  reset: () => void;
  setFrame: (frameIndex: number) => void;
  getCurrentFrame: () => number;
}

// ============================================================================
// DEFAULT VALUES
// ============================================================================

const DEFAULT_FPS = 10;
const DEFAULT_WIDTH = 32;
const DEFAULT_HEIGHT = 32;

// ============================================================================
// SPRITE ANIMATOR COMPONENT
// ============================================================================

/**
 * SpriteAnimator
 *
 * Renders and controls sprite sheet animations.
 * Uses canvas for frame-by-frame rendering.
 */
export const SpriteAnimator = React.forwardRef<SpriteAnimatorRef, SpriteAnimatorProps>(
  (
    {
      config,
      texture,
      width = DEFAULT_WIDTH,
      height = DEFAULT_HEIGHT,
      className = '',
      isPlaying = true,
      onReady,
    },
    ref
  ) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const animationRef = useRef<number | null>(null);
    const frameIndexRef = useRef<number>(0);
    const lastFrameTimeRef = useRef<number>(0);

    const [isPaused, setIsPaused] = useState(!config.autoPlay && !isPlaying);

    const frameRate = config.frameRate ?? DEFAULT_FPS;
    const frameDuration = 1000 / frameRate; // milliseconds per frame

    /**
     * Render current frame to canvas
     */
    const renderFrame = (frameIndex: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return;

      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      // Clear canvas
      ctx.clearRect(0, 0, width, height);

      // TODO: In real implementation, would load texture from Phaser asset cache
      // For now, draw placeholder colored rectangle
      const frame = config.frames[frameIndex];
      const hue = (frame * 30) % 360;
      ctx.fillStyle = `hsl(${hue}, 50%, 50%)`;
      ctx.fillRect(0, 0, width, height);

      // Draw frame number for debugging
      ctx.fillStyle = 'white';
      ctx.font = '10px monospace';
      ctx.fillText(`F${frame}`, 2, 12);
    };

    /**
     * Animation update loop
     */
    const updateAnimation = (currentTime: number) => {
      if (isPaused) {
        animationRef.current = requestAnimationFrame(updateAnimation);
        return;
      }

      const elapsed = currentTime - lastFrameTimeRef.current;

      if (elapsed >= frameDuration) {
        // Advance to next frame
        frameIndexRef.current++;

        // Check if animation complete
        if (frameIndexRef.current >= config.frames.length) {
          if (config.loop) {
            frameIndexRef.current = 0; // Loop back to start
          } else {
            frameIndexRef.current = config.frames.length - 1; // Stay on last frame
            setIsPaused(true);
            config.onComplete?.();
            return;
          }
        }

        renderFrame(frameIndexRef.current);
        config.onFrameChange?.(frameIndexRef.current);

        lastFrameTimeRef.current = currentTime;
      }

      animationRef.current = requestAnimationFrame(updateAnimation);
    };

    /**
     * Start animation
     */
    const play = () => {
      setIsPaused(false);
      lastFrameTimeRef.current = performance.now();
    };

    /**
     * Pause animation
     */
    const pause = () => {
      setIsPaused(true);
    };

    /**
     * Stop and reset animation
     */
    const stop = () => {
      setIsPaused(true);
      frameIndexRef.current = 0;
      renderFrame(0);
    };

    /**
     * Reset to first frame
     */
    const reset = () => {
      frameIndexRef.current = 0;
      renderFrame(0);
    };

    /**
     * Set specific frame
     */
    const setFrame = (frameIndex: number) => {
      if (frameIndex >= 0 && frameIndex < config.frames.length) {
        frameIndexRef.current = frameIndex;
        renderFrame(frameIndex);
      }
    };

    /**
     * Get current frame index
     */
    const getCurrentFrame = () => frameIndexRef.current;

    // Expose control interface via ref
    React.useImperativeHandle(ref, () => ({
      play,
      pause,
      stop,
      reset,
      setFrame,
      getCurrentFrame,
    }));

    /**
     * Initialize animation on mount
     */
    useEffect(() => {
      renderFrame(0);

      if (config.autoPlay || isPlaying) {
        play();
      }

      // Notify parent component
      onReady?.({
        play,
        pause,
        stop,
        reset,
        setFrame,
        getCurrentFrame,
      });

      // Start animation loop
      lastFrameTimeRef.current = performance.now();
      animationRef.current = requestAnimationFrame(updateAnimation);

      return () => {
        if (animationRef.current !== null) {
          cancelAnimationFrame(animationRef.current);
        }
      };
    }, []);

    /**
     * Sync isPlaying prop
     */
    useEffect(() => {
      if (isPlaying && isPaused) {
        play();
      } else if (!isPlaying && !isPaused) {
        pause();
      }
    }, [isPlaying]);

    return (
      <canvas
        ref={canvasRef}
        width={width}
        height={height}
        className={className}
      />
    );
  }
);

SpriteAnimator.displayName = 'SpriteAnimator';

// ============================================================================
// PRESET ANIMATIONS
// ============================================================================

/**
 * Zombie emergence animation (2 seconds, climb out of grave)
 */
export const ZOMBIE_EMERGENCE_ANIMATION: AnimationConfig = {
  key: 'zombie-emerge',
  frames: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9], // 10 frames
  frameRate: 5, // 5 FPS = 2 seconds total
  loop: false,
  autoPlay: true,
};

/**
 * Plot growth stages (5 stages from planted to ready)
 */
export const PLOT_GROWTH_ANIMATION: AnimationConfig = {
  key: 'plot-grow',
  frames: [1, 2, 3, 4, 5], // Frames 1-5 (0 = empty)
  frameRate: 1, // 1 FPS (placeholder, real growth is time-based)
  loop: false,
  autoPlay: false,
};

/**
 * Zombie idle animation
 */
export const ZOMBIE_IDLE_ANIMATION: AnimationConfig = {
  key: 'zombie-idle',
  frames: [0, 1, 2, 1], // Slight breathing/swaying
  frameRate: 4,
  loop: true,
  autoPlay: true,
};

/**
 * Zombie walk animation
 */
export const ZOMBIE_WALK_ANIMATION: AnimationConfig = {
  key: 'zombie-walk',
  frames: [10, 11, 12, 13, 14, 15], // Walk cycle
  frameRate: 8,
  loop: true,
  autoPlay: true,
};

/**
 * Building construction animation
 */
export const BUILDING_CONSTRUCTION_ANIMATION: AnimationConfig = {
  key: 'building-construct',
  frames: [0, 1, 2, 3, 4], // Scaffolding → complete
  frameRate: 2,
  loop: false,
  autoPlay: true,
};

// ============================================================================
// HELPER HOOKS
// ============================================================================

/**
 * useAnimation Hook
 *
 * Provides animation control without rendering component.
 * Useful for Phaser sprite animation management.
 */
export function useAnimation(config: AnimationConfig) {
  const [currentFrame, setCurrentFrame] = useState(0);
  const [isPlaying, setIsPlaying] = useState(config.autoPlay ?? false);
  const animatorRef = useRef<SpriteAnimatorRef | null>(null);

  const play = () => {
    animatorRef.current?.play();
    setIsPlaying(true);
  };

  const pause = () => {
    animatorRef.current?.pause();
    setIsPlaying(false);
  };

  const stop = () => {
    animatorRef.current?.stop();
    setIsPlaying(false);
    setCurrentFrame(0);
  };

  const reset = () => {
    animatorRef.current?.reset();
    setCurrentFrame(0);
  };

  return {
    currentFrame,
    isPlaying,
    play,
    pause,
    stop,
    reset,
    animatorRef,
  };
}
