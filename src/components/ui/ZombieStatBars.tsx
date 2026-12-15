/**
 * ZombieStatBars Component
 *
 * Wrapper component for displaying zombie stats (HP, Happiness, XP) as progress bars.
 * Used in Crypt management, zombie tooltips, and battle UI.
 */

import React from 'react';
import { ProgressBar } from './ProgressBar';

export interface ZombieStatBarsProps {
  /** Current HP */
  hp: number;
  /** Maximum HP */
  maxHp: number;
  /** Happiness percentage (0-100) */
  happiness: number;
  /** Current XP (optional) */
  xp?: number;
  /** Max XP for next level (optional) */
  maxXp?: number;
  /** Show labels */
  showLabels?: boolean;
  /** Compact mode (smaller bars) */
  compact?: boolean;
  /** Custom className */
  className?: string;
}

/**
 * ZombieStatBars - Visual stat indicators for zombies
 *
 * @example
 * ```tsx
 * <ZombieStatBars
 *   hp={45}
 *   maxHp={100}
 *   happiness={75}
 *   xp={350}
 *   maxXp={500}
 *   showLabels
 * />
 * ```
 */
export const ZombieStatBars: React.FC<ZombieStatBarsProps> = ({
  hp,
  maxHp,
  happiness,
  xp,
  maxXp,
  showLabels = false,
  compact = false,
  className = '',
}) => {
  return (
    <div className={`space-y-${compact ? '1' : '2'} ${className}`}>
      {/* HP Bar */}
      <ProgressBar
        value={hp}
        max={maxHp}
        label={showLabels ? 'HP' : undefined}
        showPercentage={!compact}
        color="danger"
      />

      {/* Happiness Bar */}
      <ProgressBar
        value={happiness}
        max={100}
        label={showLabels ? 'Happiness' : undefined}
        showPercentage={!compact}
        color="success"
      />

      {/* XP Bar (optional) */}
      {xp !== undefined && maxXp !== undefined && (
        <ProgressBar
          value={xp}
          max={maxXp}
          label={showLabels ? 'XP' : undefined}
          showPercentage={!compact}
          color="primary"
        />
      )}
    </div>
  );
};

ZombieStatBars.displayName = 'ZombieStatBars';
