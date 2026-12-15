/**
 * ActiveZombie Component
 *
 * Renders an active zombie roaming the farm.
 * Uses colored rectangles as placeholders until sprite assets are added.
 *
 * @module features/farm/components
 */

import React from 'react';
import { PIXEL_SCALE } from '@lib/constants';
import type { Zombie } from '@types/farm';
import { ZombieType } from '@types/farm';

interface ActiveZombieProps {
  /** Zombie data */
  zombie: Zombie;
  /** onClick handler for selecting zombie */
  onClick?: () => void;
}

/**
 * ActiveZombie Component
 *
 * Displays zombie with:
 * - Type-based coloring
 * - HP bar
 * - Name tag
 * - Hover effects
 */
export const ActiveZombie: React.FC<ActiveZombieProps> = ({ zombie, onClick }) => {
  const TILE_SIZE = 16;
  const width = TILE_SIZE * PIXEL_SCALE;
  const height = TILE_SIZE * 2 * PIXEL_SCALE; // Zombies are 2 tiles tall

  // Type-based colors
  const typeColor: Record<ZombieType, string> = {
    [ZombieType.SHAMBLER]: 'bg-gray-500',
    [ZombieType.RUNNER]: 'bg-blue-500',
    [ZombieType.BRUTE]: 'bg-red-600',
    [ZombieType.SPITTER]: 'bg-green-500',
    [ZombieType.GHOUL]: 'bg-purple-500',
    [ZombieType.ABOMINATION]: 'bg-red-800',
    [ZombieType.LICH]: 'bg-purple-700',
    [ZombieType.BONE_KNIGHT]: 'bg-gray-300',
    [ZombieType.PRIEST_ZOMBIE]: 'bg-yellow-300',
    [ZombieType.EXPLOSIVE_ZOMBIE]: 'bg-orange-500',
    [ZombieType.NECROMANCER_ZOMBIE]: 'bg-indigo-600',
  };

  const hpPercentage = (zombie.stats.hp / zombie.stats.maxHp) * 100;

  return (
    <div
      className={`
        relative cursor-pointer
        transition-transform hover:scale-110
        ${onClick ? 'hover:brightness-110' : ''}
      `}
      style={{
        width,
        height,
      }}
      onClick={onClick}
      title={`${zombie.name} (${zombie.type}) - HP: ${zombie.stats.hp}/${zombie.stats.maxHp}`}
    >
      {/* Zombie sprite placeholder */}
      <div
        className={`
          absolute inset-0
          ${typeColor[zombie.type] || 'bg-gray-400'}
          rounded-t-lg border-2 border-black
        `}
      />

      {/* HP bar */}
      <div className="absolute top-0 left-0 right-0 h-1 bg-black">
        <div
          className={`
            h-full transition-all
            ${hpPercentage > 50 ? 'bg-green-500' : hpPercentage > 25 ? 'bg-yellow-500' : 'bg-red-500'}
          `}
          style={{ width: `${hpPercentage}%` }}
        />
      </div>

      {/* Name tag */}
      <div
        className="
          absolute -top-4 left-1/2 -translate-x-1/2
          text-xs bg-black text-white px-1 rounded
          whitespace-nowrap
          pointer-events-none
        "
      >
        {zombie.name}
      </div>

      {/* Level badge */}
      <div
        className="
          absolute bottom-0 right-0
          text-xs bg-blue-600 text-white px-1 rounded-tl
          font-bold
        "
      >
        L{zombie.level}
      </div>

      {/* Happiness indicator (emoji) */}
      <div className="absolute bottom-0 left-0 text-xs">
        {zombie.happiness >= 80 ? '😊' : zombie.happiness >= 50 ? '😐' : '😞'}
      </div>
    </div>
  );
};
