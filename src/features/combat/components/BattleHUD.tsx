/**
 * BattleHUD Component
 *
 * In-battle heads-up display overlay for combat.
 * Minimal design to avoid obscuring the Phaser battlefield canvas.
 *
 * Features:
 * - Top bar: Wave indicator, location name, unit counts
 * - Bottom bar: Pause, speed control, retreat button
 * - Retreat countdown overlay when retreating
 * - Fixed to camera (doesn't scroll with battlefield)
 * - Semi-transparent to show battlefield beneath
 *
 * @module features/combat/components
 */

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/Button';
import { Label } from '@/components/ui/Label';

export interface BattleHUDProps {
  /** Location name */
  locationName: string;
  /** Current wave number */
  currentWave: number;
  /** Total waves */
  totalWaves: number;
  /** Zombie count (alive) */
  zombieCount: number;
  /** Enemy count (alive) */
  enemyCount: number;
  /** Is battle paused? */
  isPaused: boolean;
  /** Current speed multiplier (1x or 2x) */
  speed: 1 | 2;
  /** Is retreating? */
  isRetreating: boolean;
  /** Retreat countdown (seconds) */
  retreatCountdown: number;
  /** Pause toggle callback */
  onPause: () => void;
  /** Resume callback */
  onResume: () => void;
  /** Speed toggle callback */
  onSpeedToggle: () => void;
  /** Retreat callback */
  onRetreat: () => void;
  /** Cancel retreat callback */
  onCancelRetreat: () => void;
}

/**
 * BattleHUD Component
 *
 * In-battle HUD overlay with minimal design.
 */
export const BattleHUD = ({
  locationName,
  currentWave,
  totalWaves,
  zombieCount,
  enemyCount,
  isPaused,
  speed,
  isRetreating,
  retreatCountdown,
  onPause,
  onResume,
  onSpeedToggle,
  onRetreat,
  onCancelRetreat,
}: BattleHUDProps) => {
  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (e.key === 'p' || e.key === 'P') {
        if (isPaused) {
          onResume();
        } else {
          onPause();
        }
      }
      if (e.key === 'r' || e.key === 'R') {
        if (!isRetreating) {
          onRetreat();
        }
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [isPaused, isRetreating, onPause, onResume, onRetreat]);

  return (
    <div className="fixed inset-0 pointer-events-none z-40">
      {/* Top Bar */}
      <div className="absolute top-0 left-0 right-0 h-16 bg-gradient-to-b from-dark-bg/90 to-transparent">
        <div className="flex items-center justify-between h-full px-6">
          {/* Left: Wave indicator */}
          <div className="pointer-events-auto">
            <Label type="warning" icon="🌊">
              Wave {currentWave} / {totalWaves}
            </Label>
          </div>

          {/* Center: Location name */}
          <div className="text-center">
            <h2 className="text-xl font-bold text-dark-text drop-shadow-lg">{locationName}</h2>
          </div>

          {/* Right: Unit counts */}
          <div className="flex items-center gap-4 pointer-events-auto">
            <Label type="toxic" icon="🧟">
              Zombies: {zombieCount}
            </Label>
            <Label type="danger" icon="⚔️">
              Enemies: {enemyCount}
            </Label>
          </div>
        </div>
      </div>

      {/* Bottom Bar (Controls) */}
      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 mb-4">
        <div className="bg-dark-panel/95 border-2 border-dark-border rounded-lg shadow-glow-purple px-4 py-3 pointer-events-auto">
          <div className="flex items-center gap-3">
            {/* Pause button */}
            <Button
              size="sm"
              variant={isPaused ? 'primary' : 'secondary'}
              onClick={isPaused ? onResume : onPause}
              iconLeft={<span>{isPaused ? '▶️' : '⏸️'}</span>}
            >
              {isPaused ? 'Resume (P)' : 'Pause (P)'}
            </Button>

            {/* Speed control */}
            <Button
              size="sm"
              variant="secondary"
              onClick={onSpeedToggle}
              iconLeft={<span>⚡</span>}
            >
              {speed}x Speed
            </Button>

            {/* Retreat button */}
            <Button
              size="sm"
              variant="danger"
              onClick={onRetreat}
              disabled={isRetreating}
              iconLeft={<span>🏃</span>}
            >
              {isRetreating ? 'Retreating...' : 'Retreat (R)'}
            </Button>
          </div>
        </div>
      </div>

      {/* Retreat Countdown Overlay */}
      {isRetreating && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/70 pointer-events-auto">
          <div className="bg-dark-panel border-4 border-zombie-blood-500 rounded-lg p-8 shadow-glow-purple max-w-md text-center">
            <h2 className="text-3xl font-bold text-zombie-blood-300 mb-4">RETREATING</h2>
            <div className="text-6xl font-bold text-zombie-blood-500 mb-6 animate-pulse">
              {retreatCountdown}
            </div>
            <p className="text-dark-text mb-6">
              Your surviving zombies will escape when the countdown reaches zero.
            </p>
            <Button variant="secondary" onClick={onCancelRetreat} fullWidth>
              Cancel Retreat
            </Button>
          </div>
        </div>
      )}

      {/* Pause Overlay */}
      {isPaused && !isRetreating && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/50 pointer-events-none">
          <div className="bg-dark-panel/95 border-2 border-dark-border rounded-lg px-8 py-6">
            <h2 className="text-3xl font-bold text-dark-text text-center">
              ⏸️ PAUSED
            </h2>
            <p className="text-dark-textDim text-center mt-2 text-sm">
              Press P to resume
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

BattleHUD.displayName = 'BattleHUD';
