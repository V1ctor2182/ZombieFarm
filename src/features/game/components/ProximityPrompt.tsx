/**
 * ProximityPrompt Component
 *
 * Floating React overlay that displays interaction prompts when the player
 * is near an interactable object (plot, zombie, resource node, building).
 *
 * Listens to Phaser proximity events via game registry and displays
 * context-appropriate prompts with keyboard shortcuts.
 *
 * @module features/game/components
 */

import React, { useEffect, useState } from 'react';
import { useGameSelector } from '@features/game/GameProvider';

export interface ProximityPromptData {
  /** Type of interaction */
  type: 'plant' | 'harvest' | 'feed' | 'interact' | 'gather' | 'build';
  /** Display text for the prompt */
  text: string;
  /** Keyboard key to press (e.g., 'E', 'Space') */
  key: string;
  /** Screen position (x, y) - absolute pixels */
  position: { x: number; y: number };
  /** Target entity ID (for tracking) */
  targetId?: string;
}

/**
 * ProximityPrompt Component
 *
 * Displays floating prompts above interactable objects.
 * Automatically fades in/out based on proximity events from Phaser.
 *
 * @example
 * ```tsx
 * // In game container
 * <ProximityPrompt />
 * ```
 *
 * Phaser emits events via registry:
 * ```ts
 * this.registry.emit('proximity:enter', {
 *   type: 'plant',
 *   text: 'Press E to Plant',
 *   key: 'E',
 *   position: { x: 400, y: 300 },
 *   targetId: 'plot-1'
 * });
 *
 * this.registry.emit('proximity:exit');
 * ```
 */
export const ProximityPrompt: React.FC = () => {
  const [promptData, setPromptData] = useState<ProximityPromptData | null>(null);
  const [isVisible, setIsVisible] = useState(false);

  // Get Phaser game instance from context (if available)
  const gameInstance = useGameSelector((state) => state.context.game?.phaserGame);

  useEffect(() => {
    if (!gameInstance) return;

    // Listen for proximity enter events
    const handleProximityEnter = (data: ProximityPromptData) => {
      setPromptData(data);
      setIsVisible(true);
    };

    // Listen for proximity exit events
    const handleProximityExit = () => {
      setIsVisible(false);
      // Delay clearing data to allow fade-out animation
      setTimeout(() => setPromptData(null), 300);
    };

    // Register event listeners on Phaser registry
    gameInstance.registry.on('proximity:enter', handleProximityEnter);
    gameInstance.registry.on('proximity:exit', handleProximityExit);

    // Cleanup
    return () => {
      gameInstance.registry.off('proximity:enter', handleProximityEnter);
      gameInstance.registry.off('proximity:exit', handleProximityExit);
    };
  }, [gameInstance]);

  // Don't render if no prompt data
  if (!promptData) return null;

  // Icon mapping for different interaction types
  const getIcon = (type: ProximityPromptData['type']): string => {
    switch (type) {
      case 'plant':
        return '🌱';
      case 'harvest':
        return '🧟';
      case 'feed':
        return '🍖';
      case 'interact':
        return '💬';
      case 'gather':
        return '⛏️';
      case 'build':
        return '🔨';
      default:
        return '👆';
    }
  };

  // Color mapping for different interaction types (using zombie theme)
  const getColor = (type: ProximityPromptData['type']): string => {
    switch (type) {
      case 'plant':
        return 'border-zombie-toxic-500 bg-zombie-toxic-900/80';
      case 'harvest':
        return 'border-zombie-flesh-500 bg-zombie-flesh-900/80';
      case 'feed':
        return 'border-zombie-blood-500 bg-zombie-blood-900/80';
      case 'interact':
        return 'border-necro-500 bg-necro-900/80';
      case 'gather':
        return 'border-soul-500 bg-soul-900/80';
      case 'build':
        return 'border-zombie-rot-500 bg-zombie-rot-900/80';
      default:
        return 'border-dark-border bg-dark-panel/80';
    }
  };

  return (
    <div
      className={[
        'absolute',
        'pointer-events-none',
        'z-40',
        'transition-all',
        'duration-300',
        isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2',
      ].join(' ')}
      style={{
        left: `${promptData.position.x}px`,
        top: `${promptData.position.y - 60}px`, // Float above target
        transform: 'translateX(-50%)', // Center horizontally
      }}
    >
      {/* Prompt container */}
      <div
        className={[
          'flex',
          'items-center',
          'gap-2',
          'px-3',
          'py-2',
          'rounded-lg',
          'border-2',
          'backdrop-blur-sm',
          'shadow-lg',
          'animate-bounce-slow', // Custom zombie theme animation
          getColor(promptData.type),
        ].join(' ')}
      >
        {/* Icon */}
        <span className="text-lg" role="img" aria-hidden="true">
          {getIcon(promptData.type)}
        </span>

        {/* Text */}
        <span className="text-sm font-medium text-dark-text whitespace-nowrap">
          {promptData.text}
        </span>

        {/* Keyboard key badge */}
        <kbd
          className={[
            'ml-1',
            'px-2',
            'py-1',
            'text-xs',
            'font-bold',
            'rounded',
            'bg-dark-bg',
            'border',
            'border-dark-border',
            'text-dark-text',
            'shadow-inner',
            'min-w-[24px]',
            'text-center',
          ].join(' ')}
        >
          {promptData.key}
        </kbd>
      </div>

      {/* Animated indicator arrow pointing down */}
      <div
        className="absolute left-1/2 transform -translate-x-1/2 mt-1"
        style={{
          width: 0,
          height: 0,
          borderLeft: '6px solid transparent',
          borderRight: '6px solid transparent',
          borderTop: '6px solid currentColor',
        }}
      />
    </div>
  );
};

ProximityPrompt.displayName = 'ProximityPrompt';
